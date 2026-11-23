import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

export const ROOT = process.env.STUDIO_ROOT
  ? path.resolve(process.env.STUDIO_ROOT)
  : path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

export const PROJECTS_DIR = path.join(ROOT, "projects");
export const ASSETS_DIR = path.join(ROOT, "assets");
export const BRAND_DIR = path.join(ROOT, "brand");
export const TOOLS_DIR = path.join(ROOT, "studio", "tools");

const VALID_SLUG_RE = /^[a-zA-Z0-9_][a-zA-Z0-9_-]*$/;

export function isValidProjectSlug(slug) {
  return VALID_SLUG_RE.test(String(slug || ""));
}

/**
 * Resolve a project slug (e.g. "my-video") or explicit path (e.g. "projects/my-video", "/tmp/proj")
 * into an absolute project directory path.
 */
export function resolveProjectDir(idOrPath, { baseProjectsDir = PROJECTS_DIR } = {}) {
  const raw = String(idOrPath || "").trim();
  if (!raw) throw new Error("Thieu ten hoac duong dan du an (--project / <id>).");

  if (path.isAbsolute(raw) || raw.includes("/") || raw.includes("\\") || raw === ".") {
    return path.resolve(process.cwd(), raw);
  }
  if (!isValidProjectSlug(raw)) {
    throw new Error(`Ten du an khong hop le: "${raw}". Chi dung chu, so, '-' hoac '_'.`);
  }
  return path.join(baseProjectsDir, raw);
}

/**
 * Resolve working ffmpeg / ffprobe executable.
 * Tests bundled `.tools/ffmpeg` first, then system PATH; verifies `-version` exits 0
 * so broken bundled binaries (e.g. missing DLLs) are skipped cleanly.
 */
export function resolveMediaBinary(name, { required = true } = {}) {
  const exe = process.platform === "win32" ? `${name}.exe` : name;
  const candidates = [
    path.join(ROOT, ".tools", "ffmpeg", "ffmpeg-9.0.2-full_build", "bin", exe),
    name,
  ];

  for (const candidate of candidates) {
    if (candidate !== name && !fs.existsSync(candidate)) continue;
    try {
      const test = spawnSync(candidate, ["-version"], { encoding: "utf8", timeout: 10000 });
      if (test.status === 0) return candidate;
    } catch {
      // Try next candidate
    }
  }

  if (!required) return null;
  throw new Error(`Khong tim thay '${name}' hoat dong trong .tools/ffmpeg hoac PATH.`);
}

export function getBundledFfmpegBinDir() {
  const bin = resolveMediaBinary("ffmpeg", { required: false });
  if (!bin) return null;
  if (path.isAbsolute(bin)) return path.dirname(bin);
  const locator = process.platform === "win32" ? "where.exe" : "which";
  const res = spawnSync(locator, [bin], { encoding: "utf8", timeout: 5000 });
  if (res.status === 0 && res.stdout) {
    const first = res.stdout.trim().split(/\r?\n/)[0]?.trim();
    if (first && fs.existsSync(first)) return path.dirname(first);
  }
  return null;
}

/**
 * Resolve HyperFrames CLI invocation directly via node_modules ESM entrypoint (Windows-safe).
 */
export function resolveHyperframesCli() {
  const entry = path.join(ROOT, "node_modules", "hyperframes", "bin", "hyperframes.mjs");
  if (fs.existsSync(entry)) {
    return { bin: process.execPath, prefixArgs: [entry], shell: false };
  }
  return { bin: "hyperframes", prefixArgs: [], shell: process.platform === "win32" };
}
