---
name: video-director
description: >-
  Skill điều phối sáng tạo tổng của HyperFrame Studio V5. Kích hoạt khi người dùng đưa ý tưởng,
  link web/bài viết, Figma, video mẫu hoặc footage thô để sản xuất bất kỳ thể loại video nào
  (explainer, documentary 3D/shader, talking-head, product launch, music video, AI hybrid film,
  kinetic typography, data-viz) theo quy trình 1-Stop Approval trên kiến trúc modular HyperFrames.
---

# Video Director — HyperFrame Studio V5 Playbook

Skill này kết nối trực tiếp các bộ skill official của HyperFrames, CIT Voice Studio, AI Media (`media-use`, `muse-media`, `gemini-api-cli`), và `studio` CLI thành một quy trình làm video đa chủ đề **tự do, sạch sẽ và đạt chuẩn xuất xưởng**.

---

## 1. Input Ingestion Protocol (Nạp Mọi Loại Đầu Vào)

Xác định ngay đầu vào của người dùng thuộc dạng nào trước khi lên phương án:
1. **Ý tưởng thô / Chủ đề / Ghi chú**: Nếu là chủ đề kiến thức, lịch sử, khoa học, kinh tế, pháp lý → áp dụng tư duy **First-Principles** (bóc cơ chế nguyên lý gốc, điểm mù nhận thức, không liệt kê hời hợt) và đọc `content-studio` + `humanizer` để viết Hook 3s + lời thoại tự nhiên không giọng AI.
2. **URL bài viết / Website sản phẩm**:
   - Đọc nội dung bằng `search_web` hoặc chụp màn hình/motion web thật bằng `npx hyperframes capture <url> --json`.
   - Khi làm video giới thiệu sản phẩm/app, ưu tiên hình ảnh/UI thật vừa capture (tham khảo `hyperframes/references/routes/product-launch-video.md`).
3. **Link Figma**: Kích hoạt skill `figma` để lấy design tokens, component, frame states.
4. **Video mẫu cần dựng lại hoặc học phong cách**:
   - Muốn dựng lại chính xác → `reverse-any-video`.
   - Muốn làm tập mới cùng phong cách → `style-sampling`.
5. **Footage quay sẵn / Talking-head**:
   - Đo khoảng im lặng: `npm run studio -- silence <video> --out <project>/assets/silence-map.json`.
   - Nếu cần người nói nổi trước đồ họa/sơ đồ: `npm run studio -- cutout <video> <project>/assets/cutout/ --format webm`.

---

## 2. Creative Router & Visual Paradigms

Chọn **Trường phái Hình ảnh & Nhóm Kỹ thuật** xuất phát từ bản chất đề tài — **cấm mặc định một khuôn**:

1. **3D Spatial & Camera Flight** (`Three.js` / `WebGL` / `hyperframes-keyframes`): bay xuyên không gian 3D, kiến trúc, lịch sử/địa lý (bản đồ Việt Nam dùng ranh giới độ phân giải đầy đủ cả đất liền & hải đảo), cơ chế máy móc.
2. **Procedural Simulation & Generative Canvas** (`<canvas>` theo timeline + `mulberry32(seed)`): vật lý hạt, sóng, dòng chảy kinh tế, trường lực, biểu đồ sống (`hyperframes-registry` / `types/data.md`).
3. **GLSL Shaders & Optical Fields**: ánh sáng volumetric, chất lỏng, biến hình toán học, hiệu ứng khí quyển.
4. **Tactile Mixed-Media & AI Hybrid**: ảnh/clip sinh từ `muse-media`, `gemini-api-cli`, `media-use` (HeyGen) kết hợp color grade điện ảnh (`npx hyperframes media-treatment`) + HUD vector/typographic sắc nét.
5. **Talking-Head & Editorial Overlays**: video quay thật cắt nhịp gọn, cutout người nói đứng trước đồ họa, khoanh vẽ tay SVG + captions động.
6. **Kinetic Typography & Music Visuals**: chữ chuyển động theo beat nhạc, không nhất thiết phải có voiceover (`profile: "music"` hoặc `"silent"`).

---

## 3. Creative Craft Principles (Gu Thẩm Mỹ Tinh Gọn)

