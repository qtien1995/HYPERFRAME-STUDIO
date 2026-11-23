import { writeFileSync, readFileSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const FONTS_DIR = join(__dirname, "..", "assets", "fonts");

const CSS_URL = "https://fonts.googleapis.com/css2?family=Roboto+Mono:wght@500;700&display=swap";
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36";

async function main() {
  const res = await fetch(CSS_URL, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`Google Fonts CSS fetch failed: ${res.status}`);
  const cssText = await res.text();

  // Parse blocks annotated by /* vietnamese */ and /* latin */
  const blocks = cssText.split("/*").slice(1);
  const targets = [];
  for (const rawBlock of blocks) {
    const endComment = rawBlock.indexOf("*/");
    if (endComment === -1) continue;
    const subset = rawBlock.slice(0, endComment).trim();
    if (subset !== "vietnamese" && subset !== "latin") continue;
    const body = rawBlock.slice(endComment + 2);
    const wMatch = body.match(/font-weight:\s*(\d+)/);
    const uMatch = body.match(/url\((https:\/\/[^)]+\.woff2)\)/);
    const rMatch = body.match(/unicode-range:\s*([^;]+);/);
    if (!wMatch || !uMatch || !rMatch) continue;
    const weight = wMatch[1];
    if (weight !== "500" && weight !== "700") continue;
    targets.push({
      subset,
      weight,
      url: uMatch[1],
      unicodeRange: rMatch[1].trim(),
      filename: `roboto-mono-${weight}-${subset}.woff2`,
    });
  }

  if (targets.length < 4) {
    throw new Error(`Expected 4 Roboto Mono woff2 faces, found ${targets.length}`);
  }

  let appendedCss = "";
  for (const t of targets) {
    const fRes = await fetch(t.url);
    if (!fRes.ok) throw new Error(`Failed downloading ${t.url}: ${fRes.status}`);
    const buf = Buffer.from(await fRes.arrayBuffer());
    const outPath = join(FONTS_DIR, t.filename);
    writeFileSync(outPath, buf);
    const sz = statSync(outPath).size;
    console.log(`Saved ${t.filename}: ${sz} bytes`);
    if (sz < 5000) throw new Error(`Font file too small: ${t.filename} (${sz} bytes)`);

    appendedCss += `@font-face {\n  font-family: 'Roboto Mono';\n  font-style: normal;\n  font-weight: ${t.weight};\n  font-display: swap;\n  src: url('assets/fonts/${t.filename}') format('woff2');\n  unicode-range: ${t.unicodeRange};\n}\n`;
  }

  const fontsCssPath = join(FONTS_DIR, "fonts.css");
  const existing = readFileSync(fontsCssPath, "utf-8");
  const cleaned = existing.split("/* --- ROBOTO MONO --- */")[0].trimEnd();
  writeFileSync(fontsCssPath, cleaned + "\n/* --- ROBOTO MONO --- */\n" + appendedCss, "utf-8");
  console.log("Updated assets/fonts/fonts.css cleanly.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
