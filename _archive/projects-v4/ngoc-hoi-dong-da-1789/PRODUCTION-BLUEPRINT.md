# PRODUCTION BLUEPRINT — NGỌC HỒI – ĐỐNG ĐA 1789 (TÂY SƠN ARCHIVAL COLLAGE)

> Bản vẽ kỹ thuật chi tiết làm nguồn sự thật duy nhất (Single Source of Truth) để biên dịch `projects/ngoc-hoi-dong-da-1789/build-index.cjs` → `index.html`, `specs/video-spec.json`, `storyboard.json`.

---

## 1. WORD MAP & KHÓA MỐC CẢNH (`anchor(wordIdx, expectedWord)`)

- **Audio gốc**: `assets/audio/narration.mp3` (Hải Đăng · 48kHz · Speed `1.05`)
- **Tổng số từ**: `564` từ (`W[0]` → `W[563]`)
- **Audio duration**: `127.321s` · **TAIL**: `1.4s` · **TOTAL**: `128.721s` (`3862 frames @ 30fps`)
- **Lead-in chuyển cảnh**: `LEAD = 0.25s`

### 1.1. Bảng 9 Phân Cảnh & Chuyển Động Máy Quay `#cam`

| Scene | Anchor (`anchor(idx, word)`) | Word Range | Start (s) | Dur (s) | Camera `#cam` | Cơ chế Cắt Dán Sống (Living Paper-Cut Mechanism) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `s1` | `t = 0.000s` (Frame-0 Impact) | `0..48` | `0.000` | `12.160` | `punch-in` | Bìa hồ sơ khói súng `#1A1512`: mảng xé `5 NGÀY · 1789`, dấu `29 VẠN`, gạch định kiến, băng keo `CỖ MÁY HẬU CẦN` |
| `s2` | `anchor(49, "Ít")` (`12.410s`) | `49..108` | `12.160` | `13.420` | `pull-back` | Bản đồ cắt giấy Bắc – Trung: khối Tây Sơn lùi về 2 ghim đồng `TAM ĐIỆP – BIỆN SƠN`, kéo căng đứt sợi tiếp vận chàm |
| `s3` | `anchor(109, "Lật")` (`25.830s`) | `109..181` | `25.580` | `16.710` | `pan-right` | Tuyến `PHÚ XUÂN → NGHỆ AN · 350 CÂY SỐ` + vòng xoay đổi ca 3 hình nhân cắt giấy `3 NGƯỜI 1 VÕNG` song hành đĩa Ngày/Đêm |
| `s4` | `anchor(182, "Tôn")` (`42.540s`) | `182..246` | `42.290` | `15.070` | `punch-in` | Khung xé đôi: lịch `MỒNG 6 XUẤT QUÂN` trên vs giật lịch `ĐÊM 30 TẾT` dưới, kéo cắt đứt dây tình báo từ `GIÁN KHẨU` |
| `s5` | `anchor(247, "Đến")` (`57.610s`) | `247..302` | `57.360` | `12.580` | `pan-left` | Mặt bằng đồn `HÀ HỒI`: 4 mũi tên vây kín + 4 sóng âm loa gọi hàng, cờ hạ dấu `0 MŨI TÊN`, hòm lương thảo đổi nhãn đỏ |
| `s6` | `anchor(303, "Chốt")` (`70.190s`) | `303..371` | `69.940` | `15.540` | `pan-right` | Mặt cắt 3 lớp `NGỌC HỒI`: đại bác phun lửa vs 3 tấm ván gỗ phủ rơm ướt dập lửa bốc hơi → bật ván rút đoản đao cận chiến |
| `s7` | `anchor(372, "Cùng")` (`85.730s`) | `372..441` | `85.480` | `15.350` | `pull-back` | Bàn cờ `5 ĐẠO QUÂN` quanh Thăng Long: 5 sợi chỉ đỏ bắn tới Ngọc Hồi, lửa Đống Đa (Đô đốc Long), Đầm Mực, Hải Dương, Lạng Giang |
| `s8` | `anchor(442, "Thế")` (`101.080s`) | `442..503` | `100.830` | `13.880` | `punch-in` | Cầu phao sông Nhị Hà cắt giấy bẻ gãy đôi + dấu son `TRƯA MỒNG 5` đóng đè tờ lịch `HẸN MỒNG 7` (`VƯỢT HẸN 2 NGÀY`) |
| `s9` | `anchor(504, "Lịch")` (`114.960s`) | `504..563` | `114.710` | `14.011` | `pull-back` | Tam giác 3 ghim đồng nối chỉ đỏ `HẬU CẦN · TÌNH BÁO · TỐC ĐỘ` + khẩu hiệu hệ thống + dấu son `KỶ DẬU · 1789` |

