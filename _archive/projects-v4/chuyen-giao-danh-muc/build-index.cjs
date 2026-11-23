/*
 * build-index.cjs — Trình biên dịch HyperFrames V4 Pure Bespoke (Remake)
 * Dự án: chuyen-giao-danh-muc (Cơ Chế Chuyển Giao Danh Mục Bắt Buộc)
 * Ngôn ngữ thị giác: Sovereign Vault & Institutional Blueprint (#0C101A)
 * Kiến trúc: 100% Living SVG Mechanical Architecture · ZERO .card-box · ZERO overlap bypass
 * Đồng bộ từng từ qua VieNeu-TTS Hải Đăng 48kHz (Tốc độ 1.0)
 */
const fs = require("fs");
const path = require("path");

const DIR = __dirname;
const PROJECT_ID = path.basename(DIR);
const timing = JSON.parse(fs.readFileSync(path.join(DIR, "assets/audio/timing.json"), "utf8"));

// 1. Chuẩn hóa danh sách từ và mốc mili-giây thực tế
const words = timing.words
  .filter(w => w.word && w.word.trim() && w.word.trim() !== "---")
  .map(w => ({
    w: w.word.trim(),
    s: +(w.startMs / 1000).toFixed(3),
    e: +((w.startMs + w.durationMs) / 1000).toFixed(3)
  }));

const AUDIO = +(timing.durationMs / 1000).toFixed(3);
const TAIL = 1.294;
const TOTAL = +(AUDIO + TAIL).toFixed(3);

const norm = s => s.toLowerCase().normalize("NFC").replace(/[.,:;?!'"“”]/g, "");
function anchor(idx, expect) {
  if (!words[idx] || norm(words[idx].w) !== norm(expect)) {
    throw new Error(`Anchor ${idx} expected "${expect}" got "${words[idx] && words[idx].w}"`);
  }
  return words[idx].s;
}
const T = idx => Math.max(0, words[idx].s);
const E = idx => Math.max(0, words[idx].e);

// 2. Ranh giới 8 phân cảnh gắn chặt vào nhịp nói thực tế (LEAD = 0.28s)
const LEAD = 0.28;
const cuts = [
  0,
  +(anchor(58, "Đầu") - LEAD).toFixed(3),
  +(anchor(106, "Khi") - LEAD).toFixed(3),
  +(anchor(157, "Theo") - LEAD).toFixed(3),
  +(anchor(203, "Doanh") - LEAD).toFixed(3),
  +(anchor(244, "Quan") - LEAD).toFixed(3),
  +(anchor(301, "Bởi") - LEAD).toFixed(3),
  +(anchor(337, "Nhắn") - LEAD).toFixed(3),
  TOTAL
].map(v => +v.toFixed(3));

const scenes = ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"].map((id, i) => ({
  id,
  start: cuts[i],
  dur: +(cuts[i + 1] - cuts[i]).toFixed(3)
}));

// Mốc đồng bộ từ khóa trong runtime (đã xác thực chữ khi compile)
const BEATS = {
  s1_lose: anchor(24, "mất"),
  s1_lost: anchor(25, "trắng."),
  s1_fact: anchor(26, "Thực"),
  s1_inst: anchor(33, "định"),
  s1_mech: anchor(40, "cơ"),
  s1_law: anchor(51, "luật"),

  s2_first: anchor(58, "Đầu"),
  s2_split: anchor(63, "tách"),
  s2_no: anchor(72, "không"),
  s2_fund: anchor(88, "Quỹ"),
  s2_super: anchor(96, "dưới"),
  s2_min: anchor(103, "Bộ"),

  s3_ban: anchor(117, "tuyệt"),
  s3_no_run: anchor(126, "quỵt"),
  s3_drop_start: anchor(135, "khả"),
  s3_drop_peak: anchor(142, "suy"),
  s3_lock_text: anchor(147, "lập"),
  s3_clamp: anchor(149, "kích"),
  s3_special: anchor(153, "kiểm"),

  s4_law: anchor(158, "Điều"),
  s4_min: anchor(169, "Bộ"),
  s4_bridge: anchor(177, "chuyển"),
  s4_move: anchor(181, "danh"),
  s4_dest: anchor(189, "sang"),
  s4_solid: anchor(201, "vững"),

  s5_no_debt: anchor(207, "không"),
  s5_rail_top: anchor(215, "danh"),
  s5_rail_bot: anchor(222, "Quỹ"),
  s5_bar_text: anchor(231, "chuyển"),
  s5_dock: anchor(233, "song"),
  s5_lock: anchor(239, "tiền"),

  s6_prin: anchor(248, "nguyên"),
  s6_stamp: anchor(254, "một"),
  s6_p1: anchor(261, "bảo"),
  s6_p2: anchor(263, "viện"),
  s6_p3: anchor(265, "bệnh"),
  s6_p4: anchor(271, "tài"),
  s6_rules_on: anchor(282, "Bạn"),
  s6_r1: anchor(283, "không"),
  s6_r2: anchor(289, "không"),
  s6_r3: anchor(296, "không"),

  s7_core: anchor(301, "Bởi"),
  s7_ring1: anchor(308, "không"),
  s7_verdict: anchor(321, "mà"),
  s7_ring2: anchor(323, "bảo"),
  s7_ring3: anchor(328, "hành"),
  s7_pulse: anchor(335, "tài"),

  s8_cta_hi: anchor(338, "'KẾ"),
  s8_cta_pop: anchor(339, "HOẠCH'")
};

// 3. Phân chia phụ đề Karaoke 8–10 từ/dòng, ngắt sạch tại ranh giới cảnh
const sceneBreakWords = new Set([57, 105, 156, 202, 243, 300, 336, 353]);
const subLines = [];
let cur = [];
words.forEach((w, i) => {
  cur.push(i);
  const punct = /[.,?!:;]$/.test(w.w);
  const isBreak = sceneBreakWords.has(i);
  if (
    isBreak ||
    (cur.length >= 8 && punct) ||
    cur.length >= 10 ||
    i === words.length - 1 ||
    (punct && cur.length >= 6 && words[i + 1] && words[i + 1].s - w.e > 0.35)
  ) {
    subLines.push(cur);
    cur = [];
  }
});

for (let i = subLines.length - 1; i > 0; i--) {
  const prevLast = subLines[i - 1][subLines[i - 1].length - 1];
  if (!sceneBreakWords.has(prevLast) && subLines[i].length < 4 && subLines[i - 1].length + subLines[i].length <= 12) {
    subLines[i - 1] = subLines[i - 1].concat(subLines[i]);
    subLines.splice(i, 1);
  }
}

const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const subsHTML = subLines
  .map(
    (line, li) =>
      `<div class="sub-line" id="sl${li}" data-layout-allow-caption-zone>${line
        .map(i => `<span class="sub-word" id="sw${i}" data-layout-allow-caption-zone>${esc(words[i].w)}</span>`)
        .join(" ")}</div>`
  )
  .join("\n      ");

const sceneAttr = id => {
  const s = scenes.find(x => x.id === id);
  return `class="clip scene" id="${id}" data-start="${s.start}" data-duration="${s.dur}" data-track-index="1"`;
};