Những nguyên tắc cốt lõi giúp video có chất lượng điện ảnh thay vì giao diện AI đại trà:
- **Phá bỏ khuôn Slide 3 Tầng**: Không đóng khung lặp lại `[Header + Hộp SVG ở giữa + Footer]` qua mọi cảnh. Mỗi cảnh là một góc ống kính **Full-Bleed** khác nhau (đại cảnh, cận cảnh, mặt cắt, split-screen, 3D fly-through).
- **Frame-0 Visual Impact**: Tại `t = 0.0s`, khung hình mở đầu đã phải có chủ thể + tiêu đề Hook rõ nét (không mở màn bằng màn hình trống rồi mới fade-in chậm).
- **Physical GSAP Easing**: Chuyển động không gian chính dùng ease có trọng lượng (`back.out(1.7)`, `elastic.out(1, 0.5)`, `power2.inOut`, `power3.out`, `expo.out`). Chỉ dùng `ease: "none"` cho biến mô phỏng `<canvas>`/`WebGL` (`sim = { t: 0 }`) hoặc thanh tiến độ.
- **Tất định & Seek-Safe 100%**: Luôn dùng `gsap.fromTo` trong scene (tránh `from` bị trôi khi tua ngược), `mulberry32(seed)` thay `Math.random()`, không `repeat: -1`, không `setTimeout`/`Date.now()`.
- **Typography Tiếng Việt Đa Phong Cách**: Chọn 1–2 họ font khớp đúng khí chất từ 5 họ đã cài sẵn (`be-vietnam-pro` hiện đại, `playfair-display` điện ảnh/triết học, `oswald` poster/impact, `roboto-mono` số liệu/kỹ thuật, `patrick-hand` viết tay/kể chuyện) hoặc cài thêm bằng `studio fonts add`. Bọc `.nowrap` cho tên riêng/thuật ngữ ghép, bật `tabular-nums` cho số đếm, cỡ chữ đọc được đủ lớn và tương phản chuẩn WCAG AA.
- **Acoustic Weight & Multi-Track Mix**:
  - Giọng Việt dùng `[nghỉ ...ms]` có chủ đích trong lời thoại để hình ảnh kịp thở.
  - Gắn nhạc nền + SFX từ `assets/audio/sfx/` qua các thẻ `<audio id="..." class="clip" data-start="..." data-duration="..." data-volume="...">`.
  - Khi có nhạc nền dưới giọng đọc, nhóm VO vào `data-audio-group="voiceover"` và chạy Voiceover Carve (`hyperframes-audio`) để nhạc nhường dải tần cho giọng tự nhiên.

---

## 4. 1-Stop Complete Proposal Template (Trình Duyệt 1 Lần)

Sau khi Ingest đầu vào, trình gọn **1 bản duy nhất** cho người dùng duyệt:

```markdown
## Đề Xuất Sản Xuất Video: <Tiêu đề>

- **Thể loại & Hướng tiếp cận**: <mô tả 2 câu góc nhìn đắt giá nhất + Hook 3s đầu>
- **Cấu hình (`project.json`)**: `<format> | <fps>fps | ~<N>s | profile: <broadcast|music|silent|footage> | brand: <none|id>`
- **Âm thanh & Font**: Giọng `<tên hoặc Không VO>` · Nhạc/SFX `<mô tả>` · Font `<họ font Việt>`
- **Ngôn ngữ thị giác**: <chọn trường phái hình ảnh, bảng màu chủ đạo, lý do hợp chủ đề>

### Kịch bản / Lời thoại (nếu có VO)
> <Toàn bộ lời thoại tự nhiên đã gọt bỏ giọng AI, có dấu ngắt nhịp [nghỉ ...ms] và không chứa số liệu bịa đặt>

### Phân cảnh (Shotlist)
| Cảnh | Thời lượng | Hình ảnh & Chuyển động | Âm thanh / SFX |
| :--- | :--- | :--- | :--- |
| `scene-01` | ... | ... | ... |
```

*(Với concept thiết kế mới hoàn toàn có mức đầu tư mỹ thuật cao, có thể dựng nhanh 1 cảnh mở đầu, chụp 1 ảnh PNG bằng `npx hyperframes snapshot` và đính kèm ngay vào bản đề xuất để người dùng chốt gu thị giác trong cùng 1 lượt duyệt.)*