### 1.2. Khóa 38 Điểm Neo Vi Mô `K` (100% Neo Vào `T(wordIndex)`)

- `s1`: `s1_qt = anchor(8, "Quang")`, `s1_29van = anchor(21, "29")`, `s1_myth = anchor(32, "tinh")`, `s1_engine = anchor(38, "bỏ")`
- `s2`: `s2_retreat = anchor(65, "rút")`, `s2_qing = anchor(73, "quân")`, `s2_ntn = anchor(79, "Ngô")`, `s2_tamdiep = anchor(92, "Tam")`, `s2_stretch = anchor(104, "kéo")`
- `s3`: `s3_350km = anchor(123, "350")`, `s3_15d = anchor(131, "nửa")`, `s3_3p1h = anchor(146, "ba")`, `s3_carry = anchor(150, "hai")`, `s3_rotate = anchor(161, "đổi")`, `s3_5days = anchor(173, "5")`
- `s4`: `s4_tsn = anchor(182, "Tôn")`, `s4_m6 = anchor(209, "mồng")`, `s4_tet30 = anchor(220, "ăn")`, `s4_giankhau = anchor(228, "Gián")`, `s4_cut = anchor(237, "cắt")`
- `s5`: `s5_surround = anchor(256, "vây")`, `s5_mega = anchor(269, "bắc")`, `s5_surrender = anchor(279, "đầu")`, `s5_loot = anchor(288, "thu")`
- `s6`: `s6_cannon = anchor(312, "đại")`, `s6_shield = anchor(324, "ba")`, `s6_quench = anchor(341, "dập")`, `s6_drop = anchor(357, "vứt")`, `s6_paralyze = anchor(368, "tê")`
- `s7`: `s7_5wings = anchor(389, "5")`, `s7_ngochoi = anchor(402, "Ngọc")`, `s7_dongda = anchor(407, "Đô")`, `s7_dammuc = anchor(430, "Đầm")`, `s7_haiduong = anchor(432, "Hải")`, `s7_langgiang = anchor(435, "Lạng")`
- `s8`: `s8_collapse = anchor(444, "sụp")`, `s8_bridge = anchor(461, "cầu")`, `s8_snap = anchor(469, "đứt")`, `s8_noon5 = anchor(473, "trưa")`, `s8_robe = anchor(480, "chiến")`, `s8_early2 = anchor(493, "hai")`
- `s9`: `s9_logi = anchor(526, "hậu")`, `s9_intel = anchor(528, "tình")`, `s9_speed = anchor(531, "tốc")`, `s9_system = anchor(547, "hệ")`, `s9_final = anchor(556, "đập")`

---

## 2. PALETTE `:root` & CHẤT LIỆU KHÔNG GIAN SỐNG

Khớp nguyên bản `projects/ngoc-hoi-dong-da-1789/DESIGN.md`:

```css
:root {
  --bg-stage: #EFE7D6;
  --bg-surface: #E3D7C0;
  --bg-elevated: #FAF6EC;
  --bg-overlay: rgba(24, 21, 18, 0.93);
  --bg-hook: #1A1512;
  --ink-hook: #FAF6EC;
  --ink-primary: #1C1714;
  --ink-secondary: #4A3F35;
  --ink-dim: rgba(28, 23, 20, 0.16);
  --accent-1: #FACC15;
  --accent-2: #B91C1C;
  --accent-crimson: #B91C1C;
  --accent-crimson-bright: #DC2626;
  --accent-indigo: #1E3A8A;
  --accent-ochre: #92400E;
  --accent-ochre-fill: #D97706;
  --status-danger: #B91C1C;
  --status-success: #166534;
}
```

- **Canvas tất định (`#bg-canvas`, `rng(17890130)`)**: Vẽ 42.000 hạt giấy dó, 420 sợi giấy lưu trữ, lưới kinh vĩ độ bản đồ mờ `#1E3A8A` và dấu thập chữ thập căn lề in báo cổ.
- **Chống đóng băng (`0 freeze events`)**:
  - 18 hạt bụi giấy (`#dust .mote`) dao động liên hoàn với `repeat: Math.max(0, Math.floor(TOTAL / cyc) - 1)` và `yoyo: true, ease: "sine.inOut"`.
  - Máy quay `#cam` biến thiên đa hướng (`punch-in`, `pull-back`, `pan-right`, `pan-left`) xuyên suốt toàn bộ 9 cảnh bằng `ease: "sine.inOut"`.

