import fs from "node:fs";
import path from "node:path";
import { resolveProjectDir } from "../lib/paths.mjs";
import { loadProjectConfig } from "../lib/config.mjs";

const SENTENCE_END_RE = /[.!?;:…]$/;
const VALID_STYLES = ["editorial", "karaoke", "karaoke-clean", "minimal"];

export function groupWordsForCaptions(words, { maxWords = 4, pauseBreakSec = 0.15 } = {}) {
  const normalized = (Array.isArray(words) ? words : [])
    .filter((w) => w && String(w.word || w.text || "").trim() && String(w.word || w.text || "").trim() !== "---")
    .map((w) => {
      const start = w.start != null ? Number(w.start) : Number(w.startMs || 0) / 1000;
      const end = w.end != null ? Number(w.end) : start + Number(w.durationMs || 250) / 1000;
      return { text: String(w.word || w.text).trim(), start, end };
    });

  const groups = [];
  let bucket = [];

  const flush = () => {
    if (bucket.length === 0) return;
    const rawStart = bucket[0].start;
    const rawEnd = bucket[bucket.length - 1].end;
    groups.push({
      words: bucket,
      start: +Math.max(0.12, rawStart).toFixed(3),
      end: +Math.max(Math.max(0.12, rawStart) + 0.25, rawEnd).toFixed(3),
    });
    bucket = [];
  };

  for (let i = 0; i < normalized.length; i++) {
    const cur = normalized[i];
    if (bucket.length > 0) {
      const prev = bucket[bucket.length - 1];
      const gap = cur.start - prev.end;
      if (gap >= pauseBreakSec || bucket.length >= maxWords || SENTENCE_END_RE.test(prev.text)) {
        flush();
      }
    }
    bucket.push(cur);
  }
  flush();

  // Guarantee strictly non-overlapping display windows
  for (let i = 0; i < groups.length - 1; i++) {
    const nextStart = groups[i + 1].start;
    if (groups[i].end > nextStart - 0.04) {
      groups[i].end = +Math.max(groups[i].start + 0.16, nextStart - 0.04).toFixed(3);
    }
  }

  return groups;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function renderCaptionsHtml({ groups, width, height, style = "editorial", fontFamily = "Be Vietnam Pro", totalDuration }) {
  const isPortrait = height > width;
  const fontSize = isPortrait ? 44 : 50;
  const bottomPx = isPortrait ? 240 : Math.round(height * 0.085);
  const maxBoxWidth = Math.round(width * 0.84);
  const isKaraoke = style === "karaoke" || style === "karaoke-clean";

  let styleCss;
  if (style === "minimal" || style === "karaoke-clean") {
    styleCss = `.cap-pill {
        display: inline-block;
        max-width: ${maxBoxWidth}px;
        padding: 8px 18px;
        text-shadow: 0 3px 16px rgba(0, 0, 0, 0.95), 0 1px 4px rgba(0, 0, 0, 0.98), 0 0 2px rgba(0, 0, 0, 1);
      }
      .cap-word { display: inline-block; color: #f8fafc; font-weight: 800; margin: 0 5px; }`;
  } else {
    styleCss = `.cap-pill {
        display: inline-block;
        max-width: ${maxBoxWidth}px;
        padding: 14px 28px;
        border-radius: 16px;
        background: rgba(9, 13, 22, 0.82);
        border: 1px solid rgba(255, 255, 255, 0.14);
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45);
      }
      .cap-word { display: inline-block; color: #f1f5f9; font-weight: 800; margin: 0 5px; }`;
  }

  const groupsMarkup = groups
    .map((g, gi) => {
      const spans = g.words
        .map((w, wi) => `<span id="cw-${gi}-${wi}" class="cap-word">${escapeHtml(w.text)}</span>`)
        .join(" ");
      return `    <div id="cg-${gi}" class="cap-group">
      <div class="cap-pill">${spans}</div>
    </div>`;
    })
    .join("\n");

  const animLines = [];
  groups.forEach((g, gi) => {
    const sel = `#cg-${gi}`;
    const groupSpan = Math.max(0.16, +(g.end - g.start).toFixed(3));
    const inGroupDur = +Math.min(0.14, groupSpan * 0.35).toFixed(3);
    const outGroupDur = +Math.min(0.12, groupSpan * 0.3).toFixed(3);
    const fadeOutAt = +Math.max(g.start + inGroupDur + 0.01, g.end - outGroupDur).toFixed(3);

    animLines.push(`  tl.set("${sel}", { visibility: "visible" }, ${g.start});`);
    animLines.push(`  tl.fromTo("${sel}", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: ${inGroupDur}, ease: "power3.out" }, ${g.start});`);
    if (isKaraoke) {
      g.words.forEach((w, wi) => {
        const wSel = `#cw-${gi}-${wi}`;
        const ws = Math.max(g.start, +w.start.toFixed(3));
        const we = Math.min(fadeOutAt, +w.end.toFixed(3));
        if (ws >= fadeOutAt - 0.02) return;
        const wordSpan = Math.max(0.02, +(we - ws).toFixed(3));
        const inDur = +Math.min(0.07, Math.max(0.02, wordSpan * 0.45)).toFixed(3);
        const baseColor = style === "karaoke-clean" ? "#f8fafc" : "#e2e8f0";
        animLines.push(`  tl.fromTo("${wSel}", { color: "${baseColor}", scale: 1 }, { color: "#facc15", scale: 1.12, duration: ${inDur}, ease: "back.out(2.0)" }, ${ws});`);
        const outStart = +Math.max(we, ws + inDur + 0.01).toFixed(3);
        if (fadeOutAt > outStart + 0.02) {
          const outDur = +Math.min(0.07, Math.max(0.02, fadeOutAt - outStart)).toFixed(3);
          animLines.push(`  tl.to("${wSel}", { color: "#f8fafc", scale: 1, duration: ${outDur}, ease: "power2.out" }, ${outStart});`);
        }
      });
    }
    animLines.push(`  tl.to("${sel}", { opacity: 0, duration: ${outGroupDur}, ease: "power2.in" }, ${fadeOutAt});`);
    animLines.push(`  tl.set("${sel}", { opacity: 0, visibility: "hidden" }, ${g.end});`);
  });

  return `<template>
  <style>
    #root {
      position: absolute;
      inset: 0;
      pointer-events: none;
      overflow: visible;
      font-family: '${fontFamily}', sans-serif;
    }
    .cap-layer {
      position: absolute;
      inset: 0;
      overflow: visible;
    }
    .cap-group {
      position: absolute;
      left: 0;
      right: 0;
      bottom: ${bottomPx}px;
      text-align: center;
      font-size: ${fontSize}px;
      line-height: 1.32;
      opacity: 0;
      visibility: hidden;
      overflow: visible;
    }
    ${styleCss}
  </style>
  <div id="root" data-composition-id="captions" data-width="${width}" data-height="${height}" data-duration="${totalDuration}">
    <div id="captions-stage" class="clip cap-layer" data-start="0" data-duration="${totalDuration}">
${groupsMarkup}
    </div>
  </div>
  <script>
    const tl = gsap.timeline({ paused: true });
${animLines.join("\n")}
    window.__timelines = window.__timelines || {};
    window.__timelines["captions"] = tl;
  </script>
</template>
`;
}

function injectCaptionsHost(indexHtml, hostTag) {
  const rootOpen = indexHtml.match(/<div\b[^>]*\bid=["']root["'][^>]*>/i);
  if (!rootOpen) return null;
  let depth = 1;
  let pos = rootOpen.index + rootOpen[0].length;
  const tagRe = /<\/?div\b[^>]*>/gi;
  tagRe.lastIndex = pos;
  let m;
  while ((m = tagRe.exec(indexHtml)) !== null) {
    if (m[0].startsWith("</")) depth--;
    else depth++;
    if (depth === 0) {
      return indexHtml.slice(0, m.index) + hostTag + indexHtml.slice(m.index);
    }
  }
  return null;
}

export function buildCaptions(idOrPath, opts = {}) {
  const projectDir = resolveProjectDir(idOrPath);
  const cfg = loadProjectConfig(projectDir);
  const style = VALID_STYLES.includes(opts.style) ? opts.style : "editorial";
  const isKaraoke = style === "karaoke" || style === "karaoke-clean";
  const maxWords = Number(opts["max-words"] || opts.maxWords) || (isKaraoke ? 3 : 5);

  const timingPath = path.resolve(projectDir, opts.timing || "assets/audio/timing.json");
  if (!fs.existsSync(timingPath)) {
    throw new Error(`Khong tim thay timing.json tai ${timingPath}. Chay 'studio voice' truoc.`);
  }
  const timing = JSON.parse(fs.readFileSync(timingPath, "utf8"));
  const groups = groupWordsForCaptions(timing.words || [], { maxWords });
  if (groups.length === 0) {
    throw new Error(`Khong co tu nao trong ${timingPath} de tao phu de.`);
  }

  const totalDuration = +Math.max(
    Number(timing.durationSec || 0),
    groups[groups.length - 1].end + 0.1
  ).toFixed(3);

  const outPath = path.resolve(projectDir, opts.out || "compositions/captions.html");
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const html = renderCaptionsHtml({
    groups,
    width: cfg.width,
    height: cfg.height,
    style,
    fontFamily: opts.font || "Be Vietnam Pro",
    totalDuration,
  });
  fs.writeFileSync(outPath, html, "utf8");

  if (opts.inject) {
    const indexPath = path.join(projectDir, "index.html");
    if (fs.existsSync(indexPath)) {
      let indexHtml = fs.readFileSync(indexPath, "utf8");
      const relSrc = path.relative(projectDir, outPath).replaceAll("\\", "/");
      if (!indexHtml.includes(relSrc)) {
        const hostTag = `    <div\n      id="captions"\n      class="clip"\n      data-composition-id="captions"\n      data-composition-src="${relSrc}"\n      data-start="0"\n      data-duration="${totalDuration}"\n      data-track-index="90"\n      data-track-kind="captions"\n      data-width="${cfg.width}"\n      data-height="${cfg.height}"\n      style="z-index: 90;"\n    ></div>\n`;
        const injected = injectCaptionsHost(indexHtml, hostTag);
        if (injected) {
          fs.writeFileSync(indexPath, injected, "utf8");
        }
      }
    }
  }

  console.log(`✅ Da sinh phu de (${style}, ${groups.length} cum): ${outPath}`);
  return { outPath, groups, totalDuration, style };
}
