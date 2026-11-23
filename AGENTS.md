# AGENTS.md — HYPERFRAME STUDIO V4 (MULTI-TOPIC · PURE BESPOKE VIDEO ENGINE)

## Mục tiêu

Workspace sản xuất video đa chủ đề, đa phong cách bằng Codex/Antigravity theo triết lý **độc bản thuần túy (Pure Bespoke)**: mỗi video là một tác phẩm được thiết kế riêng từ nội dung, cảm xúc và thế giới quan của chủ đề đó (khoa học, lịch sử, công nghệ, điện ảnh, kinh tế, văn hóa, đời sống, tài chính...).

- **Engine duy nhất**: **HyperFrames CLI v0.9.15 + GSAP Timelines** (HTML, SVG, Procedural Canvas 2D/3D, WebGL/GLSL Shaders, Three.js, MapLibre GL 3D, Graded Media) hỗ trợ song song **2 kiến trúc dựng hình**:
  1. **Modular Sub-Compositions (`index.html` + `compositions/scene-*.html` + `compositions/captions.html`)** — lý tưởng cho phim tài liệu không gian 3D, mô phỏng vật lý/toán học, tư liệu xử lý màu điện ảnh, chuyển cảnh hành trình camera liên tục & SFX khớp chuyển động.
  2. **Word-Synced Compiler (`build-index.cjs`)** — lý tưởng cho video giải thích đồng bộ từng từ qua `T(wordIndex)` & `anchor()`.
- **Voiceover & Âm thanh**: CIT Voice Studio (VieNeu-TTS local `:8001`, 48kHz, hỗ trợ ngắt nhịp `[nghỉ ...ms]` và xuất `word-map.txt` tự động) kết hợp kho SFX tại `assets/audio/sfx/` tạo trọng lượng âm học (Acoustic Weight & Pacing).

---

## THỨ ĐƯỢC KHÓA — KỶ LUẬT CHẤT LƯỢNG & TỰ DO SÁNG TẠO

**Không đóng khung vào bất kỳ model hay khuôn mẫu sáng tạo cố định nào.** Chỉ khóa 3 nguyên tắc chất lượng và tính toàn vẹn sau:

1. **Quy trình Linh hoạt theo Mục tiêu (Autonomous SPEC-first hoặc 4 Pha Có Cổng Duyệt)**:
   - **Chế độ Tự chủ Nhanh (Autonomous / SPEC-first)**: Khi người dùng giao đề bài ngắn gọn muốn ra sản phẩm ngay (không yêu cầu dừng duyệt từng bước), có thể đi thẳng từ `SPEC.md` → dựng âm thanh & tài nguyên → `compositions/*.html` (hoặc `build-index.cjs`) → `npx hyperframes check` → soi frame PNG → `REVIEW.md` → render MP4 hoàn chỉnh.
   - **Chế độ 4 Pha Factory Có Cổng Duyệt**: Khi chạy qua Factory CLI (`npm run make`), tuân thủ Gate 1 / Gate 2, `PRODUCTION-BLUEPRINT.md`, `build-index.cjs` và nghiệm thu ảnh PNG.
2. **Chính xác Dữ kiện, Địa lý & Số liệu**:
   - Mọi số liệu, điều luật, mốc thời gian và địa danh trên màn hình phải khớp kịch bản/nguồn xác thực (cấm bịa số liệu hay dữ kiện giả lập).
   - Khi dựng bản đồ địa lý Việt Nam, dùng ranh giới độ phân giải đầy đủ (`countries-50m.json` MultiPolygon gồm cả đất liền và hải đảo) và chú thích địa danh chính xác.
3. **Cổng QC Kỹ Thuật (`composition-audit.js` + `hyperframes check` + `tests/e2e/test_final_video.cjs`)**:
   - Đúng khổ hình (`9:16` / `16:9` / `1:1`), `30fps`, H.264+AAC `48kHz`, EBU R128 (`-14`..`-12 LUFS`, True Peak `< -1.0 dBFS`), `0 freeze events`, `0 error(s)` trên `npx hyperframes check`, cấm `data-layout-allow-overlap` trên cảnh và cấm `qc.md` ký khống trước render. Nhật ký kiểm định tự động ghi tại `projects/<id>/logs/factory-audit.jsonl`.

---

