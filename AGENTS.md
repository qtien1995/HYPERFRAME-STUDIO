# AGENTS.md — HYPERFRAME STUDIO V6

> **Craft-First · Zero Handcuffs.** Sáng tạo tự do hoàn toàn như một dự án HyperFrames độc lập, có sẵn hạ tầng cục bộ hỗ trợ (5 họ font Việt WOFF2, GSAP, Three.js, 11 SFX, CIT Voice 48kHz, RVM cutout, EBU R128 mastering).

## 1. Nguyên tắc Sáng tạo & Chất lượng

- **Tự do phương pháp**: Tự chọn tỷ lệ khung hình, phong cách, cấu trúc scene và runtime (Canvas 2D, SVG, CSS, GSAP, Three.js, Shader, Lottie, footage thật, ảnh/bản đồ thật). Không có quy trình duyệt cứng, không ràng buộc thương hiệu hay CTA.
- **Đa dạng phong cách theo chủ đề**: Khi chưa chốt style cố định, chủ động đề xuất 2–3 hướng thẩm mỹ khác biệt phù hợp nội dung thay vì lặp lại 1 khuôn mẫu video cũ.
- **Phân tán subagent cho video dài (> 6 cảnh)**: Chốt kịch bản, timeline và design tokens chung ở agent chính, sau đó gọi song song nhiều subagent (mỗi agent phụ trách 3–4 cảnh) để từng cảnh đạt độ sâu mỹ thuật tối đa thay vì viết dồn vội trong 1 lượt.
- **Đúng chất liệu cho từng cảnh**:
  - Minh họa trực quan, sơ đồ, cắt lớp địa chất/kỹ thuật → ưu tiên **Canvas 2D / SVG phân lớp art-directed** (có ánh sáng, đổ bóng, texture, chiều sâu).
  - Chỉ dùng **Three.js / WebGL** khi cảnh thực sự cần khối 3D hoặc góc máy không gian thực.
  - Địa danh/sự kiện có thật → ưu tiên ảnh tư liệu và bản đồ vệ tinh thật thay vì vẽ ước lệ.
- **Nhịp giọng đọc tự nhiên**: Với video nhiều cảnh có lời bình, ưu tiên thu giọng **tách từng cảnh** (`studio voice <id> --scenes scenes.json`) có khoảng thở (`prePad`/`postPad`) thay vì đọc liền 1 mạch.
- **Tự soi ảnh thật trước khi giao**: Chụp snapshot bằng `npx hyperframes snapshot <dir>` và đọc PNG thực tế qua `read_file` để sửa lỗi chữ, bố cục hoặc hình ảnh sơ sài trước khi xuất MP4 cuối.
- **Trung thực dữ kiện**: Không bịa số liệu, mốc lịch sử hay điều luật; bản đồ Việt Nam phải đầy đủ đất liền và hải đảo.

## 2. Công cụ & Skills (Tùy chọn, không ép buộc)

Các lệnh `studio` chỉ là toolbox tiện ích; có thể chạy thẳng `npx hyperframes` bất cứ khi nào gọn hơn.

| Nhu cầu | Lệnh / Skill |
| :--- | :--- |
| Khởi tạo dự án + font Việt + GSAP (+ Three.js) | `npm run studio -- init <id> [--format 9:16\|16:9\|...] [--three] [--fonts ...]` |
| Thu giọng Việt 48kHz (từng cảnh / 1 file) | `npm run studio -- voice <id> --scenes scenes.json` hoặc `--script script.md` |
| Sinh phụ đề karaoke / tối giản | `npm run studio -- captions <id> --style karaoke-clean\|karaoke\|editorial\|minimal --inject` |
| Xử lý footage quay sẵn (cắt im lặng / tách nền) | `npm run studio -- silence <media>` · `studio cutout <video> <out-dir>` |
| Render + Mastering EBU R128 + Verify | `npm run studio -- render <id>` · `studio verify <id>` · `npm run preview -- <id>` |
| Kho skill cục bộ & HyperFrames | `.agents/skills/` (`hyperframe-production` sổ tay V6 + 15 skill chuẩn `hyperframes-*`, `media-use`, `figma`, `reverse-any-video`, `style-sampling`, ...) |
