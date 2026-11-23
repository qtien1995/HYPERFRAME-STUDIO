# DESIGN SYSTEM SPECIFICATION — NGỌC HỒI – ĐỐNG ĐA 1789 (EDITORIAL COLLAGE)

> Hợp đồng thiết kế kỹ thuật cho dự án `ngoc-hoi-dong-da-1789`, xây dựng thế giới thị giác **Tây Sơn Archival Collage & Tactical Paper-Cut** trên nền giấy sử liệu lưu trữ ấm (`#EFE7D6`) kết hợp cú phá cách Hook nền khói súng (`#1A1512`) và sắc đỏ son cờ đào (`#B91C1C` / `#DC2626`).

---

## 1. TỔNG QUAN HỆ THỐNG THIẾT KẾ (SYSTEM METADATA)

- **Project ID**: `ngoc-hoi-dong-da-1789`
- **Tên dự án**: Ngọc Hồi – Đống Đa 1789: Giải Phẫu Hậu Cần "3 Người 1 Võng" & Chiến Thuật Thần Tốc Của Quang Trung
- **Chủ đề & Ngữ cảnh**: Lịch sử Việt Nam · Giải phẫu First-Principles hậu cần, tình báo và vận trù học chiến dịch Tết Kỷ Dậu 1789.
- **Aesthetic Direction**: `Tây Sơn Archival Collage & Tactical Paper-Cut` (Cắt dán sử liệu hiện đại)
- **Lý do chọn ngôn ngữ thị giác này**: Chủ đề mổ xẻ một chiến dịch thần tốc theo từng giờ với nhiều mắt xích hậu cần – bản đồ – mật thư. Ngôn ngữ cắt dán sử liệu hiện đại (mảnh giấy xé viền, băng keo kraft, ghim đồng, sợi chỉ đỏ nối tọa độ, con dấu triện đỏ) biến các sự kiện năm 1789 thành một bàn phân tích tác chiến cực sống động, giàu tương phản, nhịp nhanh và hút mắt ngay khi lướt trên điện thoại.
- **Khổ hình & Viewport**: `9:16` (`1080 × 1920 px`), an toàn hoàn toàn khi thu nhỏ trên viewport `360 × 640`.
- **Brand Profile**: `none` (video lịch sử độc lập).
- **Engine & Adapter**: `HyperFrames v0.9.15 + GSAP 3.15.0 + Procedural Canvas 2D + Native SVG`.

---

## 2. BẢNG MÃ MÀU & THIẾT KẾ BIẾN SỐ (SEMANTIC DESIGN TOKENS)

### 2.1. Khóa cứng CSS Variables (`:root`)

Mọi mã màu trong `build-index.cjs` và `index.html` bắt buộc truy xuất từ `:root` dưới đây. Đã hiệu chuẩn độ tương phản WCAG AA >= 4.5:1 cho chữ chính và >= 3.0:1 (thực tế >= 4.55:1) cho mọi màu chữ điểm nhấn trên cả `--bg-stage` và `--bg-surface`.

