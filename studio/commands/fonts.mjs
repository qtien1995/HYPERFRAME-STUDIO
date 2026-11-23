import fs from "node:fs";
import path from "node:path";
import { ASSETS_DIR } from "../lib/paths.mjs";

const FONTS_ROOT = path.join(ASSETS_DIR, "fonts");
const MANIFEST_PATH = path.join(FONTS_ROOT, "manifest.json");
const GOOGLE_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36";

export function slugifyFontName(name) {
  return String(name || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function loadFontsManifest() {
  if (!fs.existsSync(MANIFEST_PATH)) {
    return { schemaVersion: "1.0", families: {} };
  }
  return JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8"));
}

export function saveFontsManifest(manifest) {
  fs.mkdirSync(FONTS_ROOT, { recursive: true });
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + "\n", "utf8");
}

/**
 * Generate @font-face CSS where src URLs are relative to `assets/fonts/fonts.css`
 * (e.g. `url('be-vietnam-pro/be-vietnam-pro-600-vietnamese.woff2')`).
 */
export function generateFontsCss(manifest, slugs = null) {
  const keys = slugs && slugs.length > 0 ? slugs : Object.keys(manifest.families || {});
  const sections = [];

  for (const slug of keys) {
    const fam = manifest.families?.[slug];
    if (!fam) {
      throw new Error(`Font '${slug}' chua duoc cai dat trong assets/fonts/manifest.json. Chay 'studio fonts list' de xem.`);
    }
    const lines = [`/* --- ${fam.name} (${fam.category || "sans"}) --- */`];
    for (const face of fam.faces || []) {
      lines.push(
        `@font-face {\n` +
        `  font-family: '${fam.name}';\n` +
        `  font-style: ${face.style || "normal"};\n` +
        `  font-weight: ${face.weight};\n` +
        `  font-display: swap;\n` +
        `  src: url('${slug}/${face.file}') format('woff2');\n` +
        `  unicode-range: ${face.unicodeRange};\n` +
        `}`
      );
    }
    sections.push(lines.join("\n"));
  }

  return sections.join("\n\n") + "\n";
}

export function rebuildSharedFontsCss(manifest = loadFontsManifest()) {
  const css = generateFontsCss(manifest);
  fs.writeFileSync(path.join(FONTS_ROOT, "fonts.css"), css, "utf8");
  return css;
}

export function listFonts({ json = false } = {}) {
  const manifest = loadFontsManifest();
  const families = Object.values(manifest.families || {});
  if (json) {
    console.log(JSON.stringify(manifest, null, 2));
    return manifest;
  }
  console.log(`\n🔤 Kho Font Tieng Viet Cuc Bo (${families.length} ho font):`);
  for (const fam of families) {
    const weights = [...new Set((fam.faces || []).map((f) => f.weight))].join(", ");
    const subsets = [...new Set((fam.faces || []).map((f) => f.subset))].join("+");
    console.log(`  • ${fam.slug.padEnd(18)} | ${fam.name.padEnd(20)} | ${String(fam.category || "sans").padEnd(7)} | wght: ${weights} (${subsets})`);
  }
  console.log("");
  return manifest;
}

function buildGoogleFontsCssUrl(spec) {
  const trimmed = String(spec || "").trim();
  if (!trimmed) throw new Error("Thieu ten font (vd: 'Playfair Display:wght@600;700;800').");
  const colonIdx = trimmed.indexOf(":");
  const familyName = (colonIdx >= 0 ? trimmed.slice(0, colonIdx) : trimmed).trim();
  const axisPart = colonIdx >= 0 ? trimmed.slice(colonIdx) : ":wght@400;600;700";
  const encodedName = encodeURIComponent(familyName).replace(/%20/g, "+");
  return {
    familyName,
    url: `https://fonts.googleapis.com/css2?family=${encodedName}${axisPart}&display=swap`,
  };
}

export async function addFontFamily(spec, { category = "sans", allowLatinOnly = false } = {}) {
  const { familyName, url } = buildGoogleFontsCssUrl(spec);
  const slug = slugifyFontName(familyName);
  const res = await fetch(url, { headers: { "User-Agent": GOOGLE_UA } });
  if (!res.ok) {
    throw new Error(`Google Fonts tra ve loi ${res.status} cho '${spec}' (${url}).`);
  }
  const cssText = await res.text();
  const blocks = cssText.split("/*").slice(1);
  const targets = [];

  for (const rawBlock of blocks) {
    const endComment = rawBlock.indexOf("*/");
    if (endComment < 0) continue;
    const subset = rawBlock.slice(0, endComment).trim().toLowerCase();
    if (subset !== "vietnamese" && subset !== "latin") continue;
    const body = rawBlock.slice(endComment + 2);
    const styleMatch = body.match(/font-style:\s*([^;]+);/i);
    const weightMatch = body.match(/font-weight:\s*(\d+)/i);
    const urlMatch = body.match(/url\((https:\/\/[^)]+\.woff2)\)/i);
    const rangeMatch = body.match(/unicode-range:\s*([^;]+);/i);
    if (!weightMatch || !urlMatch || !rangeMatch) continue;

    const style = styleMatch ? styleMatch[1].trim() : "normal";
    const weight = Number(weightMatch[1]);
    const suffix = style === "italic" ? `${weight}i` : String(weight);
    targets.push({
      subset,
      style,
      weight,
      url: urlMatch[1],
      unicodeRange: rangeMatch[1].trim(),
      file: `${slug}-${suffix}-${subset}.woff2`,
    });
  }

  const hasVietnamese = targets.some((t) => t.subset === "vietnamese");
  if (!hasVietnamese && !allowLatinOnly) {
    throw new Error(
      `Font '${familyName}' khong co subset 'vietnamese' tren Google Fonts (de tranh vo dau tieng Viet). ` +
      `Neu van muon tai latin-only, truyen them --allow-latin-only.`
    );
  }
  if (targets.length === 0) {
    throw new Error(`Khong phan tich duoc file .woff2 nao cho '${spec}'.`);
  }

  const famDir = path.join(FONTS_ROOT, slug);
  fs.mkdirSync(famDir, { recursive: true });

  const faces = [];
  for (const t of targets) {
    const fRes = await fetch(t.url);
    if (!fRes.ok) throw new Error(`Loi tai font ${t.url}: HTTP ${fRes.status}`);
    const buf = Buffer.from(await fRes.arrayBuffer());
    if (buf.length < 2000) throw new Error(`File font tai ve qua nho (${buf.length} bytes): ${t.file}`);
    fs.writeFileSync(path.join(famDir, t.file), buf);
    faces.push({
      weight: t.weight,
      style: t.style,
      subset: t.subset,
      file: t.file,
      unicodeRange: t.unicodeRange,
    });
  }

  const manifest = loadFontsManifest();
  manifest.families[slug] = {
    name: familyName,
    slug,
    category,
    faces,
  };
  saveFontsManifest(manifest);
  rebuildSharedFontsCss(manifest);
  console.log(`✅ Da cai dat font '${familyName}' (${slug}): ${faces.length} file WOFF2 (${hasVietnamese ? "Vietnamese + Latin" : "Latin only"}).`);
  return manifest.families[slug];
}

