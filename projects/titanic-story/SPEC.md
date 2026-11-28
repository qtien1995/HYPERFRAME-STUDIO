# SPEC — Đêm 14 Tháng 4: Bức Ký Họa Không Chìm

GOAL:    Đưa người xem sống qua trọn vẹn vòng cung cảm xúc của một câu chuyện tình yêu và chia ly trên chuyến hải trình Titanic 1912 — từ khát vọng tự do rực rỡ đến mất mát lạnh giá và lời hứa sống tiếp mãi mãi.
OUTPUT:  HyperFrames, 1920 x 1080, 30 fps
TIME:    ~76-84 s (~2280-2520 frames), khóa chính xác theo assets/audio/timing.json từ CIT Voice Studio (giọng Thiện Minh 48kHz)
LOOK:
  - ground: Warm Charcoal-Umber #110E0C (archival/night) & North Atlantic Deep Slate #0A1622 (iceberg/ocean scenes), chuyển màu có chủ đích tại Scene 05 (23:40); không dùng dải màu cyan HUD công nghệ.
  - ink: Warm Ivory #F5EDE0 (trên nền tối), Deep Espresso Ink #1A1410 (trên giấy ký họa/thẻ vé).
  - accent: Burnished Brass Gold #D8A348 (tiêu đề, mốc giờ, đường kẻ đồng thau) và Icy Slate Blue #89B9D1 (mặt nước đêm, vạch vỡ khoang).
  - display face: Playfair Display, weight 700/800/900, 58-84 px, tracking -0.01em.
  - body/subtitle face: Be Vietnam Pro, weight 600/700/800, 32-44 px (karaoke-clean bottom: 52px).
  - metadata/time stamp face: Roboto Mono, weight 500/700, 22-30 px, tracking 0.14em.
  - medium: Họa phẩm sơn dầu & gouache 1912 Edwardian đồng bộ nhân vật (không chữ trong ảnh) + ảnh tư liệu RMS Titanic 1912 thật từ Wikimedia Commons + lớp hiệu ứng Canvas 2D deterministic (bụi nắng, bọt sóng mũi tàu, nét vẽ than chì tự họa theo thời gian, hoa tuyết sương giá, sóng sao phản chiếu).
  - light & depth: radial vignette 14-22%, film grain Canvas/SVG nhẹ 3%, shadow offset 0 12px 32px rgba(0,0,0,0.55).
OBJECTS:
  - Clara: phụ nữ trẻ đầu 20, tóc gợn sóng nâu hung, váy dạ hội Edwardian đỏ thẫm-ngà (Cảnh 3-4) và áo khoác dạ xanh thẫm đêm lạnh (Cảnh 6, 8).
  - Arthur: chàng họa sĩ trẻ đầu 20, tóc nâu rối, áo ghi-lê vải tweed nâu trên sơ mi kem (Cảnh 3-4) và áo khoác len tối (Cảnh 6, 8).
  - Bức ký họa than chì trên giấy vellum ngả vàng (Cảnh 1, 4, 9).
  - Tàu RMS Titanic 4 ống khói thân đen sọc vàng boong trắng (Cảnh 2 ảnh thật 1912, Cảnh 3 mũi tàu hoàng hôn, Cảnh 5 băng đêm, Cảnh 7 gãy đôi 02:18, Cảnh 10 bóng bình minh).
MOTION:
  - enter: power4.out / expo.out (0.45-0.75s)
  - camera push/pan: sine.inOut / power1.inOut liên tục suốt cảnh (scale 1.03 -> 1.12 hoặc pan mượt, không đứng yên >2.5s)
  - exit: power2.in (0.20-0.35s)
  - titles: blur-in hoặc wipe từ rule, giữ đứng yên hoàn toàn khi đã hạ cánh để người xem đọc rõ.
SAFE-ZONES:
  - Action-safe 90% (margin >= 96px ngang, 54px dọc); Title-safe 80% cho chữ chính.
  - Dải đáy từ y=900..1080px dành thoáng cho phụ đề karaoke-clean (bottom: 52px, max-width 1560px). Không đặt thẻ số hay văn bản vào vùng này.
BANNED:
  - Nền đen trống + glow neon tím/cyan + HUD công nghệ kiểu mariana-trench.
  - Lạm dụng fade+slide-up giống nhau ở mọi cảnh.
  - Chữ dưới 24px (trừ dòng nguồn ảnh tư liệu data-layout-ignore), chữ đè mặt nhân vật hoặc rơi vào dải phụ đề đáy.
  - requestAnimationFrame / Math.random() không hạt giống / repeat: -1 / CSS transform xung đột GSAP.
QA:
  - hyperframes check --json: 0 lỗi lint/runtime/audio.
  - snapshot --review + soi contact-sheet và PNG từng cảnh bằng read_file trước khi render delivery.
  - Render cuối EBU R128 + verify profile broadcast đạt chuẩn.
