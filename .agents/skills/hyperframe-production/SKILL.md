---
name: hyperframe-production
description: >-
  End-to-end HyperFrame Studio V6 video production runbook for Windows local
  workflows: topic-adaptive visual direction, per-scene CIT Voice Studio 48kHz
  recording, real Wikimedia/NOAA archival media verification, parallel scene
  subagent orchestration with safe-zone contracts and 429 recovery, deterministic
  Canvas 2D / Three.js WebGL authoring, and snapshot-first delivery rendering.
  Use when creating a multi-scene video inside HYPERFRAME-STUDIO.
---

# HyperFrame Studio V6 — Production Runbook

Sổ tay kỹ thuật thực chiến (tùy chọn, không ép quy trình cứng) để dựng video nhiều cảnh sắc nét, đúng chất liệu và tránh lặp lại các lỗi đặc thù trên Windows.

## 1. Chốt hướng thẩm mỹ & Quản trị Quota
- **Mở phiên sạch & chọn model hợp lý**: Bắt đầu mỗi video ở **1 cuộc trò chuyện mới** (tránh kéo theo hàng trăm nghìn token lịch sử cũ). Mặc định dùng **`Gemini 4 Hydrogen (XHigh)`** cho phần lớn video 2D/ảnh tư liệu; chỉ nâng lên **`Gemini 4 Neon (High)`** khi có cảnh 3D Three.js, shader hoặc mô phỏng phức tạp.
- Khi người dùng chưa chốt phong cách cụ thể, đề xuất **2–3 hướng thẩm mỹ khác biệt rõ ràng** phù hợp nội dung (ví dụ: Depth Parallax Documentary, Dark-Tech Precision + 3D, Archival Blueprint/Collage, Kinetic Editorial) thay vì lặp lại khuôn mẫu video trước đó.
- Chọn chất liệu theo từng cảnh: **Canvas 2D / SVG phân lớp** cho minh họa & cắt lớp; **Three.js WebGL** chỉ cho cảnh cần không gian 3D thật; **ảnh/bản đồ thật** cho địa danh & sự kiện thật.

## 2. Thu giọng tách cảnh (Windows + CIT Voice Studio `:8001`)
- Luôn tạo `scenes.json` có `prePad`/`postPad` (0.15–0.35s) để nhịp lời bình có khoảng thở tự nhiên.
- **Mẹo Windows quan trọng**: Trên shell non-interactive, nếu khởi chạy `CIT-Voice-Studio.exe` ở một lệnh riêng, tiến trình có thể tắt khi shell thoát. Hãy khởi chạy, chờ `http://127.0.0.1:8001` sẵn sàng, rồi gọi `npm run studio -- voice <id> --scenes scenes.json` **trong cùng một lệnh PowerShell** (ép `[Console]::OutputEncoding = [System.Text.Encoding]::UTF8`).
- Khóa chính xác `startSec` và `durationSec` của từng cảnh từ `assets/audio/timing.json` **trước khi** viết cảnh; sinh phụ đề `karaoke-clean` (cỡ chữ 16:9 nên tinh chỉnh ~40px, `bottom: 46px` để giữ thoáng khung hình).

## 3. Ảnh tư liệu thật & Nhạc nền
- Với tư liệu khoa học/lịch sử/địa lý (NOAA, NASA, US Navy, bản đồ), có thể truy vấn trực tiếp Wikimedia Commons API (`commons.wikimedia.org/w/api.php`) kèm `User-Agent` rõ ràng.
- **Bắt buộc soi từng ảnh tải về bằng `read_file`** trước khi nhúng để loại ảnh lạc đề và cắt sạch viền trắng/chú thích thừa (bằng Python Pillow) nếu có.
- Trộn 3 lớp âm thanh sạch: narration (`1.0`), BGM ambient nhẹ (`0.14–0.18`, fade in/out), SFX nhấn chuyển cảnh tiết chế (`0.16–0.24`, đặt `data-duration` không vượt độ dài thật của file MP3).

## 4. Phân tán Subagent song song (> 6 cảnh), Phân tầng Model & Safe-Zone
- Chốt ở agent chính: bảng màu, typography, timing từng cảnh, và **safe-zone tuyệt đối** (ví dụ tránh dải HUD mép phải và dải phụ đề đáy).
- **Chạy tối đa 2 subagent mỗi đợt** (chia theo lô 3–4 cảnh/subagent) để tránh nghẽn burst `429` gây mất trắng output đang suy nghĩ dở.
- **Phân tầng `Model` tiết kiệm quota**: giao tier `flash` cho subagent làm việc phụ (tra cứu ảnh, lọc JSON/log, cảnh ảnh tư liệu/text đơn giản); giữ `inherit` cho cảnh Canvas 2D nhiều lớp nghệ thuật hoặc Three.js WebGL phức tạp.
- **Xử lý khi subagent gặp lỗi quota `429`**: Kiểm tra thư mục `compositions/` trên ổ đĩa trước (`Get-ChildItem`) vì subagent thường đã ghi xong file trước lượt tóm tắt; kiểm tra cú pháp file đã ghi rồi chỉ viết bổ sung các cảnh còn thiếu ở agent chính.

## 5. Hợp đồng kỹ thuật Canvas 2D & Three.js trong HyperFrames
- Mọi animation điều khiển bằng 1 timeline GSAP paused (`state = { t: 0 }` + `onUpdate: () => draw(state.t)` + gọi `draw(0)` ngay để frame 0 không đen). Không dùng `requestAnimationFrame`, `setInterval`, hay `Math.random()` trong `draw(t)`.
- **Three.js cục bộ (`studio init --three`)**: Nạp `assets/vendor/three.module.js` trong `index.html` gán `window.THREE`; dùng `THREE.PCFShadowMap` (không dùng `PCFSoftShadowMap` đã deprecated) và `preserveDrawingBuffer: true`.
- Với số đo trên HUD hẹp (vd `-10.984 m`), luôn đặt `white-space: nowrap` để tránh rớt đơn vị xuống dòng.

## 6. Soi pixel thật & Render giao hàng
1. Chạy kiểm tra từ thư mục gốc repo: `node node_modules/hyperframes/bin/hyperframes.mjs check projects/<id> --json`.
2. Chụp snapshot rải đều **mọi cảnh** (`npx hyperframes snapshot projects/<id> --at ...`). Để tiết kiệm token đọc ảnh, đọc các file **`contact-sheet-*.jpg`** sinh sẵn trước để rà tổng thể toàn bộ cảnh, sau đó chỉ gọi `read_file` xem ảnh PNG độ phân giải đầy đủ ở những khung nghi có lỗi chữ, đè HUD hoặc tràn dòng.
3. Xuất bản cuối + mastering EBU R128 + verify: `npm run studio -- render <id> --quality delivery` (từ V6 đã sửa `cwd` cho `check`, nếu vẫn gặp lỗi thoát tạm thời `0xC0000409` trên Windows sau khi bước 1 đã pass thì thêm `--skip-check`), sau đó chạy `npm run studio -- package <id>`.
4. Lưu ý **FFmpeg 9.0.2**: dùng `-fps_mode vfr` thay cho `-vsync vfr`; trên PowerShell 5.1 dùng here-string `@' ... '@` khi chạy Python/Node inline.