## ⚙️ CẤU HÌNH LINH HOẠT THEO TỪNG DỰ ÁN (`projects/<id>/inputProps.json`)

Mọi thông số sáng tạo và định dạng đều do từng dự án tự quyết định trong `projects/<id>/inputProps.json` (đọc tự động qua `core/scripts/factory/project-config.js`):

| Trường | Mặc định (khi bỏ trống) | Các giá trị hỗ trợ & Ý nghĩa |
| :--- | :--- | :--- |
| `brand` | `"none"` | `"none"` (không gắn thương hiệu, không cần thẻ outro/CTA) hoặc ID hồ sơ trong `brand/<id>/profile.json` (ví dụ `"tien-duong"`). |
| `voice` | `"Hải Đăng"` | Tên giọng đọc bất kỳ trong CIT Voice Studio (`:8001`) phù hợp với tính cách nội dung. |
| `ttsSpeed` | `1.0` | Tốc độ đọc (ví dụ `0.95` trầm tĩnh, `1.05` nhịp nhanh). |
| `format` | `"9:16"` | `"9:16"` (`1080×1920` dọc), `"16:9"` (`1920×1080` ngang), `"1:1"` (`1080×1080` vuông). |
| `targetScenes` | Tự động đề xuất theo ý tưởng | Số cảnh không giới hạn cứng — tự động đề xuất tại Pha 1 dựa trên độ sâu thực tế của chủ đề. |
| `targetDurationSec` | Tự động đề xuất theo ý tưởng | Thời lượng mở hoàn toàn — đủ để mổ xẻ thấu đáo bản chất vấn đề, không cắt gọt nông cạn. |

---

## ⚖️ LUẬT SÁNG TẠO ĐỘC BẢN — ĐIỆN ẢNH ĐỒ HỌA BẰNG CODE (CODE-DRIVEN CINEMA)

**ĐIỀU 1 — PHÁ BỎ LỐI MÒN SLIDE BÁO CÁO 3 TẦNG (ANTI-SLIDE-DECK MANDATE) & CHỌN TRƯỜNG PHÁI:**
- **Gọi tên căn bệnh khô khan cần triệt tiêu**: Cấm thói quen đóng khung mọi cảnh vào cấu trúc slide báo cáo 3 tầng lặp lại (`[Thanh meta-top + Kicker + Headline ở trên] + [Khung .mech-stage vẽ vài khối <svg> 2D phẳng ở giữa] + [Thanh footer-strip ở dưới]`) kèm 16 hạt bụi `#dust .mote` và `#cam` zoom 2D 3% giống nhau từ video này sang video khác.
- **100% Full-Bleed Camera Lens**: Mỗi khung hình là một ống kính máy quay nhìn vào một thế giới sống tràn viền; bố cục, tỷ lệ vật thể và góc máy phải biến hóa theo từng cảnh (đại cảnh, cận cảnh vi mô, mặt cắt xuyên thấu, lia theo quỹ đạo). Chữ chỉ xuất hiện gọn tại vùng thở rồi tan biến để nhường không gian cho hình ảnh.
- **5 Trường phái Đồ họa bằng Code (Multi-Paradigm Visual Engine)**: Tùy bản chất chủ đề, chủ động chọn và phối hợp trường phái mạnh nhất thay vì mặc định vẽ vector 2D phẳng:
  1. **3D Spatial & Camera Flight** (`Three.js` / `WebGL` / `3D GIS & Terrain` / Pre-baked 3D flights): Bay xuyên không gian 3D có chiều sâu thật.
  2. **Procedural Simulation & Generative Canvas** (`<canvas>` 2D/3D theo `sim.t`): Hệ thống hạt vật lý, dòng chảy, sóng, mô phỏng cơ học/quang học/sinh học/kinh tế sống động.
  3. **Mathematical Shaders & Raymarching** (`WebGL GLSL` / `SDF` / `Optical Fields`): Ánh sáng volumetric, trường lực, chất lỏng, biến hình toán học cấp độ pixel.
  4. **Tactile Mixed-Media & Graded Real Imagery**: Tư liệu thật, bản đồ thật, ảnh thật được xử lý màu điện ảnh kết hợp lớp đồ họa vector/HUD động.
  5. **Spatial Kinetic Typography & Living Diagrams**: Chữ và cấu trúc đồ họa có trọng lượng vật lý, tương tác trực tiếp trong không gian thay vì nằm trong khung thẻ.
