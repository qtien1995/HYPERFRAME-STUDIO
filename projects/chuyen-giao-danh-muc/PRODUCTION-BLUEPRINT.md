# BẢN VẼ KỸ THUẬT SẢN XUẤT (PRODUCTION BLUEPRINT V4 — REMAKE)
## DỰ ÁN: CƠ CHẾ CHUYỂN GIAO DANH MỤC BẮT BUỘC (`chuyen-giao-danh-muc`)

> **Tiêu chuẩn**: Pure Bespoke V4 · Sovereign Vault & Institutional Blueprint (100% Living SVG Mechanical Architecture · ZERO `.card-box` Slop · ZERO `data-layout-allow-overlap` · Font-size `>= 28px` · WCAG AA+)
> **Nguồn Audio**: CIT Voice Studio (VieNeu-TTS local `:8001`, giọng **Hải Đăng** 48kHz, `ttsSpeed: 1.0`)
> **Thời lượng Audio thật**: `83.106s` (`83,106ms` / `2,494 frames` / `354 words` đồng bộ)
> **Thời lượng Video**: `84.40s` (`2,532 frames` @ `30fps`, `TAIL_PAD = 1.294s`)

---

## PHẦN 1: WORD TIMING & SCENE ANCHORS (`354 WORDS @ SPEED 1.0`)

### 1.1. Bảng Neo Chuyển Cảnh (Scene Cut Anchors — `LEAD = 0.28s`)
| Scene | Tên phân cảnh | Anchor Call | startMs | Scene Start (`s`) | Scene End (`s`) | Duration (`s`) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **S1** | Nỗi sợ mất trắng & Định chế tự thân | `anchor(0, "Nhiều")` | `0ms` | `0.000s` | `13.030s` | `13.030s` |
| **S2** | Tách bạch 2 khoang két sắt | `anchor(58, "Đầu")` | `13,310ms` | `13.030s` | `24.510s` | `11.480s` |
| **S3** | Kích hoạt Kiểm soát đặc biệt khi suy yếu | `anchor(106, "Khi")` | `24,790ms` | `24.510s` | `36.490s` | `11.980s` |
| **S4** | Cơ chế Chuyển giao danh mục bắt buộc (Đ91-93) | `anchor(157, "Theo")` | `36,770ms` | `36.490s` | `48.600s` | `12.110s` |
| **S5** | Quỹ dự phòng chuyển giao song hành | `anchor(203, "Doanh")` | `48,880ms` | `48.600s` | `57.920s` | `9.320s` |
| **S6** | Nguyên tắc Kế thừa nguyên trạng 100% | `anchor(244, "Quan")` | `58,200ms` | `57.920s` | `71.670s` | `13.750s` |
| **S7** | Mạng lưới Thể chế Quốc gia | `anchor(301, "Bởi")` | `71,950ms` | `71.670s` | `79.510s` | `7.840s` |
| **S8** | Brand Outro Tiến Dương · Manulife | `anchor(337, "Nhắn")` | `79,790ms` | `79.510s` | `84.400s` | `4.890s` |

