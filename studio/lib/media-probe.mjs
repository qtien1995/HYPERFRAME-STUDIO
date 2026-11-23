import fs from "node:fs";
import { spawnSync } from "node:child_process";
import { resolveMediaBinary } from "./paths.mjs";

function parseFfmpegNumber(val) {
  const s = String(val ?? "").trim().toLowerCase();
  if (s === "-inf" || s === "-infinity") return -Infinity;
  if (s === "inf" || s === "+inf" || s === "infinity") return Infinity;
  return Number(s);
}

export function runMedia(binName, args, timeoutMs = 300000) {
  const bin = resolveMediaBinary(binName);
  const res = spawnSync(bin, args, {
    encoding: "utf8",
    maxBuffer: 25 * 1024 * 1024,
    timeout: timeoutMs,
  });
  return res;
}

export function probeMedia(filePath) {
  if (!fs.existsSync(filePath) || fs.statSync(filePath).size === 0) {
    throw new Error(`File media khong ton tai hoac rong: ${filePath}`);
  }
  const res = runMedia("ffprobe", [
    "-v", "error",
    "-show_streams",
    "-show_format",
    "-of", "json",
    filePath,
  ]);
  if (res.status !== 0) {
    throw new Error(`ffprobe loi tren ${filePath}: ${(res.stderr || res.error?.message || "").slice(-500)}`);
  }
  return JSON.parse(res.stdout);
}

export function measureDuration(filePath) {
  const info = probeMedia(filePath);
  const dur = Number(info.format?.duration);
  if (!Number.isFinite(dur) || dur <= 0) {
    throw new Error(`Khong do duoc thoi luong hop le cho ${filePath}`);
  }
  return dur;
}

export function measureLoudness(filePath, { targetI = -13.0, targetLra = 7.0, targetTp = -2.0 } = {}) {
  const res = runMedia("ffmpeg", [
    "-i", filePath,
    "-filter:a", `loudnorm=I=${targetI}:LRA=${targetLra}:TP=${targetTp}:print_format=json`,
    "-vn", "-sn", "-dn",
    "-f", "null",
    "-",
  ]);
  const combined = (res.stderr || "") + "\n" + (res.stdout || "");
  const matches = combined.match(/\{\s*"input_i"[\s\S]*?\}/g);
  if (!matches || matches.length === 0) {
    throw new Error(`Khong doc duoc chi so EBU R128 tu ffmpeg cho ${filePath}`);
  }
  const raw = JSON.parse(matches[matches.length - 1]);
  return {
    integratedLufs: parseFfmpegNumber(raw.input_i),
    rangeLu: parseFfmpegNumber(raw.input_lra),
    truePeakDbfs: parseFfmpegNumber(raw.input_tp),
    threshold: parseFfmpegNumber(raw.input_thresh),
    targetOffset: parseFfmpegNumber(raw.target_offset),
    raw,
  };
}

export function detectFreezes(filePath, maxFreezeSec = 3.0) {
  const res = runMedia("ffmpeg", [
    "-i", filePath,
    "-vf", `freezedetect=n=-60dB:d=${maxFreezeSec}`,
    "-an", "-sn", "-dn",
    "-f", "null",
    "-",
  ]);
  if (res.status !== 0) {
    throw new Error(`freezedetect loi: ${(res.stderr || "").slice(-400)}`);
  }
  const stderr = res.stderr || "";
  const starts = [...stderr.matchAll(/lavfi\.freezedetect\.freeze_start:\s*([0-9.]+)/g)].map((m) => Number(m[1]));
  const durations = [...stderr.matchAll(/lavfi\.freezedetect\.freeze_duration:\s*([0-9.]+)/g)].map((m) => Number(m[1]));
  return { count: starts.length, starts, durations };
}

