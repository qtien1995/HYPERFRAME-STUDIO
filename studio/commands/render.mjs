import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { ROOT, resolveHyperframesCli, resolveProjectDir } from "../lib/paths.mjs";
import { VALID_PROFILES, loadProjectConfig } from "../lib/config.mjs";
import { masterVideoAudio } from "../lib/audio-master.mjs";
import { verifyProject } from "./verify.mjs";

const VALID_QUALITIES = ["draft", "looks", "delivery", "standard", "high"];

export function runHyperframesCheck(projectDir) {
  const cli = resolveHyperframesCli();
  const res = spawnSync(cli.bin, [...cli.prefixArgs, "check", projectDir, "--json"], {
    cwd: ROOT,
    encoding: "utf8",
    shell: cli.shell,
    maxBuffer: 25 * 1024 * 1024,
    timeout: 180000,
  });

  const raw = (res.stdout || "").trim();
  const jsonStart = raw.indexOf("{");
  if (jsonStart < 0) {
    throw new Error(`hyperframes check khong tra ve JSON (exit ${res.status}): ${(res.stderr || "").slice(-400)}`);
  }
  const report = JSON.parse(raw.slice(jsonStart));

  const blockers = [];
  for (const cat of ["lint", "runtime", "audio"]) {
    const sec = report[cat];
    if (sec && (sec.errorCount || 0) > 0) {
      const msgs = (sec.findings || []).filter((f) => f.severity === "error").map((f) => `[${cat}:${f.code || "err"}] ${f.message}`);
      blockers.push(...(msgs.length > 0 ? msgs : [`[${cat}] ${sec.errorCount} error(s)`]));
    }
  }

  const notes = [];
  for (const cat of ["layout", "contrast", "motion", "craft"]) {
    const sec = report[cat];
    if (sec && ((sec.errorCount || 0) > 0 || (sec.warningCount || 0) > 0)) {
      for (const f of sec.findings || []) {
        notes.push(`[${cat}:${f.severity}:${f.code || "note"}] ${f.message}`);
      }
    }
  }

  return { passed: blockers.length === 0, blockers, notes, report };
}

export function renderProject(idOrPath, opts = {}) {
  const projectDir = resolveProjectDir(idOrPath);
  const cfg = loadProjectConfig(projectDir);

  const quality = String(opts.quality || "looks").trim();
  if (!VALID_QUALITIES.includes(quality)) {
    throw new Error(`--quality khong hop le '${quality}'. Chon: ${VALID_QUALITIES.join(", ")}`);
  }

  let profile = String(opts.profile || "auto").trim();
  if (profile === "auto") profile = cfg.profile || "broadcast";
  if (!VALID_PROFILES.includes(profile)) {
    throw new Error(`--profile khong hop le '${profile}'. Chon: ${VALID_PROFILES.join(", ")}, auto`);
  }

  const fps = Number(opts.fps) > 0 ? Number(opts.fps) : cfg.fps;
  const rawAudio = Boolean(opts["raw-audio"] || opts.rawAudio);
  const outPath = path.resolve(projectDir, opts.out || path.join("output", "final.mp4"));

  // 1. HyperFrames Native Technical Check
  if (!opts["skip-check"] && !opts.skipCheck) {
    console.log(`🔍 Chay 'hyperframes check' cho ${cfg.id}...`);
    const chk = runHyperframesCheck(projectDir);
    if (chk.notes.length > 0) {
      console.log(`⚠️ Ghi chu layout/contrast/craft tu HyperFrames (${chk.notes.length}):`);
      chk.notes.slice(0, 8).forEach((n) => console.log(`   ${n}`));
    }
    if (!chk.passed) {
      throw new Error(`hyperframes check phat hien loi nghiem trong:\n  - ${chk.blockers.join("\n  - ")}`);
    }
    console.log(`✅ hyperframes check PASS (0 lint/runtime/audio errors).`);
  }

  // 2. Render via HyperFrames CLI
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const rawTmp = path.join(
    path.dirname(outPath),
    `${path.basename(outPath, path.extname(outPath))}.${process.pid}.raw.mp4`
  );
  const cli = resolveHyperframesCli();
  const workers = String(opts.workers || process.env.HYPERFRAMES_WORKERS || (process.platform === "win32" ? "2" : "4"));

  try {
    console.log(`\n🎬 [HyperFrames Render] ${cfg.id} (${cfg.width}x${cfg.height} @ ${fps}fps, quality=${quality}, workers=${workers})...`);
    const renderRes = spawnSync(
      cli.bin,
      [
        ...cli.prefixArgs,
        "render",
        projectDir,
        "-o", rawTmp,
        "--fps", String(fps),
        "--format", "mp4",
        "--quality", quality,
        "--workers", workers,
      ],
      { cwd: projectDir, stdio: "inherit", shell: cli.shell, timeout: 1800000 }
    );
    if (renderRes.status !== 0 || !fs.existsSync(rawTmp) || fs.statSync(rawTmp).size === 0) {
      throw new Error(`hyperframes render that bai (exit code ${renderRes.status})`);
    }

    // 3. Non-Destructive Audio Mastering
    console.log(`\n🎚️ [Audio Master] Profile=${profile}, rawAudio=${rawAudio}...`);
    const masterRes = masterVideoAudio(rawTmp, outPath, { profile, rawAudio });
    console.log(`   -> ${masterRes.mastered ? "Da chuan hoa EBU R128 (2-pass)" : `Giu nguyen audio goc (${masterRes.reason})`}`);
  } finally {
    if (fs.existsSync(rawTmp)) {
      try { fs.rmSync(rawTmp, { force: true }); } catch {}
    }
  }

  // 4. Adaptive Technical Verification
  let verifyReport = null;
  if (!opts["skip-verify"] && !opts.skipVerify) {
    verifyReport = verifyProject(projectDir, { target: outPath, profile: opts.profile || profile });
    if (!verifyReport.passed) {
      const failedPath = path.join(path.dirname(outPath), "final.FAILED.mp4");
      try {
        if (fs.existsSync(failedPath)) fs.rmSync(failedPath, { force: true });
        fs.renameSync(outPath, failedPath);
      } catch {}
      throw new Error(`studio verify THAT BAI! Da doi ten file thanh ${failedPath}`);
    }
  }

  console.log(`\n🎉 Render hoan tat: ${outPath}\n`);
  return { outputPath: outPath, verifyReport };
}
