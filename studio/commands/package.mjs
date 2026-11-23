import fs from "node:fs";
import path from "node:path";
import { resolveProjectDir } from "../lib/paths.mjs";
import { loadProjectConfig } from "../lib/config.mjs";
import { measureDuration, runMedia } from "../lib/media-probe.mjs";

function parseChaptersFromIndex(projectDir, durationSec) {
  const indexPath = path.join(projectDir, "index.html");
  if (!fs.existsSync(indexPath)) return [];
  const html = fs.readFileSync(indexPath, "utf8");
  const chapters = [];
  const re = /<div\b([^>]*\bdata-composition-src=["']([^"']+)["'][^>]*)>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    const attrs = m[1];
    const src = m[2];
    if (/data-track-kind=["']captions["']/i.test(attrs)) continue;
    const id = attrs.match(/\bid=["']([^"']+)["']/i)?.[1] || path.basename(src, ".html");
    const startSec = Number(attrs.match(/\bdata-start=["']([^"']+)["']/i)?.[1] || 0);
    const durRaw = attrs.match(/\bdata-duration=["']([^"']+)["']/i)?.[1];
    const duration = durRaw != null ? Number(durRaw) : Math.max(0.5, durationSec - startSec);
    chapters.push({
      id,
      src,
      startSec: +startSec.toFixed(3),
      durationSec: +duration.toFixed(3),
    });
  }
  return chapters.sort((a, b) => a.startSec - b.startSec);
}

function extractThumbnail(videoFile, atSec, outJpg) {
  const res = runMedia("ffmpeg", [
    "-y",
    "-ss", String(atSec),
    "-i", videoFile,
    "-vframes", "1",
    "-q:v", "2",
    outJpg,
  ], 30000);
  if (res.status !== 0 || !fs.existsSync(outJpg)) {
    throw new Error(`Khong trich duoc thumbnail tai ${atSec}s: ${(res.stderr || "").slice(-300)}`);
  }
}

export function packageProject(idOrPath, opts = {}) {
  const projectDir = resolveProjectDir(idOrPath);
  const cfg = loadProjectConfig(projectDir);
  const targetVideo = path.resolve(projectDir, opts.target || path.join("output", "final.mp4"));
  if (!fs.existsSync(targetVideo)) {
    throw new Error(`Khong tim thay video de dong goi: ${targetVideo}`);
  }

  const durationSec = measureDuration(targetVideo);
  const chapters = parseChaptersFromIndex(projectDir, durationSec);

  let hookAt = Math.min(0.4, durationSec * 0.08);
  let climaxAt = durationSec * 0.5;
  let outroAt = Math.max(0.2, durationSec - Math.min(1.0, durationSec * 0.15));

  if (chapters.length > 0) {
    const first = chapters[0];
    const mid = chapters[Math.floor(chapters.length / 2)];
    const last = chapters[chapters.length - 1];
    hookAt = Math.min(durationSec - 0.1, Math.max(0.15, first.startSec + first.durationSec * 0.35));
    climaxAt = Math.min(durationSec - 0.1, Math.max(0.2, mid.startSec + mid.durationSec * 0.5));
    outroAt = Math.min(durationSec - 0.1, Math.max(0.2, last.startSec + last.durationSec * 0.6));
  }

  const distDir = path.join(projectDir, "output", "dist");
  const thumbDir = path.join(distDir, "thumbnails");
  fs.mkdirSync(thumbDir, { recursive: true });

  const thumbs = [
    { name: "thumb-hook.jpg", at: +hookAt.toFixed(2) },
    { name: "thumb-climax.jpg", at: +climaxAt.toFixed(2) },
    { name: "thumb-outro.jpg", at: +outroAt.toFixed(2) },
  ];

  for (const t of thumbs) {
    extractThumbnail(targetVideo, t.at, path.join(thumbDir, t.name));
  }

  const summary = {
    projectId: cfg.id,
    title: cfg.title,
    format: cfg.format,
    width: cfg.width,
    height: cfg.height,
    fps: cfg.fps,
    profile: cfg.profile,
    durationSec: +durationSec.toFixed(3),
    generatedAt: new Date().toISOString(),
    thumbnails: thumbs.map((t) => ({ file: `thumbnails/${t.name}`, timestampSec: t.at })),
    chapters,
  };

  const chaptersPath = path.join(distDir, "chapters.json");
  fs.writeFileSync(chaptersPath, JSON.stringify(summary, null, 2) + "\n", "utf8");
  console.log(`📦 Da dong goi thumbnails (3) & chapters.json -> ${distDir}`);
  return { distDir, chaptersPath, summary };
}
