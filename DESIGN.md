# DESIGN.md — HYPERFRAME STUDIO V4 (SSOT MOTION & VISUAL SPECIFICATION · MULTI-TOPIC & MULTI-STYLE)

> **Single Source of Truth (SSOT)** khóa các chuẩn kỹ thuật cốt lõi về khung hình, chuyển động vật lý, chiều sâu lớp và đồng bộ âm thanh–hình ảnh cho hệ thống sản xuất video độc bản (HyperFrames Engine v0.9.15).
> Thẩm mỹ, bảng màu, chất liệu và bộ font **THEO TỪNG VIDEO** được định nghĩa tự do trong `projects/<id>/DESIGN.md` (Design Contract) và thư viện tham khảo `templates/design-systems/families/*.md`.
> Hỗ trợ đa tỉ lệ khung hình qua `projects/<id>/inputProps.json`: **`9:16` (`1080 × 1920`, mặc định)** · **`16:9` (`1920 × 1080`)** · **`1:1` (`1080 × 1080`)** @ 30fps.

---

## 1. TỰ DO TRƯỜNG PHÁI ĐỒ HỌA & PHÁ BỎ LỐI MÒN SLIDE (CODE-DRIVEN CINEMA)

- **Tự do chọn trường phái đồ họa bằng code theo cảm xúc chủ đề (Multi-Paradigm Visual Engine)**:
  - **3D Spatial & Camera Flight** (`Three.js` / `WebGL` / `3D GIS & Terrain`): Không gian 3D có chiều sâu và hành trình camera liên tục.
  - **Procedural Simulation & Generative Canvas** (`<canvas>` 2D/3D theo `sim.t`): Hệ thống hạt vật lý, dòng chảy, sóng, mô phỏng sống động.
  - **Mathematical Shaders & Raymarching** (`WebGL GLSL` / `SDF` / `Optical Fields`): Ánh sáng volumetric, chất lỏng, biến hình cấp pixel.
  - **Tactile Mixed-Media & Graded Real Imagery**: Tư liệu/ảnh thật xử lý màu điện ảnh kết hợp đồ họa vector/HUD.
  - **Spatial Kinetic Typography & Editorial/Paper Systems**: Light Editorial (`#F4EFE6`), Cinematic Dark (`#0B0E14`), Kinetic Bold (`#FF4D00` / `#0057FF`), Paper Collage, hoặc Blueprint — không ép bất kỳ dự án nào vào một khuôn mẫu duy nhất.
- **100% Full-Bleed Camera Lens (Cấm khuôn Slide Báo cáo 3 Tầng)**:
  - ❌ **CẤM** lặp lại bố cục slide khô khan ở mọi cảnh kiểu `[meta-top + kicker + headline ở trên] + [hộp SVG ở giữa] + [footer-strip ở dưới]`. Góc máy, tỷ lệ khung và điểm nhìn phải biến hóa theo diễn biến câu chuyện.
- **Đặc quyền Phá Cách & Frame-0 Impact cho Cảnh 1 (`--bg-hook`)**:
  - Cảnh 1 (`s1`, 0–3 giây đầu) được phép dùng bảng màu tương phản gắt (`--bg-hook` / `--ink-hook`) để giữ chân người xem ngay lập tức.
  - Tại `t = 0.0s` (Frame 0) và `t = 0.30s`, thế giới thị giác trung tâm và tiêu đề Hook phải hiện diện ngay trên sân khấu (cấm khởi đầu bằng màn hình trống).
- **Anti-AI Slop Blacklist (Cấm tuyệt đối ở mọi chủ đề)**:
  - ❌ Cấm gradient tím/hồng mặc định vô nghĩa (`linear-gradient(135deg, #6366f1, #a855f7)`).
  - ❌ Cấm vòng tròn phần trăm (`ring progress`), thanh tiến trình phẳng vô hồn hoặc lạm dụng thẻ card/hộp quá 30% số cảnh.

---

## 2. KHUNG HÌNH & VÙNG AN TOÀN ĐA TỈ LỆ

