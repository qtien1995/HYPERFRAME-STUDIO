# DESIGN SYSTEM SPECIFICATION — CHUYỂN GIAO DANH MỤC KHI TÁI CẤU TRÚC

> Hợp đồng thiết kế kỹ thuật cho dự án `chuyen-giao-tai-cau-truc`, xây dựng thế giới thị giác **Swiss Financial Failover Grid & Institutional Railway Mechanics** trên nền bạch kim kỹ thuật sáng lạnh (`#E9EEF4`), khác biệt hoàn toàn với các dự án nền tối két sắt hay giấy ngà cổ trước đây.

---

## 1. TỔNG QUAN HỆ THỐNG THIẾT KẾ (SYSTEM METADATA)

- **Project ID**: `chuyen-giao-tai-cau-truc`
- **Tên dự án**: Cơ Chế Chuyển Giao Danh Mục Bắt Buộc — Tiền Bảo Hiểm Đi Đâu Nếu Công Ty Tái Cấu Trúc?
- **Chủ đề & Ngữ cảnh**: Trục 5 — Chuẩn hóa Thị trường & Tiêu chuẩn Định chế · Giải phẫu Điều 91, 92, 93 Luật Kinh doanh Bảo hiểm 2022.
- **Aesthetic Direction**: `Swiss Financial Failover Grid & Institutional Railway Mechanics`
- **Lý do chọn ngôn ngữ thị giác này**: Chủ đề nói về *hệ thống chuyển mạch an toàn cấp quốc gia khi một mắt xích doanh nghiệp tái cấu trúc*. Thay vì hình tượng khoang két tĩnh tối màu, nền bạch kim kỹ thuật sáng lạnh kết hợp đường ray chuyển mạch màu xanh Coban (`#1D4ED8`), khối dự phòng hổ phách (`#D97706`) và vùng chuẩn hóa ngọc lục bảo (`#047857`) mang lại cảm giác minh bạch tuyệt đối, độ chính xác kỹ thuật cao và khả năng đọc sắc nét trên mọi màn hình di động.
- **Khổ hình & Viewport**: `9:16` (`1080 × 1920 px`), an toàn khi thu nhỏ trên viewport `360 × 640`.
- **Brand Profile**: `none` (kết thúc tự nhiên bằng thông điệp định chế cốt lõi).
- **Engine & Adapter**: `HyperFrames v0.9.15 + GSAP 3.15.0 + Procedural Canvas 2D + SVG`.

---

## 2. BẢNG MÃ MÀU & THIẾT KẾ BIẾN SỐ (SEMANTIC DESIGN TOKENS)

### 2.1. Khóa cứng CSS Variables (`:root`)

Mọi màu sắc trong `build-index.cjs` và `index.html` bắt buộc đọc từ `:root` dưới đây. Đảm bảo độ tương phản WCAG AA >= 4.5:1 cho chữ chính và >= 3.0:1 cho chữ phụ trên cả `--bg-stage` và `--bg-surface`.

