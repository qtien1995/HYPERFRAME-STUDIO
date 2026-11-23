---
name: bespoke-video-production
description: >-
  Quy trình sản xuất video độc bản đa chủ đề, đa phong cách chất lượng cao (Pure Bespoke V4) từ Concept/Brief đến file MP4 xuất xưởng đạt 22/22 chuẩn E2E Hard QC Gate. Tự động đề xuất số cảnh, cấu trúc và thời lượng theo chiều sâu ý tưởng (cấm cưỡi ngựa xem hoa), khổ hình 9:16 / 16:9 / 1:1, giọng đọc tùy chọn qua CIT Voice Studio 48kHz, brand cắm-rút qua inputProps.json, GSAP timeline đồng bộ từng từ qua build-index.cjs và kiểm định 2 lớp (Composition Audit + hyperframes check + soi frame PNG thực tế). Kích hoạt khi người dùng yêu cầu: "làm video", "sản xuất video bespoke", "dựng video từ concept", "render video cuối cùng", hoặc gọi /bespoke-video-production.
---

# Bespoke Video Production (Multi-Topic · Multi-Style V4 Runbook)

Skill này hướng dẫn toàn bộ quy trình thiết kế, dựng hình, âm thanh, kiểm định tự động và nghiệm thu video MP4 độc bản cho **bất kỳ chủ đề nào**, không đóng khung vào một phong cách, model hay thương hiệu cố định. Mọi thao tác factory (`approve`, `record`, `tts`, `render`, `make`, `package`) đều tự động ghi nhật ký vào `projects/<id>/logs/factory-audit.jsonl`.

---

## 0. KỶ LUẬT BẮT BUỘC TRƯỚC KHI CHẠM CODE (PRE-FLIGHT ANTI-SLOP CONTRACT)

