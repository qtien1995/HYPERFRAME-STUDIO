/*
 * build-index.cjs — Compiler HyperFrames V4 cho dự án ngoc-hoi-dong-da-1789
 * Chủ đề: Ngọc Hồi – Đống Đa 1789: Giải Phẫu Hậu Cần "3 Người 1 Võng" & Chiến Thuật Thần Tốc Của Quang Trung
 * Phong cách: Tây Sơn Archival Collage & Tactical Paper-Cut (Editorial Collage)
 * Chạy: node projects/ngoc-hoi-dong-da-1789/build-index.cjs
 */
const fs = require("fs");
const path = require("path");

const DIR = __dirname;
const PROJECT_ID = path.basename(DIR);
const timing = JSON.parse(fs.readFileSync(path.join(DIR, "assets/audio/timing.json"), "utf8"));

const FORMATS = { "9:16": [1080, 1920], "16:9": [1920, 1080], "1:1": [1080, 1080] };
let inputProps = {};
try {
  inputProps = JSON.parse(fs.readFileSync(path.join(DIR, "inputProps.json"), "utf8"));
} catch {}
const ASPECT = FORMATS[inputProps.format] ? inputProps.format : "9:16";
const [WIDTH, HEIGHT] = FORMATS[ASPECT];
const SUB_W = Math.min(WIDTH - 100, 1240);
const SUB_BOTTOM = HEIGHT === 1080 ? 84 : 185;
const SUB_FONT = HEIGHT === 1080 ? 38 : 34;

// 1. Lọc token từ timing.json
const words = timing.words
  .filter(w => w.word && w.word.trim() && w.word.trim() !== "---")
  .map(w => ({
    w: w.word.trim(),
    s: +(w.startMs / 1000).toFixed(3),
    e: +((w.startMs + w.durationMs) / 1000).toFixed(3)
  }));

const AUDIO = +(timing.durationMs / 1000).toFixed(3);
const TAIL = 1.4;
const TOTAL = +(AUDIO + TAIL).toFixed(3);

