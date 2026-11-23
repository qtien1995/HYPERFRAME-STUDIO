import fs from "node:fs";
import path from "node:path";
import { BRAND_DIR } from "./paths.mjs";

export const STANDARD_FORMATS = {
  "16:9": [1920, 1080],
  "9:16": [1080, 1920],
  "1:1": [1080, 1080],
  "4:5": [1080, 1350],
};

export const VALID_PROFILES = ["broadcast", "music", "silent", "footage"];

export function parseFormat(formatInput = "16:9") {
  const raw = String(formatInput || "16:9").trim();
  if (STANDARD_FORMATS[raw]) {
    const [width, height] = STANDARD_FORMATS[raw];
    return { format: raw, width, height };
  }
  const match = raw.match(/^(\d{3,4})\s*[xX×]\s*(\d{3,4})$/);
  if (match) {
    const width = Number(match[1]);
    const height = Number(match[2]);
    if (width >= 160 && width <= 7680 && height >= 160 && height <= 7680) {
      return { format: `${width}x${height}`, width, height };
    }
  }
  throw new Error(
    `Kho hinh khong hop le: "${raw}". Ho tro: ${Object.keys(STANDARD_FORMATS).join(", ")} hoac WxH (vd 1280x720).`
  );
}

export function loadBrandProfile(brandId, { required = false } = {}) {
  const id = String(brandId || "none").trim();
  if (!id || id === "none") return null;
  const profilePath = path.join(BRAND_DIR, id, "profile.json");
  if (!fs.existsSync(profilePath)) {
    if (required) {
      throw new Error(`Khong tim thay ho so thuong hieu '${id}' tai ${profilePath}`);
    }
    return null;
  }
  return JSON.parse(fs.readFileSync(profilePath, "utf8"));
}

export function loadProjectConfig(projectDir) {
  const id = path.basename(projectDir);
  const cfgPath = path.join(projectDir, "project.json");
  let raw = {};
  const hasProjectJson = fs.existsSync(cfgPath);
  if (hasProjectJson) {
    raw = JSON.parse(fs.readFileSync(cfgPath, "utf8"));
  }

  const fmt = raw.width && raw.height
    ? { format: raw.format || `${raw.width}x${raw.height}`, width: Number(raw.width), height: Number(raw.height) }
    : parseFormat(raw.format || "16:9");

  const profile = VALID_PROFILES.includes(raw.profile) ? raw.profile : "broadcast";
  const brand = String(raw.brand || "none").trim() || "none";
  const brandProfile = loadBrandProfile(brand, { required: false });

  return {
    id: raw.id || id,
    title: raw.title || id,
    format: fmt.format,
    width: fmt.width,
    height: fmt.height,
    fps: Number(raw.fps) > 0 ? Number(raw.fps) : 30,
    profile,
    brand,
    brandProfile,
    voice: raw.voice || "Hải Đăng",
    ttsSpeed: Number(raw.ttsSpeed) > 0 ? Number(raw.ttsSpeed) : 1.0,
    fonts: Array.isArray(raw.fonts) && raw.fonts.length > 0 ? raw.fonts : ["be-vietnam-pro", "roboto-mono"],
    hasProjectJson,
  };
}

export function saveProjectConfig(projectDir, config) {
  const cfgPath = path.join(projectDir, "project.json");
  const clean = {
    id: config.id,
    title: config.title,
    format: config.format,
    width: config.width,
    height: config.height,
    fps: config.fps,
    profile: config.profile,
    brand: config.brand || "none",
    voice: config.voice || "Hải Đăng",
    ttsSpeed: config.ttsSpeed ?? 1.0,
    fonts: config.fonts || ["be-vietnam-pro", "roboto-mono"],
  };
  fs.mkdirSync(projectDir, { recursive: true });
  fs.writeFileSync(cfgPath, JSON.stringify(clean, null, 2) + "\n", "utf8");
  return cfgPath;
}
