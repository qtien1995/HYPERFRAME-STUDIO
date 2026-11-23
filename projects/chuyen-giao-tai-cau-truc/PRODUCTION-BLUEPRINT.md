# PRODUCTION BLUEPRINT — CHUYỂN GIAO DANH MỤC KHI TÁI CẤU TRÚC (`chuyen-giao-tai-cau-truc`)

> Bản vẽ kỹ thuật toàn phần cho Pha 3 — đồng bộ 100% với `DESIGN.md`, `script.md` và `assets/audio/timing.json` (`95.176s`, `417` từ, `ttsSpeed: 1.04`, `9:16` `1080×1920`).

---

## 1. WORD MAP & ĐIỂM NEO CHUYỂN CẢNH (`anchor(wordIdx, expectedWord)`)

Tổng thời lượng audio: `AUDIO = 95.176s`, khoảng đệm cuối `TAIL = 1.400s` -> **`TOTAL = 96.576s`** (`2898 frames @ 30fps`).
Mỗi điểm chuyển cảnh dùng `LEAD = 0.25s` trước từ khóa mở cảnh (riêng Cảnh 1 bắt đầu tại `0.000s`).

| Cảnh | Mốc thời gian | Điểm neo `anchor(idx, word)` | Chủ đề & Cơ chế trung tâm |
| :--- | :--- | :--- | :--- |
| **s1** | `0.000s -> 8.690s` (`8.690s`) | `0.000s` (`[0] "Bạn"`) | **Hook Frame-0 Impact**: Cược hợp đồng mấy chục năm vs rủi ro công ty tái cấu trúc/giải thể |
| **s2** | `8.690s -> 18.910s` (`10.220s`) | `anchor(39, "Nhiều")` | **Định chế tự thân**: Xóa hiểu lầm "Mất trắng", mở mặt bằng Bạch Kim & Rơ-le "Bảo hiểm cho chính nó" |
| **s3** | `18.910s -> 29.560s` (`10.650s`) | `anchor(81, "Gốc")` | **Tách quỹ dự phòng**: Van một chiều tách đồng phí khỏi chi phí vận hành vào Quỹ dự phòng nghiệp vụ |
| **s4** | `29.560s -> 42.410s` (`12.850s`) | `anchor(128, "Khi")` | **Điều 91**: Cấm tự ý dừng; kích hoạt cơ chế chuyển giao danh mục bắt buộc |
| **s5** | `42.410s -> 55.150s` (`12.740s`) | `anchor(178, "Quá")` | **Điều 93**: Cấm sang tay ngầm; Bộ Tài chính kiểm tra an toàn vốn, năng lực thanh toán & ra văn bản chấp thuận |
| **s6** | `55.150s -> 66.820s` (`11.670s`) | `anchor(234, "Điều")` | **Điều 92 (Khớp toa)**: Bắt buộc chuyển giao hợp đồng kèm toàn bộ tài sản Quỹ dự phòng (không gánh nợ suông) |
| **s7** | `66.820s -> 76.830s` (`10.010s`) | `anchor(287, "Nhờ")` | **Kế thừa 100%**: Quyền lợi bảo vệ, điều khoản, giá trị tích lũy & thời hạn giữ nguyên 100% |
| **s8** | `76.830s -> 87.480s` (`10.650s`) | `anchor(331, "Và")` | **Điểm mù Điều 92**: Quyền đơn phương chấm dứt hợp đồng của bên mua nếu không đồng ý chuyển giao |
| **s9** | `87.480s -> 96.576s` (`9.096s`) | `anchor(378, "Vì")` | **Kết luận định chế**: Bảo chứng bởi toàn bộ hành lang an toàn của thị trường tài chính quốc gia |

### Bảng neo vi mô `K` (dùng `T(wordIndex)` trong GSAP timeline)
- `s1`: `s1_hold` (`T(12)` "Nhưng"), `s1_crack` (`T(21)` "lỡ"), `s1_relay` (`T(22)` "chính"), `s1_dissolve` (`T(29)` "tái")
- `s2`: `s2_slash` (`T(43)` "mất"), `s2_flip` (`T(49)` "ngược"), `s2_shield` (`T(65)` "bảo"), `s2_law` (`T(74)` "luật")
- `s3`: `s3_split` (`T(87)` "tách"), `s3_block_op` (`T(98)` "không"), `s3_flow_res` (`T(113)` "riêng"), `s3_mof` (`T(115)` "Quỹ")
- `s4`: `s4_gauge` (`T(132)` "khó"), `s4_lock` (`T(146)` "không"), `s4_art91` (`T(155)` "Điều"), `s4_lever` (`T(165)` "chuyển")
- `s5`: `s5_no_shadow` (`T(187)` "sang"), `s5_art93` (`T(191)` "Điều"), `s5_approve` (`T(215)` "chấp"), `s5_cap` (`T(226)` "an"), `s5_liq` (`T(230)` "năng")
- `s6`: `s6_art92` (`T(240)` "Điều"), `s6_couple` (`T(249)` "kèm"), `s6_no_empty` (`T(263)` "Tức"), `s6_lock_go` (`T(274)` "nhận")
- `s7`: `s7_scan` (`T(296)` "quyền"), `s7_terms` (`T(300)` "điều"), `s7_acc` (`T(305)` "tài"), `s7_stamp` (`T(316)` "một"), `s7_keep` (`T(327)` "thời")
- `s8`: `s8_art92` (`T(341)` "Điều"), `s8_no_force` (`T(344)` "không"), `s8_branch` (`T(353)` "đồng"), `s8_right` (`T(360)` "bên")
- `s9`: `s9_brand` (`T(395)` "thương"), `s9_corridor` (`T(401)` "bảo"), `s9_national` (`T(411)` "thị")