---

## 3. KIẾN TRÚC DOM / SVG KHỔ DỌC `1080 × 1920` (9:16)

- `#root[data-composition-id="main"][data-width="1080"][data-height="1920"][data-duration="128.721"]`
- `<audio id="narration" src="assets/audio/narration.mp3" data-start="0" data-duration="127.321" data-track-index="0">`
- `<canvas id="bg-canvas">` (`z-index: 1`) + `#stage-vignette` (`z-index: 2`) + `#dust` (`z-index: 3`, giới hạn `height: 1520px`)
- `#cam` (`z-index: 10`, `transform-origin: 540px 760px`) chứa 9 `<div class="clip scene" id="s1..s9" data-track-index="1">`:
  - **Top Safe Zone**: `y: 0..100` để trống hoàn toàn.
  - **Dải Hồ Sơ Trên (`.meta-top`)**: `top: 104px`, cỡ chữ `28px`, hiển thị mã hồ sơ `0X / 09 · KỶ DẬU 1789` + mốc thời gian chiến dịch, bên dưới là vạch sợi chỉ đỏ `.meta-rule` (`top: 162px`).
  - **Tiêu Đề Cắt Dán (`.scene-head`)**: `top: 186px`, nhãn băng keo `.tape-tag` (`28px`, nghiêng nhẹ `-1.2deg`) + `.headline` (`48px`, `font-weight: 900`, tối đa 2 dòng gọn).
  - **Sân Khấu Cơ Chế Cắt Dán Sống (`.mech-stage`)**: `top: 378px`, `left: 60px`, `width: 960px`, `height: 920px` (`<svg viewBox="0 0 960 920">`). Mọi chữ đọc được trong SVG đều `>= 28px`, tuyệt đối không tràn hộp, không đè nhau, không dùng `.card-box`.
  - **Dải Chốt Sử Liệu (`.footer-strip`)**: `top: 1335px`, nằm hoàn toàn trên ranh giới `y = 1445px`, cách dải phụ đề dưới tối thiểu `95px`.
- `#subs[data-track-kind="captions"][data-layout-allow-caption-zone]` (`z-index: 40`, `bottom: 185px`, `width: 980px`): phụ đề Karaoke 8–10 từ/dòng, ngắt sạch tại ranh giới cảnh, tắt dòng cũ tại `W[SUB[li + 1][0]].s - 0.04`.

---

## 4. KỊCH BẢN GSAP MOTION PHYSICS (`T(wordIndex)` & `E(wordIndex)`)

