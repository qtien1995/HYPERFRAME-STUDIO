# DESIGN SYSTEM SPECIFICATION — CƠ CHẾ CHUYỂN GIAO DANH MỤC BẮT BUỘC

> Hợp đồng thiết kế kỹ thuật cho dự án `chuyen-giao-danh-muc`, chọn ngôn ngữ thị giác **Sovereign Vault & Institutional Blueprint** trên nền khoang két định chế tối sâu thẳm kiên cố, bảo đảm tối giản cao cấp, độ tương phản tuyệt đối và cơ chế sống liên hoàn 8 cảnh.

---

## 1. METADATA & EMOTIONAL INTENT

- **Project ID**: `chuyen-giao-danh-muc`
- **Tên dự án**: Cơ Chế Chuyển Giao Danh Mục Bắt Buộc: Tiền Bảo Hiểm Đi Đâu Khi Công Ty Tái Cấu Trúc?
- **Chủ đề & Ngữ cảnh**: Chuẩn hóa Thị trường & Tiêu chuẩn Định chế (Trục 5) · Cơ chế Chuyển giao danh mục theo Điều 91–93 Luật KDBH 2022.
- **Aesthetic Direction**: `Sovereign Vault & Institutional Blueprint` (Kho bạc Thể chế & Bản vẽ Pháp lý Định chế).
- **Lý do chọn ngôn ngữ thị giác này**: Khác với các chủ đề tiêu dùng thông thường, chủ đề này giải quyết nỗi sợ lớn nhất của người tham gia bảo hiểm: "liệu tiền của tôi có mất trắng khi công ty phá sản?". Ngôn ngữ khoang két kim loại titan tối sâu thẳm, kết hợp ánh sáng vàng kim thể chế và xanh ngọc bảo chứng, truyền tải cảm giác uy nghiêm, vững chãi và an tâm tuyệt đối của hành lang pháp lý quốc gia.
- **Khổ hình & Viewport**: `9:16` (`1080 × 1920 px`), kiểm tra sắc nét trên viewport `360 × 640`.
- **Brand Profile**: `tien-duong` (Tiến Dương · Tài Chính Thực Chiến).
- **Engine & Adapter**: `HyperFrames v0.9.15 + GSAP 3.15.0 + Procedural Canvas 2D`.

---

## 2. SEMANTIC DESIGN TOKENS (`:root`)

Mọi mã màu bắt buộc khai báo trong `:root` và truy xuất qua `var(--token)`. Cấm dùng mã HEX rời rạc trong CSS inline hoặc script.

```css
:root {
  /* Bề mặt & Không gian kho bạc định chế */
  --bg-stage: #0C101A;                  /* Đêm xanh thẳm của kho bạc định chế, sâu thẳm, kiên cố */
  --bg-surface: #141B2D;                /* Mặt phẳng khoang két sắt, bệ đỡ hồ sơ titan */
  --bg-elevated: #1E2942;               /* Khối module trồi cao đón ánh sáng kiểm soát */
  --bg-frost: rgba(20, 27, 45, 0.85);   /* Lớp kính cường lực bảo vệ khoang két */
  --bg-overlay: rgba(12, 16, 26, 0.90); /* Dải nền mờ bảo đảm phụ đề Karaoke tương phản cao */

  /* Chữ viết & Đường nét (Typography & Linework) */
  --ink-primary: #F8FAFC;               /* Trắng ngà tinh khiết, tương phản WCAG AA > 15:1 */
  --ink-secondary: #94A3B8;             /* Xám bạc titan cho ghi chú cơ chế & vạch chia */
  --ink-dim: rgba(248, 250, 252, 0.20); /* Vạch trừu tượng skeleton lines & lưới an ninh */

  /* Điểm nhấn & Trạng thái cơ chế */
  --accent-gold: #F59E0B;               /* Vàng kim thể chế / Quỹ dự phòng / Con dấu bảo chứng */
  --accent-gold-hl: #FDE047;            /* Vàng sáng dạ quang highlight Karaoke */
  --accent-cyan: #06B6D4;               /* Xanh cyan luồng chuyển giao & cầu nối định chế */
  --accent-emerald: #10B981;            /* Xanh ngọc lục bảo bảo chứng kế thừa 100% nguyên trạng */
  --status-danger: #EF4444;             /* Đỏ cảnh báo nguy cơ suy yếu & vạch gạch phủ định */

  /* Ánh sáng & Đổ bóng vật lý */
  --vault-glow: radial-gradient(circle 900px at 50% 36%, rgba(6, 182, 212, 0.12) 0%, rgba(12, 16, 26, 0) 80%);
  --gold-glow: radial-gradient(circle 500px at 50% 50%, rgba(245, 158, 11, 0.18) 0%, rgba(12, 16, 26, 0) 75%);
  --shadow-vault: 0 16px 42px rgba(0, 0, 0, 0.55), 0 4px 12px rgba(0, 0, 0, 0.35);
  --shadow-stamp: 0 8px 24px rgba(16, 185, 129, 0.35);
}
```

