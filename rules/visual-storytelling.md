# Visual Storytelling Rules — Chuẩn Thiết Kế Đa Khổ Hình (9:16 · 16:9 · 1:1) & Kiến Trúc Compiler

> Nguyên tắc số 1: Hình phải tự kể được câu chuyện bằng cơ chế sống, ánh sáng có chủ đích và chuyển động máy quay liền mạch — xem [`AGENTS.md`](file:///d:/AI/HYPERFRAME-STUDIO/AGENTS.md) và [`rules/bespoke-creativity.md`](file:///d:/AI/HYPERFRAME-STUDIO/rules/bespoke-creativity.md).

---

## 1. KHUNG HÌNH & VÙNG AN TOÀN THEO KHỔ ĐÃ KHAI BÁO (`format`)

Dự án khai báo `format` trong `projects/<id>/inputProps.json` (mặc định `"9:16"`):

1. **Khổ dọc `"9:16"` (`1080 × 1920` — Reels / TikTok / Shorts)**:
   - Vùng nội dung chính: `y: 130 -> 1650`, `x: 60 -> 1020`.
   - Top Safe Zone (`y: 0 -> 120`): Tránh tai thỏ / thanh trạng thái.
   - Bottom Safe Zone (`y: 1720 -> 1920`): Tránh UI tương tác nền tảng; dải phụ đề Karaoke `#subs` đặt tại `bottom: 185px` (rộng `980px`).
2. **Khổ ngang `"16:9"` (`1920 × 1080` — YouTube / Phim tài liệu / Thuyết trình)**:
   - Vùng nội dung chính: `y: 80 -> 900`, `x: 120 -> 1800`.
   - Dải phụ đề Karaoke `#subs` đặt tại `bottom: 84px` (rộng `1240px`, căn giữa tại `X = 960px`).
3. **Khổ vuông `"1:1"` (`1080 × 1080` — Feed / Carousel Video)**:
   - Vùng nội dung chính: `y: 80 -> 880`, `x: 70 -> 1010`.
   - Dải phụ đề Karaoke `#subs` đặt tại `bottom: 84px` (rộng `980px`, căn giữa tại `X = 540px`).

---

## 2. KỶ LUẬT KHÔNG GIAN TRÀN VIỀN & PHÁ BỎ LỐI MÒN SLIDE (CODE-DRIVEN CINEMA)

### 2.1. Chống "Slide Báo Cáo 3 Tầng" & Tư duy Thẻ Card
1. **Đập bỏ bố cục lặp lại giữa các cảnh**:
   - ❌ Cấm đóng khung mọi cảnh theo mẫu cố định `[Header/Kicker trên + Khung SVG 2D ở giữa + Thanh Footer dưới]`.
   - Biến hóa góc máy và bố cục theo mạch truyện: Cảnh 1 mở đại cảnh tràn viền (Full-Bleed), Cảnh 2 zoom cận cảnh vi mô vào mô phỏng `<canvas>` / `WebGL`, Cảnh 3 tách đôi đối chiếu hoặc xuyên lớp 3D, Cảnh 4 tổng hợp dòng chảy hạt/trường lực.
   - Nghiêm cấm vẽ vòng tròn phần trăm (`ring progress` / `donut gauge`), thanh tiến trình phẳng kiểu web/app, hay thẻ hộp bo góc chứa 1 icon đứng yên + chữ chạy bên dưới.
2. **Cấm nhồi nhét văn bản (Zero Text Overload)**:
   - Tuyệt đối không bê nguyên đoạn văn dài dòng lên màn hình. Văn bản chỉ xuất hiện gọn tại vùng thở rồi tan biến để nhường sân khấu cho hình ảnh.

### 2.2. Kỷ luật Typography & Chữ viết
1. **CẤM CẮT CHỮ (NO TRUNCATION)**: Không dùng `overflow: hidden` làm cụt chữ hay `text-overflow: ellipsis`.
2. **CẤM CO CHỮ (NO SHRINK-TO-FIT)**: Không giảm cỡ chữ bất thường gây khó đọc.
3. **CẤM RENDER KHUNG RỖNG (NO EMPTY CONTAINERS)**: Không render khung viền trống khi nhãn rỗng.
4. **Font chữ cục bộ & Hỗ trợ tiếng Việt**:
   - Chọn bộ font phù hợp với chủ đề (ưu tiên `Be Vietnam Pro` 600–900 + `Roboto Mono` 500/700 đã có sẵn bộ `vietnamese` + `latin` `.woff2`/`.ttf` trong `assets/fonts/` — **tránh `JetBrains Mono` vì thiếu/vỡ dấu tiếng Việt**), khai báo `@font-face` cục bộ trong `<style>`.
   - Bọc `<span class="nowrap">` (`white-space: nowrap`) cho từ ghép kỹ thuật/tên riêng để tránh gãy dòng giữa từ.
   - Các bộ đếm số bắt buộc bật `font-variant-numeric: tabular-nums`.

---

## 3. VẬT LÝ HỌC CHUYỂN ĐỘNG GSAP & ĐỒNG BỘ TIMELINE

1. **Bảng Quy Chuẩn Easing Vật Lý**:
   - **Cấm Easing Mặc Định Vô Hồn**: Nghiêm cấm dùng `power1.out`, `power1.inOut` hay `none` / `linear` cho chuyển động không gian chính (cho phép `ease: "none"` trên tween mô phỏng `sim = { t: 0 }` của `<canvas>`, thanh `progress`, và vòng lặp nền `#dust`).
   - **Va chạm, Rơi, Xuất Hiện Vật Thể**: Dùng `ease: "back.out(1.7)"` hoặc `ease: "elastic.out(1, 0.5)"`.
   - **Quét, Trượt, Dẫn Hướng Mắt**: Dùng `ease: "power2.inOut"`, `ease: "power3.out"` hoặc `ease: "expo.out"`.
   - **Nhảy Từng Chữ Phụ Đề Karaoke**: Dùng `ease: "back.out(3)"`.
   - **Chuyển Động Máy Quay `#cam`**: Dùng `ease: "sine.inOut"`.
2. **Hai Kiến trúc Timeline & Audio**:
   - **Modular Sub-Compositions (`compositions/scene-*.html` + `captions.html`)**: Mỗi cảnh đăng ký `window.__timelines[id]`, video bay 3D hoặc đồ họa `<canvas>` tự chủ, voiceover `[nghỉ ...ms]` theo cảnh + SFX khớp đỉnh sóng từ `assets/audio/sfx/`.
   - **Compiler `build-index.cjs` (`T(wordIndex)` & `E(wordIndex)`)**: Toàn bộ timeline GSAP neo trực tiếp vào mảng timing từng từ trong `timing.json`.
3. **Nhịp Máy Quay Điện Ảnh & Chống Đứng Hình (`0 freeze events`)**:
   - Bay camera 3D liên hoàn hoặc sân khấu `#cam` vận động đa hướng (`punch-in`, `pull-back`, `pan-left`, `pan-right`, `breathe`) kết hợp nối mạch Match-Cut.
   - Bắt buộc có chuyển động môi trường nền với số lần lặp hữu hạn `Math.max(0, Math.floor(TOTAL / cyc) - 1)` và seed cố định `rng(seed)` / `mulberry32(seed)`.

---

## 4. KIẾN TRÚC COMPILER & MODULAR SUB-COMPOSITIONS

- **Luồng A — Modular Sub-Compositions** (`index.html` + `compositions/scene-*.html` + `compositions/captions.html`): Dùng `SPEC.md` → dựng tài nguyên (`<canvas>`, `WebGL`/`Three.js`, `GLSL`, dữ liệu 3D hoặc tư liệu xử lý màu) → `compositions/*.html` → `npx hyperframes check` → `REVIEW.md` → `npx hyperframes render`.
- **Luồng B — Compiler `build-index.cjs`** (Zero Hand-Coded Timestamps): Đọc `inputProps.json` và `assets/audio/timing.json`, lọc bỏ `---`, dùng `anchor(idx, expect)` khóa mốc cảnh, xuất đồng bộ `index.html`, `specs/video-spec.json` và `storyboard.json`.

---

## 5. PHỤ ĐỀ LINH HOẠT (KARAOKE HOẶC CINEMATIC CAPTIONS) CHỐNG CHỒNG LẤP

- **Tự do chọn phong cách phụ đề phù hợp chủ đề**:
  - **Cinematic / Editorial Pill (`captions.html`)**: Cụm câu gọn theo nhịp thở lời đọc, làm nổi bật từ khóa bằng màu nhấn, tự động fade mượt ở ranh giới câu (phù hợp phim tài liệu, kể chuyện 3D/shader).
  - **Karaoke Word-Synced (`#subs`)**: Phân dòng 9–10 từ/dòng, khóa tắt dòng cũ tại **`W[SUB[li + 1][0]].s - 0.04`**, từng từ `span.sub-word` phóng `scale: 1.18, y: -6` (`back.out(3)`).
- Cả hai kiểu đều bắt buộc gắn **`data-track-kind="captions"`** để không chồng chéo với đồ họa cảnh.

---

## 6. KẾT PHIM & THẺ BRAND OUTRO (THEO CẤU HÌNH `brand`)

- **Khi `brand: "none"` (mặc định)**: Cảnh cuối (`sN`) kết thúc tự nhiên theo mạch cảm xúc/thông điệp của bộ phim, giữ micro-motion đến hết `TAIL` (`1.4s`).
- **Khi `brand: "<id>"` (ví dụ `"tien-duong"`)**: Đọc `brand/<id>/profile.json`, hiển thị thẻ Brand Outro căn giữa tuyệt đối theo trục ngang (`Center X = WIDTH / 2`) ngay trong `0.15s .. 0.85s` đầu của cảnh cuối (`SC[SC.length - 1].start`), nhấn highlight CTA chuẩn của brand tại `T(ctaWordIndex)` và giữ micro-motion chống freeze frame.

---

## 7. TIÊU CHUẨN ÂM THANH: EBU R128 & PEAK-ALIGNED SFX

- Giọng đọc từ CIT Voice Studio (`:8001`, 48kHz) theo `voice` và `ttsSpeed` đã khai báo (hỗ trợ ngắt nhịp `[nghỉ ...ms]` theo từng cảnh).
- Hỗ trợ trộn thêm **Peak-Aligned SFX** từ `assets/audio/sfx/` đặt sau điểm tác động thị giác `+1 frame` và giữ âm lượng không lấn giọng đọc.
- Chuẩn đo EBU R128: `Integrated Loudness` **-14.0 đến -12.0 LUFS**, `True Peak` **< -1.0 dBFS**, `Loudness Range (LRA)` **< 8.0 LU**.