---

## 5. Full-Auto Modular Production Playbook

Ngay sau khi người dùng duyệt, thực hiện tuần tự đến `output/final.mp4`:

1. **Khởi tạo dự án**:
   ```powershell
   npm run studio -- init <id> --format <16:9|9:16|1:1|4:5> --profile <profile> --brand <none|id> --fonts <slugs> --duration <sec> --title "..."
   ```
   *(Nếu cần thêm font mới từ Google Fonts có hỗ trợ tiếng Việt: `npm run studio -- fonts add "Space Grotesk:wght@500;700"` rồi `fonts sync <id>`.)*
2. **Tạo tài nguyên Audio & Media**:
   - Nếu có lời thoại (lưu `script.md` với mục `# Narration` để `studio lint` đối chiếu fact-check):
     ```powershell
     npm run studio -- voice <id> --script script.md --voice "<voice>" --speed 1.0
     ```
     Lệnh này tạo `assets/audio/narration.mp3`, `timing.json`, **`timing.js`** (chứa `T(idx)`, `E(idx)`, `anchor(idx, word)` cho các scene), `subtitles.srt` và `word-map.txt`.
   - Nếu cần phụ đề:
     ```powershell
     npm run studio -- captions <id> --style editorial --inject
     ```
   - Chép SFX cần dùng từ `assets/audio/sfx/` vào `projects/<id>/assets/audio/` và tạo/tải BGM, ảnh, clip AI (`media-use` / `muse-media` / `gemini-api-cli`).
3. **Dựng `index.html` & `compositions/scene-*.html`**:
   - Tuân thủ HyperFrames contract (`<template>`, `#root`, `host id === data-composition-id === window.__timelines[id]`, `fromTo`, không tween transform trên `.clip`, mọi `<audio>` phải có `id`, đường dẫn `assets/...` không có `/` đầu).
   - Có thể nhúng `<script src="../assets/audio/timing.js"></script>` hoặc inject các mốc `T()`/`E()` để đồng bộ animation chính xác theo từng từ.
4. **3-Layer Quality Gate**:
   - **Check tĩnh & Nội dung**:
     ```powershell
     npm run studio -- lint <id>
     npx hyperframes check projects/<id> --json
     ```
   - **Soi hình thật & Ghi `REVIEW.md`** (bắt buộc để mở khóa `studio render`):
     ```powershell
     npx hyperframes snapshot projects/<id> --review
     ```
     Dùng `read_file` xem **từng ảnh PNG** vừa chụp, kiểm tra đọc chữ, tương phản, rìa khung, chuyển cảnh, phụ đề; sửa code ngay nếu có lỗi, chụp lại rồi ghi nhận xét thật vào `projects/<id>/REVIEW.md`.
   - **Render, Mastering & Verify**:
     ```powershell
     npm run studio -- render <id>
     ```
     *(Tùy chọn đóng gói 3 thumbnail & `chapters.json`: `npm run studio -- package <id>`).*
5. **Báo cáo & Preview**: Giao đường dẫn `projects/<id>/output/final.mp4`, tóm tắt kết quả `verify-report.json`, và gợi ý mở `npm run preview -- <id>` để tinh chỉnh thêm nếu muốn.

---

## 6. Vòng lặp Chỉnh sửa Sau Render (Post-Render Iteration)

Khi người dùng xem `final.mp4` hoặc chỉnh trực tiếp trên HyperFrames Desktop App/Studio rồi yêu cầu sửa tiếp:
1. Chạy `npx hyperframes history projects/<id> --since mine` xem người dùng vừa sửa gì trong Studio để **không ghi đè công sức của họ**.
2. Chỉ mở và sửa đúng file `compositions/scene-XX.html` (hoặc track audio) liên quan.
3. Chụp kiểm tra đúng scene vừa sửa: `npx hyperframes snapshot projects/<id> --composition scene-XX`.
4. Soi PNG bằng `read_file`, cập nhật `projects/<id>/REVIEW.md`.
5. Chạy `npm run studio -- render <id>` để xuất lại `output/final.mp4`.