---

## 3. ANTI-AI SLOP BLACKLIST (DANH SÁCH CẤM KỴ)

- ❌ **KHÓA BẢNG MÀU DỰ ÁN**: `--bg-stage` của dự án này khóa cứng `#0C101A` (không gian khoang két định chế tối sâu thẳm).
- ❌ **CẤM THẺ CARD DASHBOARD**: Tuyệt đối không đặt 1 icon đứng yên giữa khung + chữ chạy bên dưới.
- ❌ **CẤM VÒNG TRÒN PHẦN TRĂM & PROGRESS BAR PHẲNG**: Không dùng `ring progress`, donut gauge hay thanh loading web app khi không phục vụ trực tiếp cơ chế vật lý.
- ❌ **CẤM NHỒI NHÉT VĂN BẢN**: Không đưa cả văn bản luật dài dòng lên khung hình; toàn bộ văn bản phụ biến thành vạch trừu tượng (`skeleton lines`) và huy hiệu pháp lý (`legal badge`) ngắn gọn 2–4 từ.
- ❌ **CẤM CTA GƯỢNG ÉP**: Chỉ dùng đúng CTA chuẩn thương hiệu: `Nhắn 'KẾ HOẠCH'`.
- ❌ **CẤM EASING MẶC ĐỊNH**: Tuyệt đối cấm `power1.out`, `power1.inOut`, `none` hay `linear` cho các chuyển động chính.

---

## 4. TYPOGRAPHIC HIERARCHY

- **Primary Font**: `Be Vietnam Pro` (khai báo `@font-face` cục bộ từ `assets/fonts/BeVietnamPro-*.ttf`).
- **Số liệu & Điều luật**: Bắt buộc `font-variant-numeric: tabular-nums` để số liệu và năm luật không bị nhảy vị trí.

| Cấp bậc | Size | Weight | Line Height | Tracking | Vai trò sử dụng |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Display / Giant Metric** | `76px – 92px` | `900` (Black) | `1.08` | `-0.03em` | Từ khóa mở màn Cảnh 1, con số `100%`, mốc `ĐIỀU 91` |
| **Scene Headline** | `46px – 54px` | `800` (ExtraBold) | `1.18` | `-0.02em` | Tiêu đề phân cảnh, nhãn cơ chế 2–4 từ |
| **Mechanism Label** | `30px – 36px` | `700` (Bold) | `1.28` | `0.00em` | Nhãn két sắt, cầu chuyển giao, con dấu thể chế |
| **Karaoke Subtitle** | `32px – 34px` | `700` (Bold) | `1.42` | `0.00em` | Phụ đề 9–10 từ/dòng tại `bottom: 185px` |
| **Marginalia / Grid** | `20px – 24px` | `500` (Medium) | `1.20` | `+0.05em` | Tọa độ an ninh, mã điều luật, ghi chú lề |

---

## 5. TACTILE MATERIALITY & PROCEDURAL CANVAS MATH

### 5.1. Bề Mặt Titan Xước Mờ & Lưới An Ninh Tất Định (`rng(20261114)`)
```javascript
function drawVaultMetal(canvas, seed = 20261114) {
  let s = seed;
  const rng = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  const ctx = canvas.getContext('2d');
  const w = canvas.width = 1080;
  const h = canvas.height = 1920;

  // Nền kho bạc tối sâu thẳm
  ctx.fillStyle = '#0C101A';
  ctx.fillRect(0, 0, w, h);

  // Thớ kim loại titan xước mờ
  ctx.fillStyle = 'rgba(248, 250, 252, 0.018)';
  for (let i = 0; i < 42000; i++) {
    const x = rng() * w, y = rng() * h, rw = rng() * 3.5, rh = rng() * 0.9;
    ctx.fillRect(x, y, rw, rh);
  }

  // Lưới tọa độ an ninh định chế mảnh
  ctx.strokeStyle = 'rgba(6, 182, 212, 0.04)';
  ctx.lineWidth = 1;
  for (let x = 60; x < w; x += 120) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
  }
  for (let y = 60; y < h; y += 120) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }
}
```

