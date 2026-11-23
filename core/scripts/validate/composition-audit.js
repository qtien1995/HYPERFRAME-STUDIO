import fs from "node:fs";
import path from "node:path";
import { loadProjectConfig } from "../factory/project-config.js";

const REQUIRED_TEXT_MIN_PX = 28; // HyperFrames v0.9.15 craft typeFloorFraction (0.026 * 1080)
const BANNED_EASE_RE = /^['"]?(power1(\.(in|out|inOut))?|linear|none)['"]?$/;

function stripCommentsAndStringsForBalancedScan(code, i) {
  const ch = code[i];
  if (ch === "'" || ch === '"' || ch === "`") {
    const q = ch;
    i++;
    while (i < code.length) {
      if (code[i] === "\\") { i += 2; continue; }
      if (code[i] === q) return i + 1;
      i++;
    }
    return i;
  }
  if (ch === "/" && code[i + 1] === "/") {
    const nl = code.indexOf("\n", i + 2);
    return nl < 0 ? code.length : nl + 1;
  }
  if (ch === "/" && code[i + 1] === "*") {
    const end = code.indexOf("*/", i + 2);
    return end < 0 ? code.length : end + 2;
  }
  return i + 1;
}

/** Extract top-level comma-separated arguments inside call starting at open paren index. */
function parseCallArgs(code, openParenIdx) {
  const args = [];
  let depth = 1;
  let argStart = openParenIdx + 1;
  let i = openParenIdx + 1;
  while (i < code.length && depth > 0) {
    const ch = code[i];
    if (ch === "'" || ch === '"' || ch === "`" || (ch === "/" && (code[i + 1] === "/" || code[i + 1] === "*"))) {
      i = stripCommentsAndStringsForBalancedScan(code, i);
      continue;
    }
    if (ch === "(" || ch === "{" || ch === "[") depth++;
    else if (ch === ")" || ch === "}" || ch === "]") {
      depth--;
      if (depth === 0) {
        args.push(code.slice(argStart, i).trim());
        return args;
      }
    } else if (ch === "," && depth === 1) {
      args.push(code.slice(argStart, i).trim());
      argStart = i + 1;
    }
    i++;
  }
  return args;
}

function extractCssVarBlock(text) {
  const vars = {};
  const match = text.match(/:root\s*\{([\s\S]*?)\}/);
  if (!match) return vars;
  for (const m of match[1].matchAll(/(--[a-zA-Z0-9_-]+)\s*:\s*([^;]+);/g)) {
    vars[m[1].trim()] = m[2].replace(/\/\*[\s\S]*?\*\//g, "").trim();
  }
  return vars;
}

function parseColor(raw, cssVars = {}, depth = 0) {
  if (!raw || depth > 4) return null;
  const val = raw.trim().replace(/!important/i, "").trim();
  const varMatch = val.match(/^var\(\s*(--[a-zA-Z0-9_-]+)(?:\s*,\s*([^)]+))?\s*\)$/);
  if (varMatch) {
    const resolved = cssVars[varMatch[1]] ?? varMatch[2];
    return resolved ? parseColor(resolved, cssVars, depth + 1) : null;
  }
  if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(val)) {
    let hex = val.slice(1);
    if (hex.length === 3) hex = hex.split("").map(c => c + c).join("");
    return {
      r: parseInt(hex.slice(0, 2), 16),
      g: parseInt(hex.slice(2, 4), 16),
      b: parseInt(hex.slice(4, 6), 16),
      a: 1
    };
  }
  const rgbaMatch = val.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)$/i);
  if (rgbaMatch) {
    return {
      r: Math.min(255, Math.max(0, Number(rgbaMatch[1]))),
      g: Math.min(255, Math.max(0, Number(rgbaMatch[2]))),
      b: Math.min(255, Math.max(0, Number(rgbaMatch[3]))),
      a: rgbaMatch[4] === undefined ? 1 : Math.min(1, Math.max(0, Number(rgbaMatch[4])))
    };
  }
  return null;
}

function compositeOver(fg, bg) {
  const a = fg.a ?? 1;
  return {
    r: fg.r * a + bg.r * (1 - a),
    g: fg.g * a + bg.g * (1 - a),
    b: fg.b * a + bg.b * (1 - a)
  };
}

