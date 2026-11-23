# AGENTS.md — HYPERFRAME STUDIO V5 (HYPERFRAMES-NATIVE CREATIVE VIDEO OS)

## 1. Triết lý V5: Tự do Sáng tạo · HyperFrames-Native

- **Engine chuẩn duy nhất**: **HyperFrames CLI v0.9.15** theo cấu trúc modular (`projects/<id>/index.html` + `compositions/scene-*.html` + `assets/` + `project.json` + `SPEC.md`). Mở và chỉnh được trực tiếp trong HyperFrames Studio Preview.
- **Zero Fixed Style**: Tự do tuyệt đối về thể loại, tỷ lệ khung hình (`16:9`, `9:16`, `1:1`, `4:5`, `WxH`), nhịp dựng, bảng màu, runtime (GSAP, Three.js, WebGL/GLSL Shaders, Canvas 2D/3D, Lottie, Anime.js, Video/Footage thật) và 450+ blocks trong HyperFrames Registry.
- **Native Multi-Track Audio**: Toàn bộ giọng đọc, nhạc nền, SFX và tiếng video gốc được mix trực tiếp trong HyperFrames (`<audio id="...">`, `<hf-audio-group>`, `data-fx-carve`). `studio render` chuẩn hóa EBU R128 **2-pass không phá hủy** trên chính bản mix của MP4 (tự giữ nguyên dynamic gốc cho `music`, `silent`, hoặc `--raw-audio`).

---

## 2. Quy trình 1-Stop Creative Approval & Vòng lặp Sửa

### Luồng sản xuất mới (1-Stop → Full Auto)
1. **Ingest Đầu vào**: Người dùng có thể đưa ý tưởng thô, ghi chú, link web/bài báo (`search_web` / `npx hyperframes capture`), link Figma (`/figma`), video mẫu (`/reverse-any-video` / `/style-sampling`), hoặc file footage quay sẵn (`studio silence` + `studio cutout`).
2. **Trình 1 Bản Đề xuất Trọn gói (Dừng duy nhất 1 lần)**: Gửi gọn cho người dùng duyệt:
   - Concept / Hook 3s đầu + Cấu hình dự án (`format`, `fps`, `duration`, `profile`: `broadcast|music|silent|footage`, `voice`, `music`, `brand`).
   - Toàn bộ kịch bản/lời thoại (nếu có VO) + Ngôn ngữ thị giác & Danh sách cảnh (shotlist).
   - *(Khuyến nghị cho concept thiết kế mới hoàn toàn)*: Dựng nhanh 1 scene mở đầu, chụp PNG và đính kèm luôn làm Style Frame mẫu.