---

## 6. SƠ ĐỒ SỐNG & ĐIỀU PHỐI CHUYỂN ĐỘNG (LIVING MECHANISMS & GSAP PHYSICS)

1. **Cảnh 1 (Hook)**:
   - Cụm chữ đỏ "CÔNG TY PHÁ SẢN = MẤT TRẮNG?" xuất hiện ngay tại `t = 0.0s`.
   - Nét gạch đỏ dứt khoát xóa bỏ (`expo.out`), để lộ Huy hiệu Thể Chế mạ vàng kim tỏa ánh sáng `gold-glow`.
2. **Cảnh 2 (2 Khoang Két Sắt Tách Biệt)**:
   - Hai khoang két trượt tách đôi theo trục ngang (`power2.inOut`).
   - Dòng tiền phí vàng kim chảy thẳng vào Két Quỹ Dự Phòng, biểu tượng dấu niêm phong Bộ Tài chính rọi sáng.
3. **Cảnh 3 (Kiểm Soát Đặc Biệt)**:
   - Thước đo thanh toán trượt xuống ngưỡng nguy hiểm, 4 gọng kìm cơ học mạ hợp kim vàng-xanh sập khóa bảo hộ (`elastic.out(1, 0.5)`).
4. **Cảnh 4 (Cầu Nối Chuyển Giao Danh Mục — Điều 91–93)**:
   - Cầu năng lượng cyan vươn từ Doanh nghiệp A sang Doanh nghiệp B (`expo.out`).
   - Khối hồ sơ danh mục hợp đồng di chuyển an toàn trên ray dẫn hướng qua cầu.
5. **Cảnh 5 (Quỹ Dự Phòng Chuyển Giao Song Hành)**:
   - Khối tài sản Quỹ dự phòng mạ vàng trượt song hành cùng khối hợp đồng, khóa ngàm cơ khí chắc chắn vào két sắt Doanh nghiệp B.
6. **Cảnh 6 (Kế Thừa Nguyên Trạng 100%)**:
   - 4 cột trụ quyền lợi bật sáng xanh ngọc lục bảo `#10B981`. Con dấu cơ học đập nảy mạnh mẽ (`back.out(1.7)`) dập chữ **"KẾ THỪA 100% NGUYÊN TRẠNG"**.
7. **Cảnh 7 (Mạng Lưới Thể Chế Quốc Gia)**:
   - Camera `#cam` lùi rộng (`pull-back`), hợp đồng nằm ở tâm điểm của 3 tầng vòm thép bảo hộ ánh sáng đa tầng.
8. **Cảnh 8 (Brand Outro Tiến Dương)**:
   - Thẻ thương hiệu căn giữa tuyệt đối (`540px`), xuất hiện đầy đủ trong 0.8s đầu cảnh. Vệt dạ quang vàng sáng `#FDE047` quẹt mượt mà làm nổi bật cụm CTA **"Nhắn 'KẾ HOẠCH'"**.

---

## 7. OUTRO SPECIFICATION (TIẾN DƯƠNG · MANULIFE)

- **Trục ngang**: Căn giữa tuyệt đối tại `WIDTH / 2` (`540px`).
- **Phần tử bắt buộc**:
  - Logo thương hiệu (`brand/tien-duong/logo.png`)
  - Tên Creator: `Tiến Dương`
  - Chức danh: `Chuyên Gia Hoạch Định Tài Chính`
  - Đơn vị: `Manulife Việt Nam`
  - CTA chuẩn: `Nhắn 'KẾ HOẠCH' để nhận bản phân tích rủi ro 👇` (highlight từ khóa `KẾ HOẠCH`)
  - Handle: `@tienduong`
  - Disclaimer: `Nội dung mang tính chất chia sẻ giải pháp · Liên hệ để được tư vấn theo nhu cầu thực tế`
