import { describe, it, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

import { ROOT, resolveHyperframesCli } from "../lib/paths.mjs";
import { measureLoudness, probeMedia } from "../lib/media-probe.mjs";

const SMOKE_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "hf-v5-e2e-"));
const SMOKE_ID = path.basename(SMOKE_DIR);

async function removeDirSafe(dir) {
  for (let i = 0; i < 8; i++) {
    if (!fs.existsSync(dir)) return;
    try {
      fs.rmSync(dir, { recursive: true, force: true });
      return;
    } catch {
      await new Promise((r) => setTimeout(r, 250));
    }
  }
}

after(async () => {
  await removeDirSafe(SMOKE_DIR);
});

describe("HyperFrame Studio V5 — Real End-to-End Smoke Render", () => {
  it("runs init -> check -> multi-track audio -> snapshot -> REVIEW gate -> render -> verify -> package", () => {
    // 1. studio init into isolated temp dir
    const initRes = spawnSync(
      process.execPath,
      [path.join(ROOT, "studio", "cli.mjs"), "init", SMOKE_DIR, "--force", "--format", "16:9", "--duration", "4", "--fonts", "be-vietnam-pro,playfair-display", "--title", "V5 Smoke Cinema"],
      { cwd: ROOT, encoding: "utf8", timeout: 30000 }
    );
    assert.equal(initRes.status, 0, initRes.stderr + initRes.stdout);

    // 2. Verify starter template immediately passes hyperframes check --json with 0 errors
    const hf = resolveHyperframesCli();
    const checkInit = spawnSync(hf.bin, [...hf.prefixArgs, "check", SMOKE_DIR, "--json"], {
      cwd: SMOKE_DIR,
      encoding: "utf8",
      shell: hf.shell,
      timeout: 180000,
    });
    assert.equal(checkInit.status, 0, checkInit.stderr + checkInit.stdout);
    const checkData = JSON.parse(checkInit.stdout.slice(checkInit.stdout.indexOf("{")));
    assert.equal(checkData.lint.errorCount, 0);
    assert.equal(checkData.runtime.errorCount, 0);

    // 3. Add 2 real multi-track <audio> elements into index.html
    fs.copyFileSync(path.join(ROOT, "assets/audio/sfx/whoosh-cinematic.mp3"), path.join(SMOKE_DIR, "assets/audio/sfx1.mp3"));
    fs.copyFileSync(path.join(ROOT, "assets/audio/sfx/impact-bass-1.mp3"), path.join(SMOKE_DIR, "assets/audio/sfx2.mp3"));
    let indexHtml = fs.readFileSync(path.join(SMOKE_DIR, "index.html"), "utf8");
    indexHtml = indexHtml.replace(
      /(<\/div>\s*<script>)/i,
      `    <audio id="sfx-1" class="clip" src="assets/audio/sfx1.mp3" data-start="0.2" data-duration="1.8" data-volume="0.8" data-track-index="2"></audio>\n` +
      `    <audio id="sfx-2" class="clip" src="assets/audio/sfx2.mp3" data-start="1.8" data-duration="2.0" data-volume="0.9" data-track-index="3"></audio>\n  $1`
    );
    fs.writeFileSync(path.join(SMOKE_DIR, "index.html"), indexHtml, "utf8");

    // 4. Confirm REVIEW gate blocks render before snapshot inspection
    const blockedRender = spawnSync(
      process.execPath,
      [path.join(ROOT, "studio", "cli.mjs"), "render", SMOKE_DIR, "--quality", "draft"],
      { cwd: ROOT, encoding: "utf8", timeout: 30000 }
    );
    assert.notEqual(blockedRender.status, 0);
    assert.match(blockedRender.stderr, /REVIEW GATE/);

    // 5. Capture real PNG snapshots via hyperframes snapshot
    const snapOut = path.join(SMOKE_DIR, ".hyperframes", "smoke-snaps");
    const snapRes = spawnSync(
      hf.bin,
      [...hf.prefixArgs, "snapshot", SMOKE_DIR, "--at", "0.2,2.0,3.6", "-o", snapOut],
      { cwd: SMOKE_DIR, encoding: "utf8", shell: hf.shell, timeout: 180000 }
    );
    assert.equal(snapRes.status, 0, snapRes.stderr + snapRes.stdout);
    const pngs = fs.readdirSync(snapOut).filter((f) => /\.png$/i.test(f));
    assert.ok(pngs.length >= 3, `Expected >= 3 PNG snapshots, got ${pngs.length}`);
    for (const p of pngs) {
      assert.ok(fs.statSync(path.join(snapOut, p)).size > 5000, `Snapshot empty: ${p}`);
    }

    // 6. Write fresh REVIEW.md after snapshot
    fs.writeFileSync(
      path.join(SMOKE_DIR, "REVIEW.md"),
      `# Visual Review — ${SMOKE_ID}\n- Inspected ${pngs.length} snapshots (${pngs.join(", ")}): Frame-0 headline visible, clean contrast, animated accent bar progresses cleanly.\n`,
      "utf8"
    );

    // 7. Full E2E studio render (check -> render -> 2-pass EBU R128 mastering -> verify)
    const renderRes = spawnSync(
      process.execPath,
      [path.join(ROOT, "studio", "cli.mjs"), "render", SMOKE_DIR, "--quality", "draft"],
      { cwd: ROOT, encoding: "utf8", timeout: 300000 }
    );
    assert.equal(renderRes.status, 0, renderRes.stderr + renderRes.stdout);

    const finalMp4 = path.join(SMOKE_DIR, "output", "final.mp4");
    const verifyReportPath = path.join(SMOKE_DIR, "output", "verify-report.json");
    assert.ok(fs.existsSync(finalMp4));
    assert.ok(fs.existsSync(verifyReportPath));
    const verifyReport = JSON.parse(fs.readFileSync(verifyReportPath, "utf8"));
    assert.equal(verifyReport.passed, true);

    const probe = probeMedia(finalMp4);
    const v = probe.streams.find((s) => s.codec_type === "video");
    const a = probe.streams.find((s) => s.codec_type === "audio");
    assert.equal(v.width, 1920);
    assert.equal(v.height, 1080);
    assert.equal(v.codec_name, "h264");
    assert.equal(a.codec_name, "aac");
    assert.equal(Number(a.sample_rate), 48000);

    const loud = measureLoudness(finalMp4);
    assert.ok(loud.integratedLufs >= -14.5 && loud.integratedLufs <= -11.5, `LUFS=${loud.integratedLufs}`);

    // 8. Package thumbnails & chapters.json
    const pkgRes = spawnSync(
      process.execPath,
      [path.join(ROOT, "studio", "cli.mjs"), "package", SMOKE_DIR],
      { cwd: ROOT, encoding: "utf8", timeout: 30000 }
    );
    assert.equal(pkgRes.status, 0, pkgRes.stderr + pkgRes.stdout);
    for (const thumb of ["thumb-hook.jpg", "thumb-climax.jpg", "thumb-outro.jpg"]) {
      assert.ok(fs.existsSync(path.join(SMOKE_DIR, "output", "dist", "thumbnails", thumb)));
    }
    const chapters = JSON.parse(fs.readFileSync(path.join(SMOKE_DIR, "output", "dist", "chapters.json"), "utf8"));
    assert.equal(chapters.chapters.length, 1);
    assert.equal(chapters.chapters[0].id, "scene-01");
  });
});
