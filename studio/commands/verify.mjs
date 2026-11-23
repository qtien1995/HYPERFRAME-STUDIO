import fs from "node:fs";
import path from "node:path";
import { resolveProjectDir } from "../lib/paths.mjs";
import { VALID_PROFILES, loadProjectConfig } from "../lib/config.mjs";
import {
  decodeBitstream,
  detectBlackFrames,
  detectFreezes,
  measureLoudness,
  probeMedia,
} from "../lib/media-probe.mjs";

function parseIndexRootDimensions(projectDir) {
  const indexPath = path.join(projectDir, "index.html");
  if (!fs.existsSync(indexPath)) return null;
  const html = fs.readFileSync(indexPath, "utf8");
  const rootMatch = html.match(/<div\b[^>]*id=["']root["'][^>]*>/i);
  if (!rootMatch) return null;
  const w = Number(rootMatch[0].match(/data-width=["'](\d+)["']/i)?.[1]);
  const h = Number(rootMatch[0].match(/data-height=["'](\d+)["']/i)?.[1]);
  const fps = Number(rootMatch[0].match(/data-fps=["'](\d+(?:\.\d+)?)["']/i)?.[1]);
  return {
    width: Number.isFinite(w) && w > 0 ? w : null,
    height: Number.isFinite(h) && h > 0 ? h : null,
    fps: Number.isFinite(fps) && fps > 0 ? fps : null,
  };
}

export function verifyProject(idOrPath, opts = {}) {
  const projectDir = resolveProjectDir(idOrPath);
  const cfg = loadProjectConfig(projectDir);
  const targetPath = path.resolve(projectDir, opts.target || path.join("output", "final.mp4"));

  const results = [];
  const add = (id, title, passed, detail, observed = null, expected = null) => {
    results.push({ id, title, passed: Boolean(passed), detail, observed, expected });
  };

  const exists = fs.existsSync(targetPath);
  const sizeBytes = exists ? fs.statSync(targetPath).size : 0;
  add(
    "FILE_EXISTS",
    "File MP4 ton tai va >= 10KB",
    exists && sizeBytes >= 10240,
    exists ? `${(sizeBytes / 1024).toFixed(1)} KB (${targetPath})` : `Khong tim thay: ${targetPath}`,
    sizeBytes,
    ">= 10240 bytes"
  );

  if (!exists || sizeBytes === 0) {
    return finishReport(projectDir, targetPath, "unknown", results, opts);
  }

  const probe = probeMedia(targetPath);
  const format = probe.format || {};
  const streams = probe.streams || [];
  const videoStream = streams.find((s) => s.codec_type === "video");
  const audioStream = streams.find((s) => s.codec_type === "audio");

  // Resolve effective profile
  let profile = String(opts.profile || "auto").trim();
  if (profile === "auto") {
    profile = cfg.hasProjectJson ? cfg.profile : (audioStream ? "broadcast" : "silent");
  }
  if (!VALID_PROFILES.includes(profile)) {
    throw new Error(`Profile verify khong hop le '${profile}'. Chon: ${VALID_PROFILES.join(", ")}, auto`);
  }

  // Resolve expected dimensions/fps
  const indexRoot = parseIndexRootDimensions(projectDir);
  const expectedWidth = cfg.hasProjectJson ? cfg.width : (indexRoot?.width || videoStream?.width);
  const expectedHeight = cfg.hasProjectJson ? cfg.height : (indexRoot?.height || videoStream?.height);
  const expectedFps = cfg.hasProjectJson ? cfg.fps : (indexRoot?.fps || 30);

  const containerName = format.format_name || "";
  add(
    "CONTAINER_MP4",
    "Container MP4/MOV hop le",
    containerName.includes("mp4") || containerName.includes("mov"),
    `Container: ${containerName}`,
    containerName,
    "mp4/mov"
  );

  add(
    "VIDEO_CODEC",
    "Video stream H.264 (yuv420p)",
    Boolean(videoStream) && videoStream.codec_name === "h264" && ["yuv420p", "yuvj420p"].includes(videoStream.pix_fmt),
    videoStream ? `${videoStream.codec_name} (${videoStream.pix_fmt})` : "Khong co video stream",
    videoStream ? `${videoStream.codec_name}/${videoStream.pix_fmt}` : "none",
    "h264/yuv420p"
  );

  if (videoStream) {
    add(
      "DIMENSIONS",
      `Kich thuoc khop ${expectedWidth}x${expectedHeight}`,
      videoStream.width === expectedWidth && videoStream.height === expectedHeight,
      `Thuc te: ${videoStream.width}x${videoStream.height}`,
      `${videoStream.width}x${videoStream.height}`,
      `${expectedWidth}x${expectedHeight}`
    );

    const fpsParts = String(videoStream.avg_frame_rate || "0/1").split("/").map(Number);
    const actualFps = fpsParts[1] ? fpsParts[0] / fpsParts[1] : 0;
    add(
      "FRAME_RATE",
      `FPS khop ${expectedFps} fps (±0.1)`,
      Math.abs(actualFps - expectedFps) <= 0.1,
      `Thuc te: ${actualFps.toFixed(2)} fps`,
      `${actualFps.toFixed(2)} fps`,
      `${expectedFps} fps`
    );
  }

  // Full bitstream decode
  const decode = decodeBitstream(targetPath);
  add(
    "BITSTREAM_DECODE",
    "Giai ma bitstream sach 0 loi",
    decode.success,
    decode.success ? "0 errors" : decode.errors.slice(0, 300),
    decode.success ? "0 errors" : "decode error",
    "0 errors"
  );

  // Black frame detection
  const maxBlackSec = opts["max-black"] != null ? Number(opts["max-black"]) : (opts.maxBlack != null ? Number(opts.maxBlack) : 1.5);
  if (maxBlackSec > 0) {
    const blacks = detectBlackFrames(targetPath, maxBlackSec);
    add(
      "BLACK_DROPOUT",
      `Khong co man hinh den > ${maxBlackSec}s`,
      blacks.count === 0,
      blacks.count === 0 ? "0 dropouts" : `Phat hien ${blacks.count} doan man hinh den`,
      `${blacks.count} events`,
      "0 events"
    );
  }

  // Freeze detection (optional for silent profile unless --max-freeze specified)
  const explicitMaxFreeze = opts["max-freeze"] ?? opts.maxFreeze;
  const maxFreezeSec = explicitMaxFreeze != null ? Number(explicitMaxFreeze) : 3.0;
  if (maxFreezeSec > 0 && (profile !== "silent" || explicitMaxFreeze != null)) {
    const freezes = detectFreezes(targetPath, maxFreezeSec);
    add(
      "FREEZE_DETECT",
      `Khong dung hinh > ${maxFreezeSec}s`,
      freezes.count === 0,
      freezes.count === 0 ? "0 freeze events" : `Dung hinh ${freezes.count} lan tai [${freezes.starts.join(", ")}]`,
      `${freezes.count} freezes`,
      "0 freezes"
    );
  }

  // Audio & Loudness checks (profile-adaptive)
  if (profile !== "silent") {
    const sampleRate = Number(audioStream?.sample_rate || 0);
    const hasValidAudio = Boolean(audioStream) && audioStream.codec_name === "aac" && sampleRate === 48000 && Number(audioStream.channels) >= 1;
    add(
      "AUDIO_STREAM",
      "Audio stream AAC 48kHz hop le",
      hasValidAudio,
      audioStream ? `${audioStream.codec_name}, ${audioStream.channels}ch, ${sampleRate} Hz` : "Thieu audio stream",
      audioStream ? `${audioStream.codec_name}/${sampleRate}Hz` : "none",
      "aac/48000Hz"
    );

    if (audioStream) {
      const vDur = Number(videoStream?.duration || format.duration || 0);
      const aDur = Number(audioStream.duration || format.duration || 0);
      const drift = Math.abs(vDur - aDur);
      add(
        "AV_SYNC",
        "Lech thoi luong Audio/Video <= 0.50s",
        drift <= 0.5,
        `Video=${vDur.toFixed(2)}s, Audio=${aDur.toFixed(2)}s, Drift=${drift.toFixed(3)}s`,
        `${drift.toFixed(3)}s`,
        "<= 0.500s"
      );

      const loud = measureLoudness(targetPath);
      if (profile === "broadcast" || profile === "footage") {
        add(
          "EBU_R128_LUFS",
          "Am luong EBU R128 trong khoang -14.5 .. -11.5 LUFS",
          Number.isFinite(loud.integratedLufs) && loud.integratedLufs >= -14.5 && loud.integratedLufs <= -11.5,
          `Measured: ${loud.integratedLufs} LUFS`,
          `${loud.integratedLufs} LUFS`,
          "-14.5 .. -11.5 LUFS"
        );
        add(
          "EBU_R128_TRUE_PEAK",
          "True Peak < -1.0 dBFS",
          Number.isFinite(loud.truePeakDbfs) && loud.truePeakDbfs < -1.0,
          `True Peak: ${loud.truePeakDbfs} dBFS`,
          `${loud.truePeakDbfs} dBFS`,
          "< -1.0 dBFS"
        );
        add(
          "EBU_R128_LRA",
          "Loudness Range (LRA) < 10.0 LU",
          Number.isFinite(loud.rangeLu) && loud.rangeLu < 10.0,
          `LRA: ${loud.rangeLu} LU`,
          `${loud.rangeLu} LU`,
          "< 10.0 LU"
        );
      } else if (profile === "music") {
        add(
          "MUSIC_TRUE_PEAK",
          "Music True Peak < -0.5 dBFS (giu nguyen dynamic range)",
          Number.isFinite(loud.truePeakDbfs) && loud.truePeakDbfs < -0.5,
          `True Peak: ${loud.truePeakDbfs} dBFS (Integrated: ${loud.integratedLufs} LUFS)`,
          `${loud.truePeakDbfs} dBFS`,
          "< -0.5 dBFS"
        );
      }
    }
  }

  return finishReport(projectDir, targetPath, profile, results, opts);
}

function finishReport(projectDir, targetPath, profile, results, opts) {
  const passed = results.every((r) => r.passed);
  const report = {
    project: path.basename(projectDir),
    target: targetPath,
    profile,
    checkedAt: new Date().toISOString(),
    passed,
    passedCount: results.filter((r) => r.passed).length,
    totalCount: results.length,
    checks: results,
  };

  try {
    const reportDir = path.dirname(targetPath);
    fs.mkdirSync(reportDir, { recursive: true });
    fs.writeFileSync(path.join(reportDir, "verify-report.json"), JSON.stringify(report, null, 2) + "\n", "utf8");
  } catch {}

  if (opts.json) {
    console.log(JSON.stringify(report, null, 2));
  } else if (!opts.quiet) {
    console.log(`\n🔬 [studio verify] Profile: ${profile} | ${report.passedCount}/${report.totalCount} PASS`);
    for (const r of results) {
      console.log(`  ${r.passed ? "✅" : "❌"} ${r.id}: ${r.detail}`);
    }
    console.log("");
  }

  return report;
}