- **Loại bỏ tư duy Dashboard/Widget rẻ tiền**: Cấm `ring progress`, thanh tiến trình phẳng vô hồn, hoặc thẻ hộp bo góc chiếm quá 30% số cảnh. Không bê nguyên đoạn văn dài lên màn hình.

**ĐIỀU 2 — ĐỊNH HƯỚNG THỊ GIÁC (`SPEC.md` HOẶC `DESIGN.md`) TRƯỚC KHI CODE:**
Trước khi viết code, định nghĩa rõ: (1) Mục tiêu & Trường phái đồ họa chọn cho chủ đề này; (2) Thế giới không gian / ẩn dụ trung tâm & sự tiến hóa liên tục; (3) Hệ màu `:root` CSS Variables; (4) Bộ font cục bộ (`Be Vietnam Pro` / `Roboto Mono` đầy đủ dấu tiếng Việt); (5) Ngôn ngữ máy quay & thiết kế âm thanh. Với Luồng A (Autonomous) dùng `SPEC.md`; với Luồng B (Factory 4 Pha) xuất `creative-direction.md` + `DESIGN.md` chờ duyệt Gate 2.

**ĐIỀU 3 — KHÔNG GIAN LIÊN MẠCH, CHẤT LIỆU CÓ CHỦ ĐÍCH & CHỐNG ĐỨNG HÌNH (ZERO DEAD FRAME):**
- **Continuous World Transitions:** Các cảnh nối tiếp nhau bằng hành trình camera hoặc sự tiến hóa liên tục của thế giới trên màn hình thay vì bật/tắt từng trang slide rời rạc. Trước khi chuyển cảnh hoặc bay camera, làm mờ sạch lớp UI/chú thích trong `0.45s` cuối cảnh.
- **Canvas, Shader & Đồ họa Tất định:** Tự do dùng `<canvas>` (`sim = { t: 0 }`), `Three.js` / `WebGL`, dữ liệu địa lý 3D, vector Bezier vẽ theo tiến độ (`stopShort` dừng gọn ngoài điểm mốc để không đè nhãn), ảnh/video tư liệu xử lý màu điện ảnh... Nếu dùng sinh số ngẫu nhiên trên Canvas/DOM thì dùng `rng(seed)` / `mulberry32(seed)` cố định để đảm bảo seek-safe 100%.
- **Decluttered UI & `.nowrap` Tiếng Việt:** Khi cần hộp chú thích, giữ tối đa **1 khối thông tin gọn** (hoán đổi nội dung theo nhịp thay vì xếp chồng nhiều hộp), bọc `.nowrap` cho thuật ngữ ghép/tên riêng để không gãy dòng vô duyên.
- **Zero Dead Frame & Chuyển động có Chủ đích:** Dùng chuyển động camera đa trục (3D fly-through, `punch-in`, `pull-back`, `pan-left`, `pan-right`, `breathe`) kết hợp mô phỏng sống liên tục để đạt tuyệt đối **`0 freeze events`**.

**ĐIỀU 4 — VẬT LÝ HỌC CHUYỂN ĐỘNG GSAP & NHỊP THỞ ÂM THANH (ACOUSTIC WEIGHT & PACING):**
- **Easing vật lý có trọng lượng**: Cấm dùng `power1.out` hay `none`/`linear` cho chuyển động không gian chính (trừ tween điều khiển biến `sim = { t: 0 }` trên `<canvas>`/`WebGL`, thanh tiến trình `progress`, hoặc vòng lặp môi trường). Va chạm/xuất hiện vật thể dùng `ease: "back.out(1.7)"` hoặc `ease: "elastic.out(1, 0.5)"`; quét/trượt dẫn hướng mắt dùng `ease: "power2.inOut"`, `ease: "power3.out"` hoặc `ease: "expo.out"`.
- **Nhịp thở & Âm thanh Vật lý**: Kết hợp khoảng nghỉ tự nhiên (`[nghỉ ...ms]`, `lead_in`/`tail`) để hình ảnh tự kể chuyện cùng lớp âm thanh vật lý từ `assets/audio/sfx/` (SFX khớp điểm tác động/chuyển động) nhằm tạo cảm xúc và sức nặng. Với `build-index.cjs`, neo tween vào `T(wordIndex)` / `E(wordIndex)` trong `timing.json`.