```css
:root {
  /* Bề mặt Giấy Sử Liệu & Mảng Cắt Dán */
  --bg-stage: #EFE7D6;                  /* Giấy sử liệu lưu trữ ấm — sạch, có chiều sâu chất liệu */
  --bg-surface: #E3D7C0;                /* Lớp bìa hồ sơ / giấy kraft nhạt tạo tầng cắt dán */
  --bg-elevated: #FAF6EC;               /* Mảnh giấy cắt dán nổi bậc nhất (tờ lịch, bản vẽ cơ chế) */
  --bg-overlay: rgba(24, 21, 18, 0.93); /* Dải mực than sâu cho phụ đề Karaoke */

  /* Đặc quyền Phá Cách Cảnh 1 Hook (0–3s đầu) */
  --bg-hook: #1A1512;                   /* Đen khói súng sâu thẳm tạo tương phản chấn động Frame-0 */
  --ink-hook: #FAF6EC;                  /* Chữ ngà sáng trên nền Hook (contrast > 16:1) */

  /* Chữ viết & Đường nét (Typography & Linework) */
  --ink-primary: #1C1714;               /* Mực tàu than đậm — contrast > 14:1 trên #EFE7D6 */
  --ink-secondary: #4A3F35;             /* Nâu mực cổ đậm — contrast > 7.5:1 trên #EFE7D6 */
  --ink-dim: rgba(28, 23, 20, 0.16);    /* Chỉ dùng cho lưới bản đồ, halftone & vạch skeleton */

  /* Điểm nhấn Cắt Dán Chiến Dịch */
  --accent-1: #FACC15;                  /* Vàng nghệ highlight từ khóa Karaoke trên --bg-overlay & nền tối Hook */
  --accent-2: #B91C1C;                  /* Đỏ son cờ đào đậm cho chữ nổi bật trên nền giấy (contrast >= 4.55:1) */
  --accent-crimson: #B91C1C;            /* Alias tường minh cho chữ đỏ son đạt WCAG AA */
  --accent-crimson-bright: #DC2626;     /* Đỏ cờ rực cho sợi chỉ đỏ, mũi tên chiến thuật, con dấu, nền khối chữ trắng */
  --accent-indigo: #1E3A8A;             /* Chàm bản đồ thủy văn & khối phòng thủ quân Thanh (contrast > 8.5:1) */
  --accent-ochre: #92400E;              /* Nâu vàng đồng đậm cho chữ nhãn hậu cần (contrast > 6.2:1) */
  --accent-ochre-fill: #D97706;         /* Vàng đồng cho ghim bấm, băng keo kraft, lửa hỏa công */
  --status-danger: #B91C1C;             /* Cảnh báo / Điểm đứt gãy / Hỏa lực đối phương */
  --status-success: #166534;            /* Xanh rừng cổ đậm cho chữ xác nhận & chiến thắng (contrast > 6.0:1) */

  /* Ánh sáng & Bóng đổ Lớp Giấy Cắt Dán */
  --stage-vignette: radial-gradient(circle 980px at 50% 40%, rgba(250, 246, 236, 0.45) 0%, rgba(168, 146, 114, 0.22) 100%);
  --shadow-cutout: 0 12px 26px rgba(28, 23, 20, 0.18), 0 2px 6px rgba(28, 23, 20, 0.12);
  --shadow-stamp: 0 8px 20px rgba(185, 28, 28, 0.28);
}
```

### 2.2. Danh sách Cấm Kỵ Thẩm Mỹ (Anti-AI Slop Blacklist)
- ❌ **KHÓA BẢNG MÀU DỰ ÁN**: `--bg-stage` khóa cứng `#EFE7D6`, `--bg-hook` khóa cứng `#1A1512`. Tuyệt đối không dùng `--accent-1` (`#FACC15`) làm màu chữ trên nền giấy sáng `--bg-stage` (chỉ dùng trên nền tối `--bg-overlay` / `--bg-hook` / khối đen).
- ❌ **CẤM THẺ CARD DASHBOARD & RING PROGRESS**: Không dùng thẻ hộp `.card-box` lặp lại hay vòng tròn phần trăm (`ring progress` / `donut gauge`). Mọi lớp nền là mảnh cắt dán giấy xé, bản đồ tác chiến hoặc sơ đồ cơ chế SVG tự vận động.
- ❌ **CẤM CHỮ NHỎ DƯỚI 28px & MÀU MỜ**: Mọi chữ đọc được bắt buộc `font-size >= 28px` và cấm dùng `var(--ink-dim)` hoặc `rgba(..., <0.45)` cho chữ đọc được.
- ❌ **CẤM NHỒI NHÉT VĂN BẢN**: Chữ trên mảnh cắt dán cô đọng 2–5 từ đắt giá; văn bản sử liệu phụ mô phỏng bằng vạch mực trừu tượng (skeleton lines).
- ❌ **CẤM BỊA ĐẶT SỐ LIỆU**: Chỉ hiển thị đúng các mốc sử học khớp với `script.md` (`1789`, `5 NGÀY`, `29 VẠN`, `350 CÂY SỐ`, `3 NGƯỜI 1 VÕNG`, `30 TẾT`, `MỒNG 3`, `MỒNG 5`, `MỒNG 6`, `MỒNG 7`, `2 NGÀY`, `5 ĐẠO QUÂN`), không bịa con số `%`.
- ❌ **CẤM EASING MẶC ĐỊNH**: Tuyệt đối không dùng `power1.*`, `linear`, `none` cho chuyển động chính.

---

## 3. THIẾT KẾ CHỮ VIẾT & PHÂN CẤP THỊ GIÁC (TYPOGRAPHIC HIERARCHY)

- **Primary Font**: `Be Vietnam Pro` (hỗ trợ hoàn hảo toàn bộ dấu tiếng Việt hiện đại & sắc nét khi phóng lớn kiểu tiêu đề cắt báo Editorial, nhúng `@font-face` cục bộ từ `assets/fonts/BeVietnamPro-*.ttf`).
- **Số liệu & Mốc lịch sử**: Bật `font-variant-numeric: tabular-nums` cho toàn bộ năm `1789`, mốc ngày `30 / 3 / 5 / 6 / 7`, `350`, `29 VẠN`.

