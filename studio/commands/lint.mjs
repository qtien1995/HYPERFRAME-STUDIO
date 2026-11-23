import fs from "node:fs";
import path from "node:path";
import { resolveProjectDir } from "../lib/paths.mjs";
import { loadProjectConfig } from "../lib/config.mjs";

function stripToVisibleText(html) {
  return String(html || "")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeText(str) {
  return String(str || "").toLowerCase().normalize("NFC").replace(/\s+/g, " ").trim();
}

function collectHtmlDocs(projectDir) {
  const docs = [];
  const indexPath = path.join(projectDir, "index.html");
  if (fs.existsSync(indexPath)) {
    docs.push({ file: "index.html", html: fs.readFileSync(indexPath, "utf8") });
  }
  const compDir = path.join(projectDir, "compositions");
  if (fs.existsSync(compDir)) {
    for (const entry of fs.readdirSync(compDir).sort()) {
      if (/\.html?$/i.test(entry)) {
        docs.push({
          file: `compositions/${entry}`,
          html: fs.readFileSync(path.join(compDir, entry), "utf8"),
        });
      }
    }
  }
  return docs;
}

/**
 * Lightweight Content & Brand Policy Guard (NO aesthetic/layout/CSS/easing regexes).
 * Checks:
 * 1. Fact-check (when script.md exists): legal citations ("Điều X", "Khoản Y") & explicit "%" in visible HTML match script.md.
 * 2. Brand CTA Policy (when brand != "none" and brand profile declares forbiddenCtaPatterns).
 */
export function lintProject(idOrPath, { quiet = false } = {}) {
  const projectDir = resolveProjectDir(idOrPath);
  const cfg = loadProjectConfig(projectDir);
  const docs = collectHtmlDocs(projectDir);
  const scriptPath = path.join(projectDir, "script.md");
  const hasScript = fs.existsSync(scriptPath);
  const scriptMd = hasScript ? fs.readFileSync(scriptPath, "utf8") : "";
  const scriptNorm = normalizeText(scriptMd);

  const errors = [];
  const visibleEntries = docs.map((d) => ({ file: d.file, text: stripToVisibleText(d.html) }));

  // 1. Fact-check against script.md
  if (hasScript) {
    for (const entry of visibleEntries) {
      for (const m of entry.text.matchAll(/(?:^|[^\p{L}\p{N}])(Điều|Khoản)\s+(\d+)/giu)) {
        const keyword = m[1];
        const numStr = m[2];
        const numPattern = new RegExp(`(?:^|[^\\p{L}\\p{N}])${keyword}\\s*${numStr}(?:$|[^\\p{L}\\p{N}])`, "iu");
        let covered = numPattern.test(scriptNorm);

        if (!covered && /^điều$/i.test(keyword)) {
          const num = Number(numStr);
          for (const rm of scriptNorm.matchAll(/điều\s+(\d+)\s*[,–\-và ]+(?:(\d+)\s*[,–\-và ]*)?(\d+)/giu)) {
            const vals = [rm[1], rm[2], rm[3]].filter(Boolean).map(Number);
            if (vals.includes(num) || (vals.length >= 2 && num >= Math.min(...vals) && num <= Math.max(...vals))) {
              covered = true;
              break;
            }
          }
        }

        if (!covered) {
          errors.push({
            code: "FACT_CHECK_LEGAL_DRIFT",
            file: entry.file,
            message: `${entry.file} hien thi '${keyword} ${numStr}' nhung khong co trong script.md.`,
          });
        }
      }

      for (const m of entry.text.matchAll(/\b(\d+(?:[.,]\d+)?)\s*%/g)) {
        const rawPct = m[1];
        const dotPct = rawPct.replace(",", ".");
        if (dotPct === "100" && /một trăm phần trăm|100\s*%/i.test(scriptNorm)) continue;
        const covered =
          scriptNorm.includes(`${rawPct}%`) ||
          scriptNorm.includes(`${dotPct}%`) ||
          scriptNorm.includes(`${rawPct} %`) ||
          scriptNorm.includes(`${dotPct} %`);
        if (!covered) {
          errors.push({
            code: "FACT_CHECK_PERCENT_DRIFT",
            file: entry.file,
            message: `${entry.file} hien thi '${rawPct}%' nhung so lieu nay khong co trong script.md.`,
          });
        }
      }
    }
  }

  // 2. Brand Policy Guard (forbiddenCtaPatterns)
  const forbidden = Array.isArray(cfg.brandProfile?.forbiddenCtaPatterns)
    ? cfg.brandProfile.forbiddenCtaPatterns
    : [];
  const checkedBrand = cfg.brand !== "none" && forbidden.length > 0;

  if (checkedBrand) {
    const targets = [
      ...(hasScript ? [{ file: "script.md", text: scriptMd }] : []),
      ...visibleEntries,
    ];
    for (const target of targets) {
      for (const pattern of forbidden) {
        if (new RegExp(pattern, "iu").test(target.text)) {
          errors.push({
            code: "BRAND_FORBIDDEN_CTA",
            file: target.file,
            message: `${target.file} chua CTA bi cam boi brand '${cfg.brand}' (pattern: ${pattern}).`,
          });
        }
      }
    }
  }

  const passed = errors.length === 0;
  if (!quiet) {
    if (passed) {
      console.log(`✅ [studio lint] PASS (factCheck=${hasScript}, brandPolicy=${checkedBrand})`);
    } else {
      console.error(`❌ [studio lint] FAIL (${errors.length} loi):`);
      for (const e of errors) console.error(`   - [${e.code}] ${e.message}`);
    }
  }

  return {
    passed,
    errors,
    checked: { factCheck: hasScript, brandPolicy: checkedBrand, filesScanned: docs.length },
  };
}
