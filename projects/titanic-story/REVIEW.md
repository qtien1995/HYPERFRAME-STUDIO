# Review — Đêm 14 Tháng 4: Bức Ký Họa Không Chìm

## 1. Lựa chọn sáng tạo (Creative Calls)
- **Hướng kể chuyện:** Theo yêu cầu *"kể 1 câu truyện như bộ phim Titanic"*, chọn cấu trúc khung ký ức (*frame narrative*) qua 10 cảnh liên hoàn dài `61.721s` (`1920x1080 @ 30fps`): két sắt & bức ký họa vớt từ 3.800m -> Southampton 10/4/1912 & đối lập hạng Nhất / hạng Ba -> khoảnh khắc "bay" trên mũi tàu lúc hoàng hôn -> đêm phác họa than chì -> cú va tảng băng 23:40 & 6/16 khoang mũi bị xé -> bước ngược từ xuồng cứu sinh lúc 00:20 -> gãy đôi lúc 02:18 -> lời hứa trên mặt biển âm 2°C -> cuộc đời tự do nhiều thập kỷ sau -> vĩ thanh bình minh.
- **Chất liệu & Bảng màu:** Không lặp lại nền xanh cyan/HUD công nghệ của `mariana-trench`. Dùng bảng màu Edwardian 1912 chuyển nhịp theo hồi: Charcoal-Umber ấm `#110E0C` + đồng thau `#D8A348` + kem vellum `#F2E7D5` ở hồi đầu và hồi kết; chuyển sang Slate Bắc Đại Tây Dương `#08131E` + xanh băng `#89B9D1` ở hồi thảm họa (Cảnh 05–08). Kết hợp 3 họa phẩm sơn dầu (`scene-01-safe.jpg`, `scene-03-bow.jpg`, `scene-04-sketch.jpg`), 5 tư liệu Wikimedia Commons 1912 thật (`titanic-southampton.jpg`, `olympic-staircase.jpg`, `titanic-iceberg-clean.jpg`, `titanic-lifeboat-1912.jpg`, `titanic-stower-1912.jpg`), nét ký họa than chì vẽ theo thời gian thực trên Canvas 2D, và nhạc nền Chopin Nocturne Op. 48 No. 2 solo piano.
- **Các hướng tài liệu không dựng (đã đề xuất trước đó):** Bản vẽ kỹ thuật 16 khoang Harland & Wolff, nhật ký điện tín Morse 3 tàu, và chuyến bay xác tàu 3D Three.js.

## 2. Kết quả đo lường & soi ảnh thực tế
- **`hyperframes check --json` (sau bản sửa cuối):** `OK: True` · `lint: 0 err` (6 warning `composition_file_too_large` cho file chứa nhiều path Canvas/phụ đề) · `runtime: 0 err` · `audio: 0 err` · `layout: 0 err` · `contrast: 0 err` · `motion: 0 err` · `craft: 0 err, 0 warn`.
- **Snapshot kiểm tra pixel (`snapshot --review` 65 khung + 3 khung hậu sửa Cảnh 08):**
  - Đã sửa `scene-02.html` hết lỗi `text_occluded` giữa thẻ cầu thang lớn và vé hạng Ba.
  - Đã thay toàn bộ tween `letterSpacing` trong `01, 02, 04, 10` bằng `opacity`/`filter`/`x`/`y` để triệt tiêu rung pixel khi seek.
  - Đã sửa vệt cắt ngang ở vùng sáng mặt trời Cảnh 10 (`fillRect(0, 0, 1920, 620)`).
  - Đã nâng cấp Cảnh 08 từ hình khối tròn phẳng sang bóng dáng nhân vật tách nét dưới ánh trăng, gợn nước và mảnh băng đa giác.
  - Đã nâng toàn bộ nhãn đọc tối thiểu lên `>= 28px`, phụ đề `karaoke-clean` `40px` ở `bottom: 48px` không đè đồ họa chính.
- **Chưa nghe trực tiếp:** Âm thanh (`narration.mp3` CIT Voice Studio 48kHz + `bgm-piano.mp3` + 8 điểm SFX) được kiểm bằng thông số kỹ thuật (`ffprobe` + EBU R128 mastering + `verify`), chưa nghe bằng tai người.

## 3. Điểm yếu nhất & hướng cải thiện nếu có thêm thời gian
- Cảnh 06 và Cảnh 08 dùng bóng người minh họa bằng Canvas 2D thay vì họa phẩm sơn dầu riêng do chạm giới hạn quota sinh ảnh sau 3 cảnh đầu (`01, 03, 04`). Nếu bổ sung họa phẩm sơn dầu cho Cảnh 06 và Cảnh 08, mức độ đồng nhất chất liệu sơn dầu xuyên suốt cả 10 cảnh sẽ tuyệt đối hơn nữa.