| Cấp bậc | Size | Weight | Line Height | Tracking | Vai trò sử dụng |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Display / Cutout Headline** | `78px – 104px` | `900` (Black) | `1.04` | `-0.03em` | Tiêu đề xé giấy `5 NGÀY · 1789`, dấu triện `TRƯA MỒNG 5`, số `350` |
| **Scene Headline** | `46px – 56px` | `800` (ExtraBold) | `1.16` | `-0.02em` | Tiêu đề phân cảnh trên dải giấy cắt dán đầu khung |
| **Mechanism Label** | `30px – 36px` | `700` (Bold) | `1.24` | `0.00em` | Nhãn tọa độ bản đồ (Tam Điệp, Gián Khẩu, Hà Hồi, Ngọc Hồi, Đống Đa) |
| **Karaoke Subtitle** | `32px – 34px` | `700` (Bold) | `1.40` | `0.00em` | Phụ đề 9–10 từ/dòng tại `bottom: 185px` trên `#subs` |
| **Archival Stamp / Tag** | `28px` | `700` (Bold) | `1.20` | `+0.04em` | Nhãn phụ chú trên băng keo / con dấu (giữ sàn cứng >= 28px) |

---

## 4. CHẤT LIỆU, ÁNH SÁNG & KHÔNG GIAN SỐNG (TACTILE MATERIALITY & ZERO DEAD FRAME)

### 4.1. Procedural Canvas Giấy Sử Liệu & Lưới Bản Đồ Tất Định (`rng(17890130)`)
```javascript
function drawArchivalPaper(canvas, width = 1080, height = 1920, seed = 17890130) {
  let s = seed;
  const rng = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  const ctx = canvas.getContext('2d');
  canvas.width = width;
  canvas.height = height;

  ctx.fillStyle = '#EFE7D6';
  ctx.fillRect(0, 0, width, height);

  // Hạt giấy dó & sợi giấy lưu trữ tất định
  ctx.fillStyle = 'rgba(74, 63, 53, 0.032)';
  for (let i = 0; i < 42000; i++) {
    const x = rng() * width, y = rng() * height, sz = rng() * 1.6;
    ctx.fillRect(x, y, sz, sz);
  }
  ctx.strokeStyle = 'rgba(146, 64, 14, 0.045)';
  ctx.lineWidth = 0.8;
  for (let i = 0; i < 420; i++) {
    const x = rng() * width, y = rng() * height, len = 8 + rng() * 24, ang = rng() * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }

  // Lưới kinh vĩ độ bản đồ cổ & dấu định vị cắt dán
  ctx.strokeStyle = 'rgba(30, 58, 138, 0.06)';
  ctx.lineWidth = 1;
  for (let x = 90; x < width; x += 180) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
  }
  for (let y = 160; y < height; y += 180) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
  }
}
```

### 4.2. Không Gian Sống & Nhịp Máy Quay (`0 freeze events`)
- Máy quay `#cam` chuyển động đa hướng liên tục qua 9 cảnh (`punch-in`, `pull-back`, `pan-right`, `pan-left`, `pan-down`, `breathe`) bằng `ease: "sine.inOut"`.
- Hệ hạt bụi giấy lưu trữ & la bàn bản đồ xoay vi chuyển động chạy lặp hữu hạn `repeat: Math.max(0, Math.floor(TOTAL / cyc) - 1)`, đảm bảo tuyệt đối **0 freeze events**.

---

## 5. VÙNG AN TOÀN & PHỤ ĐỀ KARAOKE (`9:16`)

- Vùng đồ họa nội dung chính: `x: 60 -> 1020`, `y: 135 -> 1580` (cách sạch dải phụ đề dưới, tuyệt đối không chồng lấp hay dùng `data-layout-allow-overlap` trên cảnh).
- Phụ đề `#subs` bắt buộc mang `data-track-kind="captions"`, đặt tại `bottom: 185px`, rộng `980px`, tối đa 9–10 từ/dòng, khóa tắt dòng cũ tại `W[SUB[li + 1][0]].s - 0.04`.
- Cảnh 1 (`#s1`, `data-start="0"`) hiện diện tức thì tại `t = 0.0s` (cấm đặt `opacity: 0` mở đầu trên `#s1` hay `.scene`).