**ĐIỀU 5 — CẢNH 1 ĐẬP VÀO PHẢI THU HÚT (FRAME-0 VISUAL IMPACT):**
- Tại `t = 0.0s`, vật thể trung tâm và tiêu đề Hook (2–5 từ đắt giá) phải hiện diện ngay lập tức trên khung hình (cấm mở màn bằng màn hình trống rồi mới fade-in chậm).
- Cảnh 1 (`s1`, 0–3 giây đầu) được phép phá cách hoàn toàn về bảng màu và độ tương phản (`--bg-hook`) để tạo cú sốc thị giác giữ chân người xem ngay lập tức.

**ĐIỀU 6 — TƯƠNG PHẢN & ĐỘ DỄ ĐỌC (READABILITY & CONTRAST):**
- Bất kể dự án chọn nền sáng, nền tối điện ảnh hay nền màu rực, chữ và đồ họa chính phải đạt độ tương phản chuẩn WCAG AA so với nền, dễ đọc ngay trên màn hình đích.

---

## 🧠 BỘ NÃO BIÊN KỊCH ĐA CHỦ ĐỀ (CHUẨN KỊCH BẢN GATE 1)

1. **Chiều sâu bản chất & Cấm "Cưỡi ngựa xem hoa" (Deep-Dive First-Principles)**:
   - Tuyệt đối không viết kịch bản hời hợt kiểu điểm báo bề nổi, liệt kê gạch đầu dòng sách giáo khoa hay lướt qua khái niệm mà không giải thích cơ chế.
   - Bắt buộc bóc tách đến tận gốc rễ (**First-Principles**): (a) **Tại sao** cơ chế/hiện tượng đó sinh ra? (b) **Nó vận hành ngầm như thế nào** qua từng mắt xích nhân – quả cụ thể? (c) **Điểm mù / góc khuất / hiểu lầm phổ biến** mà số đông thường mắc phải là gì? (d) **Hệ quả thực tế & bài học đắt giá** là gì?
2. **Tự động đề xuất Số cảnh, Cấu trúc & Thời lượng theo Ý tưởng (Zero Fixed Cap)**:
   - Không đóng khung cứng số cảnh, số hồi hay giới hạn giây.
   - Ở Pha 1, dựa trên độ sâu và bản chất của ý tưởng, Story Director tự động phân tích và đề xuất **số cảnh (`N`), thời lượng dự kiến và cấu trúc dẫn chuyện tối ưu** trong `inputProps.json` + `script.md` để trình User duyệt tại Gate 1. Nếu chủ đề phức tạp, bắt buộc chia đủ số cảnh để mỗi cảnh giải phẫu triệt để 1 mắt xích cơ chế.
3. **Thanh lọc số liệu tự suy diễn (Fact-Check Filter)**:
   - Không bịa đặt số liệu thống kê không có nguồn kiểm chứng trong lời thoại. Nếu số liệu chưa có nguồn chính thống, chuyển thành từ định tính trung thực (*"phần lớn"*, *"đa số"*, *"nhiều trường hợp"*, *"thường"*).
4. **Brand & CTA theo từng dự án**:
   - Nếu `brand: "none"` (mặc định): Kết thúc bằng thông điệp đắt giá của bộ phim, không ép gắn thương hiệu hay CTA bán hàng.
   - Nếu `brand: "<id>"` (ví dụ `"tien-duong"`): Đọc `brand/<id>/profile.json` để đưa đúng thông tin thương hiệu, CTA chuẩn và tuân thủ `forbiddenCtaPatterns` của brand đó.
5. **Vệ sinh Markdown cho VieNeu-TTS**:
   - Cấm tuyệt đối đặt dòng kẻ ngang `---` bên dưới hoặc bên trong mục `# Narration` trong `script.md`.

---

## 🔄 HAI LUỒNG SẢN XUẤT (TỰ DO CHỌN THEO YÊU CẦU)

Không khóa cứng model cho bất kỳ pha nào — mọi model phù hợp đều có thể thực thi trọn vẹn hoặc chia chặng tùy ý người dùng.

