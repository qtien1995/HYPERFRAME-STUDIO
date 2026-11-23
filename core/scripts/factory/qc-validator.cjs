const fs = require("node:fs");
const path = require("node:path");

function listCheckFrames(projectDir) {
  const checkDir = path.join(projectDir, "output", "storyboard-check");
  if (!fs.existsSync(checkDir)) return [];
  return fs
    .readdirSync(checkDir)
    .filter(f => /^frame_.*\.png$/i.test(f))
    .sort()
    .map(name => ({
      name,
      filePath: path.join(checkDir, name),
      stat: fs.statSync(path.join(checkDir, name))
    }));
}

function resolveQcPath(projectDir) {
  const rootQc = path.join(projectDir, "qc.md");
  const outQc = path.join(projectDir, "output", "qc.md");
  if (fs.existsSync(rootQc)) return rootQc;
  if (fs.existsSync(outQc)) return outQc;
  return null;
}

/**
 * Validate `qc.md` sign-off against actual `output/final.mp4` and `output/storyboard-check/*.png`.
 * In `--during-make` (`allowPending: true`), allows freshly written PENDING skeleton right after PNG extraction.
 * In strict mode (`allowPending: false`), blocks pre-render/stale/incomplete/unchecked `qc.md`.
 */
function validateQcSignoff(projectDir, { allowPending = false, requireFrames = false } = {}) {
  const qcPath = resolveQcPath(projectDir);
  const mp4Path = path.join(projectDir, "output", "final.mp4");
  const frames = listCheckFrames(projectDir);
  const manifestPath = path.join(projectDir, "output", ".qc-manifest.json");

  if (requireFrames && frames.length === 0) {
    return {
      passed: false,
      code: "MISSING_STORYBOARD_FRAMES",
      message: "Thiếu ảnh PNG trong output/storyboard-check/ — phải chạy npm run make để trích xuất PNG trước khi FINAL_QA.",
      observed: "0 PNG frames",
      expected: ">= 1 extracted PNG frame"
    };
  }

  if (allowPending) {
    if (fs.existsSync(manifestPath)) {
      return {
        passed: true,
        pendingReview: true,
        qcPath: qcPath || "(pending qc.md)",
        message: `Pre-visual manifest verified (${frames.length} PNGs extracted). Complete PNG inspection in qc.md and re-run npm run verify.`,
        observed: `Extracted ${frames.length} PNG frames (pending visual inspection)`,
        expected: "Signed qc.md or verified pre-visual manifest"
      };
    }
  }

  if (!qcPath) {
    return {
      passed: false,
      code: "MISSING_QC_MD",
      message: "Chưa tìm thấy file qc.md sau khi render.",
      observed: "Missing qc.md",
      expected: "Signed qc.md"
    };
  }

  const content = fs.readFileSync(qcPath, "utf8");
  const qcStat = fs.statSync(qcPath);

  if (/PENDING VISUAL INSPECTION|PENDING_REVIEW|\bTODO\b|\bFIXME\b/i.test(content) || /- \[\s\]/.test(content)) {
    return {
      passed: false,
      code: "QC_PENDING_OR_UNCHECKED",
      message: `${path.basename(qcPath)} vẫn còn trạng thái PENDING hoặc ô '[ ]' chưa kiểm tra xong. Bắt buộc soi đủ toàn bộ PNG bằng read_file và đánh dấu [x] kèm nhận xét thực tế.`,
      observed: "Pending/Unchecked qc.md",
      expected: "All frames [x] inspected after render"
    };
  }

  if (content.trim().length < 120) {
    return {
      passed: false,
      code: "QC_TOO_SHORT",
      message: `${path.basename(qcPath)} quá sơ sài (< 120 ký tự). Phải ghi nhận kết quả soi từng frame PNG thực tế.`,
      observed: `${content.trim().length} chars`,
      expected: ">= 120 chars detailed visual review"
    };
  }

  if (fs.existsSync(mp4Path)) {
    const mp4Stat = fs.statSync(mp4Path);
    if (qcStat.mtimeMs + 10 < mp4Stat.mtimeMs) {
      return {
        passed: false,
        code: "STALE_PRE_RENDER_QC",
        message: `${path.basename(qcPath)} có thời gian cập nhật CŨ HƠN output/final.mp4 (ký khống trước khi render!). Hãy soi PNG sau render và cập nhật lại qc.md.`,
        observed: `qc.md older than final.mp4 by ${((mp4Stat.mtimeMs - qcStat.mtimeMs) / 1000).toFixed(1)}s`,
        expected: "qc.md updated AFTER final.mp4"
      };
    }
  }

  if (frames.length > 0) {
    const missingFrames = frames.filter(f => !content.includes(f.name)).map(f => f.name);
    if (missingFrames.length > 0) {
      return {
        passed: false,
        code: "QC_MISSING_FRAME_REVIEWS",
        message: `qc.md thiếu tên frame PNG đã trích xuất: [${missingFrames.join(", ")}]. Phải soi đủ 100% ảnh trong output/storyboard-check/.`,
        observed: `Missing ${missingFrames.length}/${frames.length} frames in qc.md`,
        expected: `All ${frames.length} storyboard-check PNG filenames documented`
      };
    }
    const newestFrameMtime = Math.max(...frames.map(f => f.stat.mtimeMs));
    if (qcStat.mtimeMs + 10 < newestFrameMtime) {
      return {
        passed: false,
        code: "QC_OLDER_THAN_FRAMES",
        message: "qc.md cũ hơn các ảnh PNG vừa trích xuất trong output/storyboard-check/.",
        observed: "qc.md older than storyboard-check PNGs",
        expected: "qc.md updated after PNG extraction"
      };
    }
  }

  return {
    passed: true,
    pendingReview: false,
    qcPath,
    message: `QA inspection log verified (${qcPath}${frames.length ? `, ${frames.length} frames documented` : ""})`,
    observed: frames.length ? `Signed off (${frames.length}/${frames.length} frames)` : "Signed off",
    expected: "Signed qc.md after render"
  };
}

