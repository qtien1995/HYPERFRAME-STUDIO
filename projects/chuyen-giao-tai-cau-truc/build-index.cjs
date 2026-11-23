/*
 * build-index.cjs — Compiler HyperFrames V4 cho dự án chuyen-giao-tai-cau-truc
 * Phong cách: Swiss Financial Failover Grid & Institutional Railway Mechanics
 * Chạy: node projects/chuyen-giao-tai-cau-truc/build-index.cjs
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

// 2. Anchor helper xác thực từng từ khóa
const norm = s => s.toLowerCase().normalize("NFC").replace(/[.,:;!?'"“”]/g, "");
function anchor(idx, expect) {
  if (!words[idx] || norm(words[idx].w) !== norm(expect)) {
    throw new Error(`Anchor ${idx} expected "${expect}" got "${words[idx] && words[idx].w}"`);
  }
  return words[idx].s;
}

const LEAD = 0.25;
const sceneConfigs = [
  { id: "s1", act: "Cảnh 1 - Hook: Cược 30 năm & Tái cấu trúc", cam: "punch-in", anchor: null, startWord: 0, endWord: 38 },
  { id: "s2", act: "Cảnh 2 - Định chế bảo hiểm cho chính nó", cam: "pull-back", anchor: [39, "Nhiều"], startWord: 39, endWord: 80 },
  { id: "s3", act: "Cảnh 3 - Van một chiều tách Quỹ dự phòng", cam: "pan-right", anchor: [81, "Gốc"], startWord: 81, endWord: 127 },
  { id: "s4", act: "Cảnh 4 - Điều 91 kích hoạt chuyển mạch", cam: "punch-in", anchor: [128, "Khi"], startWord: 128, endWord: 177 },
  { id: "s5", act: "Cảnh 5 - Điều 93 Trạm kiểm soát Bộ Tài chính", cam: "pan-left", anchor: [178, "Quá"], startWord: 178, endWord: 233 },
  { id: "s6", act: "Cảnh 6 - Điều 92 Cú khớp toa tài sản dự phòng", cam: "pan-right", anchor: [234, "Điều"], startWord: 234, endWord: 286 },
  { id: "s7", act: "Cảnh 7 - Kế thừa nguyên trạng 100%", cam: "breathe", anchor: [287, "Nhờ"], startWord: 287, endWord: 330 },
  { id: "s8", act: "Cảnh 8 - Điểm mù Điều 92: Quyền tự quyết", cam: "pan-left", anchor: [331, "Và"], startWord: 331, endWord: 377 },
  { id: "s9", act: "Cảnh 9 - Hành lang an toàn tài chính quốc gia", cam: "pull-back", anchor: [378, "Vì"], startWord: 378, endWord: 416 }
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

// Khóa các điểm neo vi mô trong từng cảnh (verify khớp timing.json)
const K = {
  s1_hold: anchor(12, "Nhưng"),
  s1_crack: anchor(21, "lỡ"),
  s1_dissolve: anchor(29, "tái"),
  s1_relay: anchor(22, "chính"),

  s2_slash: anchor(43, "mất"),
  s2_flip: anchor(49, "ngược"),
  s2_shield: anchor(51, "bảo"),
  s2_law: anchor(74, "luật"),

  s3_split: anchor(87, "tách"),
  s3_block_op: anchor(98, "không"),
  s3_flow_res: anchor(113, "riêng"),
  s3_mof: anchor(115, "Quỹ"),

  s4_gauge: anchor(132, "khó"),
  s4_lock: anchor(146, "không"),
  s4_art91: anchor(155, "Điều"),
  s4_lever: anchor(165, "chuyển"),

  s5_no_shadow: anchor(187, "sang"),
  s5_art93: anchor(191, "Điều"),
  s5_approve: anchor(215, "chấp"),
  s5_cap: anchor(226, "an"),
  s5_liq: anchor(230, "năng"),

  s6_art92: anchor(240, "Điều"),
  s6_couple: anchor(249, "kèm"),
  s6_no_empty: anchor(263, "Tức"),
  s6_lock_go: anchor(274, "nhận"),

  s7_scan: anchor(296, "quyền"),
  s7_terms: anchor(300, "điều"),
  s7_acc: anchor(305, "tài"),
  s7_stamp: anchor(316, "một"),
  s7_keep: anchor(327, "thời"),

  s8_art92: anchor(341, "Điều"),
  s8_no_force: anchor(344, "không"),
  s8_branch: anchor(353, "đồng"),
  s8_right: anchor(360, "bên"),

  s9_brand: anchor(395, "thương"),
  s9_corridor: anchor(401, "bảo"),
  s9_national: anchor(411, "thị")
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

// 4. HTML + SVG + GSAP Timeline hoàn chỉnh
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
    --bg-stage: #E9EEF4;
    --bg-surface: #DCE3EC;
    --bg-elevated: #FFFFFF;
    --bg-overlay: rgba(15, 23, 42, 0.92);
    --bg-hook: #161822;
    --ink-hook: #F8FAFC;
    --ink-primary: #0F172A;
    --ink-secondary: #334155;
    --ink-dim: rgba(15, 23, 42, 0.16);
    --accent-1: #FDE047;
    --accent-2: #1D4ED8;
    --accent-cobalt: #1D4ED8;
    --accent-emerald: #047857;
    --accent-amber-ink: #92400E;
    --accent-amber-fill: #D97706;
    --status-danger: #B91C1C;
    --status-danger-bright: #F87171;
    --stage-sheen: radial-gradient(circle 880px at 50% 34%, rgba(255, 255, 255, 0.72) 0%, rgba(233, 238, 244, 0) 78%);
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

  #stage-sheen {
    position: absolute;
    left: 0;
    top: 0;
    width: ${WIDTH}px;
    height: ${HEIGHT}px;
    background: var(--stage-sheen);
    z-index: 2;
    pointer-events: none;
  }

  #dust {
    position: absolute;
    left: 0;
    top: 0;
    width: ${WIDTH}px;
    height: 1520px;
    z-index: 3;
    pointer-events: none;
  }

  .mote {
    position: absolute;
    border-radius: 50%;
    background: var(--accent-cobalt);
    opacity: 0.18;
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
    height: 1520px;
  }

  .s1-bg-decor {
    position: absolute;
    left: 0;
    top: 0;
    width: ${WIDTH}px;
    height: ${HEIGHT}px;
    background: var(--bg-hook);
  }

  .meta-top {
    position: absolute;
    top: 96px;
    left: 64px;
    right: 64px;
    height: 48px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 28px;
    font-weight: 700;
    letter-spacing: 0.03em;
    color: var(--ink-secondary);
  }

  .meta-rule {
    position: absolute;
    top: 156px;
    left: 64px;
    width: 952px;
    height: 3px;
    background: var(--ink-primary);
    transform-origin: left center;
  }

  .scene-head {
    position: absolute;
    top: 184px;
    left: 64px;
    width: 952px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .kicker-pill {
    display: inline-flex;
    align-self: flex-start;
    padding: 8px 22px;
    border-radius: 6px;
    border: 2px solid var(--accent-cobalt);
    background: #DBEAFE;
    color: var(--accent-cobalt);
    font-size: 28px;
    font-weight: 800;
    letter-spacing: 0.04em;
  }

  .kicker-emerald {
    border-color: var(--accent-emerald);
    background: #D1FAE5;
    color: var(--accent-emerald);
  }

  .kicker-amber {
    border-color: var(--accent-amber-fill);
    background: #FEF3C7;
    color: var(--accent-amber-ink);
  }

  .kicker-danger {
    border-color: var(--status-danger);
    background: #FEE2E2;
    color: var(--status-danger);
  }

  .headline {
    font-size: 50px;
    font-weight: 900;
    line-height: 1.18;
    letter-spacing: -0.02em;
    color: var(--ink-primary);
  }

  .mech-stage {
    position: absolute;
    top: 380px;
    left: 60px;
    width: 960px;
    height: 920px;
  }

  .footer-note {
    position: absolute;
    top: 1340px;
    left: 64px;
    width: 952px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 20px 28px;
    background: var(--bg-elevated);
    border: 3px solid var(--ink-primary);
    border-radius: 10px;
  }

  .footer-label {
    font-size: 30px;
    font-weight: 800;
    color: var(--ink-primary);
  }

  .footer-tag {
    font-size: 28px;
    font-weight: 800;
    color: var(--accent-cobalt);
  }

  .footer-tag-emerald { color: var(--accent-emerald); }
  .footer-tag-amber { color: var(--accent-amber-ink); }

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
    border-radius: 20px;
    font-size: ${SUB_FONT}px;
    font-weight: 800;
    line-height: 1.4;
    color: rgba(248, 250, 252, 0.72);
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
  <div id="stage-sheen"></div>
  <div id="dust"></div>

  <div id="cam">

    <!-- CẢNH 1: HOOK FRAME-0 IMPACT (Nền Obsidian Slate phá cách) -->
    <div ${sceneAttr("s1")}>
      <div class="s1-bg-decor"></div>
      <div class="scene-frame" id="s1w">
        <div class="meta-top" style="color: #CBD5E1;">
          <span>01 / 09 · TRỤC 5 ĐỊNH CHẾ</span>
          <span>CHUẨN HÓA THỊ TRƯỜNG</span>
        </div>
        <div class="meta-rule" style="background: #FDE047;"></div>
        <div class="scene-head">
          <div class="kicker-pill" style="background: #272A3A; border-color: #FDE047; color: #FDE047;">CÂU HỎI ÍT AI DÁM NGHĨ</div>
          <div class="headline" style="color: #F8FAFC; font-size: 62px;">NẾU CÔNG TY BẢO HIỂM</div>
          <div class="headline" style="color: #FDE047; font-size: 66px;">TÁI CẤU TRÚC THÌ SAO?</div>
        </div>

        <svg class="mech-stage" id="s1-svg" viewBox="0 0 960 920">
          <!-- Lưới nền tối kỹ thuật -->
          <g stroke="rgba(248,250,252,0.08)" stroke-width="1.5">
            <line x1="60" y1="140" x2="900" y2="140"/>
            <line x1="60" y1="440" x2="900" y2="440"/>
            <line x1="60" y1="740" x2="900" y2="740"/>
            <line x1="180" y1="60" x2="180" y2="860"/>
            <line x1="480" y1="60" x2="480" y2="860"/>
            <line x1="780" y1="60" x2="780" y2="860"/>
          </g>

          <!-- Trục thời gian 30 năm -->
          <rect x="60" y="180" width="840" height="120" rx="14" fill="#1F2434" stroke="#475569" stroke-width="2.5"/>
          <text x="100" y="228" fill="#CBD5E1" font-size="30" font-weight="700">CAM KẾT HỢP ĐỒNG DÀI HẠN</text>
          <text x="100" y="274" fill="#F8FAFC" font-size="36" font-weight="900">TÍCH LŨY &amp; BẢO VỆ NHIỀU THẬP KỶ</text>

          <!-- Đường ray chính -->
          <line x1="60" y1="440" x2="900" y2="440" stroke="#334155" stroke-width="18" stroke-linecap="round"/>
          <line id="s1-rail-active" x1="60" y1="440" x2="900" y2="440" stroke="#38BDF8" stroke-width="8" stroke-dasharray="840" stroke-dashoffset="0"/>

          <!-- Khối Trạm Công Ty A ở giữa -->
          <g id="s1-comp-a">
            <rect x="300" y="360" width="360" height="160" rx="14" fill="#23293B" stroke="#38BDF8" stroke-width="4"/>
            <text x="480" y="425" text-anchor="middle" fill="#F8FAFC" font-size="32" font-weight="800">DOANH NGHIỆP A</text>
            <text id="s1-comp-sub" x="480" y="476" text-anchor="middle" fill="#93C5FD" font-size="30" font-weight="700">ĐANG VẬN HÀNH</text>
          </g>

          <!-- Vệt cảnh báo nứt đỏ -->
          <g id="s1-alert" opacity="0">
            <rect x="250" y="350" width="460" height="180" rx="16" fill="rgba(127,29,29,0.95)" stroke="#F87171" stroke-width="4"/>
            <text x="480" y="424" text-anchor="middle" fill="#FECACA" font-size="34" font-weight="900">TÁI CẤU TRÚC / GIẢI THỂ</text>
            <text x="480" y="478" text-anchor="middle" fill="#FDE047" font-size="30" font-weight="800">TIỀN HỢP ĐỒNG ĐI ĐÂU?</text>
          </g>

          <!-- Mạch Rơ-le Dự phòng bật chờ bên dưới -->
          <g id="s1-relay-box" opacity="0">
            <path d="M 180 440 L 180 680 L 780 680 L 780 440" fill="none" stroke="#FDE047" stroke-width="6" stroke-dasharray="16 10"/>
            <rect x="180" y="610" width="600" height="140" rx="14" fill="#1E293B" stroke="#FDE047" stroke-width="4"/>
            <text x="480" y="668" text-anchor="middle" fill="#FDE047" font-size="32" font-weight="900">MẠCH CHUYỂN MẠCH</text>
            <text x="480" y="716" text-anchor="middle" fill="#F8FAFC" font-size="30" font-weight="700">BẢO VỆ THEO LUẬT</text>
          </g>
        </svg>

        <div class="footer-note" style="background: #1E2433; border-color: #FDE047;">
          <span class="footer-label" style="color: #F8FAFC;">Hợp đồng dài hạn đối mặt biến động</span>
          <span class="footer-tag" style="color: #FDE047;">LUẬT KDBH 2022</span>
        </div>
      </div>
    </div>

    <!-- CẢNH 2: ĐỊNH CHẾ BẢO HIỂM CHO CHÍNH DOANH NGHIỆP -->
    <div ${sceneAttr("s2")}>
      <div class="scene-frame" id="s2w">
        <div class="meta-top">
          <span>02 / 09 · BẢN CHẤT ĐỊNH CHẾ</span>
          <span>LUẬT HÓA QUỐC GIA</span>
        </div>
        <div class="meta-rule"></div>
        <div class="scene-head">
          <div class="kicker-pill">PHÁ VỠ HIỂU LẦM</div>
          <div class="headline">BẢO HIỂM CHO CHÍNH</div>
          <div class="headline" style="color: var(--accent-cobalt);">DOANH NGHIỆP BẢO HIỂM</div>
        </div>

        <svg class="mech-stage" id="s2-svg" viewBox="0 0 960 920">
          <!-- Khối hiểu lầm bị gạch bỏ -->
          <g id="s2-myth">
            <rect x="40" y="60" width="880" height="130" rx="14" fill="#FEE2E2" stroke="#B91C1C" stroke-width="4"/>
            <text x="480" y="137" text-anchor="middle" fill="#B91C1C" font-size="34" font-weight="900">CÔNG TY RỜI THỊ TRƯỜNG = MẤT TRẮNG?</text>
            <line id="s2-slash-line" x1="60" y1="125" x2="900" y2="125" stroke="#B91C1C" stroke-width="10" stroke-dasharray="860" stroke-dashoffset="860"/>
          </g>

          <!-- So sánh 2 kiến trúc -->
          <g id="s2-left" opacity="0">
            <rect x="40" y="250" width="400" height="580" rx="16" fill="#DCE3EC" stroke="#64748B" stroke-width="3"/>
            <text x="240" y="320" text-anchor="middle" fill="#334155" font-size="30" font-weight="800">DOANH NGHIỆP THƯỜNG</text>
            <rect x="110" y="420" width="260" height="140" rx="12" fill="#FFFFFF" stroke="#64748B" stroke-width="3"/>
            <text x="240" y="502" text-anchor="middle" fill="#334155" font-size="30" font-weight="800">ĐƠN LẺ</text>
            <line x1="240" y1="560" x2="240" y2="660" stroke="#B91C1C" stroke-width="6" stroke-dasharray="10 8"/>
            <text x="240" y="720" text-anchor="middle" fill="#B91C1C" font-size="30" font-weight="900">KHÔNG MẠCH DỰ PHÒNG</text>
          </g>

          <g id="s2-right" opacity="0">
            <rect x="490" y="250" width="430" height="580" rx="16" fill="#FFFFFF" stroke="#1D4ED8" stroke-width="5"/>
            <text x="705" y="320" text-anchor="middle" fill="#1D4ED8" font-size="30" font-weight="900">BẢO HIỂM NHÂN THỌ</text>

            <!-- Vòng Rơ-le Định chế Quốc gia bao bọc -->
            <rect id="s2-shield-outer" x="530" y="370" width="350" height="310" rx="22" fill="#EFF6FF" stroke="#1D4ED8" stroke-width="5" stroke-dasharray="1320" stroke-dashoffset="1320"/>
            <rect x="575" y="430" width="260" height="130" rx="12" fill="#1D4ED8"/>
            <text x="705" y="488" text-anchor="middle" fill="#FFFFFF" font-size="28" font-weight="800">HỢP ĐỒNG</text>
            <text x="705" y="530" text-anchor="middle" fill="#FDE047" font-size="28" font-weight="900">KHÁCH HÀNG</text>
            <text x="705" y="640" text-anchor="middle" fill="#047857" font-size="28" font-weight="900">RƠ-LE QUỐC GIA BẢO HỘ</text>
            <text x="705" y="756" text-anchor="middle" fill="#0F172A" font-size="30" font-weight="900">ĐỊNH CHẾ DUY NHẤT</text>
          </g>
        </svg>

        <div class="footer-note">
          <span class="footer-label">Cơ chế bảo chứng tự thân</span>
          <span class="footer-tag">CẤP ĐỘ QUỐC GIA</span>
        </div>
      </div>
    </div>

    <!-- CẢNH 3: GỐC RỄ TÁCH QUỸ — VAN MỘT CHIỀU -->
    <div ${sceneAttr("s3")}>
      <div class="scene-frame" id="s3w">
        <div class="meta-top">
          <span>03 / 09 · CẤU TRÚC DÒNG TIỀN</span>
          <span>ĐỒNG PHÍ ĐẦU TIÊN</span>
        </div>
        <div class="meta-rule"></div>
        <div class="scene-head">
          <div class="kicker-pill kicker-amber">NGUYÊN LÝ TÁCH QUỸ</div>
          <div class="headline">TIỀN ĐÓNG VÀO KHÔNG TRỘN</div>
          <div class="headline" style="color: var(--accent-amber-ink);">CHI PHÍ VẬN HÀNH CÔNG TY</div>
        </div>

        <svg class="mech-stage" id="s3-svg" viewBox="0 0 960 920">
          <!-- Nguồn tiền phí đầu vào -->
          <rect x="20" y="90" width="346" height="140" rx="14" fill="#FFFFFF" stroke="#0F172A" stroke-width="4"/>
          <text x="193" y="150" text-anchor="middle" fill="#0F172A" font-size="30" font-weight="900">PHÍ BẢO HIỂM</text>
          <text x="193" y="196" text-anchor="middle" fill="#334155" font-size="28" font-weight="700">ĐỒNG PHÍ ĐẦU TIÊN</text>

          <!-- Đường dẫn vào Van phân luồng -->
          <line x1="366" y1="160" x2="470" y2="160" stroke="#0F172A" stroke-width="10"/>
          <polygon points="480,100 560,160 480,220 400,160" fill="#1D4ED8"/>
          <text x="480" y="170" text-anchor="middle" fill="#FFFFFF" font-size="30" font-weight="900">VAN</text>

          <!-- Nhánh trên: Chi phí vận hành (bị chặn tách rời) -->
          <path id="s3-pipe-op" d="M 560 160 L 660 160 L 660 250" fill="none" stroke="#64748B" stroke-width="8" stroke-dasharray="220" stroke-dashoffset="220"/>
          <g id="s3-box-op">
            <rect x="520" y="250" width="380" height="150" rx="14" fill="#DCE3EC" stroke="#64748B" stroke-width="3"/>
            <text x="710" y="314" text-anchor="middle" fill="#334155" font-size="30" font-weight="800">CHI PHÍ VẬN HÀNH</text>
            <text x="710" y="362" text-anchor="middle" fill="#B91C1C" font-size="30" font-weight="800">TÁCH BIỆT HOÀN TOÀN</text>
          </g>

          <!-- Nhánh chính dưới: Quỹ dự phòng nghiệp vụ -->
          <path id="s3-pipe-res" d="M 480 220 L 480 500" fill="none" stroke="#D97706" stroke-width="16" stroke-dasharray="300" stroke-dashoffset="300"/>
          <g id="s3-box-res">
            <rect x="80" y="500" width="800" height="270" rx="18" fill="#FEF3C7" stroke="#D97706" stroke-width="5"/>
            <text x="480" y="576" text-anchor="middle" fill="#92400E" font-size="38" font-weight="900">QUỸ DỰ PHÒNG NGHIỆP VỤ</text>
            <rect x="140" y="615" width="680" height="12" rx="6" fill="#D97706"/>
            <text x="480" y="685" text-anchor="middle" fill="#0F172A" font-size="30" font-weight="800">HẠCH TOÁN RIÊNG · KHÓA CHẶT TÀI SẢN</text>
            <text id="s3-mof-badge" x="480" y="736" text-anchor="middle" fill="#1D4ED8" font-size="30" font-weight="900" opacity="0">GIÁM SÁT: BỘ TÀI CHÍNH</text>
          </g>
        </svg>

        <div class="footer-note">
          <span class="footer-label">Khóa tách biệt sổ cái tài sản</span>
          <span class="footer-tag footer-tag-amber">QUỸ DỰ PHÒNG</span>
        </div>
      </div>
    </div>

    <!-- CẢNH 4: ĐIỀU 91 — CÒ KÍCH HOẠT CHUYỂN MẠCH -->
    <div ${sceneAttr("s4")}>
      <div class="scene-frame" id="s4w">
        <div class="meta-top">
          <span>04 / 09 · CĂN CỨ KÍCH HOẠT</span>
          <span>ĐIỀU 91 · LUẬT KDBH 2022</span>
        </div>
        <div class="meta-rule"></div>
        <div class="scene-head">
          <div class="kicker-pill">ĐIỀU 91 LUẬT KDBH 2022</div>
          <div class="headline">KHÔNG ĐƯỢC TỰ Ý DỪNG</div>
          <div class="headline" style="color: var(--accent-cobalt);">CHUYỂN MẠCH BẮT BUỘC</div>
        </div>

        <svg class="mech-stage" id="s4-svg" viewBox="0 0 960 920">
          <!-- Bảng biến cố doanh nghiệp -->
          <rect x="60" y="40" width="840" height="180" rx="14" fill="#FFFFFF" stroke="#B91C1C" stroke-width="4"/>
          <text x="100" y="102" fill="#B91C1C" font-size="30" font-weight="900">KHI DOANH NGHIỆP RƠI VÀO:</text>
          <text x="100" y="164" fill="#0F172A" font-size="32" font-weight="800">KHÓ KHĂN · GIẢI THỂ · SÁP NHẬP · THU HẸP</text>

          <!-- Nút bị khóa chặn -->
          <g id="s4-stop-box">
            <rect x="40" y="290" width="430" height="170" rx="14" fill="#FEE2E2" stroke="#B91C1C" stroke-width="4"/>
            <text x="255" y="362" text-anchor="middle" fill="#B91C1C" font-size="30" font-weight="900">TỰ Ý DỪNG LẠI</text>
            <text id="s4-stop-status" x="255" y="416" text-anchor="middle" fill="#991B1B" font-size="28" font-weight="900">BỊ LUẬT CHẶN KHÓA</text>
          </g>

          <!-- Cần gạt cơ học Điều 91 -->
          <g id="s4-lever-group">
            <rect x="510" y="290" width="410" height="170" rx="14" fill="#DBEAFE" stroke="#1D4ED8" stroke-width="4"/>
            <text x="715" y="362" text-anchor="middle" fill="#1D4ED8" font-size="36" font-weight="900">ĐIỀU 91</text>
            <text x="715" y="416" text-anchor="middle" fill="#0F172A" font-size="30" font-weight="800">LUẬT KDBH 2022</text>
          </g>

          <!-- Đường ray chuyển mạch bên dưới -->
          <line x1="80" y1="620" x2="880" y2="620" stroke="#94A3B8" stroke-width="14"/>
          <path id="s4-switch-rail" d="M 120 620 L 420 620 L 580 760 L 860 760" fill="none" stroke="#1D4ED8" stroke-width="12" stroke-dasharray="860" stroke-dashoffset="860"/>
          <g id="s4-trigger-badge" opacity="0">
            <rect x="200" y="690" width="560" height="130" rx="14" fill="#1D4ED8"/>
            <text x="480" y="746" text-anchor="middle" fill="#FDE047" font-size="32" font-weight="900">KÍCH HOẠT TỰ ĐỘNG</text>
            <text x="480" y="794" text-anchor="middle" fill="#FFFFFF" font-size="30" font-weight="700">CHUYỂN GIAO BẮT BUỘC</text>
          </g>
        </svg>

        <div class="footer-note">
          <span class="footer-label">Kích hoạt tự động theo luật</span>
          <span class="footer-tag">ĐIỀU 91 · 2022</span>
        </div>
      </div>
    </div>

    <!-- CẢNH 5: ĐIỀU 93 — TRẠM KIỂM SOÁT BỘ TÀI CHÍNH -->
    <div ${sceneAttr("s5")}>
      <div class="scene-frame" id="s5w">
        <div class="meta-top">
          <span>05 / 09 · THỦ TỤC PHÊ DUYỆT</span>
          <span>ĐIỀU 93 · BỘ TÀI CHÍNH</span>
        </div>
        <div class="meta-rule"></div>
        <div class="scene-head">
          <div class="kicker-pill">ĐIỀU 93 LUẬT KDBH 2022</div>
          <div class="headline">CẤM SANG TAY NGẦM</div>
          <div class="headline" style="color: var(--accent-cobalt);">BỘ TÀI CHÍNH CHẤP THUẬN</div>
        </div>

        <svg class="mech-stage" id="s5-svg" viewBox="0 0 960 920">
          <!-- Khẩu hiệu cấm sang tay ngầm -->
          <g id="s5-myth">
            <rect x="160" y="40" width="640" height="100" rx="12" fill="#FEE2E2" stroke="#B91C1C" stroke-width="4"/>
            <text x="480" y="102" text-anchor="middle" fill="#B91C1C" font-size="34" font-weight="900">TỰ Ý SANG TAY NGẦM</text>
            <line id="s5-slash" x1="140" y1="90" x2="820" y2="90" stroke="#B91C1C" stroke-width="8" stroke-dasharray="700" stroke-dashoffset="700"/>
          </g>

          <!-- Trạm kiểm duyệt Bộ Tài chính -->
          <rect x="80" y="200" width="800" height="440" rx="18" fill="#FFFFFF" stroke="#1D4ED8" stroke-width="5"/>
          <rect x="80" y="200" width="800" height="86" rx="14" fill="#1D4ED8"/>
          <text x="480" y="256" text-anchor="middle" fill="#FFFFFF" font-size="34" font-weight="900">TRẠM KIỂM DUYỆT · BỘ TÀI CHÍNH</text>

          <!-- 2 Thanh đo chuẩn Công ty B tiếp nhận -->
          <text x="130" y="346" fill="#0F172A" font-size="30" font-weight="800">CHUẨN AN TOÀN VỐN (CÔNG TY B)</text>
          <rect x="130" y="366" width="700" height="36" rx="8" fill="#DCE3EC"/>
          <rect id="s5-bar-cap" x="130" y="366" width="0" height="36" rx="8" fill="#047857"/>

          <text x="130" y="468" fill="#0F172A" font-size="30" font-weight="800">NĂNG LỰC THANH TOÁN</text>
          <rect x="130" y="488" width="700" height="36" rx="8" fill="#DCE3EC"/>
          <rect id="s5-bar-liq" x="130" y="488" width="0" height="36" rx="8" fill="#1D4ED8"/>

          <text x="480" y="596" text-anchor="middle" fill="#334155" font-size="28" font-weight="700">TRÌNH KẾ HOẠCH &amp; CHỈ ĐỊNH ĐƠN VỊ ĐỦ NĂNG LỰC</text>

          <!-- Con dấu Văn bản chấp thuận -->
          <g id="s5-stamp" opacity="0">
            <rect x="130" y="700" width="700" height="140" rx="14" fill="#D1FAE5" stroke="#047857" stroke-width="6"/>
            <text x="480" y="762" text-anchor="middle" fill="#047857" font-size="34" font-weight="900">VĂN BẢN CHẤP THUẬN</text>
            <text x="480" y="810" text-anchor="middle" fill="#0F172A" font-size="28" font-weight="800">ĐIỀU 93 · MỞ RAY CHUYỂN GIAO</text>
          </g>
        </svg>

        <div class="footer-note">
          <span class="footer-label">Giám sát &amp; chỉ định minh bạch</span>
          <span class="footer-tag">ĐIỀU 93 · BỘ TÀI CHÍNH</span>
        </div>
      </div>
    </div>

    <!-- CẢNH 6: ĐIỀU 92 — CÚ KHỚP TOA KÉP -->
    <div ${sceneAttr("s6")}>
      <div class="scene-frame" id="s6w">
        <div class="meta-top">
          <span>06 / 09 · CHUYỂN GIAO TÀI SẢN</span>
          <span>ĐIỀU 92 · LUẬT KDBH 2022</span>
        </div>
        <div class="meta-rule"></div>
        <div class="scene-head">
          <div class="kicker-pill kicker-amber">ĐIỀU 92 · THEN CHỐT NHẤT</div>
          <div class="headline">HỢP ĐỒNG ĐI CÙNG</div>
          <div class="headline" style="color: var(--accent-amber-ink);">TOÀN BỘ TÀI SẢN DỰ PHÒNG</div>
        </div>

        <svg class="mech-stage" id="s6-svg" viewBox="0 0 960 920">
          <!-- Đường ray chạy ngang -->
          <line x1="40" y1="450" x2="920" y2="450" stroke="#334155" stroke-width="18"/>
          <line x1="40" y1="450" x2="920" y2="450" stroke="#1D4ED8" stroke-width="6" stroke-dasharray="28 16"/>

          <!-- Toa 1: Danh mục Hợp đồng -->
          <g id="s6-car-policy">
            <rect x="45" y="210" width="380" height="220" rx="16" fill="#1D4ED8" stroke="#0F172A" stroke-width="4"/>
            <text x="235" y="290" text-anchor="middle" fill="#FFFFFF" font-size="32" font-weight="900">DANH MỤC</text>
            <text x="235" y="338" text-anchor="middle" fill="#FDE047" font-size="34" font-weight="900">HỢP ĐỒNG</text>
            <text x="235" y="394" text-anchor="middle" fill="#DBEAFE" font-size="28" font-weight="700">TRÁCH NHIỆM CHI TRẢ</text>
          </g>

          <!-- Chốt khóa thép ở giữa -->
          <g id="s6-coupler" opacity="0">
            <rect x="440" y="295" width="80" height="50" rx="8" fill="#0F172A"/>
            <rect x="454" y="307" width="52" height="26" rx="4" fill="#FDE047"/>
          </g>

          <!-- Toa 2: Tài sản Quỹ dự phòng -->
          <g id="s6-car-reserve">
            <rect x="535" y="210" width="380" height="220" rx="16" fill="#D97706" stroke="#0F172A" stroke-width="4"/>
            <text x="725" y="290" text-anchor="middle" fill="#FFFFFF" font-size="30" font-weight="900">TÀI SẢN ĐỐI ỨNG</text>
            <text x="725" y="338" text-anchor="middle" fill="#FEF3C7" font-size="34" font-weight="900">QUỸ DỰ PHÒNG</text>
            <text x="725" y="394" text-anchor="middle" fill="#FFFBEB" font-size="28" font-weight="700">NGUỒN TIỀN CHI TRẢ</text>
          </g>

          <!-- Phủ định gánh nợ suông -->
          <g id="s6-no-debt" opacity="0">
            <rect x="80" y="540" width="800" height="120" rx="14" fill="#FEE2E2" stroke="#B91C1C" stroke-width="4"/>
            <text x="480" y="612" text-anchor="middle" fill="#B91C1C" font-size="34" font-weight="900">KHÔNG HỀ GÁNH NỢ SUÔNG</text>
          </g>

          <!-- Xác nhận sang Doanh nghiệp B -->
          <g id="s6-dest" opacity="0">
            <rect x="80" y="700" width="800" height="130" rx="14" fill="#D1FAE5" stroke="#047857" stroke-width="4"/>
            <text x="480" y="758" text-anchor="middle" fill="#047857" font-size="32" font-weight="900">CHUYỂN TRỌN GÓI SANG CÔNG TY B</text>
            <text x="480" y="802" text-anchor="middle" fill="#0F172A" font-size="28" font-weight="800">ĐIỀU 92 · ĐỦ TIỀN CHI TRẢ LÂU DÀI</text>
          </g>
        </svg>

        <div class="footer-note">
          <span class="footer-label">Hợp đồng &amp; Quỹ dự phòng đi liền</span>
          <span class="footer-tag footer-tag-amber">ĐIỀU 92 · ĐỒNG BỘ</span>
        </div>
      </div>
    </div>

    <!-- CẢNH 7: KẾ THỪA NGUYÊN TRẠNG 100% -->
    <div ${sceneAttr("s7")}>
      <div class="scene-frame" id="s7w">
        <div class="meta-top">
          <span>07 / 09 · BẢO LƯU QUYỀN LỢI</span>
          <span>NGUYÊN TRẠNG 100%</span>
        </div>
        <div class="meta-rule"></div>
        <div class="scene-head">
          <div class="kicker-pill kicker-emerald">NGUYÊN TẮC KẾ THỪA</div>
          <div class="headline">GIỮ NGUYÊN TRỌN VẸN</div>
          <div class="headline" style="color: var(--accent-emerald);">100% QUYỀN LỢI HỢP ĐỒNG</div>
        </div>

        <svg class="mech-stage" id="s7-svg" viewBox="0 0 960 920">
          <!-- 4 Thanh chỉ báo chuẩn hóa -->
          <g id="s7-row1">
            <rect x="50" y="50" width="860" height="110" rx="12" fill="#FFFFFF" stroke="#047857" stroke-width="4"/>
            <rect x="50" y="50" width="24" height="110" rx="4" fill="#047857"/>
            <text x="100" y="116" fill="#0F172A" font-size="30" font-weight="800">QUYỀN LỢI BẢO VỆ</text>
            <text x="880" y="116" text-anchor="end" fill="#047857" font-size="30" font-weight="900">GIỮ NGUYÊN</text>
          </g>

          <g id="s7-row2">
            <rect x="50" y="190" width="860" height="110" rx="12" fill="#FFFFFF" stroke="#047857" stroke-width="4"/>
            <rect x="50" y="190" width="24" height="110" rx="4" fill="#047857"/>
            <text x="100" y="256" fill="#0F172A" font-size="30" font-weight="800">ĐIỀU KHOẢN HỢP ĐỒNG</text>
            <text x="880" y="256" text-anchor="end" fill="#047857" font-size="30" font-weight="900">GIỮ NGUYÊN</text>
          </g>

          <g id="s7-row3">
            <rect x="50" y="330" width="860" height="110" rx="12" fill="#FFFFFF" stroke="#047857" stroke-width="4"/>
            <rect x="50" y="330" width="24" height="110" rx="4" fill="#047857"/>
            <text x="100" y="396" fill="#0F172A" font-size="30" font-weight="800">TÀI KHOẢN TÍCH LŨY</text>
            <text x="880" y="396" text-anchor="end" fill="#047857" font-size="30" font-weight="900">BẢO LƯU 100%</text>
          </g>

          <g id="s7-row4">
            <rect x="50" y="470" width="860" height="110" rx="12" fill="#FFFFFF" stroke="#1D4ED8" stroke-width="4"/>
            <rect x="50" y="470" width="24" height="110" rx="4" fill="#1D4ED8"/>
            <text x="100" y="536" fill="#0F172A" font-size="30" font-weight="800">THỜI HẠN HỢP ĐỒNG</text>
            <text x="880" y="536" text-anchor="end" fill="#1D4ED8" font-size="30" font-weight="900">KHÔNG ĐỨT GÃY</text>
          </g>

          <!-- Con dấu 100% Kế thừa nguyên trạng -->
          <g id="s7-stamp" opacity="0">
            <rect x="90" y="640" width="780" height="180" rx="18" fill="#047857" stroke="#0F172A" stroke-width="5"/>
            <text x="480" y="722" text-anchor="middle" fill="#FDE047" font-size="52" font-weight="900">KẾ THỪA 100%</text>
            <text x="480" y="782" text-anchor="middle" fill="#FFFFFF" font-size="32" font-weight="800">NGUYÊN TRẠNG ĐẾN HẾT HỢP ĐỒNG</text>
          </g>
        </svg>

        <div class="footer-note">
          <span class="footer-label">Quyền lợi &amp; tích lũy giữ nguyên</span>
          <span class="footer-tag footer-tag-emerald">100% NGUYÊN TRẠNG</span>
        </div>
      </div>
    </div>

    <!-- CẢNH 8: ĐIỂM MÙ ĐIỀU 92 — QUYỀN TỰ QUYẾT -->
    <div ${sceneAttr("s8")}>
      <div class="scene-frame" id="s8w">
        <div class="meta-top">
          <span>08 / 09 · ĐIỂM MÙ ÍT BIẾT</span>
          <span>ĐIỀU 92 · QUYỀN CHỦ ĐỘNG</span>
        </div>
        <div class="meta-rule"></div>
        <div class="scene-head">
          <div class="kicker-pill">QUYỀN LỰA CHỌN CỦA BẠN</div>
          <div class="headline">KHÔNG BỊ ÉP THỤ ĐỘNG</div>
          <div class="headline" style="color: var(--accent-cobalt);">BÊN MUA NẮM QUYỀN TỰ QUYẾT</div>
        </div>

        <svg class="mech-stage" id="s8-svg" viewBox="0 0 960 920">
          <!-- Khối Bên mua bảo hiểm cầm tay gạt -->
          <rect x="180" y="50" width="600" height="150" rx="16" fill="#0F172A"/>
          <text x="480" y="114" text-anchor="middle" fill="#FDE047" font-size="32" font-weight="900">BÊN MUA BẢO HIỂM (ĐIỀU 92)</text>
          <text x="480" y="164" text-anchor="middle" fill="#FFFFFF" font-size="28" font-weight="700">CHỦ ĐỘNG QUYẾT ĐỊNH HƯỚNG ĐI</text>

          <!-- Trục rẽ nhánh đôi -->
          <line x1="480" y1="200" x2="480" y2="330" stroke="#0F172A" stroke-width="10"/>
          <circle cx="480" cy="340" r="24" fill="#1D4ED8" stroke="#0F172A" stroke-width="5"/>

          <path id="s8-path-left" d="M 480 340 L 235 460 L 235 530" fill="none" stroke="#047857" stroke-width="10" stroke-dasharray="360" stroke-dashoffset="360"/>
          <path id="s8-path-right" d="M 480 340 L 725 460 L 725 530" fill="none" stroke="#1D4ED8" stroke-width="10" stroke-dasharray="360" stroke-dashoffset="360"/>

          <!-- Nhánh 1: Đồng ý chuyển tiếp -->
          <g id="s8-opt-a" opacity="0">
            <rect x="20" y="530" width="430" height="270" rx="16" fill="#D1FAE5" stroke="#047857" stroke-width="5"/>
            <text x="235" y="610" text-anchor="middle" fill="#047857" font-size="32" font-weight="900">NẾU ĐỒNG Ý</text>
            <text x="235" y="676" text-anchor="middle" fill="#0F172A" font-size="30" font-weight="800">TIẾP TỤC HỢP ĐỒNG</text>
            <text x="235" y="728" text-anchor="middle" fill="#334155" font-size="28" font-weight="700">TẠI DOANH NGHIỆP MỚI</text>
          </g>

          <!-- Nhánh 2: Đơn phương chấm dứt -->
          <g id="s8-opt-b" opacity="0">
            <rect x="510" y="530" width="430" height="270" rx="16" fill="#DBEAFE" stroke="#1D4ED8" stroke-width="5"/>
            <text x="725" y="610" text-anchor="middle" fill="#1D4ED8" font-size="32" font-weight="900">NẾU KHÔNG ĐỒNG Ý</text>
            <text x="725" y="676" text-anchor="middle" fill="#0F172A" font-size="30" font-weight="800">ĐƠN PHƯƠNG CHẤM DỨT</text>
            <text x="725" y="728" text-anchor="middle" fill="#334155" font-size="28" font-weight="700">ĐÚNG QUY ĐỊNH LUẬT</text>
          </g>
        </svg>

        <div class="footer-note">
          <span class="footer-label">Minh bạch tuyệt đối · Không ép buộc</span>
          <span class="footer-tag">ĐIỀU 92 · TỰ QUYẾT</span>
        </div>
      </div>
    </div>

    <!-- CẢNH 9: KẾT LUẬN ĐỊNH CHẾ — HÀNH LANG AN TOÀN QUỐC GIA -->
    <div ${sceneAttr("s9")}>
      <div class="scene-frame" id="s9w">
        <div class="meta-top">
          <span>09 / 09 · BẢO CHỨNG THỊ TRƯỜNG</span>
          <span>TIÊU CHUẨN ĐỊNH CHẾ</span>
        </div>
        <div class="meta-rule"></div>
        <div class="scene-head">
          <div class="kicker-pill kicker-emerald">KẾT LUẬN CỐT LÕI</div>
          <div class="headline">KHÔNG PHỤ THUỘC MỘT TÊN TUỔI</div>
          <div class="headline" style="color: var(--accent-cobalt);">BẢO CHỨNG HÀNH LANG QUỐC GIA</div>
        </div>

        <svg class="mech-stage" id="s9-svg" viewBox="0 0 960 920">
          <!-- Hành lang bảo vệ 3 lớp chạy ngang toàn khung -->
          <rect id="s9-corridor-outer" x="40" y="120" width="880" height="535" rx="28" fill="#EFF6FF" stroke="#1D4ED8" stroke-width="5"/>
          <rect id="s9-corridor-mid" x="80" y="170" width="800" height="440" rx="22" fill="#FFFFFF" stroke="#047857" stroke-width="4"/>

          <!-- Các trạm thương hiệu chỉ là trạm dừng trên ray -->
          <line x1="120" y1="395" x2="840" y2="395" stroke="#1D4ED8" stroke-width="14"/>

          <g id="s9-station-a">
            <rect x="105" y="210" width="270" height="96" rx="12" fill="#DCE3EC" stroke="#64748B" stroke-width="3"/>
            <text x="240" y="268" text-anchor="middle" fill="#334155" font-size="28" font-weight="800">THƯƠNG HIỆU A</text>
          </g>

          <g id="s9-station-b">
            <rect x="585" y="210" width="270" height="96" rx="12" fill="#DCE3EC" stroke="#64748B" stroke-width="3"/>
            <text x="720" y="268" text-anchor="middle" fill="#334155" font-size="28" font-weight="800">THƯƠNG HIỆU B</text>
          </g>

          <!-- Khối Hợp Đồng ở trung tâm ray -->
          <g id="s9-center-policy">
            <rect x="240" y="330" width="480" height="130" rx="14" fill="#0F172A" stroke="#FDE047" stroke-width="5"/>
            <text x="480" y="386" text-anchor="middle" fill="#FDE047" font-size="32" font-weight="900">HỢP ĐỒNG CỦA BẠN</text>
            <text x="480" y="430" text-anchor="middle" fill="#FFFFFF" font-size="28" font-weight="700">AN TOÀN LIÊN THÔNG</text>
          </g>

          <text x="480" y="528" text-anchor="middle" fill="#047857" font-size="32" font-weight="900">ĐIỀU 91 · ĐIỀU 92 · ĐIỀU 93</text>
          <text x="480" y="576" text-anchor="middle" fill="#1D4ED8" font-size="28" font-weight="800">LUẬT KINH DOANH BẢO HIỂM 2022</text>

          <!-- Khối kết đọng dưới -->
          <g id="s9-verdict" opacity="0">
            <rect x="90" y="700" width="780" height="140" rx="16" fill="#047857"/>
            <text x="480" y="762" text-anchor="middle" fill="#FDE047" font-size="34" font-weight="900">HÀNH LANG AN TOÀN TÀI CHÍNH QUỐC GIA</text>
            <text x="480" y="810" text-anchor="middle" fill="#FFFFFF" font-size="28" font-weight="800">BẢO HIỂM CHO CHÍNH DOANH NGHIỆP BẢO HIỂM</text>
          </g>
        </svg>

        <div class="footer-note">
          <span class="footer-label">Niềm tin đặt trên nền tảng pháp lý</span>
          <span class="footer-tag footer-tag-emerald">LUẬT KDBH 2022</span>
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
  var rng = createRng(20261115);

  // Vẽ nền Bạch Kim Kỹ Thuật & Lưới Swiss Grid tất định
  (function drawPlatinumGrid() {
    var canvas = document.getElementById('bg-canvas');
    var ctx = canvas.getContext('2d');
    canvas.width = ${WIDTH};
    canvas.height = ${HEIGHT};
    ctx.fillStyle = '#E9EEF4';
    ctx.fillRect(0, 0, ${WIDTH}, ${HEIGHT});

    ctx.fillStyle = 'rgba(15, 23, 42, 0.022)';
    for (var i = 0; i < 36000; i++) {
      var x = rng() * ${WIDTH};
      var y = rng() * ${HEIGHT};
      var sz = rng() * 1.4;
      ctx.fillRect(x, y, sz, sz);
    }

    ctx.strokeStyle = 'rgba(29, 78, 216, 0.075)';
    ctx.lineWidth = 1.5;
    for (var gx = 60; gx < ${WIDTH}; gx += 120) {
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, ${HEIGHT}); ctx.stroke();
    }
    for (var gy = 120; gy < ${HEIGHT}; gy += 120) {
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(${WIDTH}, gy); ctx.stroke();
    }
  })();

  var tl = gsap.timeline({ paused: true });

  // Chuyển động môi trường tất định hữu hạn (chống lỗi freeze frame)
  var dust = document.getElementById('dust');
  for (var mi = 0; mi < 18; mi++) {
    var m = document.createElement('div');
    m.className = 'mote';
    var sz = 4 + rng() * 6;
    m.style.width = sz + 'px';
    m.style.height = sz + 'px';
    m.style.left = Math.round(60 + rng() * (${WIDTH} - 120)) + 'px';
    m.style.top = Math.round(140 + rng() * 1300) + 'px';
    dust.appendChild(m);
    var cyc = 5 + rng() * 4;
    var reps = Math.max(0, Math.floor(TOTAL / cyc) - 1);
    tl.fromTo(m, { y: 0, opacity: 0.14 }, { y: -55 - rng() * 35, opacity: 0.34, duration: cyc, repeat: reps, yoyo: true, ease: 'sine.inOut', immediateRender: true }, 0);
  }

  // Máy quay đa hướng qua 9 cảnh
  SC.forEach(function (s, i) {
    var isLast = i === SC.length - 1;
    var cam = s.cam || 'breathe';
    var fromVars = { scale: 1, x: 0, y: 0 };
    var toVars = { scale: isLast ? 1.015 : 1.04, x: 0, y: 0, duration: s.dur, ease: 'sine.inOut', immediateRender: i === 0 };
    if (cam === 'punch-in') { fromVars = { scale: 1.0, x: 0, y: 0 }; toVars.scale = 1.048; }
    else if (cam === 'pull-back') { fromVars = { scale: 1.048, x: 0, y: 0 }; toVars.scale = 1.0; }
    else if (cam === 'pan-left') { fromVars = { scale: 1.025, x: 16, y: 0 }; toVars.scale = 1.025; toVars.x = -16; }
    else if (cam === 'pan-right') { fromVars = { scale: 1.025, x: -16, y: 0 }; toVars.scale = 1.025; toVars.x = 16; }
    tl.fromTo('#cam', fromVars, toVars, s.start);
  });

  // === CHOREOGRAPHY CẢNH 1 (t = 0.0s hiển thị ngay Frame-0) ===
  tl.to('#s1-comp-a', { scale: 1.03, transformOrigin: '480px 440px', duration: 0.6, ease: 'back.out(1.7)' }, T(4));
  tl.to('#s1-comp-a', { opacity: 0, duration: 0.22, ease: 'power2.inOut' }, K.s1_crack - 0.24);
  tl.fromTo('#s1-alert', { opacity: 0, scale: 0.94, transformOrigin: '480px 440px' }, { opacity: 1, scale: 1, duration: 0.45, ease: 'back.out(1.7)' }, K.s1_crack);
  tl.to('#s1-rail-active', { stroke: '#F87171', duration: 0.35, ease: 'power2.inOut' }, K.s1_dissolve);
  tl.fromTo('#s1-relay-box', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.55, ease: 'elastic.out(1, 0.5)' }, K.s1_relay);

  // === CHOREOGRAPHY CẢNH 2 ===
  var s2Start = SC[1].start;
  tl.fromTo('#s2w .meta-rule', { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: 'expo.out' }, s2Start);
  tl.to('#s2-slash-line', { strokeDashoffset: 0, duration: 0.5, ease: 'expo.out' }, K.s2_slash);
  tl.fromTo('#s2-left', { opacity: 0, x: -40 }, { opacity: 1, x: 0, duration: 0.5, ease: 'power2.inOut' }, K.s2_flip);
  tl.fromTo('#s2-right', { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: 0.55, ease: 'back.out(1.7)' }, K.s2_shield);
  tl.to('#s2-shield-outer', { strokeDashoffset: 0, duration: 0.8, ease: 'expo.out' }, K.s2_law);

  // === CHOREOGRAPHY CẢNH 3 ===
  var s3Start = SC[2].start;
  tl.fromTo('#s3w .meta-rule', { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: 'expo.out' }, s3Start);
  tl.to('#s3-pipe-op', { strokeDashoffset: 0, duration: 0.5, ease: 'power2.inOut' }, K.s3_split);
  tl.fromTo('#s3-box-op', { y: 12 }, { y: 0, duration: 0.4, ease: 'back.out(1.7)' }, K.s3_block_op);
  tl.to('#s3-pipe-res', { strokeDashoffset: 0, duration: 0.6, ease: 'expo.out' }, K.s3_flow_res);
  tl.fromTo('#s3-box-res', { y: 16 }, { y: 0, duration: 0.5, ease: 'back.out(1.7)' }, K.s3_flow_res);
  tl.fromTo('#s3-mof-badge', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, ease: 'expo.out' }, K.s3_mof);

  // === CHOREOGRAPHY CẢNH 4 ===
  var s4Start = SC[3].start;
  tl.fromTo('#s4w .meta-rule', { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: 'expo.out' }, s4Start);
  tl.fromTo('#s4-stop-box', { scale: 1, transformOrigin: '255px 375px' }, { scale: 1.04, duration: 0.4, ease: 'back.out(1.7)' }, K.s4_lock);
  tl.fromTo('#s4-lever-group', { rotation: -6, transformOrigin: '715px 375px' }, { rotation: 0, duration: 0.55, ease: 'elastic.out(1, 0.5)' }, K.s4_art91);
  tl.to('#s4-switch-rail', { strokeDashoffset: 0, duration: 0.7, ease: 'expo.out' }, K.s4_art91);
  tl.fromTo('#s4-trigger-badge', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.45, ease: 'back.out(1.7)' }, K.s4_art91);
  tl.to('#s4-trigger-badge', { scale: 1.03, transformOrigin: '480px 755px', duration: 0.35, ease: 'back.out(1.7)' }, K.s4_lever);

  // === CHOREOGRAPHY CẢNH 5 ===
  var s5Start = SC[4].start;
  tl.fromTo('#s5w .meta-rule', { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: 'expo.out' }, s5Start);
  tl.to('#s5-slash', { strokeDashoffset: 0, duration: 0.45, ease: 'expo.out' }, K.s5_no_shadow);
  tl.to('#s5-bar-cap', { attr: { width: 660 }, duration: 0.75, ease: 'expo.out' }, K.s5_cap);
  tl.to('#s5-bar-liq', { attr: { width: 680 }, duration: 0.75, ease: 'expo.out' }, K.s5_liq);
  tl.fromTo('#s5-stamp', { opacity: 0, scale: 1.16, transformOrigin: '480px 770px' }, { opacity: 1, scale: 1, duration: 0.45, ease: 'back.out(1.7)' }, K.s5_approve);

  // === CHOREOGRAPHY CẢNH 6 ===
  var s6Start = SC[5].start;
  tl.fromTo('#s6w .meta-rule', { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: 'expo.out' }, s6Start);
  tl.fromTo('#s6-car-policy', { x: -40 }, { x: 20, duration: 0.65, ease: 'power2.inOut' }, K.s6_art92);
  tl.fromTo('#s6-car-reserve', { x: 40 }, { x: -20, duration: 0.65, ease: 'power2.inOut' }, K.s6_couple);
  tl.fromTo('#s6-coupler', { opacity: 0, scale: 0.6, transformOrigin: '480px 320px' }, { opacity: 1, scale: 1, duration: 0.45, ease: 'elastic.out(1, 0.5)' }, K.s6_couple);
  tl.fromTo('#s6-no-debt', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.45, ease: 'back.out(1.7)' }, K.s6_no_empty);
  tl.fromTo('#s6-dest', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.5, ease: 'expo.out' }, K.s6_lock_go);

  // === CHOREOGRAPHY CẢNH 7 ===
  var s7Start = SC[6].start;
  tl.fromTo('#s7w .meta-rule', { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: 'expo.out' }, s7Start);
  tl.fromTo('#s7-row1', { x: -24 }, { x: 0, duration: 0.4, ease: 'expo.out' }, s7Start + 0.05);
  tl.fromTo('#s7-row2', { x: -24 }, { x: 0, duration: 0.4, ease: 'expo.out' }, s7Start + 0.16);
  tl.fromTo('#s7-row3', { x: -24 }, { x: 0, duration: 0.4, ease: 'expo.out' }, s7Start + 0.27);
  tl.fromTo('#s7-row4', { x: -24 }, { x: 0, duration: 0.4, ease: 'expo.out' }, s7Start + 0.38);
  tl.to('#s7-row1', { scale: 1.02, transformOrigin: '480px 105px', duration: 0.25, ease: 'back.out(1.7)' }, K.s7_scan);
  tl.to('#s7-row1', { scale: 1, duration: 0.25, ease: 'power2.inOut' }, K.s7_scan + 0.28);
  tl.to('#s7-row2', { scale: 1.02, transformOrigin: '480px 245px', duration: 0.25, ease: 'back.out(1.7)' }, K.s7_terms);
  tl.to('#s7-row2', { scale: 1, duration: 0.25, ease: 'power2.inOut' }, K.s7_terms + 0.28);
  tl.to('#s7-row3', { scale: 1.02, transformOrigin: '480px 385px', duration: 0.25, ease: 'back.out(1.7)' }, K.s7_acc);
  tl.to('#s7-row3', { scale: 1, duration: 0.25, ease: 'power2.inOut' }, K.s7_acc + 0.28);
  tl.to('#s7-row4', { scale: 1.02, transformOrigin: '480px 525px', duration: 0.25, ease: 'back.out(1.7)' }, K.s7_keep);
  tl.to('#s7-row4', { scale: 1, duration: 0.25, ease: 'power2.inOut' }, K.s7_keep + 0.28);
  tl.fromTo('#s7-stamp', { opacity: 0, scale: 1.18, transformOrigin: '480px 730px' }, { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(1.7)' }, K.s7_stamp);

  // === CHOREOGRAPHY CẢNH 8 ===
  var s8Start = SC[7].start;
  tl.fromTo('#s8w .meta-rule', { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: 'expo.out' }, s8Start);
  tl.to('#s8-path-left', { strokeDashoffset: 0, duration: 0.55, ease: 'expo.out' }, K.s8_no_force);
  tl.to('#s8-path-right', { strokeDashoffset: 0, duration: 0.55, ease: 'expo.out' }, K.s8_branch);
  tl.fromTo('#s8-opt-a', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.45, ease: 'back.out(1.7)' }, K.s8_branch);
  tl.fromTo('#s8-opt-b', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.5, ease: 'back.out(1.7)' }, K.s8_right);

  // === CHOREOGRAPHY CẢNH 9 ===
  var s9Start = SC[8].start;
  tl.fromTo('#s9w .meta-rule', { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: 'expo.out' }, s9Start);
  tl.fromTo('#s9-center-policy', { scale: 1, transformOrigin: '480px 390px' }, { scale: 1.05, duration: 0.6, ease: 'elastic.out(1, 0.5)' }, K.s9_brand);
  tl.fromTo('#s9-verdict', { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.55, ease: 'back.out(1.7)' }, K.s9_corridor);
  tl.to('#s9-center-policy', { scale: 1.0, duration: 0.8, ease: 'sine.inOut' }, K.s9_national);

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
      tl.fromTo(w, { scale: 1, y: 0, color: 'rgba(248, 250, 252, 0.72)' }, { scale: 1.18, y: -6, color: '#FDE047', duration: 0.1, ease: 'back.out(3)', immediateRender: false }, ws);
      tl.to(w, { scale: 1, y: 0, color: '#F8FAFC', duration: 0.12, ease: 'power2.inOut' }, we);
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
  "check-pop",
  "reveal-sequence",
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
    coreMessage: "Cơ chế chuyển giao danh mục bắt buộc theo Điều 91, 92, 93 Luật Kinh doanh Bảo hiểm 2022 bảo chứng quyền lợi khách hàng ở cấp độ quốc gia.",
    audience: "Người tham gia bảo hiểm nhân thọ & độc giả quan tâm chuẩn hóa tài chính",
    tone: "Phân tích chuẩn xác, sắc sảo, minh bạch",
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
        layout: idx === 0 ? "hook-dark-obsidian" : "swiss-rail-diagram",
        focalPoint: "center-rail"
      },
      motionIntent: [{ type: motionMap[idx] || "fade-in", subject: `${s.id}-svg` }],
      assets: [
        { id: "font-regular", type: "font", path: "assets/fonts/BeVietnamPro-Regular.ttf" },
        { id: "font-bold", type: "font", path: "assets/fonts/BeVietnamPro-Bold.ttf" },
        { id: "font-black", type: "font", path: "assets/fonts/BeVietnamPro-Black.ttf" }
      ]
    }))
  },
  engineRouting: {
    suggestedEngine: "HYPERFRAMES",
    reason: "Pure Bespoke V4 Compiler (Swiss Failover Rail + GSAP T(wordIndex))"
  }
};

fs.writeFileSync(path.join(DIR, "specs", "video-spec.json"), JSON.stringify(videoSpec, null, 2) + "\n", "utf8");
fs.writeFileSync(
  path.join(DIR, "storyboard.json"),
  JSON.stringify({ projectId: PROJECT_ID, format: ASPECT, width: WIDTH, height: HEIGHT, totalDurationSec: TOTAL, scenes }, null, 2) + "\n",
  "utf8"
);

console.log(`Built ${PROJECT_ID}: ${scenes.length} scenes, ${words.length} words, TOTAL=${TOTAL}s (${WIDTH}x${HEIGHT})`);