- **Cảnh 1 (`s1`, Frame-0 Impact)**: Hiển thị ngay từ `t = 0.0s` trên nền `#1A1512` (không `opacity: 0` trên `#s1` hoặc phần tử Hook chính). Tại `T(8)` nhấn khối cờ đỏ `5 NGÀY · 1789` (`back.out(1.7)`); tại `T(21)` dập con dấu `29 VẠN QUÂN THANH` (`elastic.out(1, 0.5)`); tại `T(32)` vẽ nét gạch chéo đỏ bỏ `"CHỈ NHỜ KHÍ THẾ?"` (`expo.out`); tại `T(40)` dán băng keo vàng đồng `"CỖ MÁY HẬU CẦN"` (`back.out(1.7)`).
- **Cảnh 2 (`s2`)**: Tại `T(65)` vẽ lộ trình rút lui về Nam (`expo.out`); tại `T(73)` mũi tên chàm quân Thanh đổ xuống Thăng Long (`power2.inOut`); tại `T(79)` thẻ `NGÔ THÌ NHẬM` đáp ghim đồng (`back.out(1.7)`); tại `T(92)` khóa 2 chốt `TAM ĐIỆP – BIỆN SƠN` (`elastic.out(1, 0.5)`); tại `T(104)` kéo căng và báo đứt dây tiếp vận địch (`power2.inOut`).
- **Cảnh 3 (`s3`)**: Tại `T(123)` kéo sáng tuyến `350 CÂY SỐ` (`expo.out`); tại `T(131)` gạch bỏ vạch `NỬA THÁNG · KIỆT SỨC` (`expo.out`); tại `T(146)` bật cơ cấu `3 NGƯỜI 1 VÕNG` (`back.out(1.7)`); tại `T(150)` đẩy chuyển động cặp khiêng chạy (`power2.inOut`); tại `T(161)` xoay vòng luân phiên ca 360° song song xoay đĩa Mặt Trời/Mặt Trăng (`power2.inOut`); tại `T(173)` dập dấu `5 NGÀY · SUNG SỨC` (`elastic.out(1, 0.5)`).
- **Cảnh 4 (`s4`)**: Tại `T(182)` bật tầng Thăng Long; tại `T(209)` tờ lịch `MỒNG 6 XUẤT QUÂN` nổi bật (`back.out(1.7)`); tại `T(220)` giật xé lịch `ĐÊM 30 TẾT` (`back.out(1.7)`); tại `T(228)` chốt `GIÁN KHẨU` bật đỏ (`elastic.out(1, 0.5)`); tại `T(237)` đường kéo cắt phăng dây tình báo & dập dấu `CẮT TÌNH BÁO` (`expo.out` + `back.out(1.7)`).
- **Cảnh 5 (`s5`)**: Tại `T(256)` 4 mũi tên đỏ siết kín đồn `HÀ HỒI` (`power2.inOut`); tại `T(269)` sóng âm loa gọi hàng 4 phía tỏa đồng tâm (`expo.out`); tại `T(279)` cờ chàm gập ngang hạ xuống + dập dấu `0 MŨI TÊN` (`elastic.out(1, 0.5)`); tại `T(288)` 3 hòm lương thảo & khí giới trượt đổi màu sang đỏ Tây Sơn (`power2.inOut`).
- **Cảnh 6 (`s6`)**: Tại `T(312)` đại bác Ngọc Hồi phóng loạt tia lửa đỏ (`expo.out`); tại `T(324)` 3 tấm ván gỗ phủ rơm ướt sập chốt chắn giữa sân khấu (`back.out(1.7)`); tại `T(341)` cụm lá chắn đẩy tiến sang trái áp sát chân lũy trong khi đám mây hơi nước bùng tắt tia lửa (`power2.inOut`); tại `T(357)` tấm ván lật rơi, mũi đoản đao đỏ lao thẳng vào cận chiến (`expo.out`); tại `T(368)` khóa chéo pháo binh + dập dấu `PHÁO BINH TÊ LIỆT` (`back.out(1.7)`).
- **Cảnh 7 (`s7`)**: Tại `T(389)` kích hoạt lưới 5 ghim đồng (`back.out(1.7)`); tại `T(402)` chỉ đỏ phóng đập cửa Nam `NGỌC HỒI` (`expo.out`); tại `T(407)` mũi `ĐỐNG ĐA · ĐÔ ĐỐC LONG` bùng ngọn lửa cam rực (`elastic.out(1, 0.5)`); nối tiếp tại `T(430)`, `T(432)`, `T(435)` 3 đường chỉ khóa vòng ngoài `ĐẦM MỰC`, `HẢI DƯƠNG`, `LẠNG GIANG` (`expo.out`).
- **Cảnh 8 (`s8`)**: Tại `T(444)` khối phòng tuyến chàm nghiêng nứt (`power2.inOut`); tại `T(461)` hiện cầu phao sông Nhị Hà (`expo.out`); tại `T(469)` hai nửa cầu phao gãy gập trôi lệch dòng (`elastic.out(1, 0.5)`); tại `T(473)` con dấu đỏ `TRƯA MỒNG 5` đóng đè tờ lịch `HẸN MỒNG 7` (`back.out(1.7)`); tại `T(480)` chiến bào sạm khói tiến vào Thăng Long (`power2.inOut`); tại `T(493)` bật băng keo `VƯỢT HẸN 2 NGÀY` (`back.out(1.7)`).
- **Cảnh 9 (`s9`)**: Lần lượt bật 3 ghim đồng trụ cột nối chỉ đỏ tại `T(526)` (`HẬU CẦN`), `T(528)` (`TÌNH BÁO`), `T(531)` (`TỐC ĐỘ`) bằng `back.out(1.7)` + `expo.out`; tại `T(547)` bật băng chốt trung tâm `TỐC ĐỘ THÀNH HỆ THỐNG` (`elastic.out(1, 0.5)`); tại `T(556)` đóng dấu son cuối `KỶ DẬU · 1789` (`back.out(1.7)`).