// 2. Hàm anchor xác thực từng từ khóa theo word-map.txt
const norm = s => s.toLowerCase().normalize("NFC").replace(/[.,:;!?'"“”]/g, "");
function anchor(idx, expect) {
  if (!words[idx] || norm(words[idx].w) !== norm(expect)) {
    throw new Error(`Anchor ${idx} expected "${expect}" got "${words[idx] && words[idx].w}"`);
  }
  return words[idx].s;
}

const LEAD = 0.25;
const sceneConfigs = [
  { id: "s1", act: "Cảnh 1 - Hook: 5 ngày đêm 1789 & Cỗ máy hậu cần", cam: "punch-in", anchor: null, startWord: 0, endWord: 48 },
  { id: "s2", act: "Cảnh 2 - Bước lùi chiến lược Tam Điệp – Biện Sơn", cam: "pull-back", anchor: [49, "Ít"], startWord: 49, endWord: 108 },
  { id: "s3", act: "Cảnh 3 - Băng chuyền sinh học 3 người 1 võng", cam: "pan-right", anchor: [109, "Lật"], startWord: 109, endWord: 181 },
  { id: "s4", act: "Cảnh 4 - Đêm 30 Tết & Cắt mù tình báo Gián Khẩu", cam: "punch-in", anchor: [182, "Tôn"], startWord: 182, endWord: 246 },
  { id: "s5", act: "Cảnh 5 - Đêm mồng 3 Hà Hồi: Hậu cần 0 mũi tên", cam: "pan-left", anchor: [247, "Đến"], startWord: 247, endWord: 302 },
  { id: "s6", act: "Cảnh 6 - Rạng sáng mồng 5 Ngọc Hồi: Khiên Mộc Bản Rơm Ướt", cam: "pan-right", anchor: [303, "Chốt"], startWord: 303, endWord: 371 },
  { id: "s7", act: "Cảnh 7 - Bàn cờ 5 Gọng Kìm & Đòn lửa Đống Đa", cam: "pull-back", anchor: [372, "Cùng"], startWord: 372, endWord: 441 },
  { id: "s8", act: "Cảnh 8 - Trưa mồng 5 Tết: Cầu phao đứt & Vượt hẹn 2 ngày", cam: "punch-in", anchor: [442, "Thế"], startWord: 442, endWord: 503 },
  { id: "s9", act: "Cảnh 9 - Đúc kết: Chiến thắng của tư duy hệ thống", cam: "pull-back", anchor: [504, "Lịch"], startWord: 504, endWord: 563 }
];

const cuts = [
  ...sceneConfigs.map((cfg, idx) =>
    idx === 0 || !cfg.anchor ? 0 : +(anchor(cfg.anchor[0], cfg.anchor[1]) - LEAD).toFixed(3)
  ),
  TOTAL
].map(v => +v.toFixed(3));

const scenes = sceneConfigs.map((cfg, i) => ({
  id: cfg.id,
  act: cfg.act,
  cam: cfg.cam,
  start: cuts[i],
  dur: +(cuts[i + 1] - cuts[i]).toFixed(3),
  narration: words.slice(cfg.startWord, cfg.endWord + 1).map(x => x.w).join(" ")
}));

// Khóa 40 điểm neo vi mô (verify 100% khớp timing.json)
const K = {
  s1_qt: anchor(8, "Quang"),
  s1_29van: anchor(21, "29"),
  s1_myth: anchor(32, "tinh"),
  s1_engine: anchor(38, "bỏ"),

  s2_retreat: anchor(65, "rút"),
  s2_qing: anchor(73, "quân"),
  s2_ntn: anchor(79, "Ngô"),
  s2_tamdiep: anchor(92, "Tam"),
  s2_hold: anchor(97, "giữ"),
  s2_stretch: anchor(104, "kéo"),

  s3_350km: anchor(123, "350"),
  s3_15d: anchor(131, "nửa"),
  s3_3p1h: anchor(146, "ba"),
  s3_carry: anchor(150, "hai"),
  s3_rotate: anchor(161, "đổi"),
  s3_cross: anchor(167, "vượt"),
  s3_5days: anchor(173, "5"),

  s4_tsn: anchor(182, "Tôn"),
  s4_tayson: anchor(196, "quân"),
  s4_m6: anchor(209, "mồng"),
  s4_tet30: anchor(220, "ăn"),
  s4_giankhau: anchor(228, "Gián"),
  s4_cut: anchor(237, "cắt"),

  s5_surround: anchor(256, "vây"),
  s5_mega: anchor(269, "bắc"),
  s5_surrender: anchor(279, "đầu"),
  s5_loot: anchor(288, "thu"),

  s6_cannon: anchor(312, "đại"),
  s6_shield: anchor(324, "ba"),
  s6_quench: anchor(341, "dập"),
  s6_drop: anchor(357, "vứt"),
  s6_blade: anchor(360, "đoản"),
  s6_paralyze: anchor(364, "khiến"),

  s7_5wings: anchor(389, "5"),
  s7_ngochoi: anchor(402, "Ngọc"),
  s7_dongda: anchor(407, "Đô"),
  s7_dammuc: anchor(430, "Đầm"),
  s7_haiduong: anchor(432, "Hải"),
  s7_langgiang: anchor(435, "Lạng"),

  s8_collapse: anchor(444, "sụp"),
  s8_bridge: anchor(461, "cầu"),
  s8_snap: anchor(469, "đứt"),
  s8_noon5: anchor(473, "trưa"),
  s8_robe: anchor(480, "chiến"),
  s8_early2: anchor(490, "sớm"),

  s9_logi: anchor(526, "hậu"),
  s9_intel: anchor(528, "tình"),
  s9_speed: anchor(531, "tốc"),
  s9_system: anchor(547, "hệ"),
  s9_final: anchor(556, "đập")
};

// 3. Phân dòng phụ đề Karaoke 8–10 từ/dòng, ngắt sạch tại ranh giới cảnh
const sceneBreakWords = new Set(sceneConfigs.map(c => c.endWord));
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
  if (!sceneBreakWords.has(prevLast) && subLines[i].length < 4 && subLines[i - 1].length + subLines[i].length <= 10) {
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

// Helper vẽ đinh ghim đồng cắt dán (Brass Pushpin) tái sử dụng trong các bản đồ SVG
const pinSvg = (cx, cy, r = 13) => `
  <g class="brass-pin">
    <circle cx="${cx + 4}" cy="${cy + 5}" r="${r}" fill="rgba(28,23,20,0.28)"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="#B45309" stroke="#1C1714" stroke-width="2.5"/>
    <circle cx="${cx - 3}" cy="${cy - 3}" r="${Math.round(r * 0.42)}" fill="#FDE68A"/>
  </g>`;

// 4. HTML + CSS + SVG Living Paper-Cut Mechanisms + GSAP Timeline
const html = `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=${WIDTH}, height=${HEIGHT}">
<title>${PROJECT_ID}</title>
<style>
  @font-face { font-family: 'Be Vietnam Pro'; src: url('assets/fonts/BeVietnamPro-Regular.ttf') format('truetype'); font-weight: 400; font-style: normal; }
  @font-face { font-family: 'Be Vietnam Pro'; src: url('assets/fonts/BeVietnamPro-Medium.ttf') format('truetype'); font-weight: 500; font-style: normal; }
  @font-face { font-family: 'Be Vietnam Pro'; src: url('assets/fonts/BeVietnamPro-Bold.ttf') format('truetype'); font-weight: 700; font-style: normal; }
  @font-face { font-family: 'Be Vietnam Pro'; src: url('assets/fonts/BeVietnamPro-ExtraBold.ttf') format('truetype'); font-weight: 800; font-style: normal; }
  @font-face { font-family: 'Be Vietnam Pro'; src: url('assets/fonts/BeVietnamPro-Black.ttf') format('truetype'); font-weight: 900; font-style: normal; }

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
    --stage-vignette: radial-gradient(circle 980px at 50% 40%, rgba(250, 246, 236, 0.42) 0%, rgba(168, 146, 114, 0.24) 100%);
    --shadow-cutout: 0 12px 26px rgba(28, 23, 20, 0.18), 0 2px 6px rgba(28, 23, 20, 0.12);
    --shadow-stamp: 0 8px 20px rgba(185, 28, 28, 0.28);
  }

  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body, #root {
    width: 100%;
    height: 100%;
    overflow: hidden;
    font-family: 'Be Vietnam Pro', sans-serif;
    background: var(--bg-stage);
    color: var(--ink-primary);
    font-variant-numeric: tabular-nums;
  }

  #bg-canvas {
    position: absolute;
    left: 0;
    top: 0;
    width: ${WIDTH}px;
    height: ${HEIGHT}px;
    z-index: 1;
    pointer-events: none;
  }

  #stage-vignette {
    position: absolute;
    left: 0;
    top: 0;
    width: ${WIDTH}px;
    height: ${HEIGHT}px;
    background: var(--stage-vignette);
    z-index: 2;
    pointer-events: none;
  }

  #dust {
    position: absolute;
    left: 0;
    top: 0;
    width: ${WIDTH}px;
    height: 1500px;
    z-index: 3;
    pointer-events: none;
  }

  .mote {
    position: absolute;
    border-radius: 50%;
    background: var(--accent-ochre-fill);
    opacity: 0.22;
    pointer-events: none;
  }

  #cam {
    position: absolute;
    left: 0;
    top: 0;
    width: ${WIDTH}px;
    height: ${HEIGHT}px;
    z-index: 10;
    transform-origin: 540px 760px;
  }

  .scene {
    position: absolute;
    left: 0;
    top: 0;
    width: ${WIDTH}px;
    height: ${HEIGHT}px;
  }

  .scene-frame {
    position: absolute;
    left: 0;
    top: 0;
    width: ${WIDTH}px;
    height: 1500px;
  }

  .s1-bg-decor {
    position: absolute;
    left: 0;
    top: 0;
    width: ${WIDTH}px;
    height: ${HEIGHT}px;
    background: var(--bg-hook);
  }

  /* Thanh đầu trang phong cách hồ sơ sử liệu cắt dán */
  .meta-top {
    position: absolute;
    top: 104px;
    left: 64px;
    right: 64px;
    height: 44px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 28px;
    font-weight: 800;
    letter-spacing: 0.03em;
    color: var(--ink-secondary);
  }

  .meta-rule {
    position: absolute;
    top: 162px;
    left: 64px;
    width: 952px;
    height: 4px;
    background: var(--accent-crimson);
    transform-origin: left center;
  }

  .scene-head {
    position: absolute;
    top: 184px;
    left: 64px;
    width: 952px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .tape-tag {
    display: inline-flex;
    align-self: flex-start;
    padding: 8px 22px;
    background: #F4E0B5;
    border: 2.5px solid var(--ink-primary);
    box-shadow: 5px 5px 0 rgba(28, 23, 20, 0.16);
    color: var(--accent-ochre);
    font-size: 28px;
    font-weight: 900;
    letter-spacing: 0.04em;
    transform: rotate(-0.8deg);
  }

  .tape-crimson {
    background: #FDE4DF;
    color: var(--accent-crimson);
    border-color: var(--accent-crimson);
  }

  .tape-indigo {
    background: #DCE6F7;
    color: var(--accent-indigo);
    border-color: var(--accent-indigo);
  }

  .tape-success {
    background: #D9F2E1;
    color: var(--status-success);
    border-color: var(--status-success);
  }

  .headline {
    font-size: 46px;
    font-weight: 900;
    line-height: 1.16;
    letter-spacing: -0.02em;
    color: var(--ink-primary);
  }

  .mech-stage {
    position: absolute;
    top: 376px;
    left: 60px;
    width: 960px;
    height: 920px;
  }

  /* Dải chốt sử liệu dưới khung SVG */
  .footer-strip {
    position: absolute;
    top: 1326px;
    left: 64px;
    width: 952px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 18px 26px;
    background: var(--bg-elevated);
    border: 3px solid var(--ink-primary);
    box-shadow: 7px 7px 0 rgba(28, 23, 20, 0.15);
  }

  .footer-label {
    font-size: 29px;
    font-weight: 800;
    color: var(--ink-primary);
  }

  .footer-stamp {
    font-size: 28px;
    font-weight: 900;
    letter-spacing: 0.03em;
    color: var(--accent-crimson);
  }

  .footer-stamp-indigo { color: var(--accent-indigo); }
  .footer-stamp-ochre { color: var(--accent-ochre); }
  .footer-stamp-success { color: var(--status-success); }

  /* Phụ đề Karaoke */
  #subs {
    position: absolute;
    left: 0;
    right: 0;
    bottom: ${SUB_BOTTOM}px;
    height: 200px;
    z-index: 40;
    pointer-events: none;
  }

  .sub-line {
    position: absolute;
    left: 50%;
    bottom: 0;
    width: ${SUB_W}px;
    margin-left: -${Math.round(SUB_W / 2)}px;
    text-align: center;
    opacity: 0;
    padding: 18px 28px;
    background: var(--bg-overlay);
    border: 2px solid rgba(250, 204, 21, 0.32);
    border-radius: 16px;
    font-size: ${SUB_FONT}px;
    font-weight: 800;
    line-height: 1.4;
    color: rgba(250, 246, 236, 0.72);
  }

  .sub-word {
    display: inline-block;
    margin: 0 5px;
    transform-origin: 50% 80%;
  }
</style>
<script src="assets/vendor/gsap.min.js"></script>
</head>
<body>
<div id="root" data-composition-id="main" data-width="${WIDTH}" data-height="${HEIGHT}" data-duration="${TOTAL}">
  <audio id="narration" src="assets/audio/narration.mp3" data-start="0" data-duration="${AUDIO}" data-track-index="0"></audio>

  <canvas id="bg-canvas"></canvas>
  <div id="stage-vignette"></div>
  <div id="dust"></div>

  <div id="cam">

    <!-- ========================================================================= -->
    <!-- CẢNH 1: HOOK FRAME-0 IMPACT (Nền đen khói súng #1A1512, hiện ngay t=0.0s) -->
    <!-- ========================================================================= -->
    <div ${sceneAttr("s1")}>
      <div class="s1-bg-decor"></div>
      <div class="scene-frame" id="s1w">
        <div class="meta-top" style="color: #E7DEC8;">
          <span>01 / 09 · SỬ LIỆU CHIẾN DỊCH</span>
          <span style="color: #FACC15;">KỶ DẬU 1789</span>
        </div>
        <div class="meta-rule" style="background: #DC2626;"></div>

        <div class="scene-head">
          <div class="tape-tag" style="background: #DC2626; color: #FAF6EC; border-color: #FAF6EC;">GIẢI PHẪU HẬU CẦN</div>
          <div class="headline" style="color: #FAF6EC;">NGỌC HỒI – ĐỐNG ĐA 1789</div>
        </div>

        <svg class="mech-stage" id="s1-svg" viewBox="0 0 960 920" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <filter id="s1-sh" x="-10%" y="-10%" width="125%" height="125%">
              <feDropShadow dx="0" dy="10" stdDeviation="10" flood-color="#000000" flood-opacity="0.55"/>
            </filter>
          </defs>

          <!-- Lưới tọa độ bản đồ mờ trên nền khói súng -->
          <g stroke="rgba(250,246,236,0.10)" stroke-width="1.5">
            <line x1="60" y1="40" x2="900" y2="40"/>
            <line x1="60" y1="240" x2="900" y2="240"/>
            <line x1="60" y1="440" x2="900" y2="440"/>
            <line x1="60" y1="640" x2="900" y2="640"/>
            <line x1="60" y1="840" x2="900" y2="840"/>
            <line x1="240" y1="20" x2="240" y2="880"/>
            <line x1="480" y1="20" x2="480" y2="880"/>
            <line x1="720" y1="20" x2="720" y2="880"/>
          </g>

          <!-- Sợi chỉ đỏ nền nối các ghim đồng (hiện ngay t=0) -->
          <path id="s1-thread" d="M 110 155 L 480 205 L 850 155" fill="none" stroke="#FACC15" stroke-width="4" stroke-dasharray="10 8"/>

          <!-- Mảng xé giấy đỏ son trung tâm — FRAME 0 IMPACT NGAY t=0.0s -->
          <g id="s1-hero-rip" filter="url(#s1-sh)">
            <polygon points="34,54 190,42 360,56 540,40 730,54 926,44 912,268 745,256 560,272 340,258 145,270 48,255"
                     fill="#DC2626" stroke="#FAF6EC" stroke-width="4"/>
            <rect x="400" y="22" width="160" height="36" fill="#E3C48A" opacity="0.92" transform="rotate(-2 480 40)"/>
            <text x="480" y="156" text-anchor="middle" fill="#FAF6EC" font-size="94" font-weight="900" letter-spacing="-2">5 NGÀY ĐÊM</text>
            <text x="480" y="226" text-anchor="middle" fill="#FACC15" font-size="38" font-weight="900" letter-spacing="4">TẾT KỶ DẬU · 1789</text>
            ${pinSvg(96, 98, 12)}
            ${pinSvg(864, 98, 12)}
          </g>

          <!-- Đối trọng sử liệu: Con dấu 29 VẠN QUÂN THANH -->
          <g id="s1-vs-stamp" filter="url(#s1-sh)">
            <polygon points="72,334 888,324 876,472 84,482" fill="#EFE7D6" stroke="#1C1714" stroke-width="4"/>
            <rect x="104" y="352" width="244" height="100" fill="#1E3A8A"/>
            <text x="226" y="400" text-anchor="middle" fill="#FAF6EC" font-size="40" font-weight="900">29 VẠN</text>
            <text x="226" y="440" text-anchor="middle" fill="#FACC15" font-size="30" font-weight="800">SỬ CŨ CHÉP</text>
            <text x="614" y="398" text-anchor="middle" fill="#1C1714" font-size="36" font-weight="900">QUÂN NHÀ THANH</text>
            <text x="614" y="444" text-anchor="middle" fill="#B91C1C" font-size="30" font-weight="800">TAN RÃ TẠI THĂNG LONG</text>
          </g>

          <!-- Phá định kiến: CHỈ NHỜ KHÍ THẾ? + nét gạch chéo đỏ -->
          <g id="s1-myth-box">
            <rect x="120" y="534" width="720" height="106" fill="#2A231E" stroke="#E7DEC8" stroke-width="3" stroke-dasharray="10 8"/>
            <text x="480" y="600" text-anchor="middle" fill="#E7DEC8" font-size="38" font-weight="800">CHỈ NHỜ TINH THẦN QUẢ CẢM?</text>
            <line id="s1-myth-slash" x1="100" y1="628" x2="860" y2="544" stroke="#EF4444" stroke-width="11" stroke-linecap="round" stroke-dasharray="780" stroke-dashoffset="780"/>
          </g>

          <!-- Mảng băng keo vàng đồng bật nảy: CỖ MÁY HẬU CẦN -->
          <g id="s1-engine-banner" opacity="0" filter="url(#s1-sh)">
            <polygon points="64,698 906,686 894,854 74,864" fill="#FACC15" stroke="#1C1714" stroke-width="5"/>
            <text x="480" y="766" text-anchor="middle" fill="#1C1714" font-size="46" font-weight="900">CỖ MÁY HẬU CẦN ĐÁNG GỜM</text>
            <text x="480" y="824" text-anchor="middle" fill="#92400E" font-size="34" font-weight="900">HẬU CẦN · TỐC ĐỘ · 1789</text>
          </g>
        </svg>

        <div class="footer-strip" style="background: #2A231E; border-color: #FACC15;">
          <span class="footer-label" style="color: #FAF6EC;">Giải phẫu bản chất chiến dịch</span>
          <span class="footer-stamp" style="color: #FACC15;">QUANG TRUNG · 1789</span>
        </div>
      </div>
    </div>

    <!-- ========================================================================= -->
    <!-- CẢNH 2: ĐIỂM MÙ KHỞI ĐẦU — BƯỚC LÙI TAM ĐIỆP – BIỆN SƠN                  -->
    <!-- ========================================================================= -->
    <div ${sceneAttr("s2")}>
      <div class="scene-frame" id="s2w">
        <div class="meta-top">
          <span>02 / 09 · ĐIỂM MÙ CHIẾN LƯỢC</span>
          <span>CUỐI NĂM 1788</span>
        </div>
        <div class="meta-rule"></div>

        <div class="scene-head">
          <div class="tape-tag tape-indigo">MẮT XÍCH 0 · TRƯỚC TRẬN 2 THÁNG</div>
          <div class="headline">LÙI VỀ TAM ĐIỆP ĐỂ KÉO GIÃN ĐỊCH</div>
        </div>

        <svg class="mech-stage" id="s2-svg" viewBox="0 0 960 920" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <filter id="p-sh" x="-8%" y="-8%" width="120%" height="120%">
              <feDropShadow dx="5" dy="8" stdDeviation="6" flood-color="#1C1714" flood-opacity="0.22"/>
            </filter>
          </defs>

          <!-- Bản đồ cắt dán Bắc – Trung Bộ (tờ giấy xé viền) -->
          <polygon points="40,26 916,18 930,886 28,896" fill="#FAF6EC" stroke="#1C1714" stroke-width="4" filter="url(#p-sh)"/>
          <rect x="420" y="6" width="140" height="32" fill="#E3C48A" stroke="#1C1714" stroke-width="2" transform="rotate(1.5 490 22)"/>

          <!-- Đường biên địa hình trừu tượng Bắc - Trung -->
          <path d="M 150 90 C 260 150, 310 280, 290 420 C 275 560, 340 690, 440 840" fill="none" stroke="rgba(30,58,138,0.18)" stroke-width="18" stroke-linecap="round"/>
          <path d="M 760 95 C 790 250, 740 420, 680 570 C 620 710, 650 800, 700 860" fill="none" stroke="rgba(30,58,138,0.12)" stroke-width="14" stroke-dasharray="14 10"/>

          <!-- Điểm Bắc: Thăng Long (Quân Thanh tràn xuống) -->
          <g id="s2-thanglong">
            <polygon points="84,82 544,76 538,208 90,214" fill="#DCE6F7" stroke="#1E3A8A" stroke-width="3.5" filter="url(#p-sh)"/>
            <text x="314" y="138" text-anchor="middle" fill="#1E3A8A" font-size="36" font-weight="900">THĂNG LONG</text>
            <text x="314" y="184" text-anchor="middle" fill="#1C1714" font-size="29" font-weight="800">QUÂN THANH TRÀN XUỐNG</text>
            ${pinSvg(114, 108, 11)}
          </g>

          <!-- Sợi dây tiếp tế quân Thanh bị kéo giãn dài -->
          <g id="s2-supply-group">
            <path id="s2-qing-arrow" d="M 314 214 C 314 340, 290 430, 310 530" fill="none" stroke="#1E3A8A" stroke-width="10" stroke-dasharray="360" stroke-dashoffset="360"/>
            <polygon id="s2-qing-head" points="310,552 292,516 328,516" fill="#1E3A8A" opacity="0"/>
            <path id="s2-supply-line" d="M 650 144 C 760 250, 760 410, 680 560" fill="none" stroke="#B91C1C" stroke-width="6" stroke-dasharray="14 12" stroke-dashoffset="520"/>
          </g>

          <!-- Nhãn chiến lược Ngô Thì Nhậm -->
          <g id="s2-ntn-card" opacity="0" filter="url(#p-sh)">
            <polygon points="562,244 906,238 900,414 568,420" fill="#F4E0B5" stroke="#1C1714" stroke-width="3.5"/>
            ${pinSvg(734, 248, 10)}
            <text x="734" y="308" text-anchor="middle" fill="#92400E" font-size="30" font-weight="900">KẾ NGÔ THÌ NHẬM</text>
            <text x="734" y="354" text-anchor="middle" fill="#1C1714" font-size="29" font-weight="800">LÙI ĐỂ GIỮ QUÂN</text>
            <text x="734" y="394" text-anchor="middle" fill="#4A3F35" font-size="28" font-weight="700">TRÁNH VA TRỰC DIỆN</text>
          </g>

          <!-- Mũi tên đỏ rút lui chủ động của quân Tây Sơn -->
          <path id="s2-retreat-path" d="M 420 214 C 460 360, 445 480, 445 594" fill="none" stroke="#DC2626" stroke-width="10" stroke-linecap="round" stroke-dasharray="440" stroke-dashoffset="440"/>
          <polygon id="s2-retreat-head" points="445,616 426,578 464,578" fill="#DC2626" opacity="0"/>

          <!-- 2 Chốt ghim đồng Tam Điệp – Biện Sơn -->
          <g id="s2-fort-line" filter="url(#p-sh)">
            <polygon points="74,622 612,614 606,756 80,764" fill="#FDE4DF" stroke="#B91C1C" stroke-width="4"/>
            <text x="344" y="678" text-anchor="middle" fill="#B91C1C" font-size="36" font-weight="900">TAM ĐIỆP – BIỆN SƠN</text>
            <text x="344" y="726" text-anchor="middle" fill="#1C1714" font-size="29" font-weight="800">CHỐT BẢO TOÀN CHỦ LỰC</text>
            ${pinSvg(106, 650, 12)}
            ${pinSvg(580, 646, 12)}
          </g>

          <!-- Nhãn hệ quả: Hậu cần địch bị kéo giãn -->
          <g id="s2-stretch-badge" opacity="0" filter="url(#p-sh)">
            <polygon points="628,582 912,576 906,766 634,772" fill="#B91C1C" stroke="#1C1714" stroke-width="3.5"/>
            <text x="770" y="644" text-anchor="middle" fill="#FACC15" font-size="30" font-weight="900">ĐỊCH BỊ</text>
            <text x="770" y="690" text-anchor="middle" fill="#FAF6EC" font-size="32" font-weight="900">KÉO GIÃN</text>
            <text x="770" y="734" text-anchor="middle" fill="#FAF6EC" font-size="30" font-weight="800">TIẾP TẾ</text>
          </g>

          <!-- Dòng chú thích đáy trong bản đồ -->
          <rect x="80" y="796" width="800" height="64" fill="#E3D7C0" stroke="#1C1714" stroke-width="2.5"/>
          <text x="480" y="839" text-anchor="middle" fill="#1C1714" font-size="30" font-weight="800">BƯỚC LÙI CHỦ ĐỘNG = BỆ PHÓNG PHẢN CÔNG</text>
        </svg>

        <div class="footer-strip">
          <span class="footer-label">Giữ nguyên sinh lực · Kéo giãn hậu cần địch</span>
          <span class="footer-stamp footer-stamp-indigo">TAM ĐIỆP</span>
        </div>
      </div>
    </div>

    <!-- ========================================================================= -->
    <!-- CẢNH 3: BĂNG CHUYỀN SINH HỌC "3 NGƯỜI 1 VÕNG" (350 CÂY SỐ / 5 NGÀY)       -->
    <!-- ========================================================================= -->
    <div ${sceneAttr("s3")}>
      <div class="scene-frame" id="s3w">
        <div class="meta-top">
          <span>03 / 09 · CƠ CHẾ HẬU CẦN 01</span>
          <span>PHÚ XUÂN → NGHỆ AN</span>
        </div>
        <div class="meta-rule"></div>

        <div class="scene-head">
          <div class="tape-tag tape-crimson">BĂNG CHUYỀN KHÔNG NGỦ</div>
          <div class="headline">3 NGƯỜI 1 VÕNG: 350 CÂY SỐ · 5 NGÀY</div>
        </div>

        <svg class="mech-stage" id="s3-svg" viewBox="0 0 960 920" xmlns="http://www.w3.org/2000/svg">
          <!-- Khung trên: So sánh hành quân 350 cây số -->
          <polygon points="24,18 936,12 930,226 30,232" fill="#FAF6EC" stroke="#1C1714" stroke-width="4" filter="url(#p-sh)"/>
          <text x="480" y="66" text-anchor="middle" fill="#1E3A8A" font-size="32" font-weight="900">PHÚ XUÂN → NGHỆ AN · 350 CÂY SỐ</text>

          <!-- Thanh so sánh kiểu cũ: Nửa tháng · Kiệt sức -->
          <g id="s3-old-bar">
            <rect x="54" y="86" width="400" height="114" fill="#E3D7C0" stroke="#4A3F35" stroke-width="3"/>
            <text x="254" y="134" text-anchor="middle" fill="#4A3F35" font-size="30" font-weight="900">HÀNH QUÂN CŨ</text>
            <text x="254" y="178" text-anchor="middle" fill="#B91C1C" font-size="30" font-weight="800">NỬA THÁNG · KIỆT SỨC</text>
            <line id="s3-old-slash" x1="66" y1="192" x2="442" y2="94" stroke="#DC2626" stroke-width="8" stroke-linecap="round" stroke-dasharray="400" stroke-dashoffset="400"/>
          </g>

          <!-- Thanh so sánh kiểu Quang Trung: 5 ngày · Sung sức -->
          <g id="s3-new-bar" opacity="0">
            <rect x="496" y="86" width="410" height="114" fill="#D9F2E1" stroke="#166534" stroke-width="4"/>
            <text x="701" y="134" text-anchor="middle" fill="#166534" font-size="32" font-weight="900">QUANG TRUNG</text>
            <text x="701" y="178" text-anchor="middle" fill="#1C1714" font-size="32" font-weight="900">5 NGÀY · SUNG SỨC</text>
          </g>

          <!-- Bảng cơ học trung tâm: Vòng xoay đổi ca 3 NGƯỜI 1 VÕNG -->
          <polygon points="24,256 936,250 932,896 28,902" fill="#FAF6EC" stroke="#1C1714" stroke-width="4" filter="url(#p-sh)"/>
          ${pinSvg(60, 286, 11)}
          ${pinSvg(900, 282, 11)}

          <!-- Đĩa Ngày / Đêm phía sau xoay quanh đúng tâm tuyệt đối (480, 574) -->
          <g id="s3-daynight">
            <circle cx="480" cy="574" r="214" fill="none" stroke="rgba(28,23,20,0.14)" stroke-width="3" stroke-dasharray="12 10"/>
            <!-- Nửa ngày (Vàng đồng) trên -->
            <path d="M 284 574 A 196 196 0 0 1 676 574" fill="none" stroke="#D97706" stroke-width="14" stroke-linecap="round"/>
            <!-- Nửa đêm (Xanh chàm) dưới -->
            <path d="M 676 574 A 196 196 0 0 1 284 574" fill="none" stroke="#1E3A8A" stroke-width="14" stroke-linecap="round"/>
            <!-- Biểu tượng Mặt Trời -->
            <circle cx="480" cy="378" r="22" fill="#FACC15" stroke="#1C1714" stroke-width="3"/>
            <!-- Biểu tượng Mặt Trăng -->
            <circle cx="480" cy="770" r="20" fill="#1E3A8A" stroke="#FAF6EC" stroke-width="3"/>
            <circle cx="488" cy="765" r="14" fill="#FAF6EC"/>
          </g>

          <!-- Nhãn ngày / đêm đứng yên 2 bên trái phải cách vòng xoay >= 64px -->
          <rect x="44" y="542" width="154" height="64" fill="#F4E0B5" stroke="#92400E" stroke-width="2.5"/>
          <text x="121" y="585" text-anchor="middle" fill="#92400E" font-size="28" font-weight="900">CA NGÀY</text>
          <rect x="762" y="542" width="154" height="64" fill="#DCE6F7" stroke="#1E3A8A" stroke-width="2.5"/>
          <text x="839" y="585" text-anchor="middle" fill="#1E3A8A" font-size="28" font-weight="900">CA ĐÊM</text>

          <!-- Cơ cấu vòng xoay 3 hình nhân + chiếc võng vẽ trực tiếp quanh tâm (480, 574) -->
          <g id="s3-cycle-wheel">
            <circle cx="480" cy="574" r="144" fill="#EFE7D6" stroke="#B91C1C" stroke-width="5" stroke-dasharray="16 10"/>

            <!-- Võng giữa tâm -->
            <path d="M 382 566 Q 480 622 578 566" fill="#FDE4DF" stroke="#B91C1C" stroke-width="6"/>
            <line x1="364" y1="548" x2="596" y2="548" stroke="#1C1714" stroke-width="7" stroke-linecap="round"/>

            <!-- Người 1 (Khiêng trước - Đỏ son) -->
            <g>
              <circle cx="378" cy="514" r="26" fill="#DC2626" stroke="#1C1714" stroke-width="3.5"/>
              <text x="378" y="525" text-anchor="middle" fill="#FAF6EC" font-size="32" font-weight="900">1</text>
            </g>

            <!-- Người 2 (Khiêng sau - Đỏ son) -->
            <g>
              <circle cx="582" cy="514" r="26" fill="#DC2626" stroke="#1C1714" stroke-width="3.5"/>
              <text x="582" y="525" text-anchor="middle" fill="#FAF6EC" font-size="32" font-weight="900">2</text>
            </g>

            <!-- Người 3 (Nằm võng ăn ngủ - Xanh rừng) -->
            <g>
              <circle cx="480" cy="642" r="28" fill="#166534" stroke="#1C1714" stroke-width="3.5"/>
              <text x="480" y="653" text-anchor="middle" fill="#FAF6EC" font-size="32" font-weight="900">3</text>
            </g>
          </g>

          <!-- Chú giải 2 vai trò trên/dưới sạch sẽ, không tràn khung và không chồng vòng xoay -->
          <g id="s3-role-top">
            <rect x="86" y="274" width="788" height="60" fill="#1C1714"/>
            <text x="480" y="314" text-anchor="middle" fill="#FACC15" font-size="29" font-weight="900">2 NGƯỜI KHIÊNG CHẠY · 1 NGƯỜI NẰM VÕNG</text>
          </g>

          <g id="s3-role-bottom">
            <rect x="86" y="818" width="788" height="62" fill="#B91C1C"/>
            <text x="480" y="860" text-anchor="middle" fill="#FAF6EC" font-size="30" font-weight="900">ĐỔI CA LIÊN TỤC · TRIỆT TIÊU GIỜ NGỦ CHẾT</text>
          </g>
        </svg>

        <div class="footer-strip">
          <span class="footer-label">Luân phiên ca ngày đêm không dừng nghỉ</span>
          <span class="footer-stamp">3 NGƯỜI 1 VÕNG</span>
        </div>
      </div>
    </div>

    <!-- ========================================================================= -->
    <!-- CẢNH 4: ĐÊM 30 TẾT — CÚ CẮT MÙ TÌNH BÁO TẠI GIÁN KHẨU                    -->
    <!-- ========================================================================= -->
    <div ${sceneAttr("s4")}>
      <div class="scene-frame" id="s4w">
        <div class="meta-top">
          <span>04 / 09 · CƠ CHẾ TÌNH BÁO 02</span>
          <span>ĐÊM 30 TẾT · GIÁN KHẨU</span>
        </div>
        <div class="meta-rule"></div>

        <div class="scene-head">
          <div class="tape-tag tape-crimson">BẤT ĐỐI XỨNG THỜI GIAN</div>
          <div class="headline">ĂN TẾT SỚM · CẮT ĐỨT MẮT TÌNH BÁO</div>
        </div>

        <svg class="mech-stage" id="s4-svg" viewBox="0 0 960 920" xmlns="http://www.w3.org/2000/svg">
          <!-- Tầng trên: Thăng Long — Tôn Sĩ Nghị định mồng 6 mới xuất quân -->
          <g id="s4-north" filter="url(#p-sh)">
            <polygon points="34,20 926,14 918,342 40,348" fill="#DCE6F7" stroke="#1E3A8A" stroke-width="4"/>
            ${pinSvg(68, 52, 11)}
            <text x="116" y="76" fill="#1E3A8A" font-size="32" font-weight="900">THĂNG LONG · TÔN SĨ NGHỊ</text>
            <text x="116" y="122" fill="#1C1714" font-size="29" font-weight="700">TIN ĐỐI THỦ CHƯA THỂ RA BẮC</text>

            <!-- Tờ lịch xanh chàm: Mồng 6 xuất quân -->
            <g id="s4-cal-m6">
              <rect x="86" y="156" width="380" height="154" fill="#FAF6EC" stroke="#1E3A8A" stroke-width="3.5"/>
              <rect x="86" y="156" width="380" height="48" fill="#1E3A8A"/>
              <text x="276" y="191" text-anchor="middle" fill="#FAF6EC" font-size="30" font-weight="900">LỊCH DỰ KIẾN ĐỊCH</text>
              <text x="276" y="254" text-anchor="middle" fill="#1E3A8A" font-size="42" font-weight="900">MỒNG 6</text>
              <text x="276" y="294" text-anchor="middle" fill="#4A3F35" font-size="30" font-weight="800">MỚI XUẤT QUÂN</text>
            </g>

            <!-- Radar tình báo phía phải (sẽ tắt khi cắt dây) -->
            <g id="s4-radar">
              <rect x="526" y="156" width="352" height="154" fill="#1C1714" stroke="#1E3A8A" stroke-width="3.5"/>
              <text x="702" y="218" text-anchor="middle" fill="#FACC15" font-size="30" font-weight="900">TIN BÁO BIÊN ẢI</text>
              <text id="s4-radar-status" x="702" y="274" text-anchor="middle" fill="#FAF6EC" font-size="30" font-weight="800">ĐANG CHỜ BÁO VỀ</text>
            </g>
          </g>

          <!-- Đường dây tình báo nối từ Gián Khẩu (dưới) lên Thăng Long (trên) -->
          <g id="s4-wire-group">
            <line id="s4-intel-wire" x1="480" y1="548" x2="480" y2="346" stroke="#1E3A8A" stroke-width="9" stroke-dasharray="16 10"/>
            <!-- Nhát cắt kéo đồ họa ở giữa (y=446) -->
            <line id="s4-scissor-cut" x1="250" y1="446" x2="710" y2="446" stroke="#DC2626" stroke-width="11" stroke-linecap="round" stroke-dasharray="480" stroke-dashoffset="480"/>
            <g id="s4-cut-stamp" opacity="0" filter="url(#p-sh)">
              <rect x="256" y="400" width="448" height="92" fill="#B91C1C" stroke="#FAF6EC" stroke-width="4"/>
              <text x="480" y="458" text-anchor="middle" fill="#FAF6EC" font-size="38" font-weight="900">CẮT SẠCH TÌNH BÁO</text>
            </g>
          </g>

          <!-- Tầng dưới: Đêm 30 Tết — Quang Trung vượt Gián Khẩu bắt sống tiền tiêu (hiện đồng bộ, không rỗng khung) -->
          <g id="s4-south" opacity="0" filter="url(#p-sh)">
            <polygon points="34,552 926,546 920,896 40,902" fill="#FDE4DF" stroke="#B91C1C" stroke-width="4"/>
            ${pinSvg(890, 580, 11)}

            <!-- Tờ lịch đỏ xé giật: ĐÊM 30 TẾT -->
            <g id="s4-cal-30">
              <rect x="74" y="592" width="356" height="262" fill="#FAF6EC" stroke="#B91C1C" stroke-width="4"/>
              <rect x="74" y="592" width="356" height="54" fill="#DC2626"/>
              <text x="252" y="630" text-anchor="middle" fill="#FAF6EC" font-size="28" font-weight="900">QUANG TRUNG</text>
              <text x="252" y="718" text-anchor="middle" fill="#B91C1C" font-size="56" font-weight="900">ĐÊM 30</text>
              <text x="252" y="772" text-anchor="middle" fill="#1C1714" font-size="32" font-weight="900">ĂN TẾT SỚM</text>
              <text x="252" y="822" text-anchor="middle" fill="#4A3F35" font-size="28" font-weight="800">VƯỢT SÔNG NGAY</text>
            </g>

            <!-- Đồn tiền tiêu Gián Khẩu bị bắt sống -->
            <g id="s4-giankhau" opacity="0">
              <polygon points="468,600 886,594 880,854 474,860" fill="#1C1714" stroke="#B91C1C" stroke-width="4"/>
              <text x="676" y="662" text-anchor="middle" fill="#FACC15" font-size="34" font-weight="900">ĐỒN GIÁN KHẨU</text>
              <text x="676" y="718" text-anchor="middle" fill="#FAF6EC" font-size="32" font-weight="800">BẮT SỐNG TIỀN TIÊU</text>
              <rect x="514" y="756" width="324" height="68" fill="#DC2626"/>
              <text x="676" y="801" text-anchor="middle" fill="#FAF6EC" font-size="30" font-weight="900">KHÔNG LỌT 1 TIN</text>
            </g>
          </g>
        </svg>

        <div class="footer-strip">
          <span class="footer-label">Khóa mù thông tin trước giờ tổng tấn công</span>
          <span class="footer-stamp">ĐÊM 30 TẾT</span>
        </div>
      </div>
    </div>

    <!-- ========================================================================= -->
    <!-- CẢNH 5: ĐÊM MỒNG 3 HÀ HỒI — HẬU CẦN KHÔNG TỐN MỘT MŨI TÊN                 -->
    <!-- ========================================================================= -->
    <div ${sceneAttr("s5")}>
      <div class="scene-frame" id="s5w">
        <div class="meta-top">
          <span>05 / 09 · CƠ CHẾ TÂM LÝ &amp; HẬU CẦN 03</span>
          <span>ĐÊM MỒNG 3 · HÀ HỒI</span>
        </div>
        <div class="meta-rule"></div>

        <div class="scene-head">
          <div class="tape-tag tape-success">LẤY LƯƠNG ĐỊCH NUÔI QUÂN TA</div>
          <div class="headline">VÂY HÀ HỒI · THU KHO KHÔNG ĐỔ MÁU</div>
        </div>

        <svg class="mech-stage" id="s5-svg" viewBox="0 0 960 920" xmlns="http://www.w3.org/2000/svg">
          <!-- Mặt bằng tác chiến cắt giấy -->
          <polygon points="28,16 932,12 928,582 32,588" fill="#FAF6EC" stroke="#1C1714" stroke-width="4" filter="url(#p-sh)"/>

          <!-- Sóng âm loa gọi hàng 4 phía (đồng tâm quanh tâm 480, 300) -->
          <g id="s5-waves" fill="none" stroke="#D97706" stroke-width="4.5" opacity="0">
            <circle cx="480" cy="300" r="145" stroke-dasharray="14 10"/>
            <circle cx="480" cy="300" r="200" stroke-dasharray="18 12"/>
            <circle cx="480" cy="300" r="252" stroke-dasharray="22 14"/>
          </g>

          <!-- 4 Mũi tên đỏ siết kín từ 4 góc -->
          <g id="s5-arr-tl">
            <line x1="90" y1="68" x2="310" y2="196" stroke="#DC2626" stroke-width="11" stroke-linecap="round"/>
            <polygon points="326,205 288,204 304,174" fill="#DC2626"/>
            <rect x="52" y="34" width="186" height="48" fill="#F4E0B5" stroke="#1C1714" stroke-width="2.5"/>
            <text x="145" y="68" text-anchor="middle" fill="#92400E" font-size="28" font-weight="900">LOA BẮC</text>
          </g>
          <g id="s5-arr-tr">
            <line x1="870" y1="68" x2="650" y2="196" stroke="#DC2626" stroke-width="11" stroke-linecap="round"/>
            <polygon points="634,205 656,174 672,204" fill="#DC2626"/>
            <rect x="722" y="34" width="186" height="48" fill="#F4E0B5" stroke="#1C1714" stroke-width="2.5"/>
            <text x="815" y="68" text-anchor="middle" fill="#92400E" font-size="28" font-weight="900">LOA ĐÔNG</text>
          </g>
          <g id="s5-arr-bl">
            <line x1="90" y1="532" x2="310" y2="404" stroke="#DC2626" stroke-width="11" stroke-linecap="round"/>
            <polygon points="326,395 304,426 288,396" fill="#DC2626"/>
            <rect x="52" y="514" width="186" height="48" fill="#F4E0B5" stroke="#1C1714" stroke-width="2.5"/>
            <text x="145" y="548" text-anchor="middle" fill="#92400E" font-size="28" font-weight="900">LOA TÂY</text>
          </g>
          <g id="s5-arr-br">
            <line x1="870" y1="532" x2="650" y2="404" stroke="#DC2626" stroke-width="11" stroke-linecap="round"/>
            <polygon points="634,395 672,396 656,426" fill="#DC2626"/>
            <rect x="722" y="514" width="186" height="48" fill="#F4E0B5" stroke="#1C1714" stroke-width="2.5"/>
            <text x="815" y="548" text-anchor="middle" fill="#92400E" font-size="28" font-weight="900">LOA NAM</text>
          </g>

          <!-- Pháo đài Hà Hồi trung tâm -->
          <g id="s5-fort" filter="url(#p-sh)">
            <polygon points="336,204 624,204 644,396 316,396" fill="#DCE6F7" stroke="#1E3A8A" stroke-width="4.5"/>
            <text x="480" y="276" text-anchor="middle" fill="#1E3A8A" font-size="40" font-weight="900">ĐỒN HÀ HỒI</text>
            <!-- Lá cờ địch hạ gập xuống -->
            <g id="s5-enemy-flag">
              <line x1="472" y1="368" x2="472" y2="310" stroke="#1C1714" stroke-width="6"/>
              <polygon points="475,312 542,326 475,342" fill="#1E3A8A"/>
            </g>
          </g>

          <!-- Con dấu 0 MŨI TÊN dập nổi góc giữa dưới -->
          <g id="s5-zero-stamp" opacity="0" filter="url(#p-sh)">
            <rect x="230" y="420" width="500" height="74" fill="#166534" stroke="#FAF6EC" stroke-width="4"/>
            <text x="480" y="469" text-anchor="middle" fill="#FAF6EC" font-size="34" font-weight="900">0 MŨI TÊN · ĐẦU HÀNG</text>
          </g>

          <!-- Khu vực dưới: Thu trọn kho lương thảo & khí giới -->
          <g id="s5-loot-tray" opacity="0" filter="url(#p-sh)">
            <polygon points="28,618 932,612 926,896 34,902" fill="#F4E0B5" stroke="#1C1714" stroke-width="4"/>
            <text x="480" y="676" text-anchor="middle" fill="#92400E" font-size="32" font-weight="900">THU TRỌN TIẾP TẾ CỬA NGÕ KINH THÀNH</text>

            <!-- 2 Hòm tiếp tế lớn tách biệt hoàn toàn -->
            <g id="s5-crate-1">
              <rect x="64" y="712" width="396" height="148" fill="#DC2626" stroke="#1C1714" stroke-width="3.5"/>
              <text x="262" y="776" text-anchor="middle" fill="#FACC15" font-size="34" font-weight="900">KHO LƯƠNG THẢO</text>
              <text x="262" y="828" text-anchor="middle" fill="#FAF6EC" font-size="28" font-weight="800">NẠP SỨC TRƯỚC TRẬN</text>
            </g>
            <g id="s5-crate-2">
              <rect x="500" y="712" width="396" height="148" fill="#1C1714" stroke="#B91C1C" stroke-width="3.5"/>
              <text x="698" y="776" text-anchor="middle" fill="#FACC15" font-size="34" font-weight="900">KHÍ GIỚI NGUYÊN VẸN</text>
              <text x="698" y="828" text-anchor="middle" fill="#FAF6EC" font-size="28" font-weight="800">TIẾP TẾ CHO TÂY SƠN</text>
            </g>
          </g>
        </svg>

        <div class="footer-strip">
          <span class="footer-label">Đánh tâm lý · Không hao tổn một mũi tên</span>
          <span class="footer-stamp footer-stamp-success">ĐÊM MỒNG 3</span>
        </div>
      </div>
    </div>

    <!-- ========================================================================= -->
    <!-- CẢNH 6: RẠNG SÁNG MỒNG 5 NGỌC HỒI — KHIÊN MỘC BẢN RƠM ƯỚT (BREAKTHROUGH)  -->
    <!-- ========================================================================= -->
    <div ${sceneAttr("s6")}>
      <div class="scene-frame" id="s6w">
        <div class="meta-top">
          <span>06 / 09 · CƠ CHẾ VẬT LÝ 04</span>
          <span>RẠNG SÁNG MỒNG 5 · NGỌC HỒI</span>
        </div>
        <div class="meta-rule"></div>

        <div class="scene-head">
          <div class="tape-tag tape-crimson">MẶT CẮT PHÁ HỎA LỰC TẦM XA</div>
          <div class="headline">VÁN GỖ RƠM ƯỚT KHẮC CHẾ ĐẠI BÁC</div>
        </div>

        <svg class="mech-stage" id="s6-svg" viewBox="0 0 960 920" xmlns="http://www.w3.org/2000/svg">
          <!-- Bảng mặt cắt kỹ thuật cắt dán -->
          <polygon points="24,18 936,12 930,896 30,902" fill="#FAF6EC" stroke="#1C1714" stroke-width="4" filter="url(#p-sh)"/>
          ${pinSvg(58, 48, 11)}
          ${pinSvg(902, 46, 11)}

          <!-- Tiêu đề 3 vùng trên cùng (tách cột hoàn toàn) -->
          <rect x="46" y="72" width="262" height="54" fill="#1E3A8A"/>
          <text x="177" y="109" text-anchor="middle" fill="#FAF6EC" font-size="28" font-weight="900">ĐỒN NGỌC HỒI</text>

          <rect x="348" y="72" width="268" height="54" fill="#166534"/>
          <text x="482" y="109" text-anchor="middle" fill="#FAF6EC" font-size="28" font-weight="900">VÁN + RƠM ƯỚT</text>

          <rect x="652" y="72" width="262" height="54" fill="#B91C1C"/>
          <text x="783" y="109" text-anchor="middle" fill="#FAF6EC" font-size="28" font-weight="900">CẬN CHIẾN</text>

          <!-- Vùng trái: Lũy đất Ngọc Hồi + 2 Nòng đại bác & ống phun lửa -->
          <g id="s6-fortress">
            <polygon points="46,164 252,190 278,610 46,610" fill="#4A3F35" stroke="#1C1714" stroke-width="4"/>
            <!-- Nòng đại bác 1 -->
            <rect x="170" y="246" width="128" height="38" rx="6" fill="#1C1714"/>
            <!-- Nòng đại bác 2 -->
            <rect x="170" y="426" width="128" height="38" rx="6" fill="#1C1714"/>
            <!-- Chông sắt dưới chân lũy -->
            <polygon points="278,610 296,574 314,610" fill="#1C1714"/>
            <polygon points="314,610 332,574 350,610" fill="#1C1714"/>
          </g>

          <!-- Loạt tia lửa & ống phun lửa bắn từ trái sang giữa -->
          <g id="s6-fire-bolts" opacity="0">
            <line x1="302" y1="265" x2="432" y2="265" stroke="#DC2626" stroke-width="14" stroke-linecap="round"/>
            <line x1="306" y1="265" x2="412" y2="265" stroke="#FACC15" stroke-width="6" stroke-linecap="round"/>
            <line x1="302" y1="445" x2="432" y2="445" stroke="#DC2626" stroke-width="14" stroke-linecap="round"/>
            <line x1="306" y1="445" x2="412" y2="445" stroke="#FACC15" stroke-width="6" stroke-linecap="round"/>
          </g>

          <!-- Cụm Khiên 3 Tấm Ván Gỗ + Lớp Rơm Dấp Nước (CƠ CHẾ SỐNG TRUNG TÂM) -->
          <g id="s6-shield-rig" opacity="0" filter="url(#p-sh)">
            <!-- Lớp rơm dấp nước ngoài (Xanh + Giọt nước chàm) -->
            <rect x="438" y="182" width="42" height="418" fill="#166534" stroke="#1C1714" stroke-width="3.5"/>
            <circle cx="458" cy="230" r="8" fill="#60A5FA"/>
            <circle cx="458" cy="316" r="8" fill="#60A5FA"/>
            <circle cx="458" cy="402" r="8" fill="#60A5FA"/>
            <circle cx="458" cy="488" r="8" fill="#60A5FA"/>
            <circle cx="458" cy="560" r="8" fill="#60A5FA"/>

            <!-- 3 Tấm ván gỗ ghép dày -->
            <rect x="480" y="182" width="64" height="136" fill="#B45309" stroke="#1C1714" stroke-width="3.5"/>
            <rect x="480" y="322" width="64" height="136" fill="#D97706" stroke="#1C1714" stroke-width="3.5"/>
            <rect x="480" y="462" width="64" height="138" fill="#B45309" stroke="#1C1714" stroke-width="3.5"/>

            <!-- Chốt giằng ván -->
            <rect x="544" y="236" width="20" height="310" fill="#1C1714"/>
          </g>

          <!-- Đám hơi nước bùng tắt lửa khi chạm rơm ướt -->
          <g id="s6-steam" opacity="0">
            <circle cx="412" cy="265" r="28" fill="#DCE6F7" stroke="#1E3A8A" stroke-width="3"/>
            <circle cx="394" cy="240" r="20" fill="#FAF6EC" stroke="#1E3A8A" stroke-width="2.5"/>
            <circle cx="412" cy="445" r="28" fill="#DCE6F7" stroke="#1E3A8A" stroke-width="3"/>
            <circle cx="394" cy="420" r="20" fill="#FAF6EC" stroke="#1E3A8A" stroke-width="2.5"/>
          </g>

          <!-- Vùng phải: Đòn cận chiến đoản đao áp sát -->
          <g id="s6-blade-group" opacity="0" filter="url(#p-sh)">
            <polygon points="642,216 914,210 908,420 648,426" fill="#FDE4DF" stroke="#B91C1C" stroke-width="4"/>
            <text x="778" y="276" text-anchor="middle" fill="#B91C1C" font-size="32" font-weight="900">ÁP SÁT CHÂN LŨY</text>
            <text x="778" y="328" text-anchor="middle" fill="#1C1714" font-size="30" font-weight="900">VỨT VÁN · RÚT</text>
            <text x="778" y="378" text-anchor="middle" fill="#B91C1C" font-size="34" font-weight="900">ĐOẢN ĐAO</text>

            <!-- Mũi tên cận chiến phóng sang trái -->
            <line x1="880" y1="504" x2="624" y2="504" stroke="#DC2626" stroke-width="14" stroke-linecap="round"/>
            <polygon points="602,504 646,480 646,528" fill="#DC2626"/>
          </g>

          <!-- Gạch chéo khóa cứng pháo binh địch -->
          <g id="s6-cannon-x" opacity="0">
            <line x1="156" y1="216" x2="310" y2="494" stroke="#DC2626" stroke-width="12" stroke-linecap="round"/>
            <line x1="310" y1="216" x2="156" y2="494" stroke="#DC2626" stroke-width="12" stroke-linecap="round"/>
          </g>

          <!-- Bảng phân giải 2 bước đáy sơ đồ (tách biệt rõ ràng) -->
          <rect x="46" y="652" width="420" height="214" fill="#D9F2E1" stroke="#166534" stroke-width="3.5"/>
          <text x="256" y="714" text-anchor="middle" fill="#166534" font-size="32" font-weight="900">1. NƯỚC TRONG RƠM</text>
          <text x="256" y="766" text-anchor="middle" fill="#1C1714" font-size="30" font-weight="800">DẬP TẮT LỬA</text>
          <text x="256" y="814" text-anchor="middle" fill="#1C1714" font-size="30" font-weight="800">CẢN ĐẠN NHỎ</text>

          <g id="s6-paralyze-box" opacity="0">
            <rect x="494" y="652" width="420" height="214" fill="#B91C1C" stroke="#1C1714" stroke-width="4"/>
            <text x="704" y="714" text-anchor="middle" fill="#FACC15" font-size="32" font-weight="900">2. ĐÁNH GIÁP LÁ CÀ</text>
            <text x="704" y="772" text-anchor="middle" fill="#FAF6EC" font-size="34" font-weight="900">PHÁO BINH ĐỊCH</text>
            <text x="704" y="822" text-anchor="middle" fill="#FAF6EC" font-size="34" font-weight="900">TÊ LIỆT HOÀN TOÀN</text>
          </g>
        </svg>

        <div class="footer-strip">
          <span class="footer-label">3 tấm ván gỗ phủ rơm dấp nước</span>
          <span class="footer-stamp">NGỌC HỒI</span>
        </div>
      </div>
    </div>

    <!-- ========================================================================= -->
    <!-- CẢNH 7: BÀN CỜ 5 GỌNG KÌM ĐỒNG BỘ & ĐÒN LỬA ĐỐNG ĐA                       -->
    <!-- ========================================================================= -->
    <div ${sceneAttr("s7")}>
      <div class="scene-frame" id="s7w">
        <div class="meta-top">
          <span>07 / 09 · BÀN CỜ 5 ĐẠO QUÂN</span>
          <span>RẠNG SÁNG MỒNG 5 TẾT</span>
        </div>
        <div class="meta-rule"></div>

        <div class="scene-head">
          <div class="tape-tag tape-crimson">TÁC CHIẾN MẠNG LƯỚI ĐỒNG BỘ</div>
          <div class="headline">5 GỌNG KÌM KHÓA CHẶT THĂNG LONG</div>
        </div>

        <svg class="mech-stage" id="s7-svg" viewBox="0 0 960 920" xmlns="http://www.w3.org/2000/svg">
          <!-- Tấm bản đồ cắt dán trung tâm -->
          <polygon points="24,18 936,14 930,896 30,902" fill="#FAF6EC" stroke="#1C1714" stroke-width="4" filter="url(#p-sh)"/>

          <!-- Vòng lưới bản đồ quanh Thăng Long (tâm 480, 440) -->
          <circle cx="480" cy="440" r="320" fill="none" stroke="rgba(30,58,138,0.16)" stroke-width="3" stroke-dasharray="14 10"/>
          <circle cx="480" cy="440" r="190" fill="none" stroke="rgba(185,28,28,0.18)" stroke-width="3" stroke-dasharray="10 8"/>

          <!-- 5 Sợi chỉ đỏ phóng tới 5 tọa độ -->
          <path id="s7-line-1" d="M 480 734 L 480 510" fill="none" stroke="#DC2626" stroke-width="9" stroke-dasharray="280" stroke-dashoffset="280"/>
          <path id="s7-line-2" d="M 304 440 L 348 440" fill="none" stroke="#D97706" stroke-width="9" stroke-dasharray="80" stroke-dashoffset="80"/>
          <path id="s7-line-3" d="M 210 660 L 390 520" fill="none" stroke="#B91C1C" stroke-width="7" stroke-dasharray="260" stroke-dashoffset="260"/>
          <path id="s7-line-4" d="M 642 440 L 612 440" fill="none" stroke="#B91C1C" stroke-width="8" stroke-dasharray="80" stroke-dashoffset="80"/>
          <path id="s7-line-5" d="M 480 146 L 480 366" fill="none" stroke="#B91C1C" stroke-width="8" stroke-dasharray="260" stroke-dashoffset="260"/>

          <!-- Tâm bản đồ: THĂNG LONG -->
          <g id="s7-center" filter="url(#p-sh)">
            <rect x="348" y="366" width="264" height="148" fill="#1C1714" stroke="#FACC15" stroke-width="4.5"/>
            <text x="480" y="428" text-anchor="middle" fill="#FACC15" font-size="32" font-weight="900">THĂNG LONG</text>
            <text x="480" y="478" text-anchor="middle" fill="#FAF6EC" font-size="28" font-weight="800">VÂY KÍN 5 HƯỚNG</text>
          </g>

          <!-- MŨI 5 (Bắc): LẠNG GIANG — Khóa đường rút Bắc -->
          <g id="s7-node-5" opacity="0" filter="url(#p-sh)">
            <rect x="274" y="42" width="412" height="104" fill="#DCE6F7" stroke="#1E3A8A" stroke-width="3.5"/>
            <text x="480" y="88" text-anchor="middle" fill="#1E3A8A" font-size="32" font-weight="900">5. LẠNG GIANG</text>
            <text x="480" y="128" text-anchor="middle" fill="#1C1714" font-size="28" font-weight="800">CHẶN ĐƯỜNG RÚT BẮC</text>
            ${pinSvg(302, 68, 10)}
          </g>

          <!-- MŨI 2 (Tây): ĐỐNG ĐA — Đô đốc Long tung hỏa công -->
          <g id="s7-node-2" opacity="0" filter="url(#p-sh)">
            <polygon points="38,316 306,312 302,530 42,534" fill="#F4E0B5" stroke="#D97706" stroke-width="4.5"/>
            <!-- Ngọn lửa cắt dán -->
            <polygon points="172,334 202,380 186,374 194,408 150,408 158,374 142,380" fill="#DC2626"/>
            <text x="172" y="446" text-anchor="middle" fill="#B91C1C" font-size="30" font-weight="900">2. ĐỐNG ĐA</text>
            <text x="172" y="484" text-anchor="middle" fill="#1C1714" font-size="28" font-weight="800">ĐÔ ĐỐC LONG</text>
            <text x="172" y="518" text-anchor="middle" fill="#92400E" font-size="28" font-weight="900">HỎA CÔNG TÂY</text>
          </g>

          <!-- MŨI 4 (Đông): HẢI DƯƠNG — Khóa sườn Đông -->
          <g id="s7-node-4" opacity="0" filter="url(#p-sh)">
            <rect x="646" y="346" width="272" height="176" fill="#EFE7D6" stroke="#1C1714" stroke-width="3.5"/>
            <text x="782" y="406" text-anchor="middle" fill="#B91C1C" font-size="30" font-weight="900">4. HẢI DƯƠNG</text>
            <text x="782" y="454" text-anchor="middle" fill="#1C1714" font-size="28" font-weight="800">KHÓA MẶT ĐÔNG</text>
            <text x="782" y="496" text-anchor="middle" fill="#4A3F35" font-size="28" font-weight="700">ĐƯỜNG THỦY</text>
            ${pinSvg(890, 372, 10)}
          </g>

          <!-- MŨI 3 (Tây Nam): ĐẦM MỰC — Đón lõng -->
          <g id="s7-node-3" opacity="0" filter="url(#p-sh)">
            <rect x="44" y="618" width="284" height="118" fill="#EFE7D6" stroke="#1C1714" stroke-width="3.5"/>
            <text x="186" y="668" text-anchor="middle" fill="#B91C1C" font-size="30" font-weight="900">3. ĐẦM MỰC</text>
            <text x="186" y="710" text-anchor="middle" fill="#1C1714" font-size="28" font-weight="800">PHỤC BỌC HẬU</text>
            ${pinSvg(72, 644, 10)}
          </g>

          <!-- MŨI 1 (Nam): NGỌC HỒI — Quang Trung chủ công -->
          <g id="s7-node-1" opacity="0" filter="url(#p-sh)">
            <rect x="336" y="734" width="584" height="132" fill="#B91C1C" stroke="#1C1714" stroke-width="4"/>
            <text x="628" y="790" text-anchor="middle" fill="#FACC15" font-size="32" font-weight="900">1. NGỌC HỒI · CỬA NAM</text>
            <text x="628" y="838" text-anchor="middle" fill="#FAF6EC" font-size="28" font-weight="800">QUANG TRUNG CHỦ CÔNG CỬA NAM</text>
            ${pinSvg(890, 762, 11)}
          </g>
        </svg>

        <div class="footer-strip">
          <span class="footer-label">Đập cửa Nam · Đốt cửa Tây · Khóa 3 đường rút</span>
          <span class="footer-stamp">5 ĐẠO QUÂN</span>
        </div>
      </div>
    </div>

    <!-- ========================================================================= -->
    <!-- CẢNH 8: TRƯA MỒNG 5 TẾT — CẦU PHAO ĐỨT & VƯỢT HẸN HAI NGÀY                -->
    <!-- ========================================================================= -->
    <div ${sceneAttr("s8")}>
      <div class="scene-frame" id="s8w">
        <div class="meta-top">
          <span>08 / 09 · CAO TRÀO SỤP ĐỔ</span>
          <span>TRƯA MỒNG 5 TẾT KỶ DẬU</span>
        </div>
        <div class="meta-rule"></div>

        <div class="scene-head">
          <div class="tape-tag tape-crimson">SỤP ĐỔ TRONG MỘT BUỔI SÁNG</div>
          <div class="headline">CẦU PHAO ĐỨT · SỚM HẸN 2 NGÀY</div>
        </div>

        <svg class="mech-stage" id="s8-svg" viewBox="0 0 960 920" xmlns="http://www.w3.org/2000/svg">
          <!-- Khung trên: Sông Nhị Hà & Cầu phao cắt giấy gãy đôi -->
          <polygon points="24,18 936,12 930,420 30,426" fill="#FAF6EC" stroke="#1C1714" stroke-width="4" filter="url(#p-sh)"/>
          <text x="480" y="68" text-anchor="middle" fill="#1E3A8A" font-size="34" font-weight="900">SÔNG NHỊ HÀ · TÔN SĨ NGHỊ THÁO CHẠY</text>

          <!-- Dải sông Nhị Hà màu xanh chàm uốn lượn -->
          <path d="M 48 186 Q 260 144 480 186 T 912 186 L 912 316 Q 700 356 480 316 T 48 316 Z" fill="#1E3A8A" opacity="0.9"/>
          <path d="M 80 230 Q 260 202 460 230 T 880 230" fill="none" stroke="rgba(250,246,236,0.35)" stroke-width="4" stroke-dasharray="18 14"/>

          <!-- 2 Nửa cầu phao cắt giấy (gãy đôi tại s8_snap) -->
          <g id="s8-bridge-left" transform-origin="120px 252px">
            <rect x="86" y="222" width="388" height="58" fill="#D97706" stroke="#1C1714" stroke-width="4"/>
            <line x1="160" y1="222" x2="160" y2="280" stroke="#1C1714" stroke-width="3"/>
            <line x1="250" y1="222" x2="250" y2="280" stroke="#1C1714" stroke-width="3"/>
            <line x1="340" y1="222" x2="340" y2="280" stroke="#1C1714" stroke-width="3"/>
            <line x1="420" y1="222" x2="420" y2="280" stroke="#1C1714" stroke-width="3"/>
          </g>
          <g id="s8-bridge-right" transform-origin="840px 252px">
            <rect x="486" y="222" width="388" height="58" fill="#D97706" stroke="#1C1714" stroke-width="4"/>
            <line x1="540" y1="222" x2="540" y2="280" stroke="#1C1714" stroke-width="3"/>
            <line x1="630" y1="222" x2="630" y2="280" stroke="#1C1714" stroke-width="3"/>
            <line x1="720" y1="222" x2="720" y2="280" stroke="#1C1714" stroke-width="3"/>
            <line x1="800" y1="222" x2="800" y2="280" stroke="#1C1714" stroke-width="3"/>
          </g>

          <!-- Tia chớp báo gãy cầu ở tâm (rộng 560px dư lề 2 bên) -->
          <g id="s8-snap-badge" opacity="0">
            <rect x="200" y="344" width="560" height="60" fill="#B91C1C" stroke="#FAF6EC" stroke-width="3"/>
            <text x="480" y="385" text-anchor="middle" fill="#FAF6EC" font-size="30" font-weight="900">CẦU PHAO ĐỨT GIỮA DÒNG</text>
          </g>

          <!-- Khung dưới: So sánh đối xứng Lịch HẸN MỒNG 7 vs TRƯA MỒNG 5 (tách biệt không chồng đè) -->
          <g id="s8-cal-compare">
            <!-- Trái: Lời hẹn Mồng 7 -->
            <g id="s8-cal-7" filter="url(#p-sh)">
              <rect x="34" y="458" width="390" height="278" fill="#E3D7C0" stroke="#4A3F35" stroke-width="4"/>
              <rect x="34" y="458" width="390" height="58" fill="#4A3F35"/>
              <text x="229" y="498" text-anchor="middle" fill="#FAF6EC" font-size="28" font-weight="900">LỜI HẸN XUẤT QUÂN</text>
              <text x="229" y="608" text-anchor="middle" fill="#4A3F35" font-size="56" font-weight="900">MỒNG 7</text>
              <text x="229" y="676" text-anchor="middle" fill="#4A3F35" font-size="28" font-weight="800">DỰ KIẾN VÀO THÀNH</text>
              <line id="s8-cal7-slash" x1="60" y1="690" x2="398" y2="540" stroke="#B91C1C" stroke-width="9" stroke-linecap="round" stroke-dasharray="400" stroke-dashoffset="400"/>
            </g>

            <!-- Phải: Con dấu đỏ TRƯA MỒNG 5 -->
            <g id="s8-cal-5" opacity="0" filter="url(#p-sh)">
              <rect x="466" y="458" width="460" height="278" fill="#FAF6EC" stroke="#B91C1C" stroke-width="5"/>
              <rect x="466" y="458" width="460" height="58" fill="#DC2626"/>
              <text x="696" y="498" text-anchor="middle" fill="#FAF6EC" font-size="28" font-weight="900">GIẢI PHÓNG THĂNG LONG</text>
              <text x="696" y="608" text-anchor="middle" fill="#B91C1C" font-size="56" font-weight="900">TRƯA MỒNG 5</text>
              <text x="696" y="676" text-anchor="middle" fill="#1C1714" font-size="29" font-weight="900">ÁO BÀO SẠM KHÓI SÚNG</text>
              ${pinSvg(898, 708, 11)}
            </g>

            <!-- Băng vàng đồng chốt dưới cùng: VƯỢT HẸN 2 NGÀY -->
            <g id="s8-early-banner" opacity="0" filter="url(#p-sh)">
              <polygon points="60,774 906,766 896,884 70,892" fill="#1C1714" stroke="#FACC15" stroke-width="4.5"/>
              <text x="480" y="844" text-anchor="middle" fill="#FACC15" font-size="42" font-weight="900">VƯỢT HẸN SỚM HẲN 2 NGÀY</text>
            </g>
          </g>
        </svg>

        <div class="footer-strip">
          <span class="footer-label">Quang Trung tiến vào Thăng Long trưa mồng 5</span>
          <span class="footer-stamp">SỚM 2 NGÀY</span>
        </div>
      </div>
    </div>

    <!-- ========================================================================= -->
    <!-- CẢNH 9: ĐÚC KẾT QUY LUẬT — CHIẾN THẮNG CỦA TƯ DUY HỆ THỐNG                -->
    <!-- ========================================================================= -->
    <div ${sceneAttr("s9")}>
      <div class="scene-frame" id="s9w">
        <div class="meta-top">
          <span>09 / 09 · QUY LUẬT CHIẾN LƯỢC</span>
          <span>BÀI HỌC TỪ 1789</span>
        </div>
        <div class="meta-rule"></div>

        <div class="scene-head">
          <div class="tape-tag tape-crimson">TỔNG KẾT BÀN TÁC CHIẾN</div>
          <div class="headline">TỐC ĐỘ TỔ CHỨC THÀNH HỆ THỐNG</div>
        </div>

        <svg class="mech-stage" id="s9-svg" viewBox="0 0 960 920" xmlns="http://www.w3.org/2000/svg">
          <!-- Bảng tổng hợp cắt dán sử liệu -->
          <polygon points="24,18 936,12 930,896 30,902" fill="#FAF6EC" stroke="#1C1714" stroke-width="4" filter="url(#p-sh)"/>

          <!-- Sợi chỉ đỏ nối tam giác 3 trụ cột hệ thống -->
          <path id="s9-tri-1" d="M 480 182 L 246 420" fill="none" stroke="#DC2626" stroke-width="8" stroke-dasharray="360" stroke-dashoffset="360"/>
          <path id="s9-tri-2" d="M 480 182 L 714 420" fill="none" stroke="#DC2626" stroke-width="8" stroke-dasharray="360" stroke-dashoffset="360"/>
          <path id="s9-tri-3" d="M 246 420 L 714 420" fill="none" stroke="#DC2626" stroke-width="8" stroke-dasharray="500" stroke-dashoffset="500"/>

          <!-- Trụ cột 1 (Đỉnh): HẬU CẦN (rộng 640px thừa lề cực thoáng) -->
          <g id="s9-p1" opacity="0" filter="url(#p-sh)">
            <rect x="160" y="54" width="640" height="140" fill="#FDE4DF" stroke="#B91C1C" stroke-width="4"/>
            <text x="480" y="114" text-anchor="middle" fill="#B91C1C" font-size="36" font-weight="900">1. HẬU CẦN</text>
            <text x="480" y="164" text-anchor="middle" fill="#1C1714" font-size="29" font-weight="800">3 NGƯỜI 1 VÕNG · THU KHO HÀ HỒI</text>
            ${pinSvg(480, 62, 12)}
          </g>

          <!-- Trụ cột 2 (Trái): TÌNH BÁO -->
          <g id="s9-p2" opacity="0" filter="url(#p-sh)">
            <rect x="56" y="330" width="388" height="156" fill="#DCE6F7" stroke="#1E3A8A" stroke-width="4"/>
            <text x="250" y="394" text-anchor="middle" fill="#1E3A8A" font-size="34" font-weight="900">2. TÌNH BÁO</text>
            <text x="250" y="446" text-anchor="middle" fill="#1C1714" font-size="29" font-weight="800">CẮT ĐỨT GIÁN KHẨU</text>
            ${pinSvg(84, 356, 11)}
          </g>

          <!-- Trụ cột 3 (Phải): TỐC ĐỘ -->
          <g id="s9-p3" opacity="0" filter="url(#p-sh)">
            <rect x="516" y="330" width="388" height="156" fill="#F4E0B5" stroke="#92400E" stroke-width="4"/>
            <text x="710" y="394" text-anchor="middle" fill="#92400E" font-size="34" font-weight="900">3. TỐC ĐỘ</text>
            <text x="710" y="446" text-anchor="middle" fill="#1C1714" font-size="29" font-weight="800">5 GỌNG KÌM ĐỒNG BỘ</text>
            ${pinSvg(876, 356, 11)}
          </g>

          <!-- Khối đúc kết trung tâm -->
          <g id="s9-verdict" opacity="0" filter="url(#p-sh)">
            <polygon points="54,548 906,540 898,722 62,730" fill="#1C1714" stroke="#FACC15" stroke-width="5"/>
            <text x="480" y="620" text-anchor="middle" fill="#FACC15" font-size="36" font-weight="900">ÍT HƠN VẪN ĐẬP TAN ĐÔNG HƠN</text>
            <text x="480" y="676" text-anchor="middle" fill="#FAF6EC" font-size="30" font-weight="800">KHI TỐC ĐỘ VẬN HÀNH NHƯ MỘT CỖ MÁY</text>
          </g>

          <!-- Con dấu son tổng kết trang sử (rộng 700px dư lề) -->
          <g id="s9-final-stamp" opacity="0" filter="url(#p-sh)">
            <rect x="130" y="762" width="700" height="96" fill="#B91C1C" stroke="#1C1714" stroke-width="4"/>
            <text x="480" y="824" text-anchor="middle" fill="#FAF6EC" font-size="38" font-weight="900" letter-spacing="2">NGỌC HỒI – ĐỐNG ĐA · 1789</text>
          </g>
        </svg>

        <div class="footer-strip">
          <span class="footer-label">Hậu cần · Tình báo · Tốc độ chính xác từng giờ</span>
          <span class="footer-stamp">KỶ DẬU 1789</span>
        </div>
      </div>
    </div>

  </div>

  <div id="subs" data-track-kind="captions" data-layout-allow-caption-zone>
      ${subsHTML}
  </div>
</div>

<script>
(function () {
  var W = ${JSON.stringify(words)};
  var SUB = ${JSON.stringify(subLines)};
  var SC = ${JSON.stringify(scenes)};
  var K = ${JSON.stringify(K)};
  var TOTAL = ${TOTAL};
  function T(i) { return W[i].s; }
  function E(i) { return W[i].e; }

  function createRng(seed) {
    var s = seed >>> 0;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }
  var rng = createRng(17890130);

  // Vẽ nền Giấy Sử Liệu Dó & Lưới Bản Đồ Cổ tất định (rng(17890130))
  (function drawArchivalPaper() {
    var canvas = document.getElementById('bg-canvas');
    var ctx = canvas.getContext('2d');
    canvas.width = ${WIDTH};
    canvas.height = ${HEIGHT};
    ctx.fillStyle = '#EFE7D6';
    ctx.fillRect(0, 0, ${WIDTH}, ${HEIGHT});

    // Hạt giấy dó lưu trữ
    ctx.fillStyle = 'rgba(74, 63, 53, 0.032)';
    for (var i = 0; i < 42000; i++) {
      var x = rng() * ${WIDTH};
      var y = rng() * ${HEIGHT};
      var sz = rng() * 1.6;
      ctx.fillRect(x, y, sz, sz);
    }

    // Sợi giấy thủ công
    ctx.strokeStyle = 'rgba(146, 64, 14, 0.045)';
    ctx.lineWidth = 0.8;
    for (var f = 0; f < 420; f++) {
      var fx = rng() * ${WIDTH};
      var fy = rng() * ${HEIGHT};
      var len = 8 + rng() * 24;
      var ang = rng() * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.lineTo(fx + Math.cos(ang) * len, fy + Math.sin(ang) * len);
      ctx.stroke();
    }

    // Lưới kinh vĩ độ bản đồ cổ
    ctx.strokeStyle = 'rgba(30, 58, 138, 0.065)';
    ctx.lineWidth = 1.2;
    for (var gx = 90; gx < ${WIDTH}; gx += 180) {
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, ${HEIGHT}); ctx.stroke();
    }
    for (var gy = 160; gy < ${HEIGHT}; gy += 180) {
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(${WIDTH}, gy); ctx.stroke();
    }
  })();

  var tl = gsap.timeline({ paused: true });

  // Chuyển động môi trường hạt bụi giấy hữu hạn (0 freeze events)
  var dust = document.getElementById('dust');
  for (var mi = 0; mi < 18; mi++) {
    var m = document.createElement('div');
    m.className = 'mote';
    var sz = 4 + rng() * 6;
    m.style.width = sz + 'px';
    m.style.height = sz + 'px';
    m.style.left = Math.round(60 + rng() * (${WIDTH} - 120)) + 'px';
    m.style.top = Math.round(140 + rng() * 1260) + 'px';
    dust.appendChild(m);
    var cyc = 5 + rng() * 4;
    var reps = Math.max(0, Math.floor(TOTAL / cyc) - 1);
    tl.fromTo(m, { y: 0, opacity: 0.14 }, { y: -55 - rng() * 35, opacity: 0.34, duration: cyc, repeat: reps, yoyo: true, ease: 'sine.inOut', immediateRender: true }, 0);
  }

  // Máy quay #cam đa hướng xuyên suốt 9 cảnh
  SC.forEach(function (s, i) {
    var isLast = i === SC.length - 1;
    var cam = s.cam || 'breathe';
    var fromVars = { scale: 1, x: 0, y: 0 };
    var toVars = { scale: isLast ? 1.015 : 1.042, x: 0, y: 0, duration: s.dur, ease: 'sine.inOut', immediateRender: i === 0 };
    if (cam === 'punch-in') { fromVars = { scale: 1.0, x: 0, y: 0 }; toVars.scale = 1.048; }
    else if (cam === 'pull-back') { fromVars = { scale: 1.048, x: 0, y: 0 }; toVars.scale = 1.0; }
    else if (cam === 'pan-left') { fromVars = { scale: 1.024, x: 16, y: 0 }; toVars.scale = 1.024; toVars.x = -16; }
    else if (cam === 'pan-right') { fromVars = { scale: 1.024, x: -16, y: 0 }; toVars.scale = 1.024; toVars.x = 16; }
    tl.fromTo('#cam', fromVars, toVars, s.start);
  });

  // === CHOREOGRAPHY CẢNH 1 (t = 0.0s hiển thị ngay Frame-0 Impact) ===
  tl.to('#s1-hero-rip', { scale: 1.03, rotation: -0.6, svgOrigin: '480 156', duration: 0.55, ease: 'back.out(1.7)' }, K.s1_qt);
  tl.fromTo('#s1-vs-stamp', { scale: 1.0, rotation: 1.2, svgOrigin: '480 404' }, { scale: 1.03, rotation: 0, duration: 0.55, ease: 'elastic.out(1, 0.5)' }, K.s1_29van);
  tl.to('#s1-myth-slash', { strokeDashoffset: 0, duration: 0.45, ease: 'expo.out' }, K.s1_myth);
  tl.fromTo('#s1-engine-banner', { opacity: 0, y: 34, rotation: -1.8, svgOrigin: '480 776' }, { opacity: 1, y: 0, rotation: 0, duration: 0.55, ease: 'back.out(1.7)' }, K.s1_engine);

  // === CHOREOGRAPHY CẢNH 2: BƯỚC LÙI TAM ĐIỆP – BIỆN SƠN ===
  var s2Start = SC[1].start;
  tl.fromTo('#s2w .meta-rule', { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: 'expo.out' }, s2Start);
  tl.to('#s2-retreat-path', { strokeDashoffset: 0, duration: 0.75, ease: 'expo.out' }, K.s2_retreat);
  tl.to('#s2-retreat-head', { opacity: 1, duration: 0.25, ease: 'back.out(1.7)' }, K.s2_retreat + 0.55);
  tl.to('#s2-qing-arrow', { strokeDashoffset: 0, duration: 0.7, ease: 'power2.inOut' }, K.s2_qing);
  tl.to('#s2-qing-head', { opacity: 1, duration: 0.25, ease: 'back.out(1.7)' }, K.s2_qing + 0.5);
  tl.fromTo('#s2-ntn-card', { opacity: 0, x: 40, rotation: 2.5, svgOrigin: '734 320' }, { opacity: 1, x: 0, rotation: 0, duration: 0.55, ease: 'back.out(1.7)' }, K.s2_ntn);
  tl.fromTo('#s2-fort-line', { scale: 1.0, svgOrigin: '344 690' }, { scale: 1.03, duration: 0.55, ease: 'elastic.out(1, 0.5)' }, K.s2_tamdiep);
  tl.fromTo('#s2-stretch-badge', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.45, ease: 'back.out(1.7)' }, K.s2_hold);
  tl.to('#s2-supply-line', { strokeDashoffset: 0, duration: 0.85, ease: 'power2.inOut' }, K.s2_hold);
  tl.to('#s2-stretch-badge', { scale: 1.05, svgOrigin: '770 674', duration: 0.4, ease: 'back.out(1.7)' }, K.s2_stretch);

  // === CHOREOGRAPHY CẢNH 3: BĂNG CHUYỀN 3 NGƯỜI 1 VÕNG ===
  var s3Start = SC[2].start;
  tl.fromTo('#s3w .meta-rule', { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: 'expo.out' }, s3Start);
  tl.fromTo('#s3-old-bar', { x: -16 }, { x: 0, duration: 0.45, ease: 'expo.out' }, K.s3_350km);
  tl.to('#s3-old-slash', { strokeDashoffset: 0, duration: 0.5, ease: 'expo.out' }, K.s3_15d);
  tl.to('#s3-cycle-wheel', { scale: 1.03, svgOrigin: '480 574', duration: 0.55, ease: 'back.out(1.7)' }, K.s3_3p1h);
  tl.to('#s3-cycle-wheel', { rotation: 120, scale: 1.0, svgOrigin: '480 574', duration: 1.6, ease: 'power2.inOut' }, K.s3_carry);
  tl.to('#s3-daynight', { rotation: 180, svgOrigin: '480 574', duration: 2.2, ease: 'power2.inOut' }, K.s3_carry);
  tl.to('#s3-cycle-wheel', { rotation: 360, svgOrigin: '480 574', duration: 2.8, ease: 'power2.inOut' }, K.s3_rotate);
  tl.to('#s3-daynight', { rotation: 540, svgOrigin: '480 574', duration: 3.4, ease: 'power2.inOut' }, K.s3_rotate);
  tl.fromTo('#s3-new-bar', { opacity: 0, scale: 1.0, y: 12, svgOrigin: '701 143' }, { opacity: 1, scale: 1.0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.5)' }, K.s3_cross);
  tl.to('#s3-new-bar', { scale: 1.04, svgOrigin: '701 143', duration: 0.35, ease: 'back.out(1.7)' }, K.s3_5days);

  // === CHOREOGRAPHY CẢNH 4: ĐÊM 30 TẾT & CẮT TÌNH BÁO GIÁN KHẨU ===
  var s4Start = SC[3].start;
  tl.fromTo('#s4w .meta-rule', { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: 'expo.out' }, s4Start);
  tl.fromTo('#s4-cal-m6', { scale: 1.0, svgOrigin: '276 233' }, { scale: 1.04, duration: 0.5, ease: 'back.out(1.7)' }, K.s4_m6);
  tl.fromTo('#s4-south', { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: 0.55, ease: 'back.out(1.7)' }, K.s4_tayson);
  tl.to('#s4-cal-30', { scale: 1.04, svgOrigin: '252 723', duration: 0.45, ease: 'back.out(1.7)' }, K.s4_tet30);
  tl.fromTo('#s4-giankhau', { opacity: 0, x: 36 }, { opacity: 1, x: 0, duration: 0.55, ease: 'elastic.out(1, 0.5)' }, K.s4_giankhau);
  tl.to('#s4-scissor-cut', { strokeDashoffset: 0, duration: 0.45, ease: 'expo.out' }, K.s4_cut);
  tl.fromTo('#s4-cut-stamp', { opacity: 0, scale: 1.18, svgOrigin: '480 446' }, { opacity: 1, scale: 1, duration: 0.45, ease: 'back.out(1.7)' }, K.s4_cut + 0.15);
  tl.to('#s4-radar', { opacity: 0.45, duration: 0.4, ease: 'power2.inOut' }, K.s4_cut + 0.2);

  // === CHOREOGRAPHY CẢNH 5: ĐÊM MỒNG 3 HÀ HỒI — 0 MŨI TÊN ===
  var s5Start = SC[4].start;
  tl.fromTo('#s5w .meta-rule', { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: 'expo.out' }, s5Start);
  tl.fromTo('#s5-arr-tl', { x: -30, y: -24 }, { x: 0, y: 0, duration: 0.55, ease: 'power2.inOut' }, K.s5_surround);
  tl.fromTo('#s5-arr-tr', { x: 30, y: -24 }, { x: 0, y: 0, duration: 0.55, ease: 'power2.inOut' }, K.s5_surround);
  tl.fromTo('#s5-arr-bl', { x: -30, y: 24 }, { x: 0, y: 0, duration: 0.55, ease: 'power2.inOut' }, K.s5_surround);
  tl.fromTo('#s5-arr-br', { x: 30, y: 24 }, { x: 0, y: 0, duration: 0.55, ease: 'power2.inOut' }, K.s5_surround);
  tl.fromTo('#s5-waves', { opacity: 0, scale: 0.72, svgOrigin: '480 300' }, { opacity: 1, scale: 1, duration: 0.7, ease: 'expo.out' }, K.s5_mega);
  tl.to('#s5-enemy-flag', { rotation: 82, svgOrigin: '472 368', duration: 0.55, ease: 'back.out(1.7)' }, K.s5_surrender);
  tl.fromTo('#s5-zero-stamp', { opacity: 0, scale: 1.2, svgOrigin: '480 457' }, { opacity: 1, scale: 1, duration: 0.5, ease: 'elastic.out(1, 0.5)' }, K.s5_surrender + 0.12);
  tl.fromTo('#s5-loot-tray', { opacity: 0, y: 36 }, { opacity: 1, y: 0, duration: 0.55, ease: 'back.out(1.7)' }, K.s5_loot);

  // === CHOREOGRAPHY CẢNH 6: NGỌC HỒI — KHIÊN MỘC BẢN RƠM ƯỚT ===
  var s6Start = SC[5].start;
  tl.fromTo('#s6w .meta-rule', { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: 'expo.out' }, s6Start);
  tl.fromTo('#s6-fire-bolts', { opacity: 0, scaleX: 0.3, svgOrigin: '302 355' }, { opacity: 1, scaleX: 1, duration: 0.45, ease: 'expo.out' }, K.s6_cannon);
  tl.fromTo('#s6-shield-rig', { opacity: 0, y: -42 }, { opacity: 1, y: 0, duration: 0.6, ease: 'back.out(1.7)' }, K.s6_shield);
  tl.fromTo('#s6-steam', { opacity: 0, scale: 0.5, svgOrigin: '408 355' }, { opacity: 1, scale: 1.08, duration: 0.55, ease: 'expo.out' }, K.s6_quench);
  tl.to('#s6-shield-rig', { x: -58, duration: 0.85, ease: 'power2.inOut' }, K.s6_quench + 0.15);
  tl.to('#s6-fire-bolts', { opacity: 0.25, duration: 0.45, ease: 'power2.inOut' }, K.s6_quench + 0.25);
  tl.to('#s6-shield-rig', { rotation: -24, y: 38, opacity: 0.42, svgOrigin: '480 600', duration: 0.5, ease: 'power2.inOut' }, K.s6_drop);
  tl.fromTo('#s6-blade-group', { opacity: 0, x: 48 }, { opacity: 1, x: 0, duration: 0.5, ease: 'expo.out' }, K.s6_blade);
  tl.fromTo('#s6-paralyze-box', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.45, ease: 'back.out(1.7)' }, K.s6_blade);
  tl.fromTo('#s6-cannon-x', { opacity: 0, scale: 1.25, svgOrigin: '233 355' }, { opacity: 1, scale: 1, duration: 0.45, ease: 'back.out(1.7)' }, K.s6_paralyze);

  // === CHOREOGRAPHY CẢNH 7: BÀN CỜ 5 GỌNG KÌM & ĐỐNG ĐA ===
  var s7Start = SC[6].start;
  tl.fromTo('#s7w .meta-rule', { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: 'expo.out' }, s7Start);
  tl.fromTo('#s7-center', { scale: 1.0, svgOrigin: '480 440' }, { scale: 1.05, duration: 0.5, ease: 'back.out(1.7)' }, K.s7_5wings);
  tl.to('#s7-line-1', { strokeDashoffset: 0, duration: 0.55, ease: 'expo.out' }, K.s7_ngochoi);
  tl.fromTo('#s7-node-1', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.5, ease: 'back.out(1.7)' }, K.s7_ngochoi);
  tl.to('#s7-line-2', { strokeDashoffset: 0, duration: 0.55, ease: 'expo.out' }, K.s7_dongda);
  tl.fromTo('#s7-node-2', { opacity: 0, x: -30, scale: 1.0, svgOrigin: '184 422' }, { opacity: 1, x: 0, scale: 1.02, duration: 0.55, ease: 'elastic.out(1, 0.5)' }, K.s7_dongda);
  tl.to('#s7-line-3', { strokeDashoffset: 0, duration: 0.45, ease: 'expo.out' }, K.s7_dammuc);
  tl.fromTo('#s7-node-3', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.4, ease: 'back.out(1.7)' }, K.s7_dammuc);
  tl.to('#s7-line-4', { strokeDashoffset: 0, duration: 0.45, ease: 'expo.out' }, K.s7_haiduong);
  tl.fromTo('#s7-node-4', { opacity: 0, x: 24 }, { opacity: 1, x: 0, duration: 0.4, ease: 'back.out(1.7)' }, K.s7_haiduong);
  tl.to('#s7-line-5', { strokeDashoffset: 0, duration: 0.5, ease: 'expo.out' }, K.s7_langgiang);
  tl.fromTo('#s7-node-5', { opacity: 0, y: -22 }, { opacity: 1, y: 0, duration: 0.45, ease: 'back.out(1.7)' }, K.s7_langgiang);

  // === CHOREOGRAPHY CẢNH 8: TRƯA MỒNG 5 — CẦU PHAO ĐỨT & VƯỢT HẸN 2 NGÀY ===
  var s8Start = SC[7].start;
  tl.fromTo('#s8w .meta-rule', { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: 'expo.out' }, s8Start);
  tl.fromTo('#s8-bridge-left', { x: -24 }, { x: 0, duration: 0.45, ease: 'expo.out' }, K.s8_bridge);
  tl.fromTo('#s8-bridge-right', { x: 24 }, { x: 0, duration: 0.45, ease: 'expo.out' }, K.s8_bridge);
  tl.to('#s8-bridge-left', { rotation: 16, y: 26, svgOrigin: '120 252', duration: 0.65, ease: 'elastic.out(1, 0.5)' }, K.s8_snap);
  tl.to('#s8-bridge-right', { rotation: -16, y: 26, svgOrigin: '840 252', duration: 0.65, ease: 'elastic.out(1, 0.5)' }, K.s8_snap);
  tl.fromTo('#s8-snap-badge', { opacity: 0, y: 14, svgOrigin: '480 373' }, { opacity: 1, y: 0, duration: 0.4, ease: 'back.out(1.7)' }, K.s8_snap);
  tl.to('#s8-cal7-slash', { strokeDashoffset: 0, duration: 0.45, ease: 'expo.out' }, K.s8_noon5);
  tl.fromTo('#s8-cal-5', { opacity: 0, scale: 1.14, svgOrigin: '696 597' }, { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(1.7)' }, K.s8_noon5);
  tl.to('#s8-cal-5', { scale: 1.03, svgOrigin: '696 597', duration: 0.4, ease: 'back.out(1.7)' }, K.s8_robe);
  tl.fromTo('#s8-early-banner', { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.5, ease: 'back.out(1.7)' }, K.s8_early2);

  // === CHOREOGRAPHY CẢNH 9: ĐÚC KẾT TƯ DUY HỆ THỐNG ===
  var s9Start = SC[8].start;
  tl.fromTo('#s9w .meta-rule', { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: 'expo.out' }, s9Start);
  tl.fromTo('#s9-p1', { opacity: 0, y: -24 }, { opacity: 1, y: 0, duration: 0.45, ease: 'back.out(1.7)' }, K.s9_logi);
  tl.to('#s9-tri-1', { strokeDashoffset: 0, duration: 0.45, ease: 'expo.out' }, K.s9_intel);
  tl.fromTo('#s9-p2', { opacity: 0, x: -24 }, { opacity: 1, x: 0, duration: 0.45, ease: 'back.out(1.7)' }, K.s9_intel);
  tl.to('#s9-tri-2', { strokeDashoffset: 0, duration: 0.45, ease: 'expo.out' }, K.s9_speed);
  tl.to('#s9-tri-3', { strokeDashoffset: 0, duration: 0.5, ease: 'expo.out' }, K.s9_speed + 0.15);
  tl.fromTo('#s9-p3', { opacity: 0, x: 24 }, { opacity: 1, x: 0, duration: 0.45, ease: 'back.out(1.7)' }, K.s9_speed);
  tl.fromTo('#s9-verdict', { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.55, ease: 'elastic.out(1, 0.5)' }, K.s9_system);
  tl.fromTo('#s9-final-stamp', { opacity: 0, scale: 1.18, svgOrigin: '480 810' }, { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(1.7)' }, K.s9_final);

  // Phụ đề Karaoke nhảy từng từ — tắt dòng cũ tại W[SUB[li + 1][0]].s - 0.04
  SUB.forEach(function (line, li) {
    var el = document.getElementById('sl' + li);
    var st = li === 0 ? 0 : Math.max(0, W[line[0]].s - 0.03);
    var en = li < SUB.length - 1 ? Math.max(st + 0.2, W[SUB[li + 1][0]].s - 0.04) : TOTAL;
    tl.fromTo(el, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.14, ease: 'expo.out', immediateRender: li === 0 }, st);
    if (li < SUB.length - 1) tl.set(el, { opacity: 0 }, en);
    line.forEach(function (wi) {
      var w = document.getElementById('sw' + wi);
      var ws = W[wi].s;
      var we = Math.max(W[wi].e, ws + 0.12);
      tl.fromTo(w, { scale: 1, y: 0, color: 'rgba(250, 246, 236, 0.72)' }, { scale: 1.18, y: -6, color: '#FACC15', duration: 0.1, ease: 'back.out(3)', immediateRender: false }, ws);
      tl.to(w, { scale: 1, y: 0, color: '#FAF6EC', duration: 0.12, ease: 'power2.inOut' }, we);
    });
  });

  window.__timelines['main'] = tl;
})();
</script>
</body>
</html>
`;

fs.writeFileSync(path.join(DIR, "index.html"), html, "utf8");

// 5. Tự động xuất đồng bộ specs/video-spec.json và storyboard.json
fs.mkdirSync(path.join(DIR, "specs"), { recursive: true });
const motionMap = [
  "zoom",
  "opposed-slide-in",
  "flow",
  "transform",
  "progressive-build",
  "timeline-merge",
  "reveal-sequence",
  "check-pop",
  "pan"
];

const videoSpec = {
  schemaVersion: "0.1",
  project: { id: PROJECT_ID, title: inputProps.title || PROJECT_ID, version: 1 },
  format: {
    aspectRatio: ASPECT,
    width: WIDTH,
    height: HEIGHT,
    fpsPreference: 30,
    targetDurationMs: Math.round(TOTAL * 1000)
  },
  content: {
    coreMessage: "Chiến thắng Ngọc Hồi – Đống Đa 1789 là kết quả của tư duy hệ thống gồm hậu cần 3 người 1 võng, cắt mù tình báo Gián Khẩu, khiên rơm ướt phá pháo và 5 mũi gọng kìm đồng bộ.",
    audience: "Khán giả yêu lịch sử Việt Nam, chiến thuật & tư duy hệ thống trên TikTok/Reels/Shorts",
    tone: "Phân tích sắc sảo, giàu nhịp điệu, chuẩn sử học",
    language: inputProps.language || "vi"
  },
  script: {
    narration: words.map(w => w.w).join(" "),
    scenes: scenes.map((s, idx) => ({
      id: s.id,
      purpose: s.act,
      narration: s.narration,
      startMs: Math.round(s.start * 1000),
      durationMs: Math.round(s.dur * 1000),
      visualIntent: {
        description: s.act,
        layout: idx === 0 ? "hook-dark-gunpowder-collage" : "tayson-editorial-collage-diagram",
        focalPoint: "center-mechanism"
      },
      motionIntent: [{ type: motionMap[idx] || "fade-in", subject: `${s.id}-svg` }],
      assets: [
        { id: "font-regular", type: "font", path: "assets/fonts/BeVietnamPro-Regular.ttf" },
        { id: "font-bold", type: "font", path: "assets/fonts/BeVietnamPro-Bold.ttf" },
        { id: "font-extrabold", type: "font", path: "assets/fonts/BeVietnamPro-ExtraBold.ttf" },
        { id: "font-black", type: "font", path: "assets/fonts/BeVietnamPro-Black.ttf" }
      ]
    }))
  },
  engineRouting: {
    suggestedEngine: "HYPERFRAMES",
    reason: "Pure Bespoke V4 Compiler (Tây Sơn Editorial Collage + GSAP T(wordIndex))"
  }
};

fs.writeFileSync(path.join(DIR, "specs", "video-spec.json"), JSON.stringify(videoSpec, null, 2) + "\n", "utf8");
fs.writeFileSync(
  path.join(DIR, "storyboard.json"),
  JSON.stringify({ projectId: PROJECT_ID, format: ASPECT, width: WIDTH, height: HEIGHT, totalDurationSec: TOTAL, scenes }, null, 2) + "\n",
  "utf8"
);

console.log(`Built ${PROJECT_ID}: ${scenes.length} scenes, ${words.length} words, TOTAL=${TOTAL}s (${WIDTH}x${HEIGHT})`);
