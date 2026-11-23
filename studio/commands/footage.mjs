import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { TOOLS_DIR, getBundledFfmpegBinDir } from "../lib/paths.mjs";
import { detectSilences } from "../lib/media-probe.mjs";

export function runCutout(inputVideo, outputDir, opts = {}) {
  if (!inputVideo || !outputDir) {
    throw new Error("Cu phap: studio cutout <input-video> <output-dir> [--format webm|frames|both] [--ratio 0.4] [--start 0] [--dur <sec>]");
  }
  const absInput = path.resolve(process.cwd(), inputVideo);
  if (!fs.existsSync(absInput)) {
    throw new Error(`Khong tim thay file video dau vao: ${absInput}`);
  }
  const absOut = path.resolve(process.cwd(), outputDir);
  const scriptPath = path.join(TOOLS_DIR, "cutout.py");

  const args = [scriptPath, absInput, absOut];
  if (opts.format) args.push("--format", String(opts.format));
  if (opts.fps != null) args.push("--fps", String(opts.fps));
  if (opts["max-side"] != null || opts.maxSide != null) {
    args.push("--max-side", String(opts["max-side"] ?? opts.maxSide));
  }
  if (opts.ratio != null) args.push("--ratio", String(opts.ratio));
  if (opts.quality != null) args.push("--quality", String(opts.quality));
  if (opts.start != null) args.push("--start", String(opts.start));
  if (opts.dur != null) args.push("--dur", String(opts.dur));
  if (opts.vf) args.push("--vf", String(opts.vf));

  const env = { ...process.env };
  const ffDir = getBundledFfmpegBinDir();
  if (ffDir) {
    env.PATH = `${ffDir}${path.delimiter}${env.PATH || ""}`;
  }

  console.log(`✂️ [Cutout AI] Tach nen video: ${absInput} -> ${absOut}`);
  const res = spawnSync("python", args, { env, stdio: "inherit" });
  if (res.status !== 0) {
    throw new Error(`cutout.py that bai (exit code ${res.status}). Kiem tra 'python' va 'onnxruntime'.`);
  }
  return { input: absInput, outputDir: absOut };
}

export function runSilenceDetect(inputMedia, opts = {}) {
  if (!inputMedia) {
    throw new Error("Cu phap: studio silence <input-media> [--noise -30] [--min-dur 0.45] [--pad 0.12] [--out <json>]");
  }
  const absInput = path.resolve(process.cwd(), inputMedia);
  const noiseRaw = opts.noise != null ? String(opts.noise).replace(/db$/i, "") : "-30";
  const noiseDb = Number(noiseRaw);
  const minDurSec = opts["min-dur"] != null ? Number(opts["min-dur"]) : (opts.minDur != null ? Number(opts.minDur) : 0.45);
  const padSec = opts.pad != null ? Number(opts.pad) : 0.12;

  const result = detectSilences(absInput, { noiseDb, minDurSec, padSec });

  if (opts.out) {
    const outPath = path.resolve(process.cwd(), opts.out);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, JSON.stringify(result, null, 2) + "\n", "utf8");
    console.log(`✅ Da luu ket qua loc khoang lang -> ${outPath}`);
  } else {
    console.log(JSON.stringify(result, null, 2));
  }
  return result;
}
