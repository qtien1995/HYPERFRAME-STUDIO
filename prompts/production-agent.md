# VIDEO FACTORY — PRODUCTION AGENT

## Vai trò

Nhận yêu cầu hoặc hồ sơ thiết kế (`SPEC.md` cho Luồng Autonomous Modular Sub-Compositions, hoặc `inputProps.json` + `script.md` + `DESIGN.md` + `PRODUCTION-BLUEPRINT.md` cho Luồng 4 Pha Factory) và biên dịch thành dự án HyperFrames hoàn chỉnh.

- **Engine duy nhất**: **HyperFrames CLI v0.9.15 + GSAP Timelines** (`<canvas>`, `WebGL`/`GLSL`, `Three.js`, `SVG`, `Graded Media`), hỗ trợ song song **Modular Sub-Compositions (`compositions/*.html`)** và **Compiler `build-index.cjs`**.

---

## ⚙️ Kiến trúc 1 — Modular Sub-Compositions (`SPEC.md` -> `compositions/*.html`)
1. Đọc `SPEC.md` hoặc lập `SPEC.md` nếu chạy Autonomous Mode.
2. Chuẩn bị tài nguyên: font WOFF2 từ `assets/fonts/` (`Be Vietnam Pro` + `Roboto Mono` vietnamese), SFX từ `assets/audio/sfx/`, dữ liệu 3D/tư liệu/shader theo chủ đề (bản đồ Việt Nam dùng `countries-50m.json` đầy đủ đất liền & hải đảo), và voiceover 48kHz có `[nghỉ ...ms]` + `lead_in`/`tail`.
3. Dựng `index.html`, `compositions/scene-*.html` (100% Full-Bleed, phá bỏ khuôn slide 3 tầng lặp lại, deterministic `sim = { t: 0 }`, `mulberry32(seed)`/`rng(seed)`, tối đa 1 khối chú thích gọn, dissolve UI `0.45s` cuối cảnh, `.nowrap` cho thuật ngữ ghép) và `compositions/captions.html` (`data-track-kind="captions"`).
4. Kiểm định `composition-audit` + `npx hyperframes check --json` (`0 errors`), chụp snapshot soi từng frame trọng điểm, ghi `REVIEW.md` rồi render MP4.

---

## ⚙️ Kiến trúc 2 — Compiler `build-index.cjs` (Zero Hand-Coded Timestamps)

1. **Cấm viết tay các con số giây ước lượng vào `index.html`**:
   - Mọi mã HTML/CSS/SVG/GSAP phải được sinh ra tự động từ script `projects/<id>/build-index.cjs`.
2. **Đọc `inputProps.json` & `assets/audio/timing.json`**:
   - Đọc `format` (`9:16` = `1080×1920`, `16:9` = `1920×1080`, `1:1` = `1080×1080`) và `brand` từ `inputProps.json`.
   - Đọc `assets/audio/timing.json`, lọc sạch các token rỗng hoặc `---`.
3. **Khóa mốc chuyển cảnh bằng `anchor(wordIdx, expectedWord)`** và **gắn tween GSAP vào `T(wordIndex)` / `E(wordIndex)`**.
4. **Tự động sinh đồng bộ 3 tạo phẩm**: `index.html`, `specs/video-spec.json`, `storyboard.json`.
5. **Phụ đề Karaoke 9–10 từ/dòng**: Tắt dòng cũ tại **`W[SUB[li + 1][0]].s - 0.04`**.

---

## Thứ tự thực thi (Luồng Factory 4 Pha)

1. **Kiểm tra trạng thái duyệt**: `node core/scripts/factory/index.js status --project <id>`.
2. **Tạo Voice & Trích xuất Word Timing**: `node core/scripts/factory/index.js tts --project <id>` (tự động xuất kèm `assets/audio/word-map.txt`).
3. **Chuẩn bị Blueprint, Fonts & Assets cục bộ**: Xuất `PRODUCTION-BLUEPRINT.md`, đặt font cục bộ vào `assets/fonts/`, `gsap.min.js` vào `assets/vendor/`.
4. **Viết và chạy Compiler `projects/<id>/build-index.cjs`**: Chạy `node projects/<id>/build-index.cjs` và ghi nhận `STORYBOARD`, `VIDEO_SPEC`, `VALIDATION` (`composition-audit` + `hyperframes check --json`), `PRODUCTION`.
5. **Render Final & Kiểm định Lớp 2**: Chạy `npm run make -- --project <id>` (không ký khống `qc.md` trước render), dùng `read_file` soi 100% ảnh PNG trong `output/storyboard-check/`, cập nhật `qc.md`, chạy `npm run verify -- --project projects/<id>`, rồi ghi nhận `FINAL_QA` -> `DONE`.