### Luồng A — Tự chủ Nhanh (Autonomous / SPEC-first · Kiến trúc Modular Sub-Compositions)
Phù hợp khi người dùng đưa đề bài sáng tạo trực tiếp muốn ra video hoàn chỉnh (phim tài liệu 3D, mô phỏng vật lý/shader, tư liệu hỗn hợp, giải thích chuyên sâu...):
1. **Đặc tả `SPEC.md`**: Chốt ngắn gọn `GOAL`, `OUTPUT`, `TIME`, `LOOK` (trường phái đồ họa, bảng màu + font `Be Vietnam Pro` / `Roboto Mono`), `OBJECTS`, `MOTION`, `SHOTS` theo frame/giây và danh sách `BANNED`.
2. **Dữ liệu & Âm thanh**: Chuẩn bị tài nguyên (font WOFF2 tiếng Việt đầy đủ trong `assets/fonts/`, dữ liệu 3D/tư liệu/shader, voiceover 48kHz có `[nghỉ ...ms]` + `lead_in`/`tail` để tạo khoảng thở, và SFX khớp chuyển động từ `assets/audio/sfx/`).
3. **Dựng `index.html` + `compositions/scene-*.html` + `compositions/captions.html`**: Mỗi cảnh là 1 file sub-composition `<template>` tự chủ tràn viền (Full-Bleed), không đóng khung lặp lại, làm mờ sạch UI `0.45s` cuối cảnh trước khi nối mạch.
4. **Kiểm định & Render**: Chạy `composition-audit` + `npx hyperframes check --json` (`0 errors`) → chụp & soi khung hình trọng điểm (khởi đầu, chuyển cảnh, nhãn, phụ đề) → ghi `REVIEW.md` → `npx hyperframes render --quality looks`.

### Luồng B — Quy trình 4 Pha Factory (`npm run make` · Kiến trúc Compiler `build-index.cjs`)
Phù hợp cho quy trình sản xuất có cổng duyệt Gate 1 / Gate 2 và biên dịch đồng bộ từng từ:
1. **Pha 1 (Cấu hình, Kịch bản chiều sâu & Mỹ thuật)**: Tạo `inputProps.json`, `script.md` (cấm đặt `---` dưới `# Narration`), `beats.json`, `creative-direction.md`, `DESIGN.md` (có `:root`). Ghi nhận `SCRIPT`, `BEATS` → trình duyệt Gate 1 & Gate 2.
2. **Pha 2 (Duyệt Gate, TTS 48kHz & Tài nguyên)**: Chạy `approve --gate GATE1`, `record --stage CREATIVE_DIRECTION`, `approve --gate GATE2`, sau đó chạy `node core/scripts/factory/index.js tts --project <id>` (tự động sinh `narration.mp3`, `timing.json` và trích xuất sẵn `assets/audio/word-map.txt`).
3. **Pha 3 (Blueprint, Compiler & Kiểm định Lớp 1)**: Xuất `PRODUCTION-BLUEPRINT.md`, viết trọn vẹn `build-index.cjs`, chạy `node projects/<id>/build-index.cjs`, xác nhận `npx hyperframes check` đạt `0 error(s)` và ghi nhận `STORYBOARD`, `VIDEO_SPEC`, `VALIDATION`, `PRODUCTION`.
4. **Pha 4 (Render Final, Soi Frame PNG & Hard QC)**: Chạy `npm run make -- --project <id>` (không ký khống `qc.md` trước render), dùng `read_file` soi 100% ảnh PNG trong `output/storyboard-check/`, cập nhật nhận xét thực tế vào `qc.md`, chạy `npm run verify -- --project projects/<id>` đạt 22/22 PASS rồi ghi nhận `FINAL_QA` → `DONE`.

---

## LỆNH THƯỜNG DÙNG

- `npm run doctor` — kiểm tra sức khoẻ hệ thống (Voice Studio, HyperFrames, FFmpeg).
- `npm run services` — khởi động CIT Voice Studio.
- `npm run preview` — mở HyperFrames Studio preview.
- `npm run make -- --project <id>` — kiểm tra Gate 1/2 đã duyệt → TTS → render HyperFrames → verify (fail QC = dừng, không final).
- `npm run verify -- --project projects/<id>` — chạy bộ kiểm định E2E độc lập.
- `npx hyperframes check projects/<id>` — kiểm tra lỗi composition trước khi render.