---

## 2. PALETTE `:root` & CHẤT LIỆU / KHÔNG GIAN SỐNG

### 2.1. Hệ Tokens `:root` khóa cứng từ `DESIGN.md`
```css
:root {
  --bg-stage: #E9EEF4;
  --bg-surface: #DCE3EC;
  --bg-elevated: #FFFFFF;
  --bg-overlay: rgba(15, 23, 42, 0.92);
  --bg-hook: #161822;
  --ink-hook: #F8FAFC;
  --ink-primary: #0F172A;
  --ink-secondary: #334155;
  --ink-dim: rgba(15, 23, 42, 0.16);
  --accent-1: #FDE047;
  --accent-2: #1D4ED8;
  --accent-cobalt: #1D4ED8;
  --accent-emerald: #047857;
  --accent-amber-ink: #92400E;
  --accent-amber-fill: #D97706;
  --status-danger: #B91C1C;
  --status-danger-bright: #F87171;
}
```
- **Procedural Canvas (`#bg-canvas`)**: Sử dụng `rng(20261115)` tất định vẽ nền bạch kim `#E9EEF4`, `36000` hạt vi mô và lưới tọa độ kiến trúc `120px` + dấu chữ thập định vị Swiss Grid.
- **Nhịp sống môi trường (`#dust .mote`)**: `18` hạt tín hiệu định chế chuyển động tuần hoàn với `repeat: Math.max(0, Math.floor(TOTAL / cyc) - 1)` (cấm `repeat: -1`), giữ `0 freeze events` từ `0.000s` đến `96.576s`.
- **Máy quay đa hướng `#cam`**: Kết hợp đủ cả pan + zoom (`punch-in`, `pull-back`, `pan-right`, `pan-left`, `breathe`) bằng `ease: 'sine.inOut'`.

---

## 3. KIẾN TRÚC DOM / SVG (`1080 × 1920`, `9:16`)

- **Root**: `<div id="root" data-composition-id="main" data-width="1080" data-height="1920" data-duration="${TOTAL}">`
- **Audio**: `<audio id="narration" src="assets/audio/narration.mp3" data-start="0" data-duration="${AUDIO}" data-track-index="0"></audio>`
- **Background layers**: `<canvas id="bg-canvas"></canvas>`, `<div id="stage-sheen"></div>`, `<div id="dust"></div>`
- **Camera & Scenes**: `<div id="cam">` chứa `9` cảnh `.clip.scene` (`id="s1"..id="s9"`, `data-start`, `data-duration`, `data-track-index="1"`).
  - Vùng an toàn nội dung từng cảnh: `top: 90px` đến `bottom` của khối cảnh tại `y <= 1520px`, tuyệt đối không xâm lấn vùng phụ đề (`y >= 1574px`, `y0 = 0.82`).
  - Mỗi cảnh có 1 tiêu đề đầu khung, 1 khung `<svg viewBox="0 0 960 920">` cơ học sống động ở trung tâm (`y: 350 -> 1270`), và 1 dải đúc kết ngắn (`2–5` từ, `font-size >= 28px`, tuyệt đối không `<br>`, không `.card-box`, không `ring-progress`).
- **Captions**: `<div id="subs" data-track-kind="captions" data-layout-allow-caption-zone>` đặt tại `bottom: 185px`, phân dòng 9–10 từ, tắt dòng cũ tại `W[SUB[li + 1][0]].s - 0.04`.

---

## 4. KỊCH BẢN GSAP TIMELINE ĐỒNG BỘ TỪNG TỪ (`T(wordIndex)`)

- Toàn bộ các tween chính khai báo `ease` vật lý tường minh:
  - Va chạm / đóng dấu / sập cần gạt / chốt khớp toa: `ease: 'back.out(1.7)'` hoặc `'elastic.out(1, 0.5)'`.
  - Trượt toa tàu / vẽ đường ray SVG `strokeDashoffset` / quét thước đo: `ease: 'expo.out'` hoặc `'power2.inOut'`.
  - Camera `#cam` và ambient `#dust`: `ease: 'sine.inOut'`.
- Cảnh 1 (`#s1` & `#s1w`) hiển thị ngay tại `t = 0.0s` (`opacity: 1` sẵn từ đầu — đạt Frame-0 Visual Impact).
- Không tween CSS `transform` xung đột với inline/CSS rules, không tween `visibility`/`autoAlpha` trên `.clip`.