const html = `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=1080, height=1920, initial-scale=1.0"/>
<title>${PROJECT_ID}</title>
<style>
  @font-face {
    font-family: "Be Vietnam Pro";
    src: url("./assets/fonts/BeVietnamPro-Regular.ttf") format("truetype");
    font-weight: 400;
    font-style: normal;
  }
  @font-face {
    font-family: "Be Vietnam Pro";
    src: url("./assets/fonts/BeVietnamPro-Medium.ttf") format("truetype");
    font-weight: 500;
    font-style: normal;
  }
  @font-face {
    font-family: "Be Vietnam Pro";
    src: url("./assets/fonts/BeVietnamPro-Bold.ttf") format("truetype");
    font-weight: 700;
    font-style: normal;
  }
  @font-face {
    font-family: "Be Vietnam Pro";
    src: url("./assets/fonts/BeVietnamPro-ExtraBold.ttf") format("truetype");
    font-weight: 800;
    font-style: normal;
  }
  @font-face {
    font-family: "Be Vietnam Pro";
    src: url("./assets/fonts/BeVietnamPro-Black.ttf") format("truetype");
    font-weight: 900;
    font-style: normal;
  }

  :root {
    --bg-stage: #0C101A;
    --bg-surface: #141B2D;
    --bg-elevated: #1E2942;
    --bg-frost: rgba(20, 27, 45, 0.85);
    --bg-overlay: rgba(12, 16, 26, 0.92);

    --ink-primary: #F8FAFC;
    --ink-secondary: #94A3B8;
    --ink-dim: rgba(248, 250, 252, 0.20);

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
    --font-main: "Be Vietnam Pro", sans-serif;
  }

  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1080px;
    height: 1920px;
    overflow: hidden;
    position: relative;
    background: var(--bg-stage);
    color: var(--ink-primary);
    font-family: var(--font-main);
    -webkit-font-smoothing: antialiased;
  }

  #root {
    position: absolute;
    width: 1080px;
    height: 1920px;
    overflow: hidden;
  }

  #vault-canvas {
    position: absolute;
    inset: 0;
    width: 1080px;
    height: 1920px;
    z-index: 1;
    pointer-events: none;
  }

  #vault-glow {
    position: absolute;
    inset: 0;
    background: var(--vault-glow);
    z-index: 2;
    pointer-events: none;
  }

  #dust {
    position: absolute;
    inset: 0;
    z-index: 3;
    pointer-events: none;
  }

  .mote {
    position: absolute;
    border-radius: 999px;
    pointer-events: none;
  }

  #cam {
    position: absolute;
    inset: 0;
    width: 1080px;
    height: 1920px;
    z-index: 10;
    transform-origin: 540px 800px;
    will-change: transform;
  }

  .scene {
    position: absolute;
    inset: 0;
    width: 1080px;
    height: 1920px;
  }

  .scene-wrap {
    position: absolute;
    inset: 0;
    width: 1080px;
    height: 1920px;
    opacity: 0;
  }

  .meta-top {
    position: absolute;
    top: 96px;
    left: 70px;
    right: 70px;
    height: 46px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 28px;
    font-weight: 700;
    letter-spacing: 0.05em;
    color: var(--ink-secondary);
    border-bottom: 1px solid rgba(148, 163, 184, 0.25);
    padding-bottom: 10px;
  }

  .meta-code {
    color: var(--accent-cyan-hl);
    font-weight: 800;
  }

  .scene-header {
    position: absolute;
    top: 176px;
    left: 70px;
    right: 70px;
    text-align: center;
  }

  .kicker {
    display: inline-block;
    font-size: 28px;
    font-weight: 800;
    letter-spacing: 0.08em;
    padding: 8px 24px;
    border-radius: 10px;
    background: var(--bg-surface);
    border: 1px solid rgba(148, 163, 184, 0.35);
    margin-bottom: 14px;
  }

  .kicker-gold {
    color: var(--accent-gold-hl);
    border-color: var(--accent-gold);
  }

  .kicker-cyan {
    color: var(--accent-cyan-hl);
    border-color: var(--accent-cyan);
  }

  .kicker-emerald {
    color: var(--accent-emerald-hl);
    border-color: var(--accent-emerald);
  }

  .kicker-danger {
    color: var(--status-danger-hl);
    border-color: var(--status-danger);
  }

  .scene-title {
    font-size: 46px;
    font-weight: 900;
    line-height: 1.24;
    color: var(--ink-primary);
    letter-spacing: -0.02em;
  }

  .svg-stage {
    position: absolute;
    top: 372px;
    left: 70px;
    width: 940px;
    height: 1120px;
  }

  /* Phụ đề Karaoke container — miễn trừ kiểm tra chồng vùng bởi data-track-kind */
  #subs {
    position: absolute;
    left: 60px;
    right: 60px;
    bottom: 185px;
    min-height: 124px;
    background: var(--bg-overlay);
    border: 1px solid rgba(248, 250, 252, 0.14);
    border-radius: 20px;
    padding: 20px 28px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    text-align: center;
    box-shadow: 0 18px 40px rgba(0, 0, 0, 0.65);
    z-index: 30;
  }

  .sub-line {
    position: absolute;
    width: 100%;
    left: 0;
    padding: 0 26px;
    font-size: 34px;
    line-height: 1.42;
    font-weight: 700;
    opacity: 0;
    text-align: center;
    color: var(--ink-primary);
  }

  .sub-word {
    display: inline-block;
    color: rgba(248, 250, 252, 0.84);
    margin: 0 5px;
  }
</style>
</head>
<body>

<div id="root" data-composition-id="main" data-width="1080" data-height="1920" data-duration="${TOTAL}">
  <audio class="clip" id="narration" src="./assets/audio/narration.mp3" data-start="0" data-duration="${AUDIO}" data-track-index="0"></audio>

  <canvas id="vault-canvas" width="1080" height="1920"></canvas>
  <div id="vault-glow"></div>
  <div id="dust"></div>

  <div id="cam">
    <!-- =========================================================
         CẢNH 1: FRAME-0 HOOK & ĐỊNH CHẾ BẢO CHỨNG CẤP QUỐC GIA
         ========================================================= -->
    <div ${sceneAttr("s1")}>
      <div class="scene-wrap" id="s1w">
        <div class="meta-top">
          <span class="meta-code">ĐIỀU 91 · 92 · 93 LUẬT KDBH 2022</span>
          <span>BẢO CHỨNG ĐỊNH CHẾ</span>
        </div>

        <!-- Vùng Hook Frame-0 tách biệt hoàn toàn phía trên (y: 190..620) -->
        <div id="s1-hook-zone" style="position:absolute; top:195px; left:70px; right:70px; text-align:center;">
          <div style="font-size:30px; font-weight:800; color:var(--accent-cyan-hl); letter-spacing:0.06em; margin-bottom:16px;">
            NỖI LO LỚN NHẤT KHI THAM GIA
          </div>
          <div style="font-size:66px; font-weight:900; line-height:1.18; color:var(--ink-primary); letter-spacing:-0.02em;">
            CÔNG TY PHÁ SẢN
          </div>
          <div style="position:relative; display:inline-block; margin-top:10px; font-size:66px; font-weight:900; line-height:1.18; color:var(--status-danger-hl);">
            = MẤT TRẮNG?
            <svg id="s1-strike" style="position:absolute; left:-18px; top:52%; width:calc(100% + 36px); height:18px; transform:translateY(-50%); pointer-events:none;" viewBox="0 0 500 18">
              <line id="s1-strike-line" x1="0" y1="9" x2="500" y2="9" stroke="var(--status-danger)" stroke-width="10" stroke-linecap="round"/>
            </svg>
          </div>
          <div id="s1-myth-stamp" style="margin-top:26px; opacity:0; transform:scale(1.3);">
            <span class="kicker kicker-danger" style="margin-bottom:0; padding:10px 28px;">HIỂU LẦM · LUẬT KHÔNG CHO PHÉP</span>
          </div>
        </div>

        <!-- Cỗ máy SVG Kiến trúc Huy hiệu Thể Chế nằm độc lập phía dưới (y: 650..1410) -->
        <svg id="s1-sovereign-svg" style="position:absolute; top:650px; left:70px; width:940px; height:760px;" viewBox="0 0 940 760" fill="none">
          <defs>
            <linearGradient id="s1VaultGrad" x1="0" y1="0" x2="940" y2="760" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#141B2D"/>
              <stop offset="100%" stop-color="#0E1422"/>
            </linearGradient>
          </defs>
          <!-- Khung kiến trúc bản vẽ kỹ thuật -->
          <rect x="20" y="20" width="900" height="720" rx="28" fill="url(#s1VaultGrad)" stroke="#F59E0B" stroke-width="2.5"/>
          <path d="M 20 84 H 84 M 856 84 H 920 M 20 676 H 84 M 856 676 H 920" stroke="#06B6D4" stroke-width="2" opacity="0.55"/>

          <!-- 2 Vòng cơ khí xoay đồng tâm trực tiếp quanh (470, 235) -->
          <g id="s1-gear-outer">
            <circle cx="470" cy="235" r="158" stroke="#06B6D4" stroke-width="2" stroke-dasharray="14 10" opacity="0.7"/>
            <circle cx="470" cy="235" r="130" stroke="#F59E0B" stroke-width="3" stroke-dasharray="28 12"/>
          </g>
          <!-- Lá chắn Thể Chế Quốc Gia ở tâm (470, 235) -->
          <path d="M 470 146 L 544 182 V 250 C 544 298 470 332 470 332 C 470 332 396 298 396 250 V 182 Z" fill="#1E2942" stroke="#F59E0B" stroke-width="3.5"/>
          <path id="s1-check-path" d="M 442 238 L 463 260 L 504 214" stroke="#FDE047" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="110" stroke-dashoffset="110"/>

          <!-- Hai cột trụ kết nối bảo chứng -->
          <line x1="120" y1="422" x2="820" y2="422" stroke="rgba(245, 158, 11, 0.35)" stroke-width="2"/>

          <g id="s1-pillar-copy">
            <text x="470" y="482" text-anchor="middle" fill="#67E8F9" font-family="Be Vietnam Pro" font-size="28" font-weight="800" letter-spacing="2">ĐỊNH CHẾ TÀI CHÍNH DUY NHẤT</text>
            <text x="470" y="550" text-anchor="middle" fill="#F8FAFC" font-family="Be Vietnam Pro" font-size="44" font-weight="900">BẢO HIỂM CHO CHÍNH NÓ</text>
            <text x="470" y="616" text-anchor="middle" fill="#94A3B8" font-family="Be Vietnam Pro" font-size="30" font-weight="700">Luật hóa ở cấp độ Quốc gia</text>
            <text x="470" y="678" text-anchor="middle" fill="#FDE047" font-family="Be Vietnam Pro" font-size="30" font-weight="800">HÀNH LANG AN TOÀN TOÀN THỊ TRƯỜNG</text>
          </g>
        </svg>
      </div>
    </div>

    <!-- =========================================================
         CẢNH 2: TÁCH BẠCH 2 KHOANG KÉT SẮT & GIÁM SÁT BỘ TÀI CHÍNH
         ========================================================= -->
    <div ${sceneAttr("s2")}>
      <div class="scene-wrap" id="s2w">
        <div class="meta-top">
          <span class="meta-code">QUẢN TRỊ TÀI SẢN</span>
          <span>TÁCH BẠCH DÒNG TIỀN</span>
        </div>

        <div class="scene-header">
          <div class="kicker kicker-gold">BẢN CHẤT DÒNG TIỀN</div>
          <div class="scene-title">TÁCH BẠCH HAI KHOANG ĐỘC LẬP</div>
        </div>

        <svg class="svg-stage" viewBox="0 0 940 1120" fill="none">
          <!-- Nguồn tiền phí bảo hiểm đi vào từ đỉnh -->
          <rect x="260" y="16" width="420" height="72" rx="14" fill="#1E2942" stroke="#F59E0B" stroke-width="2.5"/>
          <text x="470" y="63" text-anchor="middle" fill="#FDE047" font-family="Be Vietnam Pro" font-size="30" font-weight="800">TIỀN PHÍ BẠN ĐÓNG VÀO</text>

          <!-- Đường ống dẫn dòng chảy chính + nhánh chặn + nhánh thông -->
          <path d="M 470 88 V 170" stroke="#F59E0B" stroke-width="6"/>
          <!-- Nhánh trái bị chặn (vào khoang vận hành x=190) -->
          <path d="M 470 170 H 190 V 270" stroke="#EF4444" stroke-width="5" stroke-dasharray="10 8"/>
          <line x1="295" y1="145" x2="295" y2="195" stroke="#EF4444" stroke-width="8" stroke-linecap="round"/>
          <!-- Nhánh phải thông suốt vào Quỹ dự phòng x=750 -->
          <path id="s2-pipe-flow" d="M 470 170 H 750 V 270" stroke="#FDE047" stroke-width="7" stroke-dasharray="380" stroke-dashoffset="380"/>

          <!-- Các hạt vàng chuyển động theo đường ống vào khoang phải -->
          <g id="s2-flow-packets">
            <circle cx="535" cy="170" r="10" fill="#FDE047"/>
            <circle cx="645" cy="170" r="10" fill="#FDE047"/>
            <circle cx="750" cy="215" r="10" fill="#FDE047"/>
          </g>

          <!-- Vách ngăn lửa Titan đặt trong hành lang thoáng 216px (x=362..578) -->
          <line x1="470" y1="224" x2="470" y2="795" stroke="#06B6D4" stroke-width="4" stroke-dasharray="16 10"/>
          <rect x="378" y="476" width="184" height="72" rx="12" fill="#0C101A" stroke="#06B6D4" stroke-width="2.5"/>
          <text x="470" y="522" text-anchor="middle" fill="#67E8F9" font-family="Be Vietnam Pro" font-size="28" font-weight="800">TÁCH BIỆT</text>

          <!-- Két Trái: Chi phí vận hành công ty (x: 16..362) -->
          <g id="s2-vault-left">
            <rect x="16" y="270" width="346" height="470" rx="22" fill="#141B2D" stroke="#94A3B8" stroke-width="2.5"/>
            <rect x="40" y="300" width="298" height="170" rx="14" fill="#1E2942"/>
            <line x1="72" y1="355" x2="306" y2="415" stroke="#EF4444" stroke-width="5" stroke-linecap="round"/>
            <line x1="306" y1="355" x2="72" y2="415" stroke="#EF4444" stroke-width="5" stroke-linecap="round"/>
            <text x="189" y="540" text-anchor="middle" fill="#F8FAFC" font-family="Be Vietnam Pro" font-size="30" font-weight="900">CHI PHÍ VẬN HÀNH</text>
            <text x="189" y="596" text-anchor="middle" fill="#94A3B8" font-family="Be Vietnam Pro" font-size="28" font-weight="700">Lương · Thuê mặt bằng</text>
            <text id="s2-no-access" x="189" y="675" text-anchor="middle" fill="#FCA5A5" font-family="Be Vietnam Pro" font-size="28" font-weight="800">KHÔNG NẰM CHUNG</text>
          </g>

          <!-- Két Phải: Quỹ Dự Phòng Nghiệp Vụ (x: 578..924) -->
          <g id="s2-vault-right">
            <rect x="578" y="270" width="346" height="470" rx="22" fill="#141B2D" stroke="#F59E0B" stroke-width="3.5"/>
            <rect x="602" y="302" width="298" height="170" rx="14" fill="#0C101A" stroke="rgba(245, 158, 11, 0.45)" stroke-width="2"/>
            <!-- Mực quỹ dự phòng dâng đầy -->
            <rect id="s2-gold-fill" x="606" y="352" width="290" height="116" rx="10" fill="rgba(245, 158, 11, 0.28)"/>
            <line x1="606" y1="352" x2="896" y2="352" stroke="#FDE047" stroke-width="3"/>
            <text x="751" y="422" text-anchor="middle" fill="#FDE047" font-family="Be Vietnam Pro" font-size="28" font-weight="900">TÀI SẢN DỰ PHÒNG</text>
            <text x="751" y="540" text-anchor="middle" fill="#F8FAFC" font-family="Be Vietnam Pro" font-size="30" font-weight="900">QUỸ DỰ PHÒNG</text>
            <text x="751" y="596" text-anchor="middle" fill="#94A3B8" font-family="Be Vietnam Pro" font-size="28" font-weight="700">Khoang nghiệp vụ riêng</text>
            <text x="751" y="675" text-anchor="middle" fill="#6EE7B7" font-family="Be Vietnam Pro" font-size="28" font-weight="800">ĐƯỢC BẢO VỆ RIÊNG</text>
          </g>

          <!-- Vòm Giám Sát Bộ Tài Chính bên dưới -->
          <g id="s2-gov-seal">
            <path d="M 751 740 V 805" stroke="#06B6D4" stroke-width="4"/>
            <rect x="64" y="805" width="812" height="230" rx="24" fill="#141B2D" stroke="#06B6D4" stroke-width="3"/>
            <circle cx="164" cy="920" r="56" fill="#1E2942" stroke="#06B6D4" stroke-width="3"/>
            <path d="M 164 886 L 194 902 V 926 C 194 946 164 958 164 958 C 164 958 134 946 134 926 V 902 Z" stroke="#67E8F9" stroke-width="3.5" fill="none"/>
            <text x="530" y="882" text-anchor="middle" fill="#67E8F9" font-family="Be Vietnam Pro" font-size="30" font-weight="800" letter-spacing="1">GIÁM SÁT ĐỘC LẬP</text>
            <text x="530" y="944" text-anchor="middle" fill="#F8FAFC" font-family="Be Vietnam Pro" font-size="44" font-weight="900">BỘ TÀI CHÍNH</text>
            <text x="530" y="1002" text-anchor="middle" fill="#94A3B8" font-family="Be Vietnam Pro" font-size="28" font-weight="700">Kiểm soát tách bạch quỹ liên tục</text>
          </g>
        </svg>
      </div>
    </div>

    <!-- =========================================================
         CẢNH 3: KÍCH HOẠT KIỂM SOÁT ĐẶC BIỆT KHI KHẢ NĂNG THANH TOÁN SUY GIẢM
         ========================================================= -->
    <div ${sceneAttr("s3")}>
      <div class="scene-wrap" id="s3w">
        <div class="meta-top">
          <span class="meta-code">BIỆN PHÁP CAN THIỆP</span>
          <span>KIỂM SOÁT ĐẶC BIỆT</span>
        </div>

        <div class="scene-header">
          <div class="kicker kicker-danger">KHI TÀI CHÍNH SUY GIẢM</div>
          <div class="scene-title">KHÓA CHẶT BẰNG KIỂM SOÁT ĐẶC BIỆT</div>
        </div>

        <svg class="svg-stage" viewBox="0 0 940 1120" fill="none">
          <!-- Đồng hồ đo khả năng thanh toán -->
          <rect x="40" y="20" width="860" height="710" rx="28" fill="#141B2D" stroke="rgba(148, 163, 184, 0.32)" stroke-width="2"/>
          <text x="470" y="86" text-anchor="middle" fill="#94A3B8" font-family="Be Vietnam Pro" font-size="28" font-weight="800" letter-spacing="2">THƯỚC ĐO KHẢ NĂNG THANH TOÁN</text>

          <!-- Vòng cung 3 vùng (Đỏ trái -> Vàng giữa -> Xanh phải) -->
          <path d="M 190 420 A 280 280 0 0 1 320 185" stroke="#EF4444" stroke-width="28" stroke-linecap="round"/>
          <path d="M 346 168 A 280 280 0 0 1 594 168" stroke="#F59E0B" stroke-width="28" stroke-linecap="round"/>
          <path d="M 620 185 A 280 280 0 0 1 750 420" stroke="#10B981" stroke-width="28" stroke-linecap="round"/>

          <!-- Nhãn vùng rõ ràng hai bên -->
          <text x="165" y="476" text-anchor="middle" fill="#FCA5A5" font-family="Be Vietnam Pro" font-size="28" font-weight="800">NGUY CƠ</text>
          <text x="775" y="476" text-anchor="middle" fill="#6EE7B7" font-family="Be Vietnam Pro" font-size="28" font-weight="800">AN TOÀN</text>

          <!-- Trục kim đồng hồ nằm trực tiếp trên tọa độ gốc SVG (470, 420) để svgOrigin xoay chuẩn tâm -->
          <polygon id="s3-needle-rot" points="462,420 478,420 470,192" fill="#F8FAFC"/>
          <circle cx="470" cy="420" r="26" fill="#1E2942" stroke="#F59E0B" stroke-width="5"/>

          <!-- Hai lớp trạng thái tách rạch ròi theo thời gian (không đè lên nhau) -->
          <g id="s3-state-warn" opacity="0">
            <rect x="210" y="545" width="520" height="110" rx="18" fill="#0C101A" stroke="#EF4444" stroke-width="3"/>
            <text x="470" y="612" text-anchor="middle" fill="#FCA5A5" font-family="Be Vietnam Pro" font-size="36" font-weight="900">CẢNH BÁO SUY GIẢM</text>
          </g>

          <g id="s3-state-locked" opacity="0">
            <rect x="170" y="545" width="600" height="110" rx="18" fill="#0C101A" stroke="#06B6D4" stroke-width="3.5"/>
            <text x="470" y="612" text-anchor="middle" fill="#67E8F9" font-family="Be Vietnam Pro" font-size="34" font-weight="900">KIỂM SOÁT ĐẶC BIỆT ĐÃ KHÓA</text>
          </g>

          <!-- 4 Gọng kìm thủy lực 4 góc sập vào khóa buồng đồng hồ -->
          <path id="s3-clamp-tl" d="M 40 20 H 165 V 55 H 75 V 145 H 40 Z" fill="#06B6D4"/>
          <path id="s3-clamp-tr" d="M 900 20 H 775 V 55 H 865 V 145 H 900 Z" fill="#06B6D4"/>
          <path id="s3-clamp-bl" d="M 40 730 H 165 V 695 H 75 V 605 H 40 Z" fill="#06B6D4"/>
          <path id="s3-clamp-br" d="M 900 730 H 775 V 695 H 865 V 605 H 900 Z" fill="#06B6D4"/>

          <!-- Thanh khóa pháp lý nằm dưới hoàn toàn (y: 785..1030) -->
          <g id="s3-ban-bar">
            <rect x="40" y="785" width="860" height="250" rx="24" fill="#141B2D" stroke="#EF4444" stroke-width="3"/>
            <text x="470" y="868" text-anchor="middle" fill="#FCA5A5" font-family="Be Vietnam Pro" font-size="34" font-weight="900">KHÔNG THỂ TỰ Ý QUỴT NỢ</text>
            <text x="470" y="934" text-anchor="middle" fill="#F8FAFC" font-family="Be Vietnam Pro" font-size="32" font-weight="800">Cấm doanh nghiệp âm thầm biến mất</text>
            <text x="470" y="996" text-anchor="middle" fill="#67E8F9" font-family="Be Vietnam Pro" font-size="28" font-weight="700">Nhà nước kích hoạt cưỡng chế bảo hộ</text>
          </g>
        </svg>
      </div>
    </div>

    <!-- =========================================================
         CẢNH 4: CƠ CHẾ CHUYỂN GIAO DANH MỤC BẮT BUỘC (ĐIỀU 91-93)
         ========================================================= -->
    <div ${sceneAttr("s4")}>
      <div class="scene-wrap" id="s4w">
        <div class="meta-top">
          <span class="meta-code">LUẬT KINH DOANH BẢO HIỂM 2022</span>
          <span>ĐIỀU 91 · 92 · 93</span>
        </div>

        <div class="scene-header">
          <div class="kicker kicker-gold">ĐIỀU 91 · 92 · 93 LUẬT KDBH 2022</div>
          <div class="scene-title">CHỈ ĐỊNH CHUYỂN GIAO BẮT BUỘC</div>
        </div>

        <svg class="svg-stage" viewBox="0 0 940 1120" fill="none">
          <!-- Trạm điều phối Bộ Tài Chính ở đỉnh -->
          <g id="s4-ministry-node">
            <rect x="210" y="20" width="520" height="106" rx="18" fill="#1E2942" stroke="#06B6D4" stroke-width="3"/>
            <text x="470" y="68" text-anchor="middle" fill="#67E8F9" font-family="Be Vietnam Pro" font-size="32" font-weight="900">BỘ TÀI CHÍNH CHỈ ĐỊNH</text>
            <text x="470" y="108" text-anchor="middle" fill="#F8FAFC" font-family="Be Vietnam Pro" font-size="28" font-weight="700">Chuyển giao danh mục bắt buộc</text>
            <line x1="470" y1="126" x2="470" y2="295" stroke="#06B6D4" stroke-width="4" stroke-dasharray="10 8"/>
          </g>

          <!-- Trạm A (trái) và Trạm B (phải) nới rộng padding chữ chuẩn -->
          <g id="s4-corp-a">
            <rect x="20" y="200" width="352" height="315" rx="22" fill="#141B2D" stroke="#EF4444" stroke-width="3"/>
            <text x="196" y="285" text-anchor="middle" fill="#F8FAFC" font-family="Be Vietnam Pro" font-size="30" font-weight="900">DOANH NGHIỆP A</text>
            <text x="196" y="345" text-anchor="middle" fill="#FCA5A5" font-family="Be Vietnam Pro" font-size="28" font-weight="800">TÁI CƠ CẤU</text>
            <text x="196" y="415" text-anchor="middle" fill="#94A3B8" font-family="Be Vietnam Pro" font-size="28" font-weight="700">Bàn giao nguyên</text>
            <text x="196" y="458" text-anchor="middle" fill="#94A3B8" font-family="Be Vietnam Pro" font-size="28" font-weight="700">danh mục</text>
          </g>

          <g id="s4-corp-b">
            <rect x="568" y="200" width="352" height="315" rx="22" fill="#141B2D" stroke="#10B981" stroke-width="3.5"/>
            <text x="744" y="285" text-anchor="middle" fill="#F8FAFC" font-family="Be Vietnam Pro" font-size="30" font-weight="900">DOANH NGHIỆP B</text>
            <text x="744" y="345" text-anchor="middle" fill="#6EE7B7" font-family="Be Vietnam Pro" font-size="28" font-weight="800">TIẾP NHẬN MỚI</text>
            <text x="744" y="415" text-anchor="middle" fill="#F8FAFC" font-family="Be Vietnam Pro" font-size="28" font-weight="700">Năng lực tài chính</text>
            <text x="744" y="458" text-anchor="middle" fill="#F8FAFC" font-family="Be Vietnam Pro" font-size="28" font-weight="700">vững mạnh</text>
          </g>

          <!-- Nhịp cầu năng lượng giữa Trạm A và Trạm B -->
          <line id="s4-bridge-line" x1="372" y1="358" x2="568" y2="358" stroke="#06B6D4" stroke-width="8" stroke-dasharray="210" stroke-dashoffset="210"/>
          <polygon id="s4-bridge-arrow" points="548,338 578,358 548,378" fill="#67E8F9"/>

          <!-- Làn ray chuyển giao ĐỘC LẬP phía dưới (y: 575..785) để con thoi không đè chữ nào -->
          <rect x="40" y="595" width="860" height="190" rx="22" fill="#0C101A" stroke="rgba(6, 182, 212, 0.38)" stroke-width="2"/>
          <line x1="90" y1="690" x2="850" y2="690" stroke="#1E2942" stroke-width="10" stroke-linecap="round"/>
          <g id="s4-capsule">
            <rect x="90" y="635" width="380" height="110" rx="18" fill="#1E2942" stroke="#FDE047" stroke-width="3"/>
            <text x="280" y="685" text-anchor="middle" fill="#FDE047" font-family="Be Vietnam Pro" font-size="28" font-weight="900">DANH MỤC HỢP ĐỒNG</text>
            <text x="280" y="724" text-anchor="middle" fill="#F8FAFC" font-family="Be Vietnam Pro" font-size="28" font-weight="700">ĐANG CÓ HIỆU LỰC</text>
          </g>

          <!-- Dấu pháp lý kết scene -->
          <g id="s4-legal-seal">
            <rect x="40" y="840" width="860" height="195" rx="24" fill="#141B2D" stroke="#F59E0B" stroke-width="3"/>
            <text x="470" y="916" text-anchor="middle" fill="#FDE047" font-family="Be Vietnam Pro" font-size="34" font-weight="900">ĐIỀU 91 · 92 · 93 LUẬT KDBH 2022</text>
            <text x="470" y="982" text-anchor="middle" fill="#F8FAFC" font-family="Be Vietnam Pro" font-size="30" font-weight="700">Chuyển giao sang đối tác vững mạnh nhất</text>
          </g>
        </svg>
      </div>
    </div>

    <!-- =========================================================
         CẢNH 5: QUỸ DỰ PHÒNG NGHIỆP VỤ CHUYỂN GIAO SONG HÀNH
         ========================================================= -->
    <div ${sceneAttr("s5")}>
      <div class="scene-wrap" id="s5w">
        <div class="meta-top">
          <span class="meta-code">ĐẢM BẢO KHẢ NĂNG CHI TRẢ</span>
          <span>CHUYỂN GIAO SONG HÀNH</span>
        </div>

        <div class="scene-header">
          <div class="kicker kicker-cyan">KHÔNG NHẬN NỢ SUÔNG</div>
          <div class="scene-title">QUỸ DỰ PHÒNG ĐI CÙNG HỢP ĐỒNG</div>
        </div>

        <svg class="svg-stage" viewBox="0 0 940 1120" fill="none">
          <!-- Hai làn ray đồng bộ trượt về Trạm tiếp nhận bên phải -->
          <rect x="30" y="25" width="880" height="220" rx="22" fill="#141B2D" stroke="#06B6D4" stroke-width="2.5"/>
          <line x1="80" y1="185" x2="860" y2="185" stroke="#1E2942" stroke-width="8" stroke-linecap="round"/>
          <g id="s5-rail-top">
            <rect x="75" y="65" width="460" height="96" rx="16" fill="#1E2942" stroke="#06B6D4" stroke-width="3"/>
            <text x="305" y="124" text-anchor="middle" fill="#67E8F9" font-family="Be Vietnam Pro" font-size="30" font-weight="900">1. DANH MỤC HỢP ĐỒNG</text>
          </g>

          <!-- Bánh răng cơ khí khóa đồng bộ nằm gọn bên trong khung 940px -->
          <circle cx="240" cy="345" r="64" fill="#0C101A" stroke="#F59E0B" stroke-width="4"/>
          <g id="s5-sync-gear">
            <circle cx="240" cy="345" r="42" stroke="#06B6D4" stroke-width="5" stroke-dasharray="14 10"/>
            <line x1="214" y1="345" x2="266" y2="345" stroke="#FDE047" stroke-width="5"/>
            <line x1="240" y1="319" x2="240" y2="371" stroke="#FDE047" stroke-width="5"/>
          </g>
          <text x="336" y="355" text-anchor="start" fill="#FDE047" font-family="Be Vietnam Pro" font-size="30" font-weight="800">CHUYỂN GIAO SONG HÀNH ĐỒNG BỘ</text>

          <!-- Ray dưới: Toàn bộ khối Quỹ dự phòng nghiệp vụ tương ứng -->
          <rect x="30" y="450" width="880" height="250" rx="22" fill="#141B2D" stroke="#F59E0B" stroke-width="3"/>
          <line x1="80" y1="640" x2="860" y2="640" stroke="#1E2942" stroke-width="8" stroke-linecap="round"/>
          <g id="s5-rail-bot">
            <rect x="75" y="490" width="510" height="120" rx="16" fill="#1E2942" stroke="#FDE047" stroke-width="3.5"/>
            <text x="330" y="544" text-anchor="middle" fill="#FDE047" font-family="Be Vietnam Pro" font-size="30" font-weight="900">2. QUỸ DỰ PHÒNG TƯƠNG ỨNG</text>
            <text x="330" y="588" text-anchor="middle" fill="#F8FAFC" font-family="Be Vietnam Pro" font-size="28" font-weight="700">Chuyển toàn bộ tài sản bảo đảm</text>
          </g>

          <!-- Trạm khóa kết nối ở đáy -->
          <g id="s5-lock-bar">
            <rect x="30" y="770" width="880" height="260" rx="24" fill="#141B2D" stroke="#10B981" stroke-width="3.5"/>
            <text x="470" y="858" text-anchor="middle" fill="#6EE7B7" font-family="Be Vietnam Pro" font-size="36" font-weight="900">ĐẢM BẢO NGUỒN CHI TRẢ LÂU DÀI</text>
            <text x="470" y="924" text-anchor="middle" fill="#F8FAFC" font-family="Be Vietnam Pro" font-size="30" font-weight="700">Công ty tiếp nhận có đầy đủ tài sản đối ứng</text>
            <text x="470" y="982" text-anchor="middle" fill="#94A3B8" font-family="Be Vietnam Pro" font-size="28" font-weight="700">Không tạo gánh nặng nợ rỗng lên doanh nghiệp mới</text>
          </g>
        </svg>
      </div>
    </div>

    <!-- =========================================================
         CẢNH 6: NGUYÊN TẮC KẾ THỪA NGUYÊN TRẠNG 100%
         ========================================================= -->
    <div ${sceneAttr("s6")}>
      <div class="scene-wrap" id="s6w">
        <div class="meta-top">
          <span class="meta-code">BẢO TOÀN QUYỀN LỢI</span>
          <span>KẾ THỪA 100% NGUYÊN TRẠNG</span>
        </div>

        <div class="scene-header">
          <div class="kicker kicker-emerald">NGUYÊN TẮC TỐI THƯỢNG</div>
          <div class="scene-title">KẾ THỪA NGUYÊN TRẠNG 100%</div>
        </div>

        <svg class="svg-stage" viewBox="0 0 940 1120" fill="none">
          <!-- Con dấu thủy lực ở đỉnh -->
          <g id="s6-stamp-box">
            <rect x="60" y="16" width="820" height="146" rx="22" fill="#141B2D" stroke="#10B981" stroke-width="4"/>
            <text x="470" y="84" text-anchor="middle" fill="#6EE7B7" font-family="Be Vietnam Pro" font-size="40" font-weight="900">BẢO LƯU TRỌN VẸN 100%</text>
            <text x="470" y="132" text-anchor="middle" fill="#F8FAFC" font-family="Be Vietnam Pro" font-size="28" font-weight="700">Mọi điều khoản và giá trị tài khoản</text>
          </g>

          <!-- Mạch điện dẫn xuống 4 trụ quyền lợi -->
          <path d="M 470 162 V 210 M 240 210 H 700 M 240 210 V 250 M 700 210 V 250" stroke="#10B981" stroke-width="3"/>

          <!-- 4 Trụ quyền lợi 2x2 tách rời vòng tròn dấu tích khỏi chữ hoàn toàn -->
          <g id="s6-p1">
            <rect x="20" y="250" width="435" height="150" rx="20" fill="#141B2D" stroke="#10B981" stroke-width="2.5"/>
            <circle cx="68" cy="325" r="24" fill="#1E2942" stroke="#6EE7B7" stroke-width="3"/>
            <path d="M 56 325 L 65 334 L 81 316" stroke="#6EE7B7" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
            <text x="110" y="315" text-anchor="start" fill="#F8FAFC" font-family="Be Vietnam Pro" font-size="28" font-weight="900">BẢO VỆ SINH MẠNG</text>
            <text x="110" y="362" text-anchor="start" fill="#6EE7B7" font-family="Be Vietnam Pro" font-size="28" font-weight="700">Giữ nguyên 100%</text>
          </g>

          <g id="s6-p2">
            <rect x="485" y="250" width="435" height="150" rx="20" fill="#141B2D" stroke="#10B981" stroke-width="2.5"/>
            <circle cx="533" cy="325" r="24" fill="#1E2942" stroke="#6EE7B7" stroke-width="3"/>
            <path d="M 521 325 L 530 334 L 546 316" stroke="#6EE7B7" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
            <text x="575" y="315" text-anchor="start" fill="#F8FAFC" font-family="Be Vietnam Pro" font-size="28" font-weight="900">QUYỀN LỢI VIỆN PHÍ</text>
            <text x="575" y="362" text-anchor="start" fill="#6EE7B7" font-family="Be Vietnam Pro" font-size="28" font-weight="700">Giữ nguyên 100%</text>
          </g>

          <g id="s6-p3">
            <rect x="20" y="425" width="435" height="150" rx="20" fill="#141B2D" stroke="#10B981" stroke-width="2.5"/>
            <circle cx="68" cy="500" r="24" fill="#1E2942" stroke="#6EE7B7" stroke-width="3"/>
            <path d="M 56 500 L 65 509 L 81 491" stroke="#6EE7B7" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
            <text x="110" y="490" text-anchor="start" fill="#F8FAFC" font-family="Be Vietnam Pro" font-size="28" font-weight="900">BỆNH HIỂM NGHÈO</text>
            <text x="110" y="537" text-anchor="start" fill="#6EE7B7" font-family="Be Vietnam Pro" font-size="28" font-weight="700">Giữ nguyên 100%</text>
          </g>

          <g id="s6-p4">
            <rect x="485" y="425" width="435" height="150" rx="20" fill="#141B2D" stroke="#F59E0B" stroke-width="3"/>
            <circle cx="533" cy="500" r="24" fill="#1E2942" stroke="#FDE047" stroke-width="3"/>
            <path d="M 521 500 L 530 509 L 546 491" stroke="#FDE047" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
            <text x="575" y="490" text-anchor="start" fill="#FDE047" font-family="Be Vietnam Pro" font-size="28" font-weight="900">TÀI KHOẢN TÍCH LŨY</text>
            <text x="575" y="537" text-anchor="start" fill="#F8FAFC" font-family="Be Vietnam Pro" font-size="28" font-weight="700">Bảo lưu 100%</text>
          </g>

          <!-- 3 Thanh khóa bảo hộ không tái thẩm định -->
          <g id="s6-rules-panel">
            <g id="s6-rule-1">
              <rect x="30" y="625" width="880" height="118" rx="18" fill="#141B2D" stroke="#06B6D4" stroke-width="2.5"/>
              <text x="470" y="696" text-anchor="middle" fill="#F8FAFC" font-family="Be Vietnam Pro" font-size="34" font-weight="900">KHÔNG BỊ KHÁM LẠI SỨC KHỎE</text>
            </g>
            <g id="s6-rule-2">
              <rect x="30" y="768" width="880" height="118" rx="18" fill="#141B2D" stroke="#06B6D4" stroke-width="2.5"/>
              <text x="470" y="839" text-anchor="middle" fill="#F8FAFC" font-family="Be Vietnam Pro" font-size="34" font-weight="900">KHÔNG TÍNH LẠI THỜI GIAN CHỜ</text>
            </g>
            <g id="s6-rule-3">
              <rect x="30" y="911" width="880" height="118" rx="18" fill="#141B2D" stroke="#06B6D4" stroke-width="2.5"/>
              <text x="470" y="982" text-anchor="middle" fill="#F8FAFC" font-family="Be Vietnam Pro" font-size="34" font-weight="900">KHÔNG TĂNG PHÍ THEO TUỔI</text>
            </g>
          </g>
        </svg>
      </div>
    </div>

    <!-- =========================================================
         CẢNH 7: MẠNG LƯỚI THỂ CHẾ QUỐC GIA (VÒM 3 TẦNG BẢO HỘ)
         ========================================================= -->
    <div ${sceneAttr("s7")}>
      <div class="scene-wrap" id="s7w">
        <div class="meta-top">
          <span class="meta-code">KẾT LUẬN CỐT LÕI</span>
          <span>BẢO CHỨNG THỊ TRƯỜNG</span>
        </div>

        <div class="scene-header">
          <div class="kicker kicker-cyan">KẾT LUẬN ĐỊNH CHẾ</div>
          <div class="scene-title">HÀNH LANG AN TOÀN CẤP QUỐC GIA</div>
        </div>

        <svg class="svg-stage" viewBox="0 0 940 1120" fill="none">
          <!-- 3 Vòng vòm đồng tâm đặt trực tiếp tại gốc (470, 410) để svgOrigin '470 410' phóng chuẩn tâm -->
          <circle id="s7-ring-3" cx="470" cy="410" r="360" stroke="#10B981" stroke-width="4" stroke-dasharray="16 10"/>
          <circle id="s7-ring-2" cx="470" cy="410" r="295" stroke="#06B6D4" stroke-width="3.5" stroke-dasharray="12 8"/>
          <circle id="s7-ring-1" cx="470" cy="410" r="230" stroke="#F59E0B" stroke-width="3.5" stroke-dasharray="8 6"/>

          <!-- Khối tâm hợp đồng nằm gọn bên trong r=230 -->
          <g id="s7-center-core">
            <rect x="295" y="300" width="350" height="220" rx="24" fill="#141B2D" stroke="#F59E0B" stroke-width="3.5"/>
            <path d="M 470 335 L 504 354 V 382 C 504 406 470 424 470 424 C 470 424 436 406 436 382 V 354 Z" fill="#1E2942" stroke="#FDE047" stroke-width="3"/>
            <text x="470" y="464" text-anchor="middle" fill="#F8FAFC" font-family="Be Vietnam Pro" font-size="30" font-weight="900">HỢP ĐỒNG CỦA BẠN</text>
            <text x="470" y="502" text-anchor="middle" fill="#FDE047" font-family="Be Vietnam Pro" font-size="28" font-weight="700">An toàn trọn đời</text>
          </g>

          <!-- Thanh đúc kết sắc nét phía dưới vòng tròn (y: 830..1070) -->
          <g id="s7-verdict-box">
            <rect x="40" y="830" width="860" height="230" rx="24" fill="#141B2D" stroke="#06B6D4" stroke-width="3"/>
            <text x="470" y="908" text-anchor="middle" fill="#F8FAFC" font-family="Be Vietnam Pro" font-size="32" font-weight="900">Không phụ thuộc một tên thương hiệu</text>
            <text x="470" y="968" text-anchor="middle" fill="#67E8F9" font-family="Be Vietnam Pro" font-size="32" font-weight="800">Bảo chứng bởi hành lang pháp lý Quốc gia</text>
            <text x="470" y="1024" text-anchor="middle" fill="#94A3B8" font-family="Be Vietnam Pro" font-size="28" font-weight="700">Điều 91 · 92 · 93 Luật Kinh doanh Bảo hiểm 2022</text>
          </g>
        </svg>
      </div>
    </div>

    <!-- =========================================================
         CẢNH 8: BRAND OUTRO TIẾN DƯƠNG (CĂN GIỮA X=540px, >= 28px)
         ========================================================= -->
    <div ${sceneAttr("s8")}>
      <div class="scene-wrap" id="s8w">
        <!-- Khung SVG kiến trúc căn giữa cân đối (y: 265..1245) -->
        <svg style="position:absolute; top:265px; left:70px; width:940px; height:980px; pointer-events:none;" viewBox="0 0 940 980" fill="none">
          <rect x="10" y="10" width="920" height="960" rx="32" fill="#141B2D" stroke="#F59E0B" stroke-width="3"/>
          <path d="M 10 90 H 64 M 876 90 H 930 M 10 890 H 64 M 876 890 H 930" stroke="#06B6D4" stroke-width="2.5"/>
        </svg>

        <div id="outro-content" style="position:absolute; top:340px; left:110px; right:110px; text-align:center;">
          <div style="margin-bottom:36px;">
            <img src="./assets/branding/manulife-logo.png" alt="Manulife" style="height:76px; filter:brightness(0) invert(1);"/>
          </div>
          <div style="font-size:56px; font-weight:900; color:var(--ink-primary); letter-spacing:-0.02em; margin-bottom:14px;">
            Tiến Dương
          </div>
          <div style="font-size:32px; font-weight:800; color:var(--accent-cyan-hl); letter-spacing:0.03em; margin-bottom:12px;">
            Chuyên Gia Hoạch Định Tài Chính
          </div>
          <div style="font-size:28px; font-weight:700; color:var(--ink-secondary); margin-bottom:48px;">
            Manulife Việt Nam · TÀI CHÍNH THỰC CHIẾN
          </div>

          <!-- CTA Box Chuẩn Thương Hiệu -->
          <div style="position:relative; display:inline-block; padding:26px 42px; border-radius:20px; background:#0C101A; border:2.5px solid var(--accent-gold-hl); box-shadow:0 12px 36px rgba(245, 158, 11, 0.22);">
            <div id="o-cta-hl" style="position:absolute; inset:0; background:rgba(253, 224, 71, 0.16); border-radius:18px; transform-origin:left center; transform:scaleX(0);"></div>
            <div id="o-cta-text" style="position:relative; font-size:34px; font-weight:900; line-height:1.35; color:var(--accent-gold-hl);">
              Nhắn 'KẾ HOẠCH'<br/>để nhận bản phân tích rủi ro
            </div>
          </div>

          <div style="margin-top:40px; font-size:30px; font-weight:800; color:var(--ink-primary);">
            @tienduong
          </div>
          <div style="margin-top:20px; font-size:28px; font-weight:600; color:var(--ink-secondary); line-height:1.42; padding:0 18px;">
            Nội dung chia sẻ kiến thức · Liên hệ để tư vấn theo nhu cầu thực tế
          </div>
        </div>
      </div>
    </div>
  </div><!-- /cam -->

  <!-- Phụ đề Karaoke chuẩn HyperFrames captions -->
  <div id="subs" data-track-kind="captions" data-layout-allow-caption-zone>
    ${subsHTML}
  </div>
</div>

<script src="./assets/vendor/gsap.min.js"></script>
<script>
(function() {
  window.__timelines = window.__timelines || {};
  var W = ${JSON.stringify(words)};
  var SC = ${JSON.stringify(scenes)};
  var SUB = ${JSON.stringify(subLines)};
  var B = ${JSON.stringify(BEATS)};
  var TOTAL = ${TOTAL};

  // 1. Procedural Canvas 2D tất định (rng seed 20261114)
  (function drawVaultMetal() {
    var canvas = document.getElementById('vault-canvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    var w = canvas.width = 1080;
    var h = canvas.height = 1920;
    var s = 20261114;
    function rng() { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }

    ctx.fillStyle = '#0C101A';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(248, 250, 252, 0.018)';
    for (var i = 0; i < 36000; i++) {
      var x = rng() * w, y = rng() * h, rw = rng() * 3.5, rh = rng() * 0.9;
      ctx.fillRect(x, y, rw, rh);
    }

    ctx.strokeStyle = 'rgba(6, 182, 212, 0.045)';
    ctx.lineWidth = 1;
    for (var gx = 60; gx < w; gx += 120) {
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
    }
    for (var gy = 60; gy < h; gy += 120) {
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
    }
  })();

  // 2. Hạt sáng trong không gian két (lặp hữu hạn tất định)
  (function createDustMotes() {
    var dust = document.getElementById('dust');
    if (!dust) return;
    var s = 20261114;
    function rng() { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }

    for (var i = 0; i < 22; i++) {
      var d = document.createElement('div');
      d.className = 'mote';
      var sz = Math.floor(3 + rng() * 4);
      var isGold = rng() > 0.45;
      d.style.width = sz + 'px';
      d.style.height = sz + 'px';
      d.style.left = Math.floor(rng() * 960 + 60) + 'px';
      d.style.top = Math.floor(rng() * 1420 + 140) + 'px';
      d.style.background = isGold ? 'rgba(245, 158, 11, ' + (0.28 + rng() * 0.25) + ')' : 'rgba(6, 182, 212, ' + (0.28 + rng() * 0.25) + ')';
      dust.appendChild(d);

      var cyc = 4.2 + rng() * 3.2;
      var dy = -28 - rng() * 36;
      var dx = (rng() - 0.5) * 28;
      gsap.to(d, {
        y: dy,
        x: dx,
        duration: cyc,
        repeat: Math.max(0, Math.floor(TOTAL / cyc) - 1),
        yoyo: true,
        ease: 'sine.inOut'
      });
    }
  })();

  // 3. Khởi tạo Master Timeline bị paused cho HyperFrames Seek
  var tl = gsap.timeline({ paused: true });

  // Ngôn ngữ máy quay #cam đa hướng từng phân cảnh (zero static dead frame)
  var camMoves = [
    { from: { scale: 1.035, x: 0, y: 12 }, to: { scale: 1.00, x: 0, y: 0 } },
    { from: { scale: 1.00, x: -14, y: 0 }, to: { scale: 1.03, x: 14, y: -6 } },
    { from: { scale: 1.015, x: 12, y: -8 }, to: { scale: 1.045, x: 0, y: 8 } },
    { from: { scale: 1.005, x: -18, y: 0 }, to: { scale: 1.03, x: 18, y: 0 } },
    { from: { scale: 1.02, x: 16, y: 6 }, to: { scale: 1.00, x: -14, y: -6 } },
    { from: { scale: 1.00, x: 0, y: 12 }, to: { scale: 1.035, x: 0, y: -8 } },
    { from: { scale: 1.05, x: 0, y: 0 }, to: { scale: 0.995, x: 0, y: 0 } },
    { from: { scale: 0.995, x: 0, y: 6 }, to: { scale: 1.015, x: 0, y: 0 } }
  ];
  SC.forEach(function(sc, idx) {
    var mv = camMoves[idx] || camMoves[0];
    tl.fromTo('#cam', mv.from, { scale: mv.to.scale, x: mv.to.x, y: mv.to.y, duration: sc.dur, ease: 'sine.inOut' }, sc.start);
  });

  // ---------------- CẢNH 1 ----------------
  // Frame-0 hiện ngay cả Hook lẫn nền huy hiệu; chữ giải thích định chế mở từ B.s1_fact (5.88s)
  tl.set('#s1w', { opacity: 1 }, 0);
  tl.set('#s1-strike-line', { strokeDasharray: 500, strokeDashoffset: 500 }, 0);
  tl.fromTo('#s1-sovereign-svg', { opacity: 0.25 }, { opacity: 1, duration: 0.5, ease: 'expo.out' }, 0);
  tl.fromTo('#s1-pillar-copy', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.55, ease: 'back.out(1.5)' }, B.s1_fact);
  tl.fromTo('#s1-strike-line', { strokeDashoffset: 500 }, { strokeDashoffset: 0, duration: 0.45, ease: 'expo.out' }, B.s1_lose);
  tl.fromTo('#s1-myth-stamp', { opacity: 0, scale: 1.35 }, { opacity: 1, scale: 1.0, duration: 0.45, ease: 'back.out(1.8)' }, B.s1_lost);
  tl.to('#s1-gear-outer', { rotation: 65, duration: SC[0].dur, ease: 'sine.inOut', svgOrigin: '470 235' }, 0);
  tl.fromTo('#s1-check-path', { strokeDashoffset: 110 }, { strokeDashoffset: 0, duration: 0.55, ease: 'expo.out' }, B.s1_mech);
  tl.to('#s1w', { opacity: 0, duration: 0.25, ease: 'power2.inOut' }, SC[0].start + SC[0].dur - 0.25);

  // ---------------- CẢNH 2 ----------------
  tl.fromTo('#s2w', { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'expo.out' }, SC[1].start);
  tl.fromTo('#s2-vault-left', { x: -24, opacity: 0 }, { x: 0, opacity: 1, duration: 0.55, ease: 'expo.out' }, SC[1].start + 0.1);
  tl.fromTo('#s2-vault-right', { x: 24, opacity: 0 }, { x: 0, opacity: 1, duration: 0.55, ease: 'expo.out' }, SC[1].start + 0.1);
  tl.fromTo('#s2-pipe-flow', { strokeDashoffset: 380 }, { strokeDashoffset: 0, duration: 0.7, ease: 'power2.inOut' }, B.s2_split);
  tl.fromTo('#s2-flow-packets', { opacity: 0 }, { opacity: 1, duration: 0.35, ease: 'power2.out' }, B.s2_fund);
  tl.fromTo('#s2-gold-fill', { attr: { y: 468, height: 0 } }, { attr: { y: 342, height: 126 }, duration: 1.4, ease: 'expo.out' }, B.s2_fund);
  tl.fromTo('#s2-gov-seal', { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'back.out(1.6)' }, B.s2_super);
  tl.to('#s2w', { opacity: 0, duration: 0.25, ease: 'power2.inOut' }, SC[1].start + SC[1].dur - 0.25);

  // ---------------- CẢNH 3 ----------------
  tl.fromTo('#s3w', { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'expo.out' }, SC[2].start);
  // Khởi điểm kim góc +58deg quanh trục chuẩn SVG (470, 420) bên vùng AN TOÀN, rồi quét sang -58deg NGUY CƠ
  tl.set('#s3-needle-rot', { rotation: 58, svgOrigin: '470 420' }, 0);
  tl.set(['#s3-clamp-tl', '#s3-clamp-tr', '#s3-clamp-bl', '#s3-clamp-br'], { opacity: 0 }, SC[2].start);
  tl.set('#s3-clamp-tl', { x: -45, y: -45 }, SC[2].start);
  tl.set('#s3-clamp-tr', { x: 45, y: -45 }, SC[2].start);
  tl.set('#s3-clamp-bl', { x: -45, y: 45 }, SC[2].start);
  tl.set('#s3-clamp-br', { x: 45, y: 45 }, SC[2].start);

  tl.fromTo('#s3-ban-bar', { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'back.out(1.5)' }, B.s3_ban);
  tl.fromTo('#s3-needle-rot', { rotation: 58 }, { rotation: -58, duration: 1.5, ease: 'power2.inOut', svgOrigin: '470 420', immediateRender: false }, B.s3_drop_start);
  // Bật chữ CẢNH BÁO SUY GIẢM rồi tắt sạch TRƯỚC KHI bật KIỂM SOÁT ĐẶC BIỆT ĐÃ KHÓA
  tl.fromTo('#s3-state-warn', { opacity: 0 }, { opacity: 1, duration: 0.35, ease: 'expo.out' }, B.s3_drop_start);
  tl.to('#s3-state-warn', { opacity: 0, duration: 0.15, ease: 'power2.inOut' }, B.s3_lock_text - 0.18);
  tl.fromTo('#s3-state-locked', { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1.0, duration: 0.4, ease: 'back.out(1.6)' }, B.s3_lock_text);
  tl.to(['#s3-clamp-tl', '#s3-clamp-tr', '#s3-clamp-bl', '#s3-clamp-br'], { x: 0, y: 0, opacity: 1, duration: 0.55, ease: 'elastic.out(1, 0.5)' }, B.s3_clamp);
  tl.to('#s3w', { opacity: 0, duration: 0.25, ease: 'power2.inOut' }, SC[2].start + SC[2].dur - 0.25);

  // ---------------- CẢNH 4 ----------------
  tl.fromTo('#s4w', { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'expo.out' }, SC[3].start);
  tl.fromTo('#s4-corp-a', { x: -24, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, ease: 'expo.out' }, SC[3].start + 0.1);
  tl.fromTo('#s4-corp-b', { x: 24, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, ease: 'expo.out' }, B.s4_law);
  tl.fromTo('#s4-ministry-node', { y: -16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: 'back.out(1.5)' }, B.s4_min);
  tl.fromTo('#s4-bridge-line', { strokeDashoffset: 210 }, { strokeDashoffset: 0, duration: 0.6, ease: 'power2.inOut' }, B.s4_bridge);
  tl.fromTo('#s4-bridge-arrow', { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'expo.out' }, B.s4_bridge + 0.35);
  tl.fromTo('#s4-capsule', { opacity: 0, x: 0 }, { opacity: 1, duration: 0.25, ease: 'expo.out' }, B.s4_bridge);
  tl.to('#s4-capsule', { x: 380, duration: 2.2, ease: 'power2.inOut' }, B.s4_move);
  tl.fromTo('#s4-legal-seal', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'back.out(1.6)' }, B.s4_dest);
  tl.to('#s4w', { opacity: 0, duration: 0.25, ease: 'power2.inOut' }, SC[3].start + SC[3].dur - 0.25);

  // ---------------- CẢNH 5 ----------------
  tl.fromTo('#s5w', { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'expo.out' }, SC[4].start);
  tl.fromTo('#s5-rail-top', { opacity: 0, x: 0 }, { opacity: 1, duration: 0.25, ease: 'expo.out' }, SC[4].start + 0.25);
  tl.to('#s5-rail-top', { x: 280, duration: 2.2, ease: 'power2.inOut' }, B.s5_rail_top);
  tl.fromTo('#s5-rail-bot', { opacity: 0, x: 0 }, { opacity: 1, duration: 0.25, ease: 'expo.out' }, B.s5_rail_bot - 0.6);
  tl.to('#s5-rail-bot', { x: 230, duration: 2.0, ease: 'power2.inOut' }, B.s5_rail_bot);
  tl.to('#s5-sync-gear', { rotation: 360, duration: 3.0, ease: 'power2.inOut', svgOrigin: '240 345' }, B.s5_rail_top);
  tl.fromTo('#s5-lock-bar', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'back.out(1.6)' }, B.s5_bar_text);
  tl.to('#s5w', { opacity: 0, duration: 0.25, ease: 'power2.inOut' }, SC[4].start + SC[4].dur - 0.25);

  // ---------------- CẢNH 6 ----------------
  tl.fromTo('#s6w', { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'expo.out' }, SC[5].start);
  tl.fromTo('#s6-stamp-box', { scale: 1.08, opacity: 0 }, { scale: 1.0, opacity: 1, duration: 0.5, ease: 'back.out(1.7)' }, B.s6_prin);
  tl.fromTo('#s6-p1', { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: 'back.out(1.5)' }, B.s6_p1);
  tl.fromTo('#s6-p2', { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: 'back.out(1.5)' }, B.s6_p2);
  tl.fromTo('#s6-p3', { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: 'back.out(1.5)' }, B.s6_p3);
  tl.fromTo('#s6-p4', { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: 'back.out(1.5)' }, B.s6_p4);
  // Bật đủ 3 thanh khóa từ B.s6_rules_on (> 4s giữ vững, đảm bảo line_unread), sau đó nhấn từng thanh theo giọng đọc
  tl.fromTo('#s6-rules-panel', { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: 'expo.out' }, B.s6_rules_on);
  tl.fromTo('#s6-rule-1 rect', { strokeWidth: 2.5 }, { stroke: '#6EE7B7', strokeWidth: 4.5, duration: 0.3, ease: 'back.out(1.8)' }, B.s6_r1);
  tl.fromTo('#s6-rule-2 rect', { strokeWidth: 2.5 }, { stroke: '#6EE7B7', strokeWidth: 4.5, duration: 0.3, ease: 'back.out(1.8)' }, B.s6_r2);
  tl.fromTo('#s6-rule-3 rect', { strokeWidth: 2.5 }, { stroke: '#6EE7B7', strokeWidth: 4.5, duration: 0.3, ease: 'back.out(1.8)' }, B.s6_r3);
  tl.to('#s6w', { opacity: 0, duration: 0.25, ease: 'power2.inOut' }, SC[5].start + SC[5].dur - 0.25);

  // ---------------- CẢNH 7 ----------------
  tl.fromTo('#s7w', { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'expo.out' }, SC[6].start);
  tl.fromTo('#s7-center-core', { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'back.out(1.6)' }, B.s7_core);
  tl.fromTo('#s7-ring-1', { attr: { r: 165 }, opacity: 0 }, { attr: { r: 230 }, opacity: 0.9, duration: 0.65, ease: 'expo.out' }, B.s7_core + 0.5);
  tl.fromTo('#s7-ring-2', { attr: { r: 225 }, opacity: 0 }, { attr: { r: 295 }, opacity: 0.9, duration: 0.65, ease: 'expo.out' }, B.s7_ring1 + 0.45);
  tl.fromTo('#s7-ring-3', { attr: { r: 285 }, opacity: 0 }, { attr: { r: 360 }, opacity: 0.95, duration: 0.7, ease: 'expo.out' }, B.s7_verdict - 1.15);
  tl.fromTo('#s7-verdict-box', { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'expo.out' }, B.s7_verdict - 0.5);
  tl.to('#s7-ring-3', { strokeWidth: 6.5, duration: 0.4, ease: 'back.out(1.6)' }, B.s7_pulse);
  tl.to('#s7w', { opacity: 0, duration: 0.25, ease: 'power2.inOut' }, SC[6].start + SC[6].dur - 0.25);

  // ---------------- CẢNH 8 (BRAND OUTRO) ----------------
  var s8Start = SC[7].start;
  tl.fromTo('#s8w', { opacity: 0 }, { opacity: 1, duration: 0.22, ease: 'expo.out' }, s8Start);
  tl.fromTo('#outro-content', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.5, ease: 'back.out(1.4)' }, s8Start + 0.06);
  tl.fromTo('#o-cta-hl', { scaleX: 0 }, { scaleX: 1.0, duration: 0.55, ease: 'power2.inOut' }, B.s8_cta_hi);
  tl.fromTo('#o-cta-text', { scale: 1.0 }, { scale: 1.05, duration: 0.24, yoyo: true, repeat: 1, ease: 'back.out(2)' }, B.s8_cta_pop);

  // 4. Phụ đề Karaoke đồng bộ từng từ (tắt dòng cũ sạch sẽ trước khi mở dòng mới)
  SUB.forEach(function(line, li) {
    var el = document.getElementById('sl' + li);
    var st = li === 0 ? 0 : Math.max(0, W[line[0]].s - 0.015);
    var en = li < SUB.length - 1 ? Math.max(st + 0.14, W[SUB[li + 1][0]].s - 0.04) : TOTAL;
    tl.fromTo(el, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.06, ease: 'power2.out', immediateRender: li === 0 }, st);
    if (li < SUB.length - 1) {
      tl.set(el, { opacity: 0 }, en);
    }
    line.forEach(function(wi) {
      var w = document.getElementById('sw' + wi);
      if (!w) return;
      var ws = W[wi].s;
      var we = Math.max(W[wi].e, ws + 0.12);
      tl.fromTo(
        w,
        { scale: 1, y: 0, color: 'rgba(248, 250, 252, 0.84)' },
        { scale: 1.16, y: -5, color: '#FDE047', duration: 0.1, ease: 'back.out(2.4)', immediateRender: false },
        ws
      );
      tl.to(w, { scale: 1, y: 0, color: '#F8FAFC', duration: 0.12, ease: 'power2.out' }, we);
    });
  });

  window.__timelines['main'] = tl;
})();
</script>
</body>
</html>`;