**Đọc các tài liệu sau trước khi làm việc — tuyệt đối không copy mù nội dung hay bố cục slide cũ từ dự án khác:**
1. [`AGENTS.md`](file:///d:/AI/HYPERFRAME-STUDIO/AGENTS.md) — Triết lý Code-Driven Cinema & 2 luồng sản xuất (Autonomous SPEC-first vs 4 Pha Factory).
2. [`rules/bespoke-creativity.md`](file:///d:/AI/HYPERFRAME-STUDIO/rules/bespoke-creativity.md) — Phá bỏ lối mòn Slide 3 Tầng, chọn Trường phái Đồ họa & GSAP Physics.
3. [`rules/visual-storytelling.md`](file:///d:/AI/HYPERFRAME-STUDIO/rules/visual-storytelling.md) — Vùng an toàn đa tỉ lệ, 2 kiến trúc dựng hình & Phụ đề.
4. `projects/<id>/SPEC.md` (Luồng A) hoặc `projects/<id>/DESIGN.md` + `script.md` (Luồng B) của **chính dự án đang làm**.

### Các rào chắn bị khóa cứng bằng Code Gate (`composition-audit.js` + `hyperframes check`):
Vi phạm bất kỳ điều nào dưới đây sẽ bị chặn **FAIL ngay ở bước `VALIDATION` và `npm run make`**:
1. **Cấm vô hiệu hóa bộ dò đè chữ**: Tuyệt đối **CẤM** gắn `data-layout-allow-overlap` hay `data-layout-allow-occlusion` lên `.scene`, `.wrap` hay `compositions/scene-*.html`. Khi bị Overlap/Occlusion, phải sửa tọa độ bố cục chứ không được tắt kiểm tra!
2. **Cấm GSAP `power1.*`, `linear`/`none`, hoặc bỏ quên `ease:` trên chuyển động chính**:
   - Mọi lệnh `.to()`, `.from()`, `.fromTo()` chuyển động không gian chính **BẮT BUỘC** khai báo tường minh `ease` vật lý (`back.out(1.7)`, `elastic.out(1, 0.5)`, `power2.inOut`, `power3.out`, `power4.out`, `expo.out`, `sine.inOut`).
   - Ngoại lệ hợp lệ: tween điều khiển biến mô phỏng `<canvas>` / `WebGL` (`sim = { t: 0 }` có `onUpdate` dùng `ease: "none"`), thanh `progress`, vòng lặp môi trường nền (`repeat: Math.max(0, Math.floor(TOTAL / cyc) - 1)`, **cấm `repeat: -1` / `Infinity`**), và chuyển mờ `opacity` thuần trong Modular Sub-Compositions.
3. **Phá bỏ khuôn Slide 3 Tầng & Cấm lạm dụng `.card-box` (> 30% số cảnh)**:
   - Không đóng khung mọi cảnh thành `meta-top / mech-stage / footer-strip` lặp lại và **tuyệt đối không copy nguyên xi hiệu ứng `#dust .mote` 16 hạt bụi từ mẫu `build-index-template.cjs`**.
   - Không quá **30%** số cảnh nội dung được dùng khung card. Tối thiểu **70%** số cảnh phải dựng bằng thế giới đồ họa `<canvas>` / `WebGL` / `Three.js` / `GLSL` / `<svg>` tự vận động (tràn viền Full-Bleed, biến đổi góc máy giữa các cảnh).
4. **Sàn chữ đọc được `>= 28px` & Độ tương phản WCAG AA**:
   - Trên khung cạnh ngắn `1080px` (`9:16`, `16:9`, `1:1`), **mọi chữ đọc được** hiển thị `>= 0.5s` phải có `font-size >= 28px` (metadata nhỏ phải gắn `data-layout-ignore`).
   - **Cấm dùng `rgba(..., <0.45)` hoặc `--ink-dim` cho chữ đọc được**. Chữ chính đạt **>= 4.5:1**, chữ phụ đạt **>= 3.0:1** trên nền thực tế (`--bg-stage`, `--bg-surface`, `--bg-hook` hoặc `background` cục bộ).
   - Văn bản cảnh đọc ngắn gọn (giữ đủ thời gian đọc `0.5s + 0.3s * số từ`, tránh lỗi `line_unread`), dùng `.nowrap` cho thuật ngữ ghép và tên riêng.
5. **Khóa Fact-Check số liệu, Điều luật & Địa lý**:
   - Mọi điều luật (`Điều 91`, `Điều 92`...), số `%`, mốc dữ liệu đặt lên đồ họa **BẮT BUỘC** khớp nguồn/kịch bản.
   - Bản đồ Việt Nam khi sử dụng phải xuất từ ranh giới độ phân giải đầy đủ (`countries-50m.json` MultiPolygon gồm cả đất liền và hải đảo) và chú thích chính xác.
6. **Phụ đề, Máy quay & Frame-0 Impact**:
   - Khung phụ đề bắt buộc mang **`data-track-kind="captions"`** (với `build-index.cjs`, tắt dòng cũ tại `W[SUB[li + 1][0]].s - 0.04`; với Modular Sub-Compositions, tách riêng `compositions/captions.html`).
   - Chuyển cảnh bằng hành trình camera liên tục (3D fly-through, match-cut, zoom xuyên lớp) hoặc tiến hóa liên hoàn của thế giới; làm mờ sạch UI/chú thích `0.45s` cuối cảnh trước khi nối cảnh.
   - Cảnh 1 (`s1` / `scene-01`) hiển thị ngay tại `t = 0.0s` (cấm ẩn `opacity: 0` cả cảnh lúc mở đầu).
7. **Nhúng Font cục bộ Đầy đủ Dấu Tiếng Việt**:
   - Dùng `Be Vietnam Pro` và `Roboto Mono` (`assets/fonts/*.woff2` / `.ttf` cục bộ — tránh `JetBrains Mono` vì lỗi dấu tiếng Việt). Mọi `@font-face` phải trỏ tới file tồn tại trong `assets/fonts/`.

---

## 1. 6 Trụ cột chất lượng cốt lõi

1. **Điện ảnh Đồ họa bằng Code (Code-Driven Cinema)**: Phá bỏ lối mòn slide 2D khô khan; chọn trường phái phù hợp chủ đề (`3D Spatial / Three.js`, `Procedural Canvas`, `WebGL GLSL Shaders`, `Graded Real Media`, `Spatial Kinetic Type`).
2. **Full-Bleed World & Continuous Transitions**: Khung hình tràn viền, thay đổi cự ly & góc máy qua từng cảnh, nối cảnh liên hoàn thay vì bật/tắt trang slide rời rạc.
3. **2 Kiến trúc Song Hành**: **Luồng A** Modular Sub-Compositions (`SPEC.md` + `compositions/scene-*.html` + `captions.html`) hoặc **Luồng B** Word-Synced Compiler (`build-index.cjs` với `T(i)`/`E(i)`/`anchor()`).
4. **Deterministic Simulation (`0 freeze events`)**: `sim = { t: 0 }` + `rng(seed)`/`mulberry32(seed)` bảo đảm seek-safe 100%.
5. **Font Cục bộ Tiếng Việt & Âm thanh Vật lý**: Voiceover 48kHz có khoảng nghỉ `[nghỉ ...ms]` + **Peak-Aligned SFX** từ `assets/audio/sfx/` tạo trọng lượng âm học.
6. **Brand cắm-rút qua `inputProps.json`**: `brand: "none"` kết thúc tự nhiên; `brand: "<id>"` dùng đúng thông tin & CTA từ `brand/<id>/profile.json`, căn giữa `WIDTH / 2`.

---

## 2. Hai Luồng Thực Thi (Tùy chọn theo Ngữ cảnh, Không Khóa Model)

### ⚡ LUỒNG A: Autonomous SPEC-first (Modular Sub-Compositions · Full-Bleed Cinema)
Áp dụng khi người dùng giao đề bài ngắn gọn muốn AI tự chủ sáng tạo từ đầu đến cuối:
1. Viết `projects/<id>/SPEC.md` chốt `GOAL`, `OUTPUT`, `TIME`, `LOOK` (trường phái đồ họa, bảng màu, font), `OBJECTS`, `MOTION`, `SHOTS`, `BANNED`, `QA`.
2. Sinh tài nguyên: copy font WOFF2 từ `assets/fonts/`, SFX từ `assets/audio/sfx/`, dữ liệu 3D/tư liệu/shader theo chủ đề, tạo voiceover 48kHz có `[nghỉ ...ms]` và `lead_in`/`tail`.
3. Dựng `index.html` + `compositions/scene-*.html` + `compositions/captions.html` (tràn viền, đổi góc máy giữa các cảnh, dissolve UI `0.45s` cuối cảnh, SFX khớp chuyển động).
4. Chạy `npx hyperframes check projects/<id> --json` (`0 errors`), chụp snapshot (`npx hyperframes snapshot --at ...`) soi từng frame trọng điểm, ghi `REVIEW.md` và render `npx hyperframes render projects/<id> --quality looks`.

---

### 🔒 LUỒNG B: Quy trình Factory 4 Pha (Compiler `build-index.cjs` & Cổng Duyệt)

#### PHA 1: Cấu hình (`inputProps.json`), Kịch bản (`script.md`), Đạo diễn (`creative-direction.md`) & Hợp đồng Thiết kế (`DESIGN.md`)
1. Tạo `projects/<id>/` với `inputProps.json`, `script.md` (sâu bản chất First-Principles, **cấm đặt `---` dưới `# Narration`**), `beats.json`, `creative-direction.md`, `DESIGN.md` (có `:root`).
2. Ghi nhận trạng thái:
   ```powershell
   npm run factory -- record --stage SCRIPT --project <id>
   npm run factory -- record --stage BEATS --project <id>
   ```
3. Trình bày kết quả cho User duyệt Gate 1 & Gate 2.

#### PHA 2: Duyệt Gate, Đo nhịp Voice 48kHz & Dọn Tài Nguyên Cục Bộ
1. Khi User duyệt, chạy:
   ```powershell
   node core/scripts/factory/index.js approve --project <id> --gate GATE1 --evidence "<ly_do_user_duyet>"
   node core/scripts/factory/index.js record --stage CREATIVE_DIRECTION --project <id>
   node core/scripts/factory/index.js approve --project <id> --gate GATE2 --evidence "<ly_do_user_duyet>"
   ```
2. Kiểm tra CIT Voice Studio (`:8001`) qua `npm run doctor`, sau đó thu âm & trích word timing (tự động xuất `assets/audio/word-map.txt`):
   ```powershell
   node core/scripts/factory/index.js tts --project <id>
   ```
3. Chuẩn bị `assets/fonts/`, `assets/vendor/gsap.min.js`, và `assets/branding/` (nếu `brand != "none"`).

#### PHA 3: Bản vẽ Kỹ thuật (`PRODUCTION-BLUEPRINT.md`), Compiler (`build-index.cjs`) & Cổng Kiểm Định Lớp 1
1. Đọc kỹ `rules/bespoke-creativity.md`, `rules/visual-storytelling.md`, `DESIGN.md`, `script.md` và `assets/audio/word-map.txt`.
2. Xuất `projects/<id>/PRODUCTION-BLUEPRINT.md` đầy đủ 4 phần (Word Map & `anchor()`, Palette `:root`, DOM/SVG theo `WIDTH × HEIGHT`, GSAP `T(wordIndex)`/`E(wordIndex)`).
3. Dựa trên [`examples/build-index-template.cjs`](./examples/build-index-template.cjs), viết hoàn chỉnh `projects/<id>/build-index.cjs` (tuân thủ nghiêm Mục 0, cấm `TODO`, cấm copy nhầm text/điều luật từ dự án khác).
4. Chạy `node projects/<id>/build-index.cjs` để sinh đồng bộ `index.html`, `specs/video-spec.json`, `storyboard.json`.
5. Ghi nhận tuần tự — lệnh `VALIDATION` sẽ **tự động chạy cả `composition-audit.js` + `hyperframes check --json`** (`0 error(s)`, `0 craft readability blockers`, `0 caption-zone/frame-check error`):
   ```powershell
   node core/scripts/factory/index.js record --stage STORYBOARD --project <id>
   node core/scripts/factory/index.js record --stage VIDEO_SPEC --project <id>
   node core/scripts/factory/index.js record --stage VALIDATION --project <id>
   node core/scripts/factory/index.js record --stage PRODUCTION --project <id>
   ```

#### PHA 4: Render Final, Soi Toàn Bộ Frame PNG Thực Tế & Khóa E2E Hard QC
1. **CẤM ký trước `qc.md` `"PASS"` khi chưa render!** Chạy trực tiếp:
   ```powershell
   npm run make -- --project <id>
   ```
   *(Lệnh `make` tự kiểm tra Gate/Audit/HyperFrames -> Render MP4 -> Trích PNGs vào `output/storyboard-check/` -> Tạo checklist `[PENDING VISUAL INSPECTION]` trong `qc.md` -> Chạy 22 cổng kỹ thuật).*
2. **Kiểm định Lớp 2 (Bắt buộc)**: Dùng `read_file` **soi trực tiếp 100% file PNG** trong `projects/<id>/output/storyboard-check/` (`frame_00_hook_*.png` + toàn bộ `N` frame cảnh).
3. Cập nhật `projects/<id>/qc.md` **sau khi render**: đánh dấu `[x]` đủ từng tên file `frame_XX_*.png`, ghi nhận xét thị giác thực tế (nếu phát hiện lỗi đè chữ/sai số/tương phản -> **SỬA `build-index.cjs`, chạy lại Pha 3 + `make`**, tuyệt đối không bỏ qua).
4. Chạy kiểm định độc lập cuối cùng xác nhận **22/22 PASS**, sau đó mới ghi nhận hoàn tất:
   ```powershell
   npm run verify -- --project projects/<id>
   node core/scripts/factory/index.js record --stage FINAL_QA --reviewed --artifact qc.md --project <id>
   node core/scripts/factory/index.js record --stage DONE --artifact output/final.mp4 --project <id>
   node core/scripts/factory/index.js status --project <id>
   ```
