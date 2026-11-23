import fs from "node:fs";
import path from "node:path";
import { ASSETS_DIR, BRAND_DIR, resolveProjectDir } from "../lib/paths.mjs";
import { VALID_PROFILES, loadBrandProfile, parseFormat, saveProjectConfig } from "../lib/config.mjs";
import { loadFontsManifest, slugifyFontName, syncProjectFonts } from "./fonts.mjs";

function buildSpecTemplate({ id, title, format, width, height, fps, profile, brand, voice, duration, fontNames }) {
  return `# SPEC — ${title}

- **Project ID**: \`${id}\`
- **Format**: \`${format}\` (${width}×${height} @ ${fps}fps)
- **Audio Profile**: \`${profile}\`
- **Brand**: \`${brand}\`
- **Voice**: \`${voice}\`
- **Fonts**: ${fontNames.join(", ")}
- **Target Duration**: ${duration}s

## 1. Goal & Core Message
- ...

## 2. Visual & Audio Direction
- **Medium**: (Code-Driven Canvas/3D/Shader | Real Footage | AI Hybrid | Kinetic Type | Web Capture)
- **Palette & Typography**: ...
- **Sound Design**: (VO + BGM + SFX / Ducking)

## 3. Shotlist
| Scene | File | Time | Visual & Motion | Audio |
| :--- | :--- | :--- | :--- | :--- |
| \`scene-01\` | \`compositions/scene-01.html\` | \`0.0s - ${duration}.0s\` | ... | ... |
`;
}

function buildIndexHtml({ title, width, height, fps, duration }) {
  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="utf-8" />
  <title>${title}</title>
  <link rel="stylesheet" href="assets/fonts/fonts.css" />
  <script src="assets/vendor/gsap.min.js"></script>
  <style>
    html, body {
      margin: 0;
      padding: 0;
      background: #0b0f17;
      overflow: hidden;
    }
    #root {
      position: relative;
      width: ${width}px;
      height: ${height}px;
      overflow: hidden;
      background: #0b0f17;
    }
  </style>
</head>
<body>
  <div
    id="root"
    data-composition-id="main"
    data-start="0"
    data-duration="${duration}"
    data-width="${width}"
    data-height="${height}"
    data-fps="${fps}"
  >
    <div
      id="scene-01"
      class="clip"
      data-composition-id="scene-01"
      data-composition-src="compositions/scene-01.html"
      data-start="0"
      data-duration="${duration}"
      data-track-index="1"
      data-track-kind="graphics"
      data-width="${width}"
      data-height="${height}"
    ></div>
  </div>
  <script>
    window.__timelines = window.__timelines || {};
    window.__timelines["main"] = gsap.timeline({ paused: true });
  </script>
</body>
</html>
`;
}

function buildStarterSceneHtml({ title, width, height, duration, primaryFont }) {
  const headlineSize = Math.max(44, Math.round(Math.min(width, height) * 0.068));
  const subSize = Math.max(28, Math.round(headlineSize * 0.44));
  const maxContentW = Math.round(width * 0.78);

  return `<template>
  <style>
    #root {
      position: absolute;
      inset: 0;
      background: radial-gradient(circle at 30% 25%, #162238 0%, #0b0f17 70%);
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      font-family: '${primaryFont}', sans-serif;
      color: #f8fafc;
    }
    .stage-box {
      position: relative;
      width: ${width}px;
      height: ${height}px;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }
    .ambient-glow {
      position: absolute;
      width: ${Math.round(width * 0.72)}px;
      height: ${Math.round(height * 0.72)}px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(56, 189, 248, 0.24) 0%, rgba(56, 189, 248, 0) 70%);
      pointer-events: none;
    }
    .stage {
      position: relative;
      z-index: 1;
      width: ${maxContentW}px;
      display: flex;
      flex-direction: column;
      gap: 24px;
    }
    .kicker {
      margin: 0;
      font-size: ${subSize}px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #38bdf8;
    }
    .headline {
      margin: 0;
      font-size: ${headlineSize}px;
      font-weight: 800;
      line-height: 1.12;
      color: #f8fafc;
    }
    .accent-bar {
      width: 320px;
      height: 8px;
      border-radius: 4px;
      background: #38bdf8;
      transform-origin: 0% 50%;
    }
  </style>
  <div id="root" data-composition-id="scene-01" data-width="${width}" data-height="${height}">
    <div id="s1-stage" class="clip" data-start="0" data-duration="${duration}">
      <div class="stage-box">
        <div class="ambient-glow" data-layout-ignore></div>
        <div class="stage">
          <p class="kicker">HYPERFRAME STUDIO V5</p>
          <h1 class="headline">${title}</h1>
          <div class="accent-bar"></div>
        </div>
      </div>
    </div>
  </div>
  <script>
    const tl = gsap.timeline({ paused: true });
    const span = ${Math.max(0.8, duration - 0.15).toFixed(2)};
    tl.fromTo(
      ".ambient-glow",
      { x: -180, y: -90, scale: 0.9 },
      { x: 220, y: 110, scale: 1.18, duration: span, ease: "sine.inOut" },
      0
    );
    tl.fromTo(
      ".stage",
      { y: 14, scale: 0.97 },
      { y: -6, scale: 1.02, duration: span, ease: "power2.out" },
      0
    );
    tl.fromTo(
      ".accent-bar",
      { scaleX: 0.15 },
      { scaleX: 1, duration: Math.max(0.6, span * 0.75), ease: "power3.out" },
      0.08
    );
    window.__timelines = window.__timelines || {};
    window.__timelines["scene-01"] = tl;
  </script>