### 1.2. Hàm Neo & Tra Cứu Từ Khóa (`anchor()`, `T(wordIndex)`, `E(wordIndex)`)
```javascript
const T = (idx) => Math.max(0, words[idx].s);
const E = (idx) => Math.max(0, words[idx].e);
```
Mọi mốc thời gian GSAP đều xác thực chuỗi Unicode NFC qua `anchor(idx, expectedWord)` và tra cứu qua `T(wordIndex)` / `E(wordIndex)`:
- **S1**: `anchor(0, "Nhiều")`, `anchor(9, "phá")`, `T(24)` (`anchor(24, "mất")`), `T(25)` (`anchor(25, "trắng.")`), `T(33)` (`anchor(33, "định")`), `T(40)` (`anchor(40, "cơ")`), `T(51)` (`anchor(51, "luật")`).
- **S2**: `anchor(58, "Đầu")`, `T(63)` (`anchor(63, "tách")`), `T(72)` (`anchor(72, "không")`), `T(88)` (`anchor(88, "Quỹ")`), `T(96)` (`anchor(96, "dưới")`), `T(103)` (`anchor(103, "Bộ")`).
- **S3**: `anchor(106, "Khi")`, `T(117)` (`anchor(117, "tuyệt")`), `T(126)` (`anchor(126, "quỵt")`), `T(135)` (`anchor(135, "khả")`), `T(142)` (`anchor(142, "suy")`), `T(147)` (`anchor(147, "lập")`), `T(149)` (`anchor(149, "kích")`), `T(153)` (`anchor(153, "kiểm")`).
- **S4**: `anchor(157, "Theo")`, `T(158)` (`anchor(158, "Điều")`), `T(169)` (`anchor(169, "Bộ")`), `T(177)` (`anchor(177, "chuyển")`), `T(181)` (`anchor(181, "danh")`), `T(189)` (`anchor(189, "sang")`), `T(201)` (`anchor(201, "vững")`).
- **S5**: `anchor(203, "Doanh")`, `T(207)` (`anchor(207, "không")`), `T(215)` (`anchor(215, "danh")`), `T(222)` (`anchor(222, "Quỹ")`), `T(231)` (`anchor(231, "chuyển")`), `T(233)` (`anchor(233, "song")`), `T(239)` (`anchor(239, "tiền")`).
- **S6**: `anchor(244, "Quan")`, `T(248)` (`anchor(248, "nguyên")`), `T(254)` (`anchor(254, "một")`), `T(261)` (`anchor(261, "bảo")`), `T(263)` (`anchor(263, "viện")`), `T(265)` (`anchor(265, "bệnh")`), `T(271)` (`anchor(271, "tài")`), `T(282)` (`anchor(282, "Bạn")`), `T(283)` (`anchor(283, "không")`), `T(289)` (`anchor(289, "không")`), `T(296)` (`anchor(296, "không")`).
- **S7**: `anchor(301, "Bởi")`, `T(308)` (`anchor(308, "không")`), `T(321)` (`anchor(321, "mà")`), `T(323)` (`anchor(323, "bảo")`), `T(328)` (`anchor(328, "hành")`), `T(335)` (`anchor(335, "tài")`).
- **S8**: `anchor(337, "Nhắn")`, `T(338)` (`anchor(338, "'KẾ")`), `T(339)` (`anchor(339, "HOẠCH'")`).

### 1.3. Kỷ Luật Fact-Check Tuyệt Đối
- **Pháp lý được phép hiển thị**: Duy nhất `Điều 91, 92, 93 Luật Kinh doanh Bảo hiểm 2022`. Cấm hoàn toàn `Điều 97`, `Điều 144`, `Khoản 1`, `Khoản 2` hay số điều ngoài kịch bản.
- **Số liệu được phép hiển thị**: Duy nhất `100%` (khớp `"một trăm phần trăm"` trong lời thoại). Thước đo Cảnh 3 dùng trạng thái định tính trung thực (`ỔN ĐỊNH` → `CẢNH BÁO SUY GIẢM` → `ĐÃ KHÓA KIỂM SOÁT`), không bịa số `%`.

---

## PHẦN 2: PALETTE & TACTILE CANVAS MATH (`:root` & `rng(20261114)`)

### 2.1. Khóa CSS Variables & Chuẩn Tương Phản WCAG AA+
```css
:root {
  --bg-stage: #0C101A;
  --bg-surface: #141B2D;
  --bg-elevated: #1E2942;
  --bg-frost: rgba(20, 27, 45, 0.85);
  --bg-overlay: rgba(12, 16, 26, 0.92);

  --ink-primary: #F8FAFC;
  --ink-secondary: #94A3B8;
  --ink-dim: rgba(248, 250, 252, 0.20); /* CHỈ dùng cho lưới/đường kỹ thuật phi văn bản */

  --accent-gold: #F59E0B;
  --accent-gold-hl: #FDE047;
  --accent-cyan: #06B6D4;
  --accent-cyan-hl: #67E8F9;
  --accent-emerald: #10B981;
  --accent-emerald-hl: #6EE7B7;
  --status-danger: #EF4444;
  --status-danger-hl: #FCA5A5;

  --vault-glow: radial-gradient(circle 900px at 50% 36%, rgba(6, 182, 212, 0.12) 0%, rgba(12, 16, 26, 0) 80%);
  --gold-glow: radial-gradient(circle 500px at 50% 50%, rgba(245, 158, 11, 0.18) 0%, rgba(12, 16, 26, 0) 75%);
  --shadow-vault: 0 16px 42px rgba(0, 0, 0, 0.55), 0 4px 12px rgba(0, 0, 0, 0.35);
  --shadow-stamp: 0 8px 24px rgba(16, 185, 129, 0.35);
  --font-main: "Be Vietnam Pro", sans-serif;
}
```
- **Chống text mờ & chữ nhỏ**: Mọi phần tử chữ đọc được (HTML & SVG `<text>`, kể cả thanh đầu trang `.meta-top` và dòng miễn trừ trách nhiệm Cảnh 8) đều dùng `font-size >= 28px`, `opacity: 1` sau khi reveal và màu tương phản `>= 6:1` trên `#0C101A` / `#141B2D`. Tuyệt đối không dùng `--ink-dim` cho chữ.