fs.writeFileSync(path.join(DIR, "index.html"), html, "utf8");

// 4. Đồng bộ specs/video-spec.json và storyboard.json
fs.mkdirSync(path.join(DIR, "specs"), { recursive: true });
const videoSpec = {
  schemaVersion: "0.1",
  project: { id: PROJECT_ID, title: "Cơ Chế Chuyển Giao Danh Mục Bắt Buộc: Tiền Bảo Hiểm Đi Đâu Khi Công Ty Tái Cấu Trúc?", version: 2 },
  format: { aspectRatio: "9:16", width: 1080, height: 1920, fpsPreference: 30, targetDurationMs: Math.round(TOTAL * 1000) },
  content: { coreMessage: "Cơ chế Chuyển giao danh mục bắt buộc theo Điều 91-93 Luật KDBH 2022 bảo vệ 100% quyền lợi và tài sản khách hàng", audience: "General", tone: "Institutional Sovereign", language: "vi" },
  script: {
    narration: words.map(w => w.w).join(" "),
    scenes: scenes.map((s, idx) => ({
      id: s.id,
      purpose: `Scene ${idx + 1}`,
      narration: "",
      startMs: Math.round(s.start * 1000),
      durationMs: Math.round(s.dur * 1000),
      visualIntent: { description: `Living SVG Mechanical Stage Scene ${idx + 1}`, layout: "centered" },
      motionIntent: [{ type: "fade-in", subject: s.id }],
      assets: idx === 7 ? [{ id: "logo", type: "image", path: "assets/branding/manulife-logo.png" }] : []
    }))
  },
  engineRouting: { suggestedEngine: "HYPERFRAMES", reason: "Pure Bespoke V4 Living SVG Compiler" }
};

fs.writeFileSync(path.join(DIR, "specs", "video-spec.json"), JSON.stringify(videoSpec, null, 2) + "\n", "utf8");
fs.writeFileSync(path.join(DIR, "storyboard.json"), JSON.stringify({ projectId: PROJECT_ID, totalDurationSec: TOTAL, scenes }, null, 2) + "\n", "utf8");

console.log("✅ [Compiler] Compiled bespoke index.html, specs/video-spec.json, and storyboard.json for " + PROJECT_ID + " (" + TOTAL + "s)");