</template>
`;
}

export async function initProject(idOrPath, opts = {}) {
  const projectDir = resolveProjectDir(idOrPath);
  if (fs.existsSync(path.join(projectDir, "index.html")) && !opts.force) {
    throw new Error(`Du an da ton tai tai ${projectDir}. Dung --force neu muon ghi de.`);
  }

  const id = path.basename(projectDir);
  const title = String(opts.title || id.replace(/[-_]+/g, " ")).trim();
  const fmt = parseFormat(opts.format || "16:9");
  const fps = Number(opts.fps) > 0 ? Number(opts.fps) : 30;
  const duration = Number(opts.duration) > 0 ? Number(opts.duration) : 4;
  const profile = opts.profile || "broadcast";
  if (!VALID_PROFILES.includes(profile)) {
    throw new Error(`Profile khong hop le '${profile}'. Chon: ${VALID_PROFILES.join(", ")}`);
  }

  const brand = String(opts.brand || "none").trim() || "none";
  const brandProfile = loadBrandProfile(brand, { required: brand !== "none" });
  const voice = String(opts.voice || "Hải Đăng").trim();
  const ttsSpeed = Number(opts.speed) > 0 ? Number(opts.speed) : 1.0;

  const fontSlugs = (opts.fonts ? String(opts.fonts).split(",") : ["be-vietnam-pro", "roboto-mono"])
    .map((s) => slugifyFontName(s))
    .filter(Boolean);

  fs.mkdirSync(path.join(projectDir, "compositions"), { recursive: true });
  fs.mkdirSync(path.join(projectDir, "assets", "audio"), { recursive: true });
  fs.mkdirSync(path.join(projectDir, "assets", "media"), { recursive: true });
  fs.mkdirSync(path.join(projectDir, "assets", "vendor"), { recursive: true });

  // Copy GSAP vendor
  const gsapSrc = path.join(ASSETS_DIR, "vendor", "gsap.min.js");
  if (!fs.existsSync(gsapSrc)) throw new Error(`Thieu GSAP vendor tai ${gsapSrc}`);
  fs.copyFileSync(gsapSrc, path.join(projectDir, "assets", "vendor", "gsap.min.js"));

  // Sync fonts
  syncProjectFonts(projectDir, fontSlugs);
  const manifest = loadFontsManifest();
  const primaryFont = manifest.families?.[fontSlugs[0]]?.name || "Be Vietnam Pro";
  const fontNames = fontSlugs.map((s) => manifest.families?.[s]?.name || s);

  // Copy brand logo if configured
  if (brand !== "none" && brandProfile?.logo) {
    const logoSrc = path.resolve(BRAND_DIR, "..", brandProfile.logo);
    if (fs.existsSync(logoSrc)) {
      const brandOutDir = path.join(projectDir, "assets", "branding");
      fs.mkdirSync(brandOutDir, { recursive: true });
      fs.copyFileSync(logoSrc, path.join(brandOutDir, path.basename(logoSrc)));
    }
  }

  saveProjectConfig(projectDir, {
    id,
    title,
    format: fmt.format,
    width: fmt.width,
    height: fmt.height,
    fps,
    profile,
    brand,
    voice,
    ttsSpeed,
    fonts: fontSlugs,
  });

  fs.writeFileSync(
    path.join(projectDir, "SPEC.md"),
    buildSpecTemplate({
      id,
      title,
      format: fmt.format,
      width: fmt.width,
      height: fmt.height,
      fps,
      profile,
      brand,
      voice,
      duration,
      fontNames,
    }),
    "utf8"
  );

  fs.writeFileSync(
    path.join(projectDir, "index.html"),
    buildIndexHtml({ title, width: fmt.width, height: fmt.height, fps, duration }),
    "utf8"
  );

  fs.writeFileSync(
    path.join(projectDir, "compositions", "scene-01.html"),
    buildStarterSceneHtml({ title, width: fmt.width, height: fmt.height, duration, primaryFont }),
    "utf8"
  );

  console.log(`✅ Da khoi tao du an HyperFrames V5: ${projectDir}`);
  console.log(`   Format: ${fmt.format} (${fmt.width}x${fmt.height} @ ${fps}fps) | Profile: ${profile} | Brand: ${brand}`);
  console.log(`   Fonts:  ${fontNames.join(", ")}`);
  return { projectDir, id, ...fmt, fps, profile, brand, fonts: fontSlugs };
}