```css
:root {
  /* Bề mặt & Không gian Bạch Kim Kỹ Thuật */
  --bg-stage: #E9EEF4;                  /* Bạch kim xám lạnh kỹ thuật — sáng sạch, sắc nét */
  --bg-surface: #DCE3EC;                /* Bề mặt rãnh cơ khí & mặt phẳng lưới phụ trợ */
  --bg-elevated: #FFFFFF;               /* Khối toa hợp đồng, trạm kiểm soát nổi cao */
  --bg-overlay: rgba(15, 23, 42, 0.92); /* Dải nền mực xanh than đậm cho phụ đề Karaoke */

  /* Đặc quyền Phá Cách Cảnh 1 Hook (0–3s đầu) */
  --bg-hook: #161822;                   /* Obsidian Slate sâu cho cú sốc thị giác Cảnh 1 */
  --ink-hook: #F8FAFC;                  /* Chữ trắng sáng tương phản > 16:1 trên nền Hook */

  /* Chữ viết & Đường nét (Typography & Linework) */
  --ink-primary: #0F172A;               /* Xanh than sâu thẳm — contrast > 14:1 trên #E9EEF4 */
  --ink-secondary: #334155;             /* Xám thép đậm — contrast > 8:1 trên #E9EEF4 */
  --ink-dim: rgba(15, 23, 42, 0.16);    /* Lưới tọa độ milimét & vạch trừu tượng skeleton lines */

  /* Điểm nhấn & Trạng thái Cơ Chế */
  --accent-1: #FDE047;                  /* Vàng dạ quang highlight Karaoke trên nền --bg-overlay */
  --accent-2: #1D4ED8;                  /* Xanh Coban định chế — Đường ray chuyển mạch & Điều 91-93 */
  --accent-cobalt: #1D4ED8;             /* Alias tường minh cho tuyến ray pháp lý */
  --accent-emerald: #047857;            /* Xanh Ngọc Lục Bảo sâu — Kế thừa 100% nguyên trạng (contrast > 4.6:1) */
  --accent-amber-ink: #92400E;          /* Hổ phách đậm cho chữ đọc được trên nền sáng (contrast > 6.0:1) */
  --accent-amber-fill: #D97706;         /* Hổ phách rực cho khối đồ họa Quỹ dự phòng nghiệp vụ */
  --status-danger: #B91C1C;             /* Đỏ tín hiệu đậm cho chữ cảnh báo (contrast > 5.4:1) */
  --status-danger-bright: #EF4444;      /* Đỏ sáng cho vệt nứt/cảnh báo trên nền tối Cảnh 1 */

  /* Ánh sáng & Đổ bóng Kỹ thuật */
  --stage-sheen: radial-gradient(circle 880px at 50% 34%, rgba(255, 255, 255, 0.72) 0%, rgba(233, 238, 244, 0) 78%);
  --shadow-module: 0 14px 32px rgba(15, 23, 42, 0.10), 0 2px 8px rgba(15, 23, 42, 0.06);
  --shadow-stamp: 0 10px 24px rgba(4, 120, 87, 0.24);
}
```

### 2.2. Danh sách Cấm Kỵ Thẩm Mỹ (Anti-AI Slop Blacklist)
- ❌ **KHÓA BẢNG MÀU DỰ ÁN**: `--bg-stage` khóa cứng `#E9EEF4` (khác hoàn toàn `#0C101A` tối của `chuyen-giao-danh-muc` và `#F4EFE6`/`#F5F2EB` giấy ngà của các project khác).
- ❌ **CẤM THẺ CARD DASHBOARD & RING PROGRESS**: Không dùng thẻ card lặp lại hay `ring-progress` / `donut-gauge` vô hồn.
- ❌ **CẤM CHỮ NHỎ DƯỚI 28px & MÀU MỜ**: Mọi chữ đọc được bắt buộc `font-size >= 28px` và tuyệt đối không dùng `var(--ink-dim)` hoặc `rgba(..., <0.45)` cho chữ có nội dung đọc.
- ❌ **CẤM NHỒI NHÉT VĂN BẢN**: Văn bản điều khoản phụ biểu diễn bằng vạch skeleton trừu tượng; nhãn trên màn hình tối giản 2–5 từ đắt giá.
- ❌ **CẤM BỊA ĐẶT SỐ LIỆU / ĐIỀU LUẬT**: Chỉ hiển thị đúng `Điều 91`, `Điều 92`, `Điều 93`, `2022`, `100%` khớp với `script.md`.
- ❌ **CẤM EASING MẶC ĐỊNH**: Tuyệt đối không dùng `power1.out`, `power1.inOut`, `none` hay `linear` cho chuyển động chính.

---

## 3. THIẾT KẾ CHỮ VIẾT & PHÂN CẤP THỊ GIÁC (TYPOGRAPHIC HIERARCHY)