### 2.1. Thông số cơ bản (đọc từ `projects/<id>/inputProps.json`)
- **`9:16` (Mặc định Shorts/Reels/TikTok)**: `1080 × 1920 px` (`Center X = 540px`).
- **`16:9` (YouTube / Landscape Presentation)**: `1920 × 1080 px` (`Center X = 960px`).
- **`1:1` (Square Feed / Carousel Video)**: `1080 × 1080 px` (`Center X = 540px`).
- **Frame rate**: `30 fps` · **Color space**: `sRGB` · **Box-sizing**: `border-box`.

### 2.2. Vùng an toàn tham chiếu (`9:16` — `1080 × 1920`)
| Khu vực | Tọa độ | Mục đích |
| :--- | :--- | :--- |
| **Top Safe** | `y: 0 → 120` | Tránh status bar, tai thỏ, dynamic island. Cấm đặt tiêu đề/avatar. |
| **Bottom Safe** | `y: 1720 → 1920` | Tránh thanh điều hướng & UI tương tác TikTok/Reels. Cấm đặt phụ đề/logo. |
| **Vùng nội dung** | `y: 130 → 1650` | Phân bố cân bằng, không dồn đỉnh, không bỏ trống nửa dưới. |
| **Neo phụ đề Karaoke** | `bottom: 185px` (9:16) / `bottom: 84px` (16:9, 1:1) | Cố định giữa các cảnh, không nhảy vị trí. |

---

## 3. HỆ THỐNG LỚP CHIỀU SÂU & KHÔNG GIAN TRÀN VIỀN (FULL-BLEED SPATIAL STAGE)

```
[Overlay]    Phụ đề (#subs / captions.html) + Global VFX (ánh sáng, vignette, khí quyển)
[Foreground] z-index: 30-39 — Ánh sáng có hướng, HUD/lớp tương tác quang học, vật thể tiền cảnh
[Midground]  z-index: 20-29 — Thế giới/mô phỏng trung tâm (3D Stage / Canvas Simulation / Shader / Living Diagram)
[Background] z-index: 0-19  — Không gian tràn viền (WebGL / Map / Graded Plate / Procedural Surface)
```

- **Full-Bleed Stage (Tràn viền 100%)**: Mở rộng toàn bộ sân khấu từ mép này sang mép kia; không đóng khung header/footer rập khuôn giữa các cảnh.
- **Background**: Không gian vật lý hoặc khí quyển có chiều sâu thật (vẽ tất định seek-safe), tránh nền phẳng vô hồn.
- **Midground**: Thế giới vận động trung tâm (mô phỏng hạt, 3D mesh, đường dòng chảy, cơ chế sống) tự tiến hóa theo thời gian.
- **Foreground**: Ánh sáng volumetric, tiền cảnh tạo thị sai (parallax) hoặc điểm nhấn dẫn mắt.
- **Overlay**: Phụ đề đọc rõ trên mọi nền cảnh (tùy chọn Editorial/Cinematic pill hoặc Karaoke từng từ).

---

## 4. CHẤT LIỆU CÓ CHIỀU SÂU & CHUYỂN CẢNH LIÊN MẠCH (ZERO DEAD FRAME)

### 4.1. Bề mặt & Mô phỏng Tất định (`rng(seed)` / `mulberry32(seed)`)
- Mọi hiệu ứng procedural trên `<canvas>`, `WebGL` / `Three.js` hoặc `SVG` phải dùng seed cố định (`rng(seed)` / `mulberry32(seed)`) và biến thời gian tường minh (`sim.t` hoặc timeline progress) để đảm bảo seek-safe 100%.

### 4.2. Chuyển động Không gian Đa dạng (Cấm lặp công thức `#dust .mote` + 3% zoom)
- Không ép mọi dự án dùng mẫu 16 hạt bụi `#dust .mote` cố định; thay bằng chuyển động sống sinh ra từ chính chất liệu chủ đề (sóng nhiễu, hạt vật lý, hành trình camera 3D, trường sáng shader, dòng dữ liệu hoặc khí quyển tự nhiên).
- Nối các cảnh bằng hành trình camera liên tục (fly-through, match-cut, zoom xuyên lớp) thay vì tắt/bật các trang slide rời rạc.
- Đạt tuyệt đối **`0 freeze events`** (không đứng hình quá 3 giây).

