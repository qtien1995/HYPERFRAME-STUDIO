# ART DIRECTION SHEET — Cơ Chế Chuyển Giao Danh Mục Bắt Buộc (Project Mới)

1. **Cấu hình dự án (`inputProps.json`)**:
   - `projectId`: `chuyen-giao-tai-cau-truc`
   - `format`: `9:16` (`1080 × 1920`)
   - `voice`: `Hải Đăng` (`ttsSpeed: 1.04`)
   - `brand`: `none` (kết thúc tự nhiên bằng thông điệp định chế cốt lõi; có thể đổi sang `tien-duong` ở Gate 1 nếu User yêu cầu)
   - `targetScenes`: `9` cảnh (~92–96 giây)

2. **Ngôn ngữ thị giác chọn cho chủ đề này & Lý do**:
   - **Aesthetic Direction**: **Swiss Financial Failover Grid & Institutional Railway Mechanics** (Lưới Hệ Thống Tài Chính Thụy Sĩ & Cơ Học Đường Ray Chuyển Mạch Quốc Gia).
   - **Tại sao ngôn ngữ thị giác này là lựa chọn đắt giá nhất & khác biệt hoàn toàn với project đang có?**
     - Dự án đang có (`chuyen-giao-danh-muc`) sử dụng không gian tối két sắt titan `#0C101A`. Để tạo ra một tác phẩm mới hoàn toàn khác biệt, dự án này chuyển sang **bảng màu Bạch Kim Kỹ Thuật Sáng Lạnh (`#E9EEF4`)** kiểu phóng sự kinh tế học hiện đại kết hợp kỹ nghệ chính xác Thụy Sĩ (riêng Cảnh 1 Hook bùng nổ trên nền tối `#161822` để tạo tương phản thị giác ngay 3 giây đầu).
     - Bản chất của *Chuyển giao danh mục bắt buộc* là **tính liên thông không đứt gãy của dòng chảy tài chính**, không phải tiền nằm chết trong két sắt. Hình tượng đường ray cao tốc, van tách dòng và rơ-le chuyển mạch thể hiện trực giác ngay lập tức: *Công ty có thể đổi trạm, nhưng đoàn tàu hợp đồng và toa tiền dự phòng vẫn lăn bánh êm ru trên cùng một hành lang ray quốc gia*.

3. **Ẩn dụ thị giác trung tâm (Single Central Metaphor)**:
   - **Hệ Thống Đường Ray & Rơ-le Chuyển Mạch Dự Phòng Cấp Quốc Gia (Sovereign Financial Failover Rail)**:
     - **s1 (Hook)**: Tuyến ray hợp đồng 30 năm đang chạy trên nền Obsidian Slate `#161822`, phía trước hiện vết nứt cảnh báo đỏ `"NẾU CÔNG TY TÁI CẤU TRÚC?"`, nhưng bên dưới là mạch Rơ-le Vàng chờ sẵn kích hoạt.
     - **s2 (Định chế tự thân)**: Gạch chéo xóa nhãn `"MẤT TRẮNG?"`, Match-Cut mở sang mặt bằng Bạch Kim `#E9EEF4`, nơi rơ-le quốc gia bọc lấy doanh nghiệp bảo hiểm ("Bảo hiểm cho chính nó").
     - **s3 (Tách quỹ)**: Van một chiều tách dòng tiền phí: chi phí vận hành rẽ nhánh phụ, dòng tiền cốt lõi chảy vào **Đường Ray Quỹ Dự Phòng Nghiệp Vụ**.
     - **s4 (Điều 91)**: Áp kế sụt giảm kích hoạt cần gạt cơ khí **Điều 91**, khóa cửa "tự ý dừng", mở hướng chuyển mạch.
     - **s5 (Điều 93)**: Đoàn tàu dừng tại **Trạm Kiểm Duyệt Bộ Tài Chính**, 2 cột chuẩn *An toàn vốn* & *Năng lực thanh toán* của Công ty B bật xanh trước khi đóng dấu **Văn Bản Chấp Thuận**.
     - **s6 (Điều 92 — Khớp toa)**: Toa **Danh mục Hợp đồng** và toa **Tài sản Dự phòng** khóa chốt thép hợp nhất để chuyển ray sang Công ty B (không nhận nợ suông).
     - **s7 (Kế thừa 100%)**: Đoàn tàu chạy qua cổng quét chuẩn hóa, 4 thanh quyền lợi sáng xanh ngọc, con dấu **KẾ THỪA 100% NGUYÊN TRẠNG** dập khóa.
     - **s8 (Quyền tự quyết Điều 92)**: Nút ghi rẽ nhánh minh bạch dưới tay **Bên Mua Bảo Hiểm** (Tiếp tục chuyển giao hoặc Đơn phương chấm dứt).
     - **s9 (Kết luận)**: Camera lùi rộng bao quát mạng lưới đường ray tài chính quốc gia — thương hiệu chỉ là trạm dừng, hành lang pháp lý mới là nền tảng bất biến.