### 2.2. Procedural Canvas 2D (`rng(20261114)`) & Ngôn Ngữ Máy Quay `#cam` Đa Hướng
- **`#vault-canvas` (`1080×1920`)**: Sinh kết cấu thớ titan xước tất định bằng LCG `rng(20261114)` + lưới an ninh `120px`.
- **`#dust .mote`**: `24` hạt ánh sáng vàng/cyan dùng `rng(20261114)` và lặp hữu hạn `repeat: Math.max(0, Math.floor(TOTAL / cyc) - 1)`.
- **Ngôn ngữ `#cam` (`transformOrigin: '540px 800px'`, `ease: 'sine.inOut'`)**:
  - `S1`: Pull-back `scale: 1.04 -> 1.00, y: 12 -> 0`
  - `S2`: Pan-right `scale: 1.00 -> 1.03, x: -16 -> 16, y: 0 -> -8`
  - `S3`: Tight punch-in `scale: 1.02 -> 1.055, x: 14 -> 0, y: -10 -> 10`
  - `S4`: Tracking pan-right `scale: 1.01 -> 1.035, x: -22 -> 22`
  - `S5`: Pan-left `scale: 1.02 -> 1.00, x: 18 -> -16, y: 8 -> -8`
  - `S6`: Vertical punch-in `scale: 1.00 -> 1.04, y: 14 -> -10`
  - `S7`: Grand pull-back `scale: 1.06 -> 0.99`
  - `S8`: Breathe settle `scale: 0.99 -> 1.015, y: 6 -> 0`

---

## PHẦN 3: KIẾN TRÚC DOM & LIVING SVG (`1080×1920` · ZERO CARD-BOX SLOP)

Vùng an toàn bố cục (`0` `data-layout-allow-overlap`, `0` `.card-box`):
- **Header Top**: `y: 92px..142px`, `28px`, tương phản cao.
- **Main SVG Mechanical Stage**: `x: 70px..1010px`, `y: 175px..1510px` (cách vùng `--caption-zone` `y >= 1574px` ít nhất `64px` an toàn tuyệt đối).
- **Karaoke Subtitle Container (`#subs data-track-kind="captions"`)**: `bottom: 185px`, `left: 60px`, `right: 60px`, `font-size: 34px`, `.sub-word { margin: 0 5px }`.