/**
 * Record extracted PNG manifest and ensure `qc.md` is not left as a stale pre-render "PASS".
 */
function writePendingQcManifest(projectDir, mp4Path, frameNames, runtimeSummary = {}) {
  const mp4Stat = fs.statSync(mp4Path);
  const manifestPath = path.join(projectDir, "output", ".qc-manifest.json");
  fs.writeFileSync(manifestPath, JSON.stringify({
    generatedAt: new Date().toISOString(),
    mp4MtimeMs: mp4Stat.mtimeMs,
    frames: frameNames,
    runtimeCheck: runtimeSummary
  }, null, 2) + "\n", "utf8");

  const qcPath = path.join(projectDir, "qc.md");
  const isStaleOrMissing = !fs.existsSync(qcPath) || fs.statSync(qcPath).mtimeMs < mp4Stat.mtimeMs;
  if (isStaleOrMissing) {
    const checklist = frameNames.map(f => `- [ ] \`output/storyboard-check/${f}\` — *(Chờ soi PNG thực tế bằng read_file)*`).join("\n");
    const skeleton = [
      `# QC INSPECTION LOG — ${path.basename(projectDir)}`,
      "",
      `> **STATUS: PENDING VISUAL INSPECTION** (Render lúc ${new Date().toISOString()})`,
      "",
      "## Checklist Kiểm Định Lớp 2 (Bắt buộc soi toàn bộ PNG trước khi ghi nhận FINAL_QA)",
      checklist,
      "",
      "## Tiêu chí phải xác nhận cho từng frame",
      "- [ ] Frame-0 Hook (`t = 0.0s / 0.30s`) hiện vật thể trung tâm + tiêu đề ngay lập tức",
      "- [ ] Không đè phụ đề `#subs`, không tràn biên, không lệch tỷ lệ/tương phản",
      "- [ ] Không nhòe/sót lớp từ cảnh trước, Brand Outro (nếu có) căn giữa & đúng CTA",
      ""
    ].join("\n");
    fs.writeFileSync(qcPath, skeleton, "utf8");
  }
}

module.exports = {
  listCheckFrames,
  validateQcSignoff,
  writePendingQcManifest
};