---

## 5. VẬT LÝ CHUYỂN ĐỘNG GSAP (MOTION PHYSICS & WORD-SYNC MANDATE)

### 5.1. Kỷ luật Easing vật lý chân thực
| Loại chuyển động | Ease bắt buộc |
| :--- | :--- |
| Rơi, đập, xuất hiện vật thể (con dấu, ổ khóa, vật thể nảy) | `back.out(1.7)` hoặc `elastic.out(1, 0.5)` |
| Quét bút dạ quang, trượt kính lúp, rà thước đo, cắt khối | `power2.inOut` hoặc `expo.out` |
| Nhảy từng chữ Karaoke | `back.out(3)` |
| Trôi dạt / ánh sáng / nhịp thở `#cam` | `sine.inOut` |
| ❌ CẤM | `power1.out`, `power1.inOut`, `none`, `linear` cho chuyển động chính |

### 5.2. Hai chế độ đồng bộ Timeline & Animation
- **Luồng Modular Sub-Compositions (`compositions/scene-*.html`)**: Mỗi cảnh đăng ký `window.__timelines[id]`, dùng biến mô phỏng `sim = { t: 0 }` chạy tuyến tính (`ease: "none"`) cho `<canvas>` frame-accurate kết hợp GSAP entrance/dissolve (`power3.out`, `power4.out`, `back.out`) và video bay 3D liên hoàn.
- **Luồng Compiler `build-index.cjs` (`T(wordIndex)` / `E(wordIndex)`)**: Cấm gán cứng giây ước lượng (`0.5s`, `1.2s`...). Mọi tween GSAP neo vào mili-giây từ ngữ trong `timing.json`: `T(i)` = `words[i].startMs / 1000`, `E(i)` = `(words[i].startMs + words[i].durationMs) / 1000`, lọc bỏ `---`, khóa chuyển cảnh bằng `anchor(idx, expectedWord)`.

---

## 6. TYPOGRAPHY & PHỤ ĐỀ KARAOKE

### 6.1. Typography tự do theo chủ đề
- Được tự do chọn bộ font phù hợp với chủ đề (Editorial Serif, Geometric Sans, Brutalist Display, Monospace...), miễn là **nhúng `@font-face` cục bộ** từ `assets/fonts/` (đã có sẵn `Be Vietnam Pro` 600–900 `.ttf`/`.woff2` và `Roboto Mono` 500/700 đầy đủ dấu tiếng Việt `vietnamese` + `latin` — tránh dùng `JetBrains Mono` vì thiếu/vỡ dấu tiếng Việt).
- Bọc `<span class="nowrap">` (`white-space: nowrap`) cho thuật ngữ ghép, phiên hiệu, tên riêng để không gãy dòng vô duyên.
- **Số liệu** bắt buộc `font-variant-numeric: tabular-nums`.
- ❌ Cấm cắt chữ (`overflow:hidden`/`ellipsis`), cấm co chữ, cấm render khung rỗng.

### 6.2. Phụ đề Karaoke
- Từng từ bọc `span.sub-word`: `display:inline-block; margin:0 5px; transform-origin:50% 80%`.
- Tắt dòng cũ tại `W[SUB[li+1][0]].s - 0.04` (chống `content_overlap`).
- Từ đang đọc: `scale: 1.18`, `y: -6px`, màu nhấn tương phản cao (`back.out(3)`).

---

## 7. CẤU HÌNH THƯƠNG HIỆU TÙY CHỌN (PER-PROJECT BRAND PROFILE)

- Quản lý qua trường `"brand"` trong `projects/<id>/inputProps.json`:
  - **`"brand": "none"` (Mặc định)**: Video thuần nội dung/kể chuyện độc lập, không ép chèn thẻ Brand Outro hay CTA thương hiệu; cảnh cuối (`sN`) kết thúc bằng bài học đúc kết hoặc câu hỏi mở.
  - **`"brand": "<brand-id>"` (ví dụ `"tien-duong"`)**: Nạp cấu hình từ `brand/<brand-id>/profile.json`. Thẻ `#o-card` căn giữa theo `WIDTH / 2`, tuân thủ CTA chuẩn của hồ sơ thương hiệu đó.