4. **Palette (`:root`) & Chất liệu ánh sáng**:
   - Nền Hook (`s1`): `--bg-hook: #161822`, `--ink-hook: #F8FAFC`.
   - Sân khấu chính (`s2..s9`): `--bg-stage: #E9EEF4` (Bạch kim lạnh kỹ thuật), `--bg-surface: #DCE3EC`, `--bg-elevated: #FFFFFF`.
   - Mực & Tương phản: `--ink-primary: #0F172A` (> 14:1), `--ink-secondary: #334155` (> 8:1), `--ink-dim: rgba(15, 23, 42, 0.16)`.
   - Điểm nhấn định chế: `--accent-cobalt: #1D4ED8` (Hành lang pháp lý / Điều 91–93), `--accent-emerald: #047857` (Kế thừa 100%), `--accent-amber: #B45309` (Chữ) / `#D97706` (Đồ họa khối Quỹ dự phòng), `--status-danger: #B91C1C` (Chữ) / `#DC2626` (Đèn cảnh báo), `--accent-gold-hl: #FDE047` (Highlight Karaoke trên `--bg-overlay: rgba(15, 23, 42, 0.92)`).
   - Chất liệu **Procedural Canvas 2D (`rng(20261115)`)**: Bề mặt giấy kỹ thuật bạch kim có lưới tọa độ milimét sắc nét, dấu định vị chữ thập (registration marks) và hạt micro-matte tất định.

5. **Nhịp máy quay `#cam` & Chuyển cảnh nối mạch (Match-Cut)**:
   - `#cam` vận động đa hướng theo nhịp chuyển động đoàn tàu và rơ-le: `s1` (`punch-in` dồn trọng tâm), `s2` (`pull-back` mở không gian bạch kim), `s3` (`pan-right` theo dòng chảy van tách quỹ), `s4` (`punch-in` vào cần gạt Điều 91), `s5` (`pan-left` vào Trạm Bộ Tài chính Điều 93), `s6` (`pan-right` theo cú khớp toa Điều 92), `s7` (`breathe` + `punch-in` cổng quét 100%), `s8` (`pan-left` theo ngã rẽ tự quyết), `s9` (`pull-back` rộng toàn cảnh hành lang quốc gia).
   - **Match-Cut**: Đường ray ngang màu Cobalt làm trục dẫn thị giác xuyên suốt từ `s1` đến `s9`, không cắt cảnh đứt gãy đột ngột.
   - **Zero Dead Frame (`0 freeze events`)**: Các hạt tín hiệu dọc đường ray và xung radar định chế chuyển động liên tục với số vòng lặp hữu hạn `Math.max(0, Math.floor(TOTAL / cyc) - 1)`.

6. **Kỷ luật GSAP Motion Physics**:
   - Va chạm chốt thép, sập ngàm Điều 91, đóng dấu Chấp thuận / Kế thừa 100%: `ease: "back.out(1.7)"` hoặc `ease: "elastic.out(1, 0.5)"`.
   - Trượt toa tàu, mở ghi chuyển ray, quét thanh chuẩn vốn: `ease: "power2.inOut"` hoặc `ease: "expo.out"`.
   - Khóa 100% thời điểm vào `T(wordIndex)` và `E(wordIndex)` từ `timing.json`. Tuyệt đối cấm `power1.*`, `linear`, `none` cho chuyển động chính.

7. **Kỹ thuật HyperFrames & GSAP kết hợp (≥3)**:
   - Procedural Canvas `rng(20261115)` vẽ lưới kỹ thuật bạch kim + dấu registration.
   - SVG Stroke Path Drawing (`stroke-dashoffset`) cho đường ray chuyển mạch, khớp nối đường ống và dấu gạch phủ định.
   - Dual-Track Mechanical Rail & Coupling Animation (2 toa Hợp đồng + Tài sản Dự phòng khớp chốt đồng bộ).
   - Dynamic Gauge & Gate Checklists (Thước đo An toàn vốn + Thanh toán tại Trạm Điều 93).
   - Word-synced Karaoke Subtitles (`#subs` có `data-track-kind="captions"`, tắt trước dòng mới 40ms).

8. **Điểm đột phá thị giác (Visual Breakthrough)**:
   - **Cú Match-Cut Khớp Toa Kép (Điều 92 Coupling)**: Người xem nhìn thấy rõ bằng mắt thường một sự thật tài chính thường bị hiểu sai: khi chuyển giao danh mục, không phải "đẩy gánh nặng hợp đồng sang chỗ khác", mà toa **Hợp đồng** và toa **Tài sản Quỹ dự phòng** tự động khóa khớp thành một khối liền chạy trơn tru trên đường ray đã được Trạm Điều 93 phê duyệt. Tắt tiếng vẫn hiểu trọn quy trình.

9. **Phân cảnh dự kiến (9 cảnh)**:
   - `s1`: Hook — Cược 30 năm & Tái cấu trúc (`#161822` Frame-0 Impact)
   - `s2`: Định chế bảo hiểm cho chính nó (Match-Cut sang `#E9EEF4`)
   - `s3`: Van một chiều tách Quỹ dự phòng nghiệp vụ
   - `s4`: Điều 91 — Cò kích hoạt chuyển mạch bắt buộc
   - `s5`: Điều 93 — Trạm kiểm soát Bộ Tài chính & chuẩn vốn
   - `s6`: Điều 92 — Cú khớp toa kép: Hợp đồng + Tài sản dự phòng
   - `s7`: Kế thừa nguyên trạng 100%
   - `s8`: Điểm mù Điều 92 — Quyền tự quyết của bên mua bảo hiểm
   - `s9`: Hành lang an toàn thị trường tài chính quốc gia (Outro tự nhiên `brand: none`)

User duyệt: ☐
