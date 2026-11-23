# QC INSPECTION LOG — ngoc-hoi-dong-da-1789

> **STATUS: PASS — VISUAL INSPECTION (10/10 PNG) & TECHNICAL HARD QC (22/22) VERIFIED** (Soi thực tế sau bản render cuối lúc 2026-11-20T17:29Z · `final.mp4` 43.31 MB)

## Nhật ký hiệu chỉnh thị giác (Vòng 1 → Vòng 2)
- **Vòng 1**: Soi trực tiếp 10/10 PNG phát hiện 7 lỗi tràn/chạm viền nhỏ (`s2` ghim đồng chạm chữ `NHẬM`, `s3` thanh đen trên hẹp hơn chữ vàng, `s4` khung hồng dưới trống sớm trước `51.1s`, `s6` footer sát chữ `NGỌC HỒI` & rớt dòng tiêu đề, `s7` hộp `1. NGỌC HỒI` chật chữ & `2. ĐỐNG ĐA` sát tâm, `s8` biển `CẦU PHAO ĐỨT GIỮA DÒNG` cắt hai đầu chữ & ghim chạm `THĂNG LONG`, `s9` hộp `1. HẬU CẦN` chật chữ). Đã sửa triệt để vào `build-index.cjs`, chạy lại `VALIDATION` (`0 error(s)`, `0 craft blockers`) → `PRODUCTION` → `npm run make`.
- **Vòng 2 (Bản xuất xưởng hiện tại)**: Soi lại toàn bộ 10/10 file PNG sau render — **100% sạch lỗi bố cục, không tràn chữ, không chạm viền, tương phản WCAG AA sắc nét, phụ đề Karaoke `#subs` tách biệt sạch với sân khấu**.

## Checklist Kiểm Định Lớp 2 (Đã soi trực tiếp 100% PNG bằng `read_file`)
- [x] `output/storyboard-check/frame_00_hook_0.30s.png` — PASS: Frame-0 Impact hiện ngay trên nền đen khói súng `#1A1512`; mảng xé đỏ `5 NGÀY ĐÊM · TẾT KỶ DẬU · 1789`, băng keo & 2 ghim đồng, khối `29 VẠN QUÂN NHÀ THANH` và phụ đề Karaoke `"Đúng"` sáng vàng sắc nét, không màn hình trống.
- [x] `output/storyboard-check/frame_01_s1_6.69s.png` — PASS: Nhịp máy quay `punch-in` và đối trọng `29 VẠN SỬ CŨ CHÉP` cân đối; chữ sắc nét trên nền tối, phụ đề `#subs` nằm gọn vùng an toàn dưới.
- [x] `output/storyboard-check/frame_02_s2_19.54s.png` — PASS: Match-Cut mở bàn giấy dó `#EFE7D6`; bản đồ Bắc–Trung rõ mũi tên xanh/đỏ về `TAM ĐIỆP – BIỆN SƠN`; ghim đồng thẻ `KẾ NGÔ THÌ NHẬM` đặt chính giữa mép trên thoáng hoàn toàn, không chạm chữ.
- [x] `output/storyboard-check/frame_03_s3_34.77s.png` — PASS: Bảng so sánh `350 CÂY SỐ` gạch đỏ `NỬA THÁNG · KIỆT SỨC`; thanh đen `2 NGƯỜI KHIÊNG CHẠY · 1 NGƯỜI NẰM VÕNG` rộng thoáng hai đầu cân xứng thanh đỏ dưới; vòng xoay `3 người 1 võng` và đĩa Mặt Trời/Mặt Trăng (`CA NGÀY` / `CA ĐÊM`) tách sạch hoàn toàn.
- [x] `output/storyboard-check/frame_04_s4_50.58s.png` — PASS: Khung trên `THĂNG LONG · TÔN SĨ NGHỊ` (`MỒNG 6 MỚI XUẤT QUÂN`), khung dưới lộ ngay tờ lịch `QUANG TRUNG · ĐÊM 30 · ĂN TẾT SỚM` đúng nhịp đọc, không còn khoảng trống rỗng.
- [x] `output/storyboard-check/frame_05_s5_64.28s.png` — PASS: Mặt bằng đồn `HÀ HỒI` bị 4 mũi tên đỏ & 4 loa Bắc/Đông/Tây/Nam phát sóng âm đồng tâm bao vây cân đối; footer `ĐÊM MỒNG 3` và phụ đề `#subs` tách biệt sạch sẽ.
- [x] `output/storyboard-check/frame_06_s6_78.49s.png` — PASS: Tiêu đề 1 dòng gọn sắc `VÁN GỖ RƠM ƯỚT KHẮC CHẾ ĐẠI BÁC`; mặt cắt 3 lớp lũy Ngọc Hồi – đại bác phun lửa va vào lớp rơm xanh dấp nước + 3 tấm ván gỗ ghép rõ từng chi tiết; footer cách thoáng nhãn `NGỌC HỒI`.
- [x] `output/storyboard-check/frame_07_s7_93.92s.png` — PASS: Tiêu đề 1 dòng `5 GỌNG KÌM KHÓA CHẶT THĂNG LONG`; hộp `2. ĐỐNG ĐA` tách khe thoáng lộ sợi chỉ cam nối vào tâm `THĂNG LONG`; hộp đỏ `1. NGỌC HỒI · CỬA NAM` chứa chữ `QUANG TRUNG CHỦ CÔNG CỬA NAM` rộng rãi không tràn mép.
- [x] `output/storyboard-check/frame_08_s8_108.46s.png` — PASS: Tiêu đề 1 dòng `CẦU PHAO ĐỨT · SỚM HẸN 2 NGÀY`; hai nửa cầu phao bẻ gãy giữa sông Nhị Hà; biển `CẦU PHAO ĐỨT GIỮA DÒNG` rộng thoáng trọn chữ; lịch `MỒNG 7` bị gạch đỏ đối chiếu tờ `TRƯA MỒNG 5` (ghim đồng góc dưới phải gọn gàng).
- [x] `output/storyboard-check/frame_09_s9_123.82s.png` — PASS: Tam giác 3 trụ cột `1. HẬU CẦN` (hộp rộng thoáng trọn dòng `3 NGƯỜI 1 VÕNG · THU KHO HÀ HỒI`), `2. TÌNH BÁO`, `3. TỐC ĐỘ` nối chỉ đỏ sắc nét; kết phim tự nhiên (`brand: none`), không sót lớp cảnh cũ.

## Tiêu chí đã xác nhận cho toàn bộ 10/10 frame
- [x] Frame-0 Hook (`t = 0.0s / 0.30s`) hiện vật thể trung tâm + tiêu đề ngay lập tức
- [x] Không đè phụ đề `#subs`, không tràn biên, không lệch tỷ lệ/tương phản
- [x] Không nhòe/sót lớp từ cảnh trước; `brand: none` kết thúc tự nhiên đúng cấu hình `inputProps.json`
