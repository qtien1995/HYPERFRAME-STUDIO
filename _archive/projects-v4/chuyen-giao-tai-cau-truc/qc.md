# QC INSPECTION LOG — chuyen-giao-tai-cau-truc

> **STATUS: PASS (VERIFIED POST-RENDER)** — Hoàn tất soi trực tiếp 10/10 frame PNG qua `read_file` sau lần render cuối lúc `2026-11-15T02:48:55.070Z` (`output/final.mp4`, 34.95 MB, 96.60s, 1080x1920, 30fps, -13.2 LUFS).

## Checklist Kiểm Định Lớp 2 (Đã soi trực tiếp 10/10 PNG bằng `read_file`)
- [x] `output/storyboard-check/frame_00_hook_0.30s.png` — **PASS**: Khung mở màn nền tối obsidian `#161822`, tiêu đề Hook `"NẾU CÔNG TY BẢO HIỂM TÁI CẤU TRÚC THÌ SAO?"` và khối `"DOANH NGHIỆP A / ĐANG VẬN HÀNH"` hiển thị rõ nét ngay tại `t = 0.30s`, không màn hình trống, phụ đề `#subs` sạch ở vùng an toàn dưới.
- [x] `output/storyboard-check/frame_01_s1_4.78s.png` — **PASS**: Trạng thái biến cố `"TÁI CẤU TRÚC / GIẢI THỂ — TIỀN HỢP ĐỒNG ĐI ĐÂU?"` thay thế gọn khối A, khung mạch chuyển mạch nét đứt vàng bật rõ nét, tương phản cao, không đè chữ.
- [x] `output/storyboard-check/frame_02_s2_14.31s.png` — **PASS**: Đã sửa triệt để lỗi tràn khung trước đó; câu hiểu lầm `"CÔNG TY RỜI THỊ TRƯỜNG = MẤT TRẮNG?"` nằm trọn vẹn trong hộp đỏ có gạch chéo, cả hai cột so sánh (`DOANH NGHIỆP THƯỜNG` vs `BẢO HIỂM NHÂN THỌ`) hiển thị đối xứng, rõ ràng, không tràn viền.
- [x] `output/storyboard-check/frame_03_s3_24.77s.png` — **PASS**: Đã mở rộng khung đầu vào; dòng `"PHÍ BẢO HIỂM / ĐỒNG PHÍ ĐẦU TIÊN"` căn giữa gọn trong hộp trắng trước Van phân luồng sang `CHI PHÍ VẬN HÀNH` và `QUỸ DỰ PHÒNG NGHIỆP VỤ`, tách bạch rõ nét.
- [x] `output/storyboard-check/frame_04_s4_36.63s.png` — **PASS**: Đã căn chỉnh lại hai hộp song song; `"TỰ Ý DỪNG LẠI / BỊ LUẬT CHẶN KHÓA"` và `"ĐIỀU 91 / LUẬT KDBH 2022"` vừa vặn trong khung có lề thở đều, ray kích hoạt tự động bên dưới sắc nét.
- [x] `output/storyboard-check/frame_05_s5_49.42s.png` — **PASS**: Khối `"TỰ Ý SANG TAY NGẦM"` bị gạch chéo rõ ràng, khung `"TRẠM KIỂM DUYỆT · BỘ TÀI CHÍNH"` hiển thị sạch sẽ đầy đủ các nhãn tiêu chuẩn vốn và năng lực thanh toán, không tràn phụ đề.
- [x] `output/storyboard-check/frame_06_s6_61.57s.png` — **PASS**: Đã sửa lỗi tràn chữ màu trắng ở toa cam; hai toa `"DANH MỤC HỢP ĐỒNG"` và `"TÀI SẢN ĐỐI ỨNG / QUỸ DỰ PHÒNG / NGUỒN TIỀN CHI TRẢ"` khớp chốt giữa trên đường ray với khoảng lề hai bên thoáng đẹp.
- [x] `output/storyboard-check/frame_07_s7_72.33s.png` — **PASS**: Đã sửa lỗi va chạm chữ ở dòng 3 và lệch lề dòng 4; cả 4 thanh quyền lợi căn thẳng hàng tuyệt đối, dòng `"TÀI KHOẢN TÍCH LŨY"` và `"BẢO LƯU 100%"` tách xa nhau, không dính chữ.
- [x] `output/storyboard-check/frame_08_s8_82.69s.png` — **PASS**: Sơ đồ cây rẽ nhánh `"BÊN MUA BẢO HIỂM (ĐIỀU 92)"` cân đối, nhánh xanh `"NẾU ĐỒNG Ý / TIẾP TỤC HỢP ĐỒNG"` gọn gàng trong khung, tương phản chữ đạt chuẩn và tách biệt khỏi `#subs`.
- [x] `output/storyboard-check/frame_09_s9_93.39s.png` — **PASS**: Đã sửa lỗi ngắt chữ mồ côi tiêu đề và tràn hộp trung tâm; tiêu đề 2 dòng cân đối `"KHÔNG PHỤ THUỘC MỘT TÊN TUỔI / BẢO CHỨNG HÀNH LANG QUỐC GIA"`, hai trạm `"THƯƠNG HIỆU A/B"`, khối `"HỢP ĐỒNG CỦA BẠN / AN TOÀN LIÊN THÔNG"` và banner `"ĐIỀU 91 · ĐIỀU 92 · ĐIỀU 93 — LUẬT KINH DOANH BẢO HIỂM 2022"` nằm trọn trong hành lang an toàn.

## Xác nhận Tiêu chí Hệ thống & Kết thúc
- [x] Frame-0 Hook (`t = 0.0s / 0.30s`) hiện vật thể trung tâm + tiêu đề ngay lập tức
- [x] Không đè phụ đề `#subs`, không tràn biên, không lệch tỷ lệ/tương phản (`118/118` WCAG AA)
- [x] Không nhòe/sót lớp từ cảnh trước; `brand: "none"` (không ép thẻ outro/CTA bán hàng)