3. **Full-Auto tới `output/final.mp4`**: Ngay khi người dùng duyệt 1 lần → kích hoạt skill [`video-director`](file:///d:/AI/HYPERFRAME-STUDIO/.agents/skills/video-director/SKILL.md) tự động chạy trọn mạch không hỏi thêm:
   - `studio init` → `studio voice` / tạo media / `studio captions` → dựng modular `compositions/scene-*.html` + mix multi-track audio → **3-Layer Quality Gate** → giao `output/final.mp4` + gợi ý `npm run preview`.

### Vòng lặp Chỉnh sửa Sau Render (Iteration Loop)
1. Chạy `npx hyperframes history projects/<id> --since mine` để tôn trọng mọi chỉnh sửa thủ công của người dùng trong Studio.
2. Chỉ sửa đúng `compositions/scene-XX.html` hoặc track cần chỉnh.
3. Chụp kiểm tra riêng cảnh đó: `npx hyperframes snapshot projects/<id> --composition scene-XX`, đọc PNG bằng `read_file`, cập nhật `REVIEW.md`.
4. Chạy lại `npm run studio -- render <id>`.

---

## 3. Creative Router (Chọn Đúng Skill theo Thể loại)

| Loại yêu cầu / Đầu vào | Skill & Công cụ ưu tiên |
| :--- | :--- |
| **Điều phối tổng & Video đa thể loại** | [`video-director`](file:///d:/AI/HYPERFRAME-STUDIO/.agents/skills/video-director/SKILL.md) + `hyperframes` |
| **Kịch bản sâu, Hook 3s, Khử văn AI** | `content-studio` + `humanizer` |
| **Chuyển động GSAP / Three.js / Shader / Lottie** | `hyperframes-animation` + `hyperframes-keyframes` + `hyperframes-registry` |
| **Mix nhạc nền, Voiceover Carve, Ducking, FX** | `hyperframes-audio` + `studio voice` (CIT Voice `:8001` khi đọc tiếng Việt) |
| **Ảnh, Video AI, BGM, SFX, Grade, Cutout** | `media-use` + `muse-media` + `gemini-api-cli` |
| **Talking-head / Video quay sẵn** | `studio silence` + `studio cutout` + `hyperframes` (`routes/talking-head-recut.md`) |
| **Launch sản phẩm / Quay web thật** | `npx hyperframes capture <url>` + `hyperframes` (`routes/product-launch-video.md`) |
| **Từ thiết kế Figma / Slide trình chiếu** | `figma` / `slideshow` |
| **Dựng lại / Lấy cảm hứng từ video mẫu** | `reverse-any-video` / `style-sampling` |

---

## 4. Cổng Chất lượng Thích ứng (3-Layer Adaptive Gate) & Khóa Bất biến

1. **Lớp 1 — Technical & Content Safety**: `npx hyperframes check projects/<id> --json` (`0` lỗi `lint`/`runtime`/`audio`) + `studio lint <id>` (khóa fact-check điều luật/số `%` với `script.md` khi có, và `forbiddenCtaPatterns` khi `brand != "none"`).
2. **Lớp 2 — Visual Inspection Bắt buộc (`REVIEW.md`)**: Chụp `npx hyperframes snapshot projects/<id> --review`, **soi PNG thực tế bằng `read_file`**, sửa lỗi đè chữ/bố cục nếu thấy rồi mới ghi `REVIEW.md`. `studio render` tự động chặn nếu thiếu `REVIEW.md` hoặc `REVIEW.md` cũ hơn `index.html`/`compositions/*.html`.
3. **Lớp 3 — Render & Adaptive Verify**: `studio render <id>` tự chạy non-destructive EBU R128 mastering (với `broadcast`/`footage`) và `studio verify` theo profile (H.264 `yuv420p`, `WxH`, `fps`, bitstream decode, black/freeze, A/V sync, loudness).

**Hai khóa bất biến:**
- **Chính xác Dữ kiện & Địa lý**: Không bịa số liệu, mốc lịch sử hay điều luật; bản đồ Việt Nam phải đầy đủ đất liền và hải đảo.
- **Evidence-Based Completion**: Chỉ báo hoàn tất khi đã chạy verify xanh và đã tự soi ảnh PNG thực tế.

---

## 5. Lệnh CLI V5 (`studio`)

- `npm run doctor` — kiểm tra HyperFrames, FFmpeg, Assets, CIT Voice (`:8001`), Python Cutout.
- `npm run services` — khởi động CIT Voice Studio (`:8001`).
- `npm run studio -- init <id> [--format 16:9|9:16|1:1|4:5|WxH] [--profile broadcast|music|silent|footage] [--brand none|<id>] [--fonts ...]`
- `npm run studio -- fonts <list|add|sync>` — quản lý kho font tiếng Việt offline (`Be Vietnam Pro`, `Roboto Mono`, `Playfair Display`, `Oswald`, `Patrick Hand`, ...).
- `npm run studio -- voice <id> [--script <md> | --text "..."] [--voice "Hải Đăng"] [--out ...]` — sinh MP3 48kHz + `timing.json` + `timing.js` (`T()`/`E()`/`anchor()`) + `.srt` + `word-map.txt`.
- `npm run studio -- captions <id> [--style editorial|karaoke|minimal] [--inject]` — sinh `compositions/captions.html`.
- `npm run studio -- silence <media>` / `cutout <video> <out-dir>` — công cụ xử lý footage quay sẵn.
- `npm run studio -- lint <id>` / `verify <id>` / `render <id>` / `preview [id]` / `package <id>`.