---

## 8. ÂM THANH (EBU R128 · VOICEOVER + PEAK-ALIGNED SFX)

- **Giọng đọc**: CIT Voice Studio (VieNeu-TTS local `:8001`, 48kHz), chọn giọng qua trường `"voice"` trong `inputProps.json` (mặc định `"Hải Đăng"`, hoặc chỉ định giọng khác như `"Thiện Minh"`). Hỗ trợ ngắt nhịp tự nhiên `[nghỉ 300ms]`/`[nghỉ 400ms]` và đệm đầu/đuôi (`lead_in`/`tail`) theo từng cảnh.
- **Chuẩn đo**:
  - `Integrated Loudness`: **-14.0 → -12.0 LUFS** (target -12.5).
  - `True Peak`: **< -1.0 dBFS**.
  - `Loudness Range (LRA)`: **< 8.0 LU**.
- **Peak-Aligned SFX & BGM**: Hỗ trợ kho SFX vật lý/điện ảnh tại `assets/audio/sfx/` (whoosh, impact-bass, ping, pop, riser, glitch, whip, sub-boom). Đặt cue SFX khớp điểm tác động/chuyển động với âm lượng vừa đủ (khoảng `0.22–0.42`) tạo sức nặng âm học mà không lấn giọng đọc; kết hợp khoảng nghỉ tự nhiên (`[nghỉ ...ms]`, `lead_in`/`tail`) để hình ảnh tự kể chuyện; BGM nền (nếu có) giữ mức `-18 → -22dB`.

---

## 9. QUY TRÌNH & LUỒNG THỰC THI (THAM CHIẾU)

Hỗ trợ song song **Luồng A (Autonomous SPEC-first / Modular Sub-Compositions)** và **Luồng B (4 Pha Factory Có Cổng Duyệt)** trong [`AGENTS.md`](file:///d:/AI/HYPERFRAME-STUDIO/AGENTS.md):
- **Luồng A**: `SPEC.md` → Audio/Assets/3D/Shader/Canvas → `compositions/*.html` + `index.html` → `npx hyperframes check` → soi frame + `REVIEW.md` → Render MP4.
- **Luồng B**: Pha 1 (`script.md`, `beats.json`, `inputProps.json`, `creative-direction.md`, `DESIGN.md` → Gate 1 & 2) → Pha 2 (`narration.mp3`, `timing.json`, `word-map.txt`, `PRODUCTION-BLUEPRINT.md`) → Pha 3 (`build-index.cjs` → `index.html`, `video-spec.json`, `storyboard.json`, `hyperframes check`) → Pha 4 (`npm run make`, soi 100% PNG, `qc.md`, 22 cổng QC).

---

## 10. TÀI LIỆU THAM CHIẾU

- [`AGENTS.md`](file:///d:/AI/HYPERFRAME-STUDIO/AGENTS.md) — luật tối cao + 4 pha + QC.
- [`brand/README.md`](file:///d:/AI/HYPERFRAME-STUDIO/brand/README.md) — hướng dẫn cấu hình Brand Profile theo dự án.
- [`rules/bespoke-creativity.md`](file:///d:/AI/HYPERFRAME-STUDIO/rules/bespoke-creativity.md) — Art Direction Sheet + checklist chống rập khuôn.
- [`rules/visual-storytelling.md`](file:///d:/AI/HYPERFRAME-STUDIO/rules/visual-storytelling.md) — safe zones đa tỉ lệ, typography, compiler, phụ đề.
- [`templates/design-systems/DESIGN-TEMPLATE.md`](file:///d:/AI/HYPERFRAME-STUDIO/templates/design-systems/DESIGN-TEMPLATE.md) — khuôn Design Contract cho mỗi video.
- `templates/design-systems/families/*.md` — thư viện Aesthetic Family tham khảo (Light Editorial, Dark Documentary, Kinetic Bold, Paper Collage, Blueprint...).
- `projects/<id>/DESIGN.md` — hợp đồng thiết kế riêng của từng video.