export function detectBlackFrames(filePath, maxBlackSec = 1.5) {
  const res = runMedia("ffmpeg", [
    "-i", filePath,
    "-vf", `blackdetect=d=${maxBlackSec}:pic_th=0.98:pix_th=0.10`,
    "-an", "-sn", "-dn",
    "-f", "null",
    "-",
  ]);
  if (res.status !== 0) {
    throw new Error(`blackdetect loi: ${(res.stderr || "").slice(-400)}`);
  }
  const stderr = res.stderr || "";
  const events = [...stderr.matchAll(/black_start:\s*([0-9.]+)\s+black_end:\s*([0-9.]+)\s+black_duration:\s*([0-9.]+)/g)].map((m) => ({
    start: Number(m[1]),
    end: Number(m[2]),
    duration: Number(m[3]),
  }));
  return { count: events.length, events };
}

export function decodeBitstream(filePath) {
  const res = runMedia("ffmpeg", [
    "-v", "error",
    "-i", filePath,
    "-f", "null",
    "-",
  ]);
  const errors = (res.stderr || "").trim();
  return {
    success: res.status === 0 && errors.length === 0,
    errors,
  };
}

export function detectSilences(filePath, { noiseDb = -30, minDurSec = 0.45, padSec = 0.12 } = {}) {
  const durationSec = measureDuration(filePath);
  const res = runMedia("ffmpeg", [
    "-i", filePath,
    "-af", `silencedetect=noise=${noiseDb}dB:d=${minDurSec}`,
    "-vn", "-sn", "-dn",
    "-f", "null",
    "-",
  ]);
  if (res.status !== 0) {
    throw new Error(`silencedetect loi: ${(res.stderr || "").slice(-400)}`);
  }

  const stderr = res.stderr || "";
  const silences = [];
  let openStart = null;
  for (const line of stderr.split(/\r?\n/)) {
    const startMatch = line.match(/silence_start:\s*([0-9.]+)/);
    if (startMatch) {
      openStart = Number(startMatch[1]);
      continue;
    }
    const endMatch = line.match(/silence_end:\s*([0-9.]+)\s*\|\s*silence_duration:\s*([0-9.]+)/);
    if (endMatch) {
      const start = openStart != null ? openStart : Math.max(0, Number(endMatch[1]) - Number(endMatch[2]));
      const end = Math.min(durationSec, Number(endMatch[1]));
      silences.push({
        start: +start.toFixed(3),
        end: +end.toFixed(3),
        duration: +(end - start).toFixed(3),
      });
      openStart = null;
    }
  }
  if (openStart != null && durationSec - openStart >= minDurSec) {
    silences.push({
      start: +openStart.toFixed(3),
      end: +durationSec.toFixed(3),
      duration: +(durationSec - openStart).toFixed(3),
    });
  }

  // Build speech keep-segments by inverting silences and applying padding
  const rawKeep = [];
  let cursor = 0;
  for (const s of silences) {
    if (s.start > cursor) {
      rawKeep.push({ start: cursor, end: s.start });
    }
    cursor = Math.max(cursor, s.end);
  }
  if (cursor < durationSec) {
    rawKeep.push({ start: cursor, end: durationSec });
  }

  const keepSegments = [];
  for (const seg of rawKeep) {
    const s = Math.max(0, seg.start - padSec);
    const e = Math.min(durationSec, seg.end + padSec);
    if (e - s < 0.05) continue;
    const prev = keepSegments[keepSegments.length - 1];
    if (prev && s <= prev.end + 0.02) {
      prev.end = +Math.max(prev.end, e).toFixed(3);
      prev.duration = +(prev.end - prev.start).toFixed(3);
    } else {
      keepSegments.push({
        start: +s.toFixed(3),
        end: +e.toFixed(3),
        duration: +(e - s).toFixed(3),
      });
    }
  }

  const keptDurationSec = +keepSegments.reduce((acc, s) => acc + s.duration, 0).toFixed(3);
  return {
    durationSec: +durationSec.toFixed(3),
    noiseDb,
    minDurSec,
    padSec,
    silences,
    keepSegments,
    keptDurationSec,
  };
}
