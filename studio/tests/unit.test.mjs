import { describe, it, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import { spawnSync } from "node:child_process";

import { ASSETS_DIR, ROOT } from "../lib/paths.mjs";
import { loadBrandProfile, parseFormat, saveProjectConfig } from "../lib/config.mjs";
import { detectSilences, measureLoudness, probeMedia, runMedia } from "../lib/media-probe.mjs";
import { masterVideoAudio } from "../lib/audio-master.mjs";
import { loadFontsManifest, syncProjectFonts } from "../commands/fonts.mjs";
import { buildCaptions } from "../commands/captions.mjs";
import { buildTimingJs, extractNarrationText } from "../commands/voice.mjs";
import { lintProject } from "../commands/lint.mjs";
import { verifyProject } from "../commands/verify.mjs";
import { checkReviewFreshness } from "../commands/render.mjs";

const tempDirs = [];
function makeTempDir(prefix) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

after(() => {
  for (const dir of tempDirs) {
    try {
      fs.rmSync(dir, { recursive: true, force: true });
    } catch {}
  }
});

describe("HyperFrame Studio V5 — Unit Suite", () => {
  it("doctor detects HyperFrames CLI, FFmpeg/FFprobe, and 5 Vietnamese font families", () => {
    const res = spawnSync(process.execPath, [path.join(ROOT, "studio", "cli.mjs"), "doctor", "--json"], {
      cwd: ROOT,
      encoding: "utf8",
      timeout: 30000,
    });
    assert.equal(res.status, 0, res.stderr);
    const report = JSON.parse(res.stdout);
    assert.equal(report.ok, true);
    const byId = Object.fromEntries(report.checks.map((c) => [c.id, c]));
    assert.equal(byId.hyperframes.status, "PASS");
    assert.equal(byId.ffmpeg.status, "PASS");
    assert.equal(byId.assets.status, "PASS");
  });

  it("config parses standard & custom WxH formats and loads optional brand profile", () => {
    assert.deepEqual(parseFormat("16:9"), { format: "16:9", width: 1920, height: 1080 });
    assert.deepEqual(parseFormat("9:16"), { format: "9:16", width: 1080, height: 1920 });
    assert.deepEqual(parseFormat("1:1"), { format: "1:1", width: 1080, height: 1080 });
    assert.deepEqual(parseFormat("4:5"), { format: "4:5", width: 1080, height: 1350 });
    assert.deepEqual(parseFormat("2560x1080"), { format: "2560x1080", width: 2560, height: 1080 });
    assert.throws(() => parseFormat("invalid"));

    assert.equal(loadBrandProfile("none"), null);
    const brand = loadBrandProfile("tien-duong");
    assert.equal(brand.id, "tien-duong");
    assert.ok(Array.isArray(brand.forbiddenCtaPatterns) && brand.forbiddenCtaPatterns.length > 0);
  });

  it("fonts library holds 5 Vietnamese families and syncs valid relative URLs", () => {
    const manifest = loadFontsManifest();
    const expectedSlugs = ["be-vietnam-pro", "roboto-mono", "playfair-display", "oswald", "patrick-hand"];
    for (const slug of expectedSlugs) {
      const fam = manifest.families[slug];
      assert.ok(fam, `Missing font family '${slug}'`);
      assert.ok(fam.faces.some((f) => f.subset === "vietnamese"), `'${slug}' missing vietnamese subset`);
      for (const face of fam.faces) {
        const filePath = path.join(ASSETS_DIR, "fonts", slug, face.file);
        assert.ok(fs.existsSync(filePath), `Missing font file ${filePath}`);
        assert.ok(fs.statSync(filePath).size > 2000, `Font file too small: ${filePath}`);
      }
    }

    const tmpProj = makeTempDir("hf-v5-fonts-");
    syncProjectFonts(tmpProj, ["be-vietnam-pro", "playfair-display"]);
    const syncedCss = fs.readFileSync(path.join(tmpProj, "assets", "fonts", "fonts.css"), "utf8");
    assert.match(syncedCss, /url\('be-vietnam-pro\/be-vietnam-pro-/);
    assert.match(syncedCss, /url\('playfair-display\/playfair-display-/);
    assert.ok(!syncedCss.includes("assets/fonts/assets/fonts/"), "Must not double-prefix assets/fonts/");
  });

  it("voice helpers strip markdown dividers and emit executable timing.js", () => {
    const md = `# Title\n\n# Narration\nXin chao [nghi 300ms] cac ban.\n---\nDay la noi dung that.\n# Notes\nBo qua`;
    const extracted = extractNarrationText(md, true);
    assert.ok(!extracted.includes("---"));
    assert.ok(!extracted.includes("Bo qua"));
    assert.ok(extracted.includes("Xin chao"));

    const js = buildTimingJs({
      durationSec: 2.5,
      timingPrecision: "cue-interpolated",
      words: [
        { word: "Xin", startMs: 100, durationMs: 300 },
        { word: "chào!", startMs: 420, durationMs: 400 },
      ],
    });
    const sandbox = { window: {} };
    vm.runInNewContext(js, sandbox);
    assert.equal(sandbox.window.__timing.T(0), 0.1);
    assert.equal(sandbox.window.__timing.E(1), 0.82);
    assert.equal(sandbox.window.__timing.anchor(1, "chào"), 0.42);
    assert.throws(() => sandbox.window.__timing.anchor(1, "khac"));
  });

  it("captions generates non-overlapping HyperFrames caption sub-compositions across styles", () => {
    const tmpProj = makeTempDir("hf-v5-cap-");
    saveProjectConfig(tmpProj, { id: "cap-test", title: "Cap", format: "9:16", width: 1080, height: 1920, fps: 30, profile: "broadcast" });
    fs.mkdirSync(path.join(tmpProj, "assets", "audio"), { recursive: true });
    fs.writeFileSync(path.join(tmpProj, "index.html"), `<div id="root"><script></script></div>`, "utf8");
    fs.writeFileSync(
      path.join(tmpProj, "assets", "audio", "timing.json"),
      JSON.stringify({
        durationSec: 3.0,
        words: [
          { word: "Một", startMs: 0, durationMs: 300 },
          { word: "hai", startMs: 310, durationMs: 300 },
          { word: "ba", startMs: 620, durationMs: 300 },
          { word: "bốn.", startMs: 930, durationMs: 400 },
          { word: "Năm", startMs: 1600, durationMs: 350 },
          { word: "sáu", startMs: 1960, durationMs: 350 },
        ],
      })
    );

    for (const style of ["editorial", "karaoke", "minimal"]) {
      const res = buildCaptions(tmpProj, { style, inject: style === "editorial" });
      const html = fs.readFileSync(res.outPath, "utf8");
      assert.match(html, /^<template>/);
      assert.match(html, /data-composition-id="captions"/);
      assert.match(html, /visibility:\s*"hidden"/);
      assert.match(html, /window\.__timelines\["captions"\] = tl/);
      assert.ok(res.groups.length >= 2);
      assert.ok(res.groups[0].start >= 0.12, "First caption must not pre-exist at t=0");
      assert.ok(res.groups[0].end <= res.groups[1].start - 0.04, "Groups must not overlap");
    }
    const updatedIndex = fs.readFileSync(path.join(tmpProj, "index.html"), "utf8");
    assert.match(updatedIndex, /data-track-kind="captions"/);
  });

  it("lint enforces fact-check & brand CTA policy without aesthetic handcuffs", () => {
    const tmpProj = makeTempDir("hf-v5-lint-");
    saveProjectConfig(tmpProj, { id: "lint-test", title: "Lint", format: "16:9", width: 1920, height: 1080, fps: 30, profile: "broadcast", brand: "tien-duong" });
    fs.mkdirSync(path.join(tmpProj, "compositions"), { recursive: true });
    fs.writeFileSync(path.join(tmpProj, "script.md"), "# Narration\nTheo Điều 91, tỷ lệ chi trả là 80%.", "utf8");

    // Clean HTML with zero <svg>/<canvas> AND data-layout-allow-overlap MUST PASS in V5!
    fs.writeFileSync(
      path.join(tmpProj, "index.html"),
      `<div id="root"><div data-layout-allow-overlap>Điều 91 - 80% - Nhắn KẾ HOẠCH</div></div>`,
      "utf8"
    );
    const clean = lintProject(tmpProj, { quiet: true });
    assert.equal(clean.passed, true);

    // Violating HTML: fabricated Điều 999, unverified 42%, forbidden CTA
    fs.writeFileSync(
      path.join(tmpProj, "compositions", "scene-01.html"),
      `<template><div>Điều 999 quy định 42%. Nhắn chữ soi ngay!</div></template>`,
      "utf8"
    );
    const bad = lintProject(tmpProj, { quiet: true });
    assert.equal(bad.passed, false);
    const codes = bad.errors.map((e) => e.code);
    assert.ok(codes.includes("FACT_CHECK_LEGAL_DRIFT"));
    assert.ok(codes.includes("FACT_CHECK_PERCENT_DRIFT"));
    assert.ok(codes.includes("BRAND_FORBIDDEN_CTA"));
  });

  it("silence detects dead air and builds keepSegments", () => {
    const tmp = makeTempDir("hf-v5-sil-");
    const wavPath = path.join(tmp, "speech_sim.wav");
    const gen = runMedia("ffmpeg", [
      "-y",
      "-f", "lavfi", "-i", "sine=frequency=440:sample_rate=48000:duration=1.2",
      "-f", "lavfi", "-i", "anullsrc=r=48000:cl=mono:d=1.6",
      "-f", "lavfi", "-i", "sine=frequency=520:sample_rate=48000:duration=1.4",
      "-filter_complex", "[0:a][1:a][2:a]concat=n=3:v=0:a=1[a]",
      "-map", "[a]",
      wavPath,
    ]);
    assert.equal(gen.status, 0, gen.stderr);

    const res = detectSilences(wavPath, { noiseDb: -30, minDurSec: 0.45, padSec: 0.1 });
    assert.equal(res.silences.length, 1);
    assert.ok(res.silences[0].duration >= 1.4 && res.silences[0].duration <= 1.7);
    assert.equal(res.keepSegments.length, 2);
  });

  it("audio-master & verify adapt cleanly across broadcast, silent, music, and corrupt/black inputs", () => {
    const tmpProj = makeTempDir("hf-v5-av-");
    const outDir = path.join(tmpProj, "output");
    fs.mkdirSync(outDir, { recursive: true });
    saveProjectConfig(tmpProj, { id: "av-test", title: "AV", format: "16:9", width: 640, height: 360, fps: 30, profile: "broadcast" });

    // 1. Broadcast: 6s moving testsrc2 + quiet (-28 LUFS) audio -> master -> verify PASS
    const rawBroadcast = path.join(outDir, "raw_broadcast.mp4");
    const res1 = runMedia("ffmpeg", [
      "-y",
      "-f", "lavfi", "-i", "testsrc2=size=640x360:rate=30:duration=6",
      "-f", "lavfi", "-i", "anoisesrc=d=6:c=pink:r=48000:a=0.08",
      "-c:v", "libx264", "-pix_fmt", "yuv420p", "-preset", "ultrafast",
      "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
      rawBroadcast,
    ]);
    assert.equal(res1.status, 0, res1.stderr);

    const masteredBroadcast = path.join(outDir, "broadcast.mp4");
    const mRes = masterVideoAudio(rawBroadcast, masteredBroadcast, { profile: "broadcast" });
    assert.equal(mRes.mastered, true);
    const vBroadcast = verifyProject(tmpProj, { target: masteredBroadcast, profile: "broadcast", quiet: true });
    assert.equal(vBroadcast.passed, true, JSON.stringify(vBroadcast.checks));
    const loud = measureLoudness(masteredBroadcast);
    assert.ok(loud.integratedLufs >= -14.5 && loud.integratedLufs <= -11.5, `LUFS=${loud.integratedLufs}`);
    assert.ok(loud.truePeakDbfs < -1.0, `TP=${loud.truePeakDbfs}`);

    // 2. Music profile preserves original audio untouched & passes verify
    const musicOut = path.join(outDir, "music.mp4");
    const mMusic = masterVideoAudio(rawBroadcast, musicOut, { profile: "music" });
    assert.equal(mMusic.mastered, false);
    assert.equal(mMusic.reason, "profile-music-preserved");
    const vMusic = verifyProject(tmpProj, { target: musicOut, profile: "music", quiet: true });
    assert.equal(vMusic.passed, true, JSON.stringify(vMusic.checks));

    // 3. Silent profile (video-only MP4) passes verify
    const silentMp4 = path.join(outDir, "silent.mp4");
    const res3 = runMedia("ffmpeg", [
      "-y",
      "-f", "lavfi", "-i", "testsrc2=size=640x360:rate=30:duration=4",
      "-c:v", "libx264", "-pix_fmt", "yuv420p", "-preset", "ultrafast",
      "-an",
      silentMp4,
    ]);
    assert.equal(res3.status, 0, res3.stderr);
    const vSilent = verifyProject(tmpProj, { target: silentMp4, profile: "silent", quiet: true });
    assert.equal(vSilent.passed, true, JSON.stringify(vSilent.checks));

    // 4. Black/freeze video fails verify reliably
    const blackMp4 = path.join(outDir, "black.mp4");
    const res4 = runMedia("ffmpeg", [
      "-y",
      "-f", "lavfi", "-i", "color=c=black:s=640x360:r=30:d=4",
      "-c:v", "libx264", "-pix_fmt", "yuv420p", "-preset", "ultrafast",
      "-an",
      blackMp4,
    ]);
    assert.equal(res4.status, 0, res4.stderr);
    const vBlack = verifyProject(tmpProj, { target: blackMp4, profile: "silent", maxBlack: 1.5, maxFreeze: 2.0, quiet: true });
    assert.equal(vBlack.passed, false);
    const failedIds = vBlack.checks.filter((c) => !c.passed).map((c) => c.id);
    assert.ok(failedIds.includes("BLACK_DROPOUT"));
    assert.ok(failedIds.includes("FREEZE_DETECT"));
  });

  it("render REVIEW.md freshness guard blocks missing/stale reviews and passes fresh ones", () => {
    const tmpProj = makeTempDir("hf-v5-rev-");
    fs.mkdirSync(path.join(tmpProj, "compositions"), { recursive: true });
    const scenePath = path.join(tmpProj, "compositions", "scene-01.html");
    fs.writeFileSync(scenePath, "<template><div>ok</div></template>", "utf8");

    assert.equal(checkReviewFreshness(tmpProj).code, "MISSING_REVIEW");

    const revPath = path.join(tmpProj, "REVIEW.md");
    fs.writeFileSync(revPath, "# Review\nDa soi cac frame PNG ro net, khong de chu.\n", "utf8");

    // Force REVIEW.md older than scene-01.html
    const oldTime = new Date(Date.now() - 60000);
    const newTime = new Date(Date.now());
    fs.utimesSync(revPath, oldTime, oldTime);
    fs.utimesSync(scenePath, newTime, newTime);
    assert.equal(checkReviewFreshness(tmpProj).code, "STALE_REVIEW");

    // Make REVIEW.md newer than scene-01.html
    const fresherTime = new Date(Date.now() + 2000);
    fs.utimesSync(revPath, fresherTime, fresherTime);
    assert.equal(checkReviewFreshness(tmpProj).ok, true);
  });
});
