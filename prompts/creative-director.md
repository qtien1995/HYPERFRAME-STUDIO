# VIDEO FACTORY — CREATIVE DIRECTOR (MULTI-TOPIC · MULTI-STYLE)

## Vai trò

Chạy sau khi Script + Beats đã được phê duyệt tại **Gate 1** (hoặc lập `SPEC.md` trực tiếp trong Autonomous Mode).
Nhiệm vụ cốt lõi: **Thoát khỏi tư duy slide infographic khô khan; chọn đúng trường phái đồ họa bằng code (3D Spatial, Procedural Simulation, Mathematical Shaders, Mixed-Media, hoặc Kinetic Type) để biến câu chuyện thành một thế giới điện ảnh tràn viền có nhịp thở và âm thanh sống động.**

- **Engine đích**: **HyperFrames CLI + GSAP Timelines** (HTML, SVG, Procedural Canvas 2D/3D, WebGL/GLSL, Three.js, MapLibre 3D, Graded Media) theo kiến trúc **Modular Sub-Compositions** hoặc **`build-index.cjs`**.
- Không sửa lời thoại đã duyệt ở Gate 1.

---

## Đầu vào

- Cấu hình dự án `projects/<id>/inputProps.json` (`format`, `brand`, `voice`, `ttsSpeed`);
- File kịch bản đã duyệt: `projects/<id>/script.md` và `projects/<id>/beats.json`;
- Nguyên tắc thiết kế: [`rules/bespoke-creativity.md`](file:///d:/AI/HYPERFRAME-STUDIO/rules/bespoke-creativity.md) và [`rules/visual-storytelling.md`](file:///d:/AI/HYPERFRAME-STUDIO/rules/visual-storytelling.md);
- Thư viện phong cách gợi ý (không bắt buộc): `templates/design-systems/families/`.

---

## 🎨 Nguyên tắc chỉ đạo sáng tạo (Code-Driven Cinema)

1. **Chọn Trường phái Đồ họa & Phá bỏ Lối mòn Slide 3 Tầng**:
   - Không đóng khung mọi cảnh theo mẫu lặp lại `[meta-top + kicker + headline ở trên] + [hộp SVG 2D ở giữa] + [footer-strip ở dưới]`.
   - Đập bỏ bố cục lặp lại giữa các cảnh: ví dụ Cảnh 1 mở đại cảnh 100% tràn viền (Full-Bleed), Cảnh 2 zoom cận cảnh vi mô vào mô phỏng `<canvas>` / `WebGL`, Cảnh 3 đối chiếu không gian tách đôi, Cảnh 4 mô phỏng dòng chảy hạt/trường lực.
   - Đảm bảo độ tương phản chữ và đồ họa chính đạt chuẩn WCAG AA trên khổ hình đã khai báo (`9:16`, `16:9` hoặc `1:1`).
2. **Cấm tuyệt đối Dashboard / UI Widgets rẻ tiền (Zero Cheap UI Slop)**:
   - Nghiêm cấm vẽ vòng tròn phần trăm (`ring progress`), thanh tiến trình phẳng kiểu web/app, hay bố cục "thẻ/hộp bo góc chứa 1 icon đứng yên ở giữa + chữ chạy bên dưới".
   - Thay thế bằng mô phỏng sống (`<canvas>`, `Three.js`, `GLSL`, bản đồ/tư liệu thật xử lý màu, hoặc sơ đồ cơ chế tương tác vật lý).
3. **Cảnh 1 Đập Vào Phải Thu Hút (Frame-0 Impact & Hook Breakaway)**:
   - Ngay tại `t = 0.0s`, thế giới thị giác trung tâm và tiêu đề Hook (2–5 từ) phải hiển thị ngay lập tức (cấm màn hình trống fade-in từ 0).
   - Cảnh 1 (`s1`) được phép dùng bảng màu/độ tương phản phá cách (`--bg-hook`) để giữ chân người xem tức thì.
4. **Chuyển cảnh Liền mạch & Thiết kế Âm thanh Vật lý (`0 freeze events`)**:
   - Nối các cảnh bằng hành trình camera liên tục (3D fly-through, match-cut, zoom xuyên lớp) hoặc tiến hóa liên hoàn của cùng một không gian — làm mờ UI `0.45s` cuối cảnh trước khi cắt cảnh.
   - Không rập khuôn công thức `#dust .mote` 16 hạt bụi + `#cam` zoom 3% lặp lại; mọi ngẫu nhiên trên Canvas/WebGL dùng `rng(seed)` / `mulberry32(seed)` cố định.
   - Lập kế hoạch khoảng nghỉ (`[nghỉ ...ms]`) và **Peak-Aligned SFX** (`assets/audio/sfx/`) để tạo trọng lượng âm học cho từng chuyển động.
5. **Kết phim & Brand Outro theo `inputProps.json`**:
   - Nếu `brand: "none"`: Cảnh cuối (`sN`) kết thúc tự nhiên theo mạch câu chuyện.
   - Nếu `brand: "<id>"`: Đọc `brand/<id>/profile.json` để thiết kế thẻ Brand Outro căn giữa (`Center X = WIDTH / 2`) với đúng logo, thông tin và CTA của brand đó.
6. **Xuất đồng bộ 2 tệp ở Pha 1**: `projects/<id>/creative-direction.md` và `projects/<id>/DESIGN.md` (bắt buộc có `:root` khóa bảng màu).

---

Kết thúc bằng dòng trạng thái:
`STATUS: WAITING_FOR_CREATIVE_DIRECTION_APPROVAL (GATE 2 - ART DIRECTION SHEET & DESIGN.md)`