function relativeLuminance({ r, g, b }) {
  const toLinear = v => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrastRatio(fg, bg) {
  const fgRgb = compositeOver(fg, bg);
  const l1 = relativeLuminance(fgRgb);
  const l2 = relativeLuminance(bg);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

function parseBackgroundColor(body, cssVars, fallbackBg) {
  const bgMatch = body.match(/(?:^|;)\s*background(?:-color)?\s*:\s*([^;]+)/i);
  if (!bgMatch) return null;
  const rawBg = bgMatch[1].trim();
  if (/^(none|transparent|inherit|initial|unset)$/i.test(rawBg) || /gradient\(/i.test(rawBg)) return null;
  // Support shorthand like `background: #060a10` or `background: rgba(6, 10, 16, 0.9)`
  const tokenMatch = rawBg.match(/^(var\([^)]+\)|#[0-9a-f]{3,6}|rgba?\([^)]+\))/i);
  if (!tokenMatch) return null;
  const parsed = parseColor(tokenMatch[1], cssVars);
  if (!parsed) return null;
  if (parsed.a < 1 && fallbackBg) {
    const comp = compositeOver(parsed, fallbackBg);
    return { ...comp, a: 1 };
  }
  return parsed;
}

function selectorHasLayoutIgnore(selector, docHtml) {
  const tokens = selector.trim().split(/[\s>+~,]+/).filter(Boolean);
  const last = tokens[tokens.length - 1] || "";
  const idMatch = last.match(/#([a-zA-Z0-9_-]+)/);
  if (idMatch) {
    const re = new RegExp(`<[^>]+\\bid=["']${idMatch[1]}["'][^>]*>`, "gi");
    const tags = [...docHtml.matchAll(re)].map(m => m[0]);
    return tags.length > 0 && tags.every(t => /\bdata-layout-ignore\b/i.test(t));
  }
  const classMatches = [...last.matchAll(/\.([a-zA-Z0-9_-]+)/g)].map(m => m[1]);
  if (classMatches.length > 0) {
    const cls = classMatches[classMatches.length - 1];
    const re = new RegExp(`<[^>]+\\bclass=["'][^"']*\\b${cls}\\b[^"']*["'][^>]*>`, "gi");
    const tags = [...docHtml.matchAll(re)].map(m => m[0]);
    return tags.length > 0 && tags.every(t => /\bdata-layout-ignore\b/i.test(t));
  }
  return false;
}

function extractSubCompositionRefs(indexHtml) {
  const refs = [];
  const re = /<div\b([^>]*\bdata-composition-src=["']([^"']+)["'][^>]*)>/gi;
  let m;
  while ((m = re.exec(indexHtml)) !== null) {
    const attrs = m[1];
    const src = m[2];
    const idMatch = attrs.match(/\bid=["']([^"']+)["']/i);
    const isCaption = /data-track-kind=["']captions["']/i.test(attrs) || /(?:^|\/)captions\.html$/i.test(src);
    refs.push({
      id: idMatch ? idMatch[1] : src,
      src,
      attrs,
      isCaption
    });
  }
  return refs;
}

/** Extract top-level scene HTML chunks from `<div class="clip scene"...>` blocks. */
function extractSceneBlocks(html) {
  const blocks = [];
  const startRe = /<div\b([^>]*\bclass=["'][^"']*\bclip\b[^"']*\bscene\b[^"']*["'][^>]*)>/gi;
  let match;
  while ((match = startRe.exec(html)) !== null) {
    const startIdx = match.index;
    const openEnd = startIdx + match[0].length;
    let depth = 1;
    let pos = openEnd;
    while (pos < html.length && depth > 0) {
      const nextOpen = html.indexOf("<div", pos);
      const nextClose = html.indexOf("</div>", pos);
      if (nextClose < 0) { pos = html.length; break; }
      if (nextOpen >= 0 && nextOpen < nextClose) {
        depth++;
        pos = nextOpen + 4;
      } else {
        depth--;
        pos = nextClose + 6;
      }
    }
    const idMatch = match[1].match(/\bid=["']([^"']+)["']/i);
    blocks.push({
      id: idMatch ? idMatch[1] : `scene_${blocks.length + 1}`,
      openAttrs: match[1],
      html: html.slice(startIdx, pos)
    });
  }
  return blocks;
}

function stripTagsAndScripts(html) {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeText(str) {
  return String(str || "").toLowerCase().normalize("NFC").replace(/\s+/g, " ").trim();
}

function auditGsapCalls(code, label, errors, { isModular = false } = {}) {
  if (!code) return;
  if (/repeat\s*:\s*(-1|Infinity)\b/.test(code)) {
    errors.push({
      code: "NON_DETERMINISTIC_REPEAT",
      message: `${label} chứa 'repeat: -1' hoặc 'repeat: Infinity' — phá cơ chế render tất định. Hãy dùng 'Math.max(0, Math.floor(TOTAL / cyc) - 1)'.`
    });
  }

  let hasInvalidPower1 = false;
  const callRe = /\b(?:tl|gsap)\.(to|from|fromTo)\s*\(/g;
  let match;
  while ((match = callRe.exec(code)) !== null) {
    const method = match[1];
    const openParen = code.indexOf("(", match.index);
    const args = parseCallArgs(code, openParen);
    const targetArg = args[0] || "";
    const varsArg = method === "fromTo" ? args[2] : args[1];
    if (!varsArg || !varsArg.startsWith("{")) continue;

    const easeMatch = varsArg.match(/\bease\s*:\s*([^,}]+)/);
    const isAmbientOrSimTarget =
      /dust|mote|loop|ambient|shimmer|pulse|orbit|wave|progress|\bsim\b/i.test(targetArg) ||
      /repeat\s*:|onUpdate\s*:|\bt\s*:\s*DUR\b/.test(varsArg);
    const isPureOpacityFade =
      isModular &&
      /\bopacity\s*:/.test(varsArg) &&
      !/\b(x|y|scale|scaleX|scaleY|rotation|rotate|width|height)\s*:/.test(varsArg);

    if (!easeMatch) {
      // Allow immediate 0-duration snap tweens, ambient/sim targets, or pure opacity crossfades in modular mode
      const zeroDur = /\bduration\s*:\s*0(?:\.0+)?\b/.test(varsArg);
      if (!zeroDur && !isAmbientOrSimTarget && !isPureOpacityFade) {
        errors.push({
          code: "OMITTED_GSAP_EASE",
          message: `${label}: Lệnh ${method}(${targetArg.slice(0, 40)}) thiếu 'ease:' nên rơi về mặc định 'power1.out'. Bắt buộc khai báo ease vật lý ('back.out(1.7)', 'elastic.out(1, 0.5)', 'power2.inOut', 'expo.out', 'sine.inOut').`
        });
      }
      continue;
    }

    const easeVal = easeMatch[1].trim();
    if (/^['"]?power1\b/i.test(easeVal.replace(/['"]/g, ""))) {
      if (!isAmbientOrSimTarget) {
        hasInvalidPower1 = true;
        errors.push({
          code: "BANNED_GSAP_EASE",
          message: `${label}: Cấm dùng '${easeVal}' trên ${targetArg.slice(0, 40)}. Dùng 'back.out(1.7)', 'elastic.out(1, 0.5)', 'power2.inOut' hoặc 'expo.out'.`
        });
      }
    } else if (BANNED_EASE_RE.test(easeVal) && !isAmbientOrSimTarget) {
      errors.push({
        code: "BANNED_GSAP_EASE",
        message: `${label}: Cấm dùng '${easeVal}' cho chuyển động chính (${targetArg.slice(0, 40)}).`
      });
    }
  }

  // Also catch `ease: 'power1.*'` defined in variable objects outside direct tl.* literals
  if (!isModular && (hasInvalidPower1 || /\bease\s*:\s*['"]power1(?:\.(?:in|out|inOut))?['"]/i.test(code))) {
    if (hasInvalidPower1 || !/progress|sim\b/i.test(code)) {
      errors.push({
        code: "BANNED_GSAP_EASE_LITERAL",
        message: `${label}: Cấm dùng ease 'power1.*' (kể cả trong biến đối tượng). Hãy dùng ease vật lý như 'back.out(1.7)', 'elastic.out(1, 0.5)', 'power2.inOut', 'expo.out'.`
      });
    }
  }
}

function auditContrastAndFonts(html, designMd, errors, warnings, { verifyDesignParity = true } = {}) {
  const htmlVars = extractCssVarBlock(html);
  const rawStyleText = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map(m => m[1]).join("\n");
  const styleText = rawStyleText.replace(/\/\*[\s\S]*?\*\//g, "");

  // Resolve stage background from --bg-stage, or fallback to body/#root CSS background
  let bgStage = parseColor(htmlVars["--bg-stage"], htmlVars);
  if (!bgStage) {
    const stageBgMatch = styleText.match(/(?:html\s*,\s*body|body|#root)\s*\{[^}]*background(?:-color)?\s*:\s*([^;]+)/i);
    if (stageBgMatch) bgStage = parseColor(stageBgMatch[1].trim().split(/\s+/)[0], htmlVars);
  }
  if (!bgStage) bgStage = { r: 18, g: 19, b: 22, a: 1 };

  const bgSurface = parseColor(htmlVars["--bg-surface"], htmlVars) || bgStage;
  const bgHook = parseColor(htmlVars["--bg-hook"], htmlVars);

  // Verify DESIGN.md :root parity when DESIGN.md declares --bg-stage
  if (verifyDesignParity && designMd) {
    const designVars = extractCssVarBlock(designMd);
    if (designVars["--bg-stage"] && htmlVars["--bg-stage"] &&
        designVars["--bg-stage"].toLowerCase() !== htmlVars["--bg-stage"].toLowerCase()) {
      errors.push({
        code: "DESIGN_TOKEN_DRIFT",
        message: `Màu nền '--bg-stage' trong index.html (${htmlVars["--bg-stage"]}) sai khác với DESIGN.md (${designVars["--bg-stage"]}).`
      });
    }
  }

  // Primary ink contrast >= 4.5:1
  if (htmlVars["--ink-primary"]) {
    const ink = parseColor(htmlVars["--ink-primary"], htmlVars);
    if (ink) {
      const ratio = contrastRatio(ink, bgStage);
      if (ratio < 4.5) {
        errors.push({
          code: "WCAG_CONTRAST_PRIMARY",
          message: `Độ tương phản '--ink-primary' trên '--bg-stage' chỉ đạt ${ratio.toFixed(2)}:1 (yêu cầu >= 4.5:1).`
        });
      }
    }
  }

  // Secondary ink contrast >= 3.0:1
  if (htmlVars["--ink-secondary"]) {
    const ink2 = parseColor(htmlVars["--ink-secondary"], htmlVars);
    if (ink2) {
      const ratio = contrastRatio(ink2, bgStage);
      if (ratio < 3.0) {
        errors.push({
          code: "WCAG_CONTRAST_SECONDARY",
          message: `Độ tương phản '--ink-secondary' trên '--bg-stage' chỉ đạt ${ratio.toFixed(2)}:1 (yêu cầu >= 3.0:1).`
        });
      }
    }
  }

  // Scan CSS rules for readable text color/font-size violations
  const cssRuleRe = /([^{}]+)\{([^{}]+)\}/g;
  let ruleMatch;
  while ((ruleMatch = cssRuleRe.exec(styleText)) !== null) {
    const selector = ruleMatch[1].trim();
    const body = ruleMatch[2];
    if (/^(:root|@font-face|@keyframes|\*|html\b|body\b)/.test(selector)) continue;
    const isDecorative = /ghost|watermark|skeleton|grid|mote|dust|line|tick|bg-decor|dim-bar|eyebrow|credit|source-note|tag-us|tag-vn|pin-sub|static-dates|stat-sub|ledger-head|stamp-kicker|blueprint-ref|archival-ref/i.test(selector);
    const hasIgnoreAttr = selectorHasLayoutIgnore(selector, html);

    const colorMatch = body.match(/(?:^|;)\s*color\s*:\s*([^;]+)/i);
    if (colorMatch && !isDecorative) {
      const rawColor = colorMatch[1].trim();
      const fg = parseColor(rawColor, htmlVars);
      if (fg) {
        const localBg = parseBackgroundColor(body, htmlVars, bgStage);
        const isSubtitleDim = /\.sub-line/.test(selector);
        if (!isSubtitleDim) {
          if (localBg) {
            const ratio = contrastRatio(fg, localBg);
            if (ratio < 3.0) {
              errors.push({
                code: "WCAG_CONTRAST_SELECTOR",
                message: `Selector '${selector}' dùng màu '${rawColor}' trên nền cục bộ chỉ đạt ${ratio.toFixed(2)}:1 (< 3.0:1).`
              });
            }
          } else {
            const bgCandidates = [bgStage, bgSurface, bgHook].filter(Boolean);
            const maxRatio = Math.max(...bgCandidates.map(bg => contrastRatio(fg, bg)));
            const isDimColor = fg.a < 0.65 || /--ink-dim/i.test(rawColor);
            const isLikelyNestedOnDarkContainer =
              !isDimColor &&
              ((relativeLuminance(fg) > 0.55 && relativeLuminance(bgStage) > 0.55) ||
               /--ink-hook|--accent-/i.test(rawColor));
            if (maxRatio < 3.0 && (isDimColor || !isLikelyNestedOnDarkContainer)) {
              errors.push({
                code: "WCAG_CONTRAST_SELECTOR",
                message: `Selector '${selector}' dùng màu '${rawColor}' chỉ đạt độ tương phản ${maxRatio.toFixed(2)}:1 (< 3.0:1). Cấm dùng rgba mờ / --ink-dim cho chữ đọc được.`
              });
            }
          }
        }
      }
    }

    const fontMatch = body.match(/(?:^|;)\s*font-size\s*:\s*(\d+(?:\.\d+)?)px/i);
    if (fontMatch && !isDecorative && !hasIgnoreAttr && !/\.mote\b/.test(selector)) {
      const px = Number(fontMatch[1]);
      if (px > 0 && px < REQUIRED_TEXT_MIN_PX) {
        errors.push({
          code: "TEXT_BELOW_FLOOR_CSS",
          message: `CSS '${selector}' dùng font-size ${px}px (< ${REQUIRED_TEXT_MIN_PX}px sàn HyperFrames cho cạnh ngắn 1080px). Hãy tăng tối thiểu 28px.`
        });
      }
    }
  }

  // Inline rgba(..., <0.45) text colors inside HTML scene markup
  for (const m of html.matchAll(/style=["'][^"']*color\s*:\s*(rgba\([^)]+\)|var\(--ink-dim\))[^"']*["']/gi)) {
    const rawVal = m[1];
    const fg = parseColor(rawVal, htmlVars);
    if (fg) {
      const bgCandidates = [bgStage, bgSurface, bgHook].filter(Boolean);
      const maxRatio = Math.max(...bgCandidates.map(bg => contrastRatio(fg, bg)));
      if (maxRatio < 3.0) {
        errors.push({
          code: "WCAG_CONTRAST_INLINE",
          message: `Inline style dùng 'color: ${rawVal}' có độ tương phản ${maxRatio.toFixed(2)}:1 (< 3.0:1).`
        });
      }
    }
  }
}

function auditFactCheckDrift(scenes, scriptMd, errors) {
  if (!scriptMd) return;
  const scriptNorm = normalizeText(scriptMd);
  const visualText = scenes.map(s => stripTagsAndScripts(s.html)).join(" \n ");

  // Check legal articles ("Điều 144", "Khoản 2", etc.) — use Unicode letter/number boundaries (not ASCII \b)
  for (const m of visualText.matchAll(/(?:^|[^\p{L}\p{N}])(Điều|Khoản)\s+(\d+)/giu)) {
    const citation = `${m[1]} ${m[2]}`;
    const numPattern = new RegExp(`(?:^|[^\\p{L}\\p{N}])${m[1]}\\s*${m[2]}(?:$|[^\\p{L}\\p{N}])`, "iu");
    // Also tolerate range syntax in script.md such as "Điều 91, 92, 93" / "Điều 91–93"
    const isRangeCovered = (() => {
      if (numPattern.test(scriptNorm)) return true;
      if (/^điều$/i.test(m[1])) {
        const num = Number(m[2]);
        for (const rm of scriptNorm.matchAll(/điều\s+(\d+)\s*[,–\-và ]+(?:(\d+)\s*[,–\-và ]*)?(\d+)/giu)) {
          const vals = [rm[1], rm[2], rm[3]].filter(Boolean).map(Number);
          if (vals.includes(num)) return true;
          if (vals.length >= 2 && num >= Math.min(...vals) && num <= Math.max(...vals)) return true;
        }
      }
      return false;
    })();
    if (!isRangeCovered) {
      errors.push({
        code: "FACT_CHECK_LEGAL_DRIFT",
        message: `Chữ trên khung hình ghi '${citation}' nhưng hoàn toàn KHÔNG có trong script.md — nguy cơ model tự bịa dẫn chứng pháp lý!`
      });
    }
  }

  // Check explicit percentages shown on visuals (ignoring generic SVG width/height percentages)
  for (const m of visualText.matchAll(/\b(\d+(?:[.,]\d+)?)\s*%/g)) {
    const pct = m[1].replace(",", ".");
    const rawPct = m[1];
    if (pct === "100" && /một trăm phần trăm|100%/i.test(scriptNorm)) continue;
    const hasInScript = scriptNorm.includes(`${rawPct}%`) || scriptNorm.includes(`${pct}%`) || scriptNorm.includes(`${rawPct} %`);
    if (!hasInScript) {
      errors.push({
        code: "FACT_CHECK_PERCENT_DRIFT",
        message: `Chữ trên khung hình hiển thị '${rawPct}%' nhưng số liệu này KHÔNG có trong script.md — nguy cơ tự suy diễn số liệu!`
      });
    }
  }
}

/**
 * Run deterministic code, design-token, anti-slop, contrast, and fact-check audit.
 * Returns `{ passed, errors, warnings, metrics }`.
 */
export function auditProjectComposition(projectId, projectRoot) {
  const errors = [];
  const warnings = [];
  const metrics = {};

  const compilerPath = path.join(projectRoot, "build-index.cjs");
  const htmlPath = path.join(projectRoot, "index.html");
  const scriptPath = path.join(projectRoot, "script.md");
  const designPath = path.join(projectRoot, "DESIGN.md");
  const compDir = path.join(projectRoot, "compositions");

  if (!fs.existsSync(htmlPath)) {
    errors.push({ code: "MISSING_BUILD_ARTIFACTS", message: "Thiếu index.html." });
    return { passed: false, errors, warnings, metrics };
  }

  const html = fs.readFileSync(htmlPath, "utf8");
  const isModular = fs.existsSync(compDir) && /data-composition-src=["']compositions\//i.test(html);
  metrics.architecture = isModular ? "modular-subcompositions" : "compiler-build-index";

  if (!isModular && !fs.existsSync(compilerPath)) {
    errors.push({ code: "MISSING_BUILD_ARTIFACTS", message: "Thiếu build-index.cjs cho dự án compiler." });
    return { passed: false, errors, warnings, metrics };
  }

  const compilerCode = fs.existsSync(compilerPath) ? fs.readFileSync(compilerPath, "utf8") : "";
  const scriptMd = fs.existsSync(scriptPath) ? fs.readFileSync(scriptPath, "utf8") : "";
  const designMd = fs.existsSync(designPath) ? fs.readFileSync(designPath, "utf8") : "";
  const cfg = loadProjectConfig(projectId);

  let scenes = [];
  const subDocs = [];
  if (isModular) {
    const refs = extractSubCompositionRefs(html);
    for (const ref of refs) {
      const subPath = path.resolve(projectRoot, ref.src);
      if (!fs.existsSync(subPath)) {
        errors.push({ code: "MISSING_SUBCOMPOSITION", message: `Không tìm thấy sub-composition '${ref.src}'.` });
        continue;
      }
      const subHtml = fs.readFileSync(subPath, "utf8");
      subDocs.push({ ...ref, html: subHtml });
      if (!ref.isCaption) {
        scenes.push({ id: ref.id, openAttrs: ref.attrs, html: subHtml });
      }
    }
  } else {
    scenes = extractSceneBlocks(html);
  }
  const combinedHtml = [html, ...subDocs.map(d => d.html)].join("\n");

  // 1. Placeholders / TODO / truncated code
  if (/\/\/\s*TODO|\/\*\s*TODO|các cảnh sau tương tự|tự viết tiếp|Từ_khóa_cảnh_/i.test(compilerCode + "\n" + combinedHtml)) {
    errors.push({
      code: "PLACEHOLDER_OR_TODO",
      message: "build-index.cjs hoặc HTML còn chứa TODO hoặc placeholder mẫu ('Từ_khóa_cảnh_...')."
    });
  }

  // 2. Forbid data-layout-allow-overlap / data-layout-allow-occlusion on scenes & wraps
  metrics.sceneCount = scenes.length;
  if (scenes.length === 0) {
    errors.push({ code: "NO_SCENES", message: "Không tìm thấy cảnh '.clip.scene' hoặc 'compositions/scene-*.html'." });
  }
  for (const s of scenes) {
    if (/data-layout-allow-(overlap|occlusion)/i.test(s.openAttrs + "\n" + s.html)) {
      errors.push({
        code: "LAYOUT_OCCLUSION_BYPASS",
        message: `Cảnh '${s.id}' dùng 'data-layout-allow-overlap' hoặc 'data-layout-allow-occlusion' để che giấu lỗi đè chữ. Hãy gỡ bỏ và sửa tọa độ layout!`
      });
    }
  }
  if (!isModular && /scenesHTML[\s\S]{0,200}data-layout-allow-(overlap|occlusion)/.test(compilerCode)) {
    errors.push({
      code: "LAYOUT_OCCLUSION_BYPASS_COMPILER",
      message: "build-index.cjs gắn mặc định data-layout-allow-overlap / data-layout-allow-occlusion lên khung cảnh."
    });
  }

  // 3. Anti-Card-Slop & Living Visual Mechanism ratio
  const nonOutroScenes = scenes.filter(s => !/#?o-card|Brand Outro/i.test(s.html) && !(cfg.brand !== "none" && s.id === scenes[scenes.length - 1]?.id));
  const cardScenes = nonOutroScenes.filter(s => /\bcard-box\b|\bbento-card\b|\bstat-card\b/i.test(s.html));
  const visualScenes = nonOutroScenes.filter(s => /<(svg|canvas)\b/i.test(s.html));
  metrics.nonOutroScenes = nonOutroScenes.length;
  metrics.cardScenes = cardScenes.length;
  metrics.visualScenes = visualScenes.length;

  if (nonOutroScenes.length > 0 && cardScenes.length / nonOutroScenes.length > 0.30) {
    errors.push({
      code: "CARD_BOX_SLOP_OVERUSE",
      message: `Lạm dụng thẻ card-box (${cardScenes.length}/${nonOutroScenes.length} cảnh > 30%). Hãy thay bằng cơ chế SVG/Canvas sống trực quan.`
    });
  }
  if (nonOutroScenes.length >= 3 && visualScenes.length < Math.ceil(nonOutroScenes.length * 0.7)) {
    errors.push({
      code: "INSUFFICIENT_LIVING_MECHANISMS",
      message: `Chỉ ${visualScenes.length}/${nonOutroScenes.length} cảnh có đồ họa <svg>/<canvas> (yêu cầu >= 70% cảnh có cơ chế trực quan).`
    });
  }
  if (/ring-progress|donut-gauge|linear-gradient\(\s*135deg\s*,\s*#6366f1\s*,\s*#a855f7/i.test(combinedHtml)) {
    errors.push({
      code: "AI_SLOP_PATTERN",
      message: "Phát hiện pattern AI Slop bị cấm (ring progress / donut gauge / gradient tím hồng 135deg #6366f1 -> #a855f7)."
    });
  }

  // 4. GSAP motion physics, word-sync, and deterministic repeat checks
  const inlineScripts = [...combinedHtml.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)]
    .filter(m => !/gsap\.min\.js|src=["']https?:\/\//i.test(m[0]))
    .map(m => m[1])
    .join("\n");
  auditGsapCalls(inlineScripts, isModular ? "compositions" : "index.html", errors, { isModular });
  if (!isModular) {
    if (!/\banchor\s*\(/.test(compilerCode) && scenes.length >= 2) {
      errors.push({ code: "MISSING_ANCHOR_CALLS", message: "build-index.cjs phải dùng anchor(wordIndex, expectedWord) để khóa mốc cảnh." });
    }
    if (!/\b(?:T|E)\s*\(/.test(compilerCode) && !/W\[[^\]]+\]\.s/.test(compilerCode)) {
      errors.push({ code: "MISSING_WORD_SYNC", message: "build-index.cjs phải đồng bộ GSAP bằng T(wordIndex) / E(wordIndex) từ timing.json." });
    }
  }
  if (/<canvas\b/i.test(combinedHtml) && !/\b(rng|mulberry32|createRng|seededRandom)\s*\(/i.test(inlineScripts + "\n" + compilerCode)) {
    errors.push({ code: "NON_DETERMINISTIC_CANVAS", message: "Canvas procedural phải dùng hàm rng(seed) cố định để đảm bảo seek-safe." });
  }

  // 5. Stage format, #cam variety, #subs contract, local @font-face files, Frame-0
  const rootMatch = html.match(/<div\b[^>]*id=["']root["'][^>]*>/i);
  if (!rootMatch) {
    errors.push({ code: "MISSING_ROOT", message: "Thiếu #root [data-composition-id]." });
  } else {
    const wMatch = rootMatch[0].match(/data-width=["'](\d+)["']/);
    const hMatch = rootMatch[0].match(/data-height=["'](\d+)["']/);
    const w = Number(wMatch?.[1]);
    const h = Number(hMatch?.[1]);
    const validStandardDims =
      (w === 1080 && h === 1920) || (w === 1920 && h === 1080) || (w === 1080 && h === 1080);
    if (cfg.hasInputProps && (!wMatch || !hMatch || w !== cfg.width || h !== cfg.height)) {
      errors.push({
        code: "FORMAT_DIMENSIONS_MISMATCH",
        message: `Khổ hình #root (${wMatch?.[1]}x${hMatch?.[1]}) không khớp inputProps.json (${cfg.width}x${cfg.height} cho format ${cfg.format}).`
      });
    } else if (!cfg.hasInputProps && !validStandardDims) {
      errors.push({
        code: "FORMAT_DIMENSIONS_MISMATCH",
        message: `Khổ hình #root (${wMatch?.[1]}x${hMatch?.[1]}) không thuộc các tỉ lệ chuẩn (1080x1920, 1920x1080, 1080x1080).`
      });
    }
  }

  if (!isModular) {
    if (!/id=["']cam["']/i.test(html)) {
      errors.push({ code: "MISSING_CAMERA_STAGE", message: "Thiếu container '#cam' cho chuyển động máy quay liên tục." });
    } else if (scenes.length >= 3) {
      const cleanScripts = inlineScripts.replace(/\/\/[^\n]*/g, "").replace(/\/\*[\s\S]*?\*\//g, "");
      const camContext = [...cleanScripts.matchAll(/[^\n;{}]*['"]#cam['"][^\n;]*/g)].map(m => m[0]).join("\n") +
        "\n" + ([...cleanScripts.matchAll(/(?:fromVars|toVars)\s*=\s*\{[^}]+\}/g)].map(m => m[0]).join("\n")) +
        "\n" + (/cam\s*===|s\.cam/.test(cleanScripts) ? cleanScripts.slice(Math.max(0, cleanScripts.search(/cam\s*===|s\.cam/) - 200), cleanScripts.search(/cam\s*===|s\.cam/) + 600) : "");
      const camAxes = new Set();
      if (/pan-left|pan-right|\bx\s*:\s*[^0,\s}]+|\by\s*:\s*[^0,\s}]+/.test(camContext)) camAxes.add("pan");
      if (/punch-in|pull-back|\bscale\s*:/.test(camContext)) camAxes.add("zoom");
      if (camAxes.size < 2) {
        errors.push({
          code: "STATIC_CAMERA_MONOTONY",
          message: "Chuyển động máy quay '#cam' đơn điệu (chỉ có zoom 1 chiều). Hãy dùng đa hướng (punch-in, pull-back, pan-left, pan-right, breathe)."
        });
      }
    }

    if (!/id=["']subs["'][^>]*data-track-kind=["']captions["']/i.test(html)) {
      errors.push({
        code: "SUBS_MISSING_TRACK_KIND",
        message: "Khung phụ đề '#subs' bắt buộc gắn 'data-track-kind=\"captions\"' để HyperFrames Craft phân biệt đúng phụ đề và văn bản cảnh."
      });
    }
    if (!/-\s*0?\.04\b/.test(compilerCode + "\n" + inlineScripts)) {
      errors.push({
        code: "SUBTITLE_OVERLAP_RISK",
        message: "Không thấy mốc tắt dòng phụ đề '- 0.04' (W[SUB[li + 1][0]].s - 0.04) chống chồng lấp."
      });
    }
  } else if (/captions/i.test(html) && !/data-track-kind=["']captions["']/i.test(html)) {
    errors.push({
      code: "SUBS_MISSING_TRACK_KIND",
      message: "Sub-composition phụ đề bắt buộc gắn 'data-track-kind=\"captions\"'."
    });
  }

  // Frame-0 Hook check: s1 must NOT start hidden (opacity: 0) at t = 0
  if (/\.scene\s*\{[^}]*opacity\s*:\s*0\b|#s1\s*\{[^}]*opacity\s*:\s*0\b/.test(combinedHtml) ||
      /fromTo\(\s*['"]#s1['"]\s*,\s*\{\s*opacity\s*:\s*0\b/.test(inlineScripts) ||
      /\.from\(\s*['"]#s1['"]\s*,\s*\{\s*opacity\s*:\s*0\b/.test(inlineScripts)) {
    errors.push({
      code: "FRAME_0_BLANK_RISK",
      message: "Cảnh 1 (#s1) bị ẩn opacity: 0 lúc khởi đầu — vi phạm chuẩn Frame-0 Visual Impact."
    });
  }

  // Local font file verification
  for (const m of combinedHtml.matchAll(/@font-face\s*\{[^}]*url\(['"]?([^'")]+)['"]?\)[^}]*\}/gi)) {
    const relFont = m[1].trim();
    if (/^https?:\/\//i.test(relFont)) {
      errors.push({ code: "REMOTE_FONT_URL", message: `Cấm dùng font URL ngoài mạng (${relFont}); phải dùng font cục bộ.` });
    } else if (!relFont.startsWith("data:")) {
      const fontFile = path.resolve(projectRoot, relFont);
      if (!fs.existsSync(fontFile) || fs.statSync(fontFile).size === 0) {
        errors.push({ code: "MISSING_FONT_FILE", message: `Không tìm thấy file font cục bộ: ${relFont}` });
      }
    }
  }

  // 6. WCAG Contrast & Typography floor
  auditContrastAndFonts(html, designMd, errors, warnings, { verifyDesignParity: true });
  for (const sub of subDocs) {
    auditContrastAndFonts(sub.html, designMd, errors, warnings, { verifyDesignParity: false });
  }

  // 7. Legal / numeric Fact-Check Drift
  auditFactCheckDrift(scenes, scriptMd, errors);

  // 8. Brand CTA presence when brand != 'none'
  if (cfg.brand !== "none" && cfg.brandProfile?.cta) {
    const normalizedVisual = normalizeText(stripTagsAndScripts(combinedHtml));
    const keywordMatch = cfg.brandProfile.cta.match(/['"]([^'"]+)['"]/);
    if (keywordMatch && !normalizedVisual.includes(normalizeText(keywordMatch[1]))) {
      errors.push({
        code: "MISSING_BRAND_CTA",
        message: `Dự án dùng brand '${cfg.brand}' nhưng giao diện index.html thiếu từ khóa CTA '${keywordMatch[1]}'.`
      });
    }
  }

  return {
    passed: errors.length === 0,
    errors,
    warnings,
    metrics
  };
}