export function syncProjectFonts(projectDir, requestedSlugs = ["be-vietnam-pro", "roboto-mono"]) {
  const manifest = loadFontsManifest();
  const slugs = (Array.isArray(requestedSlugs) ? requestedSlugs : String(requestedSlugs).split(","))
    .map((s) => slugifyFontName(s))
    .filter(Boolean);

  if (slugs.length === 0) throw new Error("Danh sach font sync khong duoc rong.");

  const destFontsDir = path.join(projectDir, "assets", "fonts");
  fs.mkdirSync(destFontsDir, { recursive: true });

  for (const slug of slugs) {
    const fam = manifest.families?.[slug];
    if (!fam) {
      throw new Error(`Font '${slug}' chua co trong kho. Chay 'npm run studio -- fonts list'.`);
    }
    const srcFamDir = path.join(FONTS_ROOT, slug);
    const destFamDir = path.join(destFontsDir, slug);
    fs.mkdirSync(destFamDir, { recursive: true });
    for (const face of fam.faces || []) {
      const srcFile = path.join(srcFamDir, face.file);
      if (!fs.existsSync(srcFile)) {
        throw new Error(`Thieu file font nguon: ${srcFile}`);
      }
      fs.copyFileSync(srcFile, path.join(destFamDir, face.file));
    }
  }

  const css = generateFontsCss(manifest, slugs);
  fs.writeFileSync(path.join(destFontsDir, "fonts.css"), css, "utf8");
  return { slugs, fontsDir: destFontsDir };
}
