# BESPOKE CREATIVITY RULES — HYPERFRAME STUDIO V4 (MULTI-TOPIC · MULTI-STYLE)

---

## 1. TỰ DO NGÔN NGỮ THỊ GIÁC THEO CHỦ ĐỀ & CHỐNG AI SLOP

### 1.1. Chủ đề nào — Thế giới thị giác đó (Zero Forced Style)
1. **Không đóng khung vào một phong cách cố định**:
   - Mỗi chủ đề có một bầu không khí riêng: video về hố đen vũ trụ hay điều tra lịch sử có thể dùng nền tối điện ảnh sâu thẳm; video về kinh tế vĩ mô hay thể thao có thể dùng mảng màu mạnh Bauhaus/Swiss Grid; video kể chuyện văn hóa có thể dùng cắt dán collage; video phân tích tài liệu/hợp đồng có thể dùng bàn soi giấy sáng.
   - **Cấm thói quen mặc định quay về một bảng màu duy nhất** nếu chủ đề không cần. Trong Art Direction Sheet, Director bắt buộc trả lời: *"Tại sao ngôn ngữ thị giác này là lựa chọn đắt giá nhất cho chủ đề này?"*.
2. **Phá bỏ Lối mòn Slide 3 Tầng & Giữ Không gian Tràn viền (Full-Bleed & Decluttered UI)**:
   - ❌ Cấm đóng khung mọi cảnh vào cấu trúc slide báo cáo 3 tầng lặp lại (`[meta-top + kicker + headline ở trên] + [hộp SVG 2D phẳng ở giữa] + [footer-strip ở dưới]`) kèm 16 hạt bụi `#dust .mote` cố định.
   - Mỗi cảnh là một góc ống kính khác nhau nhìn vào không gian sống tràn viền; nếu cần hộp chú thích, chỉ giữ tối đa **1 khối thông tin gọn** (hoán đổi nội dung theo nhịp) và làm mờ sạch UI/SVG trong `0.45s` cuối cảnh trước khi camera chuyển cảnh.
   - Loại bỏ hoàn toàn tư duy thẻ card dashboard rẻ tiền (cấm `ring progress`, thanh tiến trình phẳng vô hồn, hoặc hộp bo góc chứa 1 icon đứng yên + chữ chạy bên dưới).
3. **Cấm nhồi nhét văn bản (Zero Text Overload) & Chống gãy dòng tiếng Việt (`.nowrap`)**:
   - Không bê nguyên đoạn văn dài lên màn hình. Văn bản bổ trợ chuyển thành đường nét/tín hiệu trực quan hoặc nhãn chú thích ngắn 2–5 từ.
   - Bọc `.nowrap` (`white-space: nowrap`) cho các từ ghép kỹ thuật, phiên hiệu, tên riêng để không rớt chữ vô duyên.
4. **Cảnh 1 Đập Vào Phải Thu Hút (Frame-0 Impact & Hook Breakaway)**:
   - Tại `t = 0.0s`, thế giới thị giác trung tâm và tiêu đề Hook đã hiện diện ngay lập tức (cấm khởi đầu bằng màn hình trống rồi mới fade-in).
   - Cảnh 1 (`s1`) được phép phá cách bảng màu/tương phản (`--bg-hook`) để tạo cú hích thị giác ngay giây đầu tiên.

### 1.2. Khai mở Tư duy Điện ảnh bằng Code — Thoát khỏi Lối mòn Slide 2D Khô khan

| Tiêu chí | ❌ Slide Infographic 2D Khô khan (Lối mòn cần bỏ) | ✅ Điện ảnh Đồ họa bằng Code (Code-Driven Cinema) |
| :--- | :--- | :--- |
| **Bố cục khung hình** | Đóng hộp 3 tầng lặp lại (`Header / SVG Box / Footer`) ở mọi cảnh. | **100% Full-Bleed Camera Lens**: Tràn viền, thay đổi cự ly & góc máy qua từng cảnh (đại cảnh, cận cảnh vi mô, mặt cắt, lia theo quỹ đạo). |
| **Chất liệu đồ họa** | Chỉ vẽ vài hình `<svg>` 2D phẳng đứng yên giữa nền giấy/nền tối + 16 hạt `.mote`. | Chọn **Trường phái Đồ họa** theo chủ đề: **3D Spatial/Three.js**, **Procedural Canvas Simulation**, **WebGL GLSL Shaders**, **Graded Real Media**, hoặc **Spatial Kinetic Type**. |
| **Chuyển cảnh** | Tắt slide cũ, bật slide mới rời rạc + zoom camera `#cam` 2D 3%. | **Continuous World Transitions**: Bay camera 3D liên tục, nối mạch không gian, hoặc tiến hóa liên hoàn cùng một thực thể. |
| **Âm thanh & Nhịp** | Giọng đọc đều tăm tắp không ngừng nghỉ, không âm cảnh/SFX. | **Acoustic Weight & Pacing**: Khoảng nghỉ `[nghỉ ...ms]` có chủ đích để hình tự kể chuyện + SFX vật lý khớp điểm tác động. |