Thiết kế cỗ máy SVG sống từng cảnh:
1. **S1 (`#s1`)**: Frame-0 chữ Hook đỏ `#FCA5A5` (`CÔNG TY PHÁ SẢN = MẤT TRẮNG?`, vùng trên `y: 210..630`) + thanh gập gạch ngang SVG `#s1-strike` + dấu bác bỏ `#s1-myth-stamp`; vùng dưới tách biệt (`y: 675..1475`) chứa `<svg>` Huy hiệu Thể chế Quốc gia có 2 vòng cơ khí xoay đồng tâm, lá chắn vàng kim và đường nét chữ V ký duyệt vẽ tự động.
2. **S2 (`#s2`)**: `<svg>` Hai khoang két titan song song tách bằng vách ngăn chống cháy ở giữa (`x = 460`). Dòng chảy phí đóng bảo hiểm chạy từ phễu trên qua bộ chia hướng, bị chặn hoàn toàn bên trái (`VẬN HÀNH CÔNG TY`), chảy thẳng vào xi lanh mực vàng dâng đầy ở khoang phải (`QUỸ DỰ PHÒNG`), có vòm giám sát `BỘ TÀI CHÍNH` đóng chốt bên dưới.
3. **S3 (`#s3`)**: `<svg>` Đồng hồ đo khả năng thanh toán có kim chỉ thị xoay vào vùng đỏ tại `A(142, "suy")`, nhãn trạng thái chuyển trung thực từ `CẢNH BÁO SUY GIẢM` sang `ĐÃ KÍCH HOẠT KIỂM SOÁT` (tắt lớp cũ sạch trước khi bật lớp mới, không dùng số % bịa). Bốn gọng kìm thủy lực 4 góc sập khóa cơ học bằng `elastic.out(1, 0.5)`. Thanh khóa cấm quỵt nợ ở đáy khung hình.
4. **S4 (`#s4`)**: `<svg>` Hành lang chuyển giao giữa Trạm A (`DOANH NGHIỆP A · TÁI CƠ CẤU`) và Trạm B (`DOANH NGHIỆP B · VỮNG MẠNH`), trên đỉnh có trụ điều phối `BỘ TÀI CHÍNH CHỈ ĐỊNH` theo `ĐIỀU 91 · 92 · 93 LUẬT KDBH 2022`. Đường ray chuyển giao nằm ở làn ngang độc lập phía dưới (`y: 650..850`) để con thoi hồ sơ danh mục hợp đồng lướt từ trái sang phải mà tuyệt đối không cắt ngang bất kỳ dòng chữ nào.
5. **S5 (`#s5`)**: `<svg>` Cặp đường ray truyền động đồng bộ trên–dưới liên kết bằng bánh răng đồng trục ở giữa: Ray trên đẩy `DANH MỤC HỢP ĐỒNG`, Ray dưới đẩy thỏi vàng `QUỸ DỰ PHÒNG NGHIỆP VỤ`, cập khóa đồng thời vào trạm nhận bên phải tại `A(233, "song")`, chốt thanh bảo chứng `ĐẢM BẢO NGUỒN CHI TRẢ LÂU DÀI`.
6. **S6 (`#s6`)**: `<svg>` Máy dập cơ khí ở đỉnh dập dấu `KẾ THỪA 100% QUYỀN LỢI` kèm sóng xung kích tròn; mạng lưới mạch điện dẫn năng lượng xanh ngọc lục bảo thắp sáng ma trận 4 trụ quyền lợi (`SINH MẠNG`, `VIỆN PHÍ`, `BỆNH HIỂM NGHÈO`, `TÍCH LŨY`) không chồng chéo; bên dưới là 3 thanh khóa khiên bảo hộ (`KHÔNG KHÁM LẠI SỨC KHỎE`, `KHÔNG TÍNH LẠI THỜI GIAN CHỜ`, `KHÔNG TĂNG PHÍ THEO TUỔI`).
7. **S7 (`#s7`)**: `<svg>` Hợp đồng tại tâm điểm được bọc bởi 3 vòm thép đồng tâm mở rộng theo camera Pull-Back (`Quỹ dự phòng`, `Chuyển giao bắt buộc`, `Hành lang pháp lý Quốc gia`) và thanh tổng kết sắc nét không trùng tọa độ.
8. **S8 (`#s8` - Outro)**: Thẻ định danh thương hiệu `Tiến Dương` + `manulife-logo.png` căn giữa tuyệt đối `X = 540px`, khung viền SVG góc cắt kỹ thuật, quẹt sáng vàng CTA `Nhắn 'KẾ HOẠCH' để nhận bản phân tích rủi ro`, `@tienduong`, và dòng miễn trừ trách nhiệm `28px` sắc nét (`#94A3B8`).

---

## PHẦN 4: KỊCH BẢN GSAP & PHỤ ĐỀ KARAOKE KHÔNG ĐỤNG HÀNG

- Mọi tween GSAP khai báo tường minh `ease` (`expo.out`, `back.out(...)`, `elastic.out(...)`, `power2.inOut`, `power2.out`, `sine.inOut`). Cấm `power1.*`, `linear`, `none`.
- Phụ đề Karaoke chia `8–10 từ/dòng`, ngắt sạch trước ranh giới cảnh, tắt dòng cũ tại `W[SUB[li + 1][0]].s - 0.05` (hoàn toàn sạch trước khi dòng mới mở tại `-0.02s`).
