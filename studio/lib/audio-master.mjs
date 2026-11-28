import fs from "node:fs";
import path from "node:path";
import { probeMedia, measureLoudness, runMedia } from "./media-probe.mjs";

function replaceFileAtomically(src, dest) {
  if (fs.existsSync(dest)) {
    try {
      fs.rmSync(dest, { force: true });
    } catch {
      // Fallback handled below
    }
  }
  try {
    fs.renameSync(src, dest);
  } catch {
    fs.copyFileSync(src, dest);
    try {
      fs.rmSync(src, { force: true });
    } catch {}
  }
}

/**
 * Non-destructive 2-pass EBU R128 audio mastering on top of HyperFrames' own mixed MP4 audio track.
 * Preserves VO + BGM + SFX + video sound; skips loudness compression for music/silent/rawAudio modes.
 */
export function masterVideoAudio(rawMp4, outputMp4, { profile = "broadcast", rawAudio = false } = {}) {
  const info = probeMedia(rawMp4);
  const audioStream = (info.streams || []).find((s) => s.codec_type === "audio");
  const hasAudio = Boolean(audioStream);

  fs.mkdirSync(path.dirname(outputMp4), { recursive: true });
  const tempOut = `${outputMp4}.${process.pid}.tmp.mp4`;

  const remuxCopy = () => {
    const res = runMedia("ffmpeg", [
      "-y", "-i", rawMp4,
      "-c", "copy",
      "-movflags", "+faststart",
      tempOut,
    ]);
    if (res.status !== 0 || !fs.existsSync(tempOut) || fs.statSync(tempOut).size === 0) {
      throw new Error(`FFmpeg remux loi: ${(res.stderr || "").slice(-500)}`);
    }
    replaceFileAtomically(tempOut, outputMp4);
  };

  try {
    if (!hasAudio) {
      remuxCopy();
      return { mastered: false, reason: "no-audio-stream", hasAudio: false };
    }
    if (rawAudio) {
      remuxCopy();
      return { mastered: false, reason: "raw-audio-flag", hasAudio: true };
    }
    if (profile === "silent" || profile === "music") {
      remuxCopy();
      return { mastered: false, reason: `profile-${profile}-preserved`, hasAudio: true };
    }

    // Pass 1: Measure HyperFrames' own mixed audio track
    const targetI = -13.0;
    const targetLra = 7.0;
    const targetTp = -2.5; // 1.5 dB headroom before lossy AAC encoding so True Peak stays strictly < -1.0 dBFS
    const m = measureLoudness(rawMp4, { targetI, targetLra, targetTp });

    if (!Number.isFinite(m.integratedLufs) || m.integratedLufs < -65) {
      remuxCopy();
      return { mastered: false, reason: "silent-audio-track", hasAudio: true, before: m };
    }

    // Pass 2: True linear/calibrated EBU R128 normalization on 0:a:0 while stream-copying video
    const filter = [
      `loudnorm=I=${targetI}:LRA=${targetLra}:TP=${targetTp}`,
      `measured_I=${m.integratedLufs}`,
      `measured_TP=${m.truePeakDbfs}`,
      `measured_LRA=${m.rangeLu}`,
      `measured_thresh=${m.threshold}`,
      `offset=${Number.isFinite(m.targetOffset) ? m.targetOffset : 0}`,
      "linear=true",
      "print_format=summary",
    ].join(":");

    const res = runMedia("ffmpeg", [
      "-y", "-i", rawMp4,
      "-map", "0:v:0",
      "-map", "0:a:0",
      "-c:v", "copy",
      "-af", filter,
      "-c:a", "aac",
      "-b:a", "192k",
      "-ar", "48000",
      "-movflags", "+faststart",
      tempOut,
    ]);

    if (res.status !== 0 || !fs.existsSync(tempOut) || fs.statSync(tempOut).size === 0) {
      throw new Error(`FFmpeg 2-pass loudnorm loi: ${(res.stderr || "").slice(-600)}`);
    }

    replaceFileAtomically(tempOut, outputMp4);
    return { mastered: true, reason: "ebu-r128-2pass", hasAudio: true, before: m };
  } finally {
    if (fs.existsSync(tempOut)) {
      try {
        fs.rmSync(tempOut, { force: true });
      } catch {}
    }
  }
}