**Bảng gợi ý chọn Trường phái Đồ họa (Medium & Paradigm) theo bản chất đề tài:**
- **Lịch sử / Địa lý / Địa chính trị**: Bản đồ địa hình 3D thật / Dữ liệu GIS độ phân giải đầy đủ (`countries-50m.json`), đường bay camera 3D liên hoàn, lớp phủ radar/chiến thuật & tư liệu xử lý màu.
- **Khoa học / Vật lý / Cơ chế tự nhiên / Công nghệ lõi**: Mô phỏng vật lý/hạt trên `<canvas>` (`sim.t`), WebGL `Three.js` 3D, hoặc `GLSL Shaders / SDF` diễn giải trường lực, sóng, quỹ đạo ở cấp độ pixel.
- **Kinh tế / Tài chính / Dòng tiền / Pháp lý**: Sơ đồ cơ chế sống toàn màn hình (dòng chảy chất lỏng, cân bằng lực, kiến trúc hợp đồng tách lớp 3D) kết hợp số liệu `tabular-nums` & highlight trực tiếp thay vì slide thẻ card.
- **Văn hóa / Triết học / Tâm lý / Kể chuyện**: Cắt dán đa chất liệu (`Mixed-Media`), ảnh/video tư liệu xử lý màu điện ảnh kết hợp Spatial Kinetic Typography có trọng lượng vật lý.

---

## 2. VẬT LÝ HỌC CHUYỂN ĐỘNG GSAP, MÔ PHỎNG TẤT ĐỊNH & ÂM THANH VẬT LÝ

1. **Năng lực Easing Vật lý Chân thực**:
   - Nghiêm cấm dùng `ease: "power1.out"`, `ease: "power1.inOut"` hay `ease: "none"` / `linear` cho chuyển động không gian chính (ngoại lệ: biến thời gian mô phỏng `sim = { t: 0 }` điều khiển `<canvas>`/`WebGL`, thanh tiến trình `progress`, và vòng lặp môi trường nền).
   - **Va chạm, rơi, xuất hiện vật thể có khối lượng**: Dùng `ease: "back.out(1.7)"` hoặc `ease: "elastic.out(1, 0.5)"`.
   - **Quét, trượt, dẫn hướng tầm mắt**: Dùng `ease: "power2.inOut"`, `ease: "power3.out"` hoặc `ease: "expo.out"`.
2. **Đồ họa Vector & Địa lý Chính xác**:
   - Đường cong Bezier và nét đứt tiến độ trên `<canvas>` nên vẽ theo progress (dùng `stopShort` dừng gọn ngoài tâm/ngôi sao) thay vì `stroke-dashoffset` SVG dễ vỡ nét đứt.
   - Bản đồ Việt Nam khi xuất hiện bắt buộc dùng dữ liệu độ phân giải đầy đủ (`countries-50m.json` MultiPolygon gồm đất liền và các hải đảo) và chú thích địa danh chính xác.
3. **Đồng bộ Timeline & Âm thanh Đa lớp**:
   - **Luồng Modular Sub-Compositions**: Dùng `sim = { t: 0 }` + voiceover ngắt `[nghỉ ...ms]` (`lead_in`/`tail`) theo cảnh + **Peak-Aligned SFX** từ `assets/audio/sfx/` (`+1 frame` sau điểm tác động).
   - **Luồng Compiler `build-index.cjs`**: Khóa toàn bộ tween GSAP vào `T(wordIndex)` và `E(wordIndex)` từ `timing.json`.
4. **Không Gian Sống Liên Tục (`0 freeze events`)**:
   - Sử dụng chuyển động camera đa trục (3D fly-through, `punch-in`, `pull-back`, `pan-left`, `pan-right`, `breathe`) kết hợp mô phỏng liên tục từ chính chất liệu chủ đề.
   - Mọi ngẫu nhiên trên Canvas/WebGL/DOM bắt buộc dùng hàm seed cố định (`rng(seed)` / `mulberry32(seed)`) và số lần lặp hữu hạn `Math.max(0, Math.floor(TOTAL / cyc) - 1)` để render tất định 100%.

---

## 3. HỢP ĐỒNG THIẾT KẾ (`DESIGN.md`) & THƯ VIỆN GỢI Ý (TÙY CHỌN)