- **Primary Font**: `Be Vietnam Pro` (đầy đủ dấu tiếng Việt sắc nét, nhúng `@font-face` cục bộ từ `assets/fonts/BeVietnamPro-*.ttf`).
- **Số liệu & Mã điều luật**: Bắt buộc bật `font-variant-numeric: tabular-nums` để con số `91`, `92`, `93`, `100%` căn thẳng hàng.

| Cấp bậc | Size | Weight | Line Height | Tracking | Vai trò sử dụng |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Display / Giant Hook** | `76px – 96px` | `900` (Black) | `1.06` | `-0.03em` | Tiêu đề Cảnh 1 Hook, con số `100%`, mã `ĐIỀU 91/92/93` |
| **Scene Headline** | `46px – 54px` | `800` (ExtraBold) | `1.18` | `-0.02em` | Tiêu đề phân cảnh ngắn gọn trên trục đầu khung hình |
| **Mechanism Label** | `30px – 36px` | `700` (Bold) | `1.26` | `0.00em` | Nhãn toa hợp đồng, trạm kiểm duyệt, van tách quỹ |
| **Karaoke Subtitle** | `32px – 34px` | `700` (Bold) | `1.40` | `0.00em` | Phụ đề 9–10 từ/dòng tại `bottom: 185px` trên `#subs` |
| **Technical Tag / Axis** | `28px` | `600` (SemiBold) | `1.20` | `+0.03em` | Nhãn trục sơ đồ & ký hiệu pháp lý (giữ sàn >= 28px) |

---

## 4. CHẤT LIỆU, ÁNH SÁNG & KHÔNG GIAN SỐNG (TACTILE MATERIALITY & ZERO DEAD FRAME)

### 4.1. Procedural Canvas Bạch Kim & Lưới Milimét Tất Định (`rng(20261115)`)
```javascript
function drawPlatinumGrid(canvas, width = 1080, height = 1920, seed = 20261115) {
  let s = seed;
  const rng = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  const ctx = canvas.getContext('2d');
  canvas.width = width;
  canvas.height = height;

  ctx.fillStyle = '#E9EEF4';
  ctx.fillRect(0, 0, width, height);

  // Hạt giấy kỹ thuật micro-matte tất định
  ctx.fillStyle = 'rgba(15, 23, 42, 0.022)';
  for (let i = 0; i < 36000; i++) {
    const x = rng() * width, y = rng() * height, sz = rng() * 1.4;
    ctx.fillRect(x, y, sz, sz);
  }

  // Lưới tọa độ kiến trúc 120px & dấu chữ thập định vị Swiss Grid
  ctx.strokeStyle = 'rgba(29, 78, 216, 0.065)';
  ctx.lineWidth = 1;
  for (let x = 60; x < width; x += 120) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
  }
  for (let y = 120; y < height; y += 120) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
  }
}
```

### 4.2. Không Gian Sống & Nhịp Máy Quay (`0 freeze events`)
- Máy quay `#cam` chuyển động đa hướng liên tục qua 9 cảnh (`punch-in`, `pull-back`, `pan-right`, `pan-left`, `breathe`), sử dụng `ease: "sine.inOut"`.
- Hệ xung tín hiệu dọc đường ray (`#rail-pulses`) và hạt sáng định chế lặp hữu hạn (`repeat: Math.max(0, Math.floor(TOTAL / cyc) - 1)`), đảm bảo **0 khung hình chết**.

---

## 5. VÙNG AN TOÀN & PHỤ ĐỀ KARAOKE (`9:16`)

- Khung nội dung chính: `x: 60 -> 1020`, `y: 140 -> 1580` (cách dải phụ đề dưới một khoảng đệm sạch sẽ, tuyệt đối không chồng lấp).
- Phụ đề `#subs` bắt buộc mang `data-track-kind="captions"`, đặt tại `bottom: 185px`, tối đa 9–10 từ/dòng, khóa tắt dòng cũ tại `W[SUB[li + 1][0]].s - 0.04`.
- Cảnh 1 (`#s1`) hiện diện ngay tại `t = 0.0s` (cấm đặt `opacity: 0` mở đầu trên `#s1` hoặc `.scene`).