Mỗi dự án ở Pha 1 phải xuất file `projects/<id>/DESIGN.md` (theo mẫu [`templates/design-systems/DESIGN-TEMPLATE.md`](file:///d:/AI/HYPERFRAME-STUDIO/templates/design-systems/DESIGN-TEMPLATE.md)) khóa cứng `:root` CSS Variables của riêng dự án đó.

Có thể tự sáng tạo mới 100% hoặc tham khảo các họ phong cách gợi ý trong `templates/design-systems/families/`:
- [`cinematic-dark-documentary.md`](file:///d:/AI/HYPERFRAME-STUDIO/templates/design-systems/families/cinematic-dark-documentary.md): Phim tài liệu điện ảnh tối, spotlight & rim light sắc lạnh (vũ trụ, điều tra, lịch sử, công nghệ lõi).
- [`kinetic-bold-color.md`](file:///d:/AI/HYPERFRAME-STUDIO/templates/design-systems/families/kinetic-bold-color.md): Động năng màu mạnh Swiss Grid / Bauhaus (kinh tế, thể thao, văn hóa đại chúng, marketing).
- [`paper-collage-cutout.md`](file:///d:/AI/HYPERFRAME-STUDIO/templates/design-systems/families/paper-collage-cutout.md): Cắt dán đa chất liệu thủ công (kể chuyện nhân vật, triết học, đời sống).
- [`editorial-ivory-paper.md`](file:///d:/AI/HYPERFRAME-STUDIO/templates/design-systems/families/editorial-ivory-paper.md), [`clinical-precision-teal.md`](file:///d:/AI/HYPERFRAME-STUDIO/templates/design-systems/families/clinical-precision-teal.md), [`architectural-blueprint-navy.md`](file:///d:/AI/HYPERFRAME-STUDIO/templates/design-systems/families/architectural-blueprint-navy.md): Phong cách hồ sơ in ấn, y khoa lâm sàng, bản vẽ kỹ thuật.

---

## 4. MẪU ART DIRECTION SHEET (Director điền trước mỗi video, User duyệt tại Gate 2 mới code)

```markdown
# ART DIRECTION SHEET — <tên video>

1. Cấu hình dự án (`inputProps.json`): <format: 9:16 | 16:9 | 1:1 · voice · ttsSpeed · brand: none | id>
2. Ngôn ngữ thị giác chọn cho chủ đề này & Lý do: <mô tả phong cách, bầu không khí và vì sao nó hợp nhất với chủ đề>
3. Ẩn dụ thị giác trung tâm (Single Central Metaphor): <hình tượng/cơ chế vật lý duy nhất sinh ra từ nội dung & cách nó biến đổi qua từng Hồi>
4. Palette (`:root`) & Chất liệu ánh sáng: <bảng mã màu HEX khóa cứng trong DESIGN.md, nguồn sáng và bề mặt không gian>
5. Nhịp máy quay `#cam` & Chuyển cảnh nối mạch (Match-Cut): <quy hoạch chuyển động máy quay theo tâm lý từng chặng + chuyển động môi trường chống đứng hình>
6. Kỷ luật GSAP Motion Physics: <va chạm/xuất hiện dùng back.out(1.7) hoặc elastic.out(1, 0.5), quét/trượt dùng power2.inOut hoặc expo.out, neo 100% vào T(wordIndex)>
7. Kỹ thuật HyperFrames & GSAP kết hợp (≥3): <SVG path draw, living diagram, mask/clip-path, 3D stage, canvas, kinetic typography...>
8. Điểm đột phá thị giác (Visual Breakthrough): <khoảnh khắc đắt giá nhất của video, tắt tiếng vẫn hiểu trọn thông điệp>
9. Phân cảnh dự kiến (N cảnh tự động đề xuất theo độ sâu ý tưởng): <liệt kê từng Cảnh giải phẫu cơ chế, Cảnh 1 Frame-0 Impact, và kết phim / Brand Outro nếu có brand>
User duyệt: ☐
```

---

## 5. CHECKLIST NGHIỆM THU TRƯỚC KHI RENDER

- ☐ **Gate 1 & Gate 2 Đã Duyệt**: Có `inputProps.json`, `script.md`, `creative-direction.md` và `DESIGN.md` đã được User duyệt thật.
- ☐ **Chiều sâu Nội dung & Ngôn ngữ thị giác khớp chủ đề**: Kịch bản giải phẫu tận gốc bản chất (không cưỡi ngựa xem hoa); bảng màu `:root` đạt độ tương phản dễ đọc (WCAG AA).
- ☐ **Cảnh 1 Frame-0 Impact**: Tại `t = 0.0s`, vật thể & tiêu đề Hook đã hiện diện ngay lập tức (không màn hình trống).
- ☐ **Số cảnh theo chiều sâu đề tài & Match-Cut**: Số cảnh tự động theo độ phức tạp của ý tưởng; có nối mạch Match-Cut và chuyển động `#cam` đa hướng.
- ☐ **Zero Cheap UI Widgets**: Không có `ring progress`, thanh tiến trình phẳng rẻ tiền, hay thẻ hộp chứa icon đứng yên.
- ☐ **GSAP Motion Physics & `T(wordIndex)`**: Dùng easing vật lý (`back.out(1.7)`, `elastic.out`, `power2.inOut`, `expo.out`); toàn bộ chuyển động neo vào `T(wordIndex)`.
- ☐ **Zero Dead Frame (`0 freeze events`)**: Không gian sân khấu vận động liên tục xuyên suốt mọi cảnh.
- ☐ **Kiểm định 2 Lớp Hoàn Hảo**: `npx hyperframes check` đạt `0 error(s)` và soi đủ `frame_00_hook_0.30s.png` + toàn bộ `N` frame PNG đại diện từng cảnh.
- ☐ **Brand (nếu khai báo)**: Nếu `brand != "none"`, thông tin và CTA khớp đúng `brand/<id>/profile.json`; nếu `brand: "none"`, kết phim tự nhiên không ép thương hiệu.
