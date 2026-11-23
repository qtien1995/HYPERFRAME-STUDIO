# HyperFrame Studio V5

**HyperFrames-Native Full-Spectrum Creative Video OS** — Không gian sản xuất video tự do mọi chủ đề, mọi thể loại (Code-Driven 2D/3D/Shader/Data, AI Hybrid, Talking-Head, Product Launch, Music Video, Kinetic Type) dựa trên **HyperFrames CLI v0.9.15 + GSAP** và bộ công cụ CLI gọn nhẹ (`studio`).

---

## 1. Yêu cầu hệ thống

- **Node.js** `>= 20` (đã kiểm thử trên `v24.15.0`)
- **HyperFrames CLI** (`hyperframes@^0.9.15` cài cục bộ trong `node_modules`)
- **FFmpeg & FFprobe** (trên `PATH` hoặc `.tools/ffmpeg/`)
- *(Tùy chọn)* **CIT Voice Studio (`:8001`)**: sinh giọng đọc tiếng Việt 48kHz (`npm run services`)
- *(Tùy chọn)* **Python + `onnxruntime` + `Pillow` + `numpy`**: chạy `studio cutout` tách nền người nói

Kiểm tra nhanh toàn hệ thống:
```powershell
npm run doctor
```

---

## 2. Cấu trúc Workspace

```text
├── AGENTS.md                   # Luật điều hành V5 & 1-Stop Creative Flow
├── studio/
│   ├── cli.mjs                 # Single CLI entrypoint
│   ├── lib/                    # paths, config, services, media-probe, non-destructive EBU R128 master
│   ├── commands/               # doctor, init, fonts, voice, captions, footage, lint, render, verify, preview, package
│   ├── tools/                  # cutout.py (RVM), start-services.ps1
│   └── tests/                  # unit.test.mjs & e2e.test.mjs
├── assets/
│   ├── fonts/                  # 5 họ font tiếng Việt WOFF2 cục bộ (Be Vietnam Pro, Roboto Mono, Playfair Display, Oswald, Patrick Hand)
│   ├── audio/sfx/              # Kho 11 SFX cục bộ
│   └── vendor/gsap.min.js      # GSAP cục bộ
├── brand/                      # Hồ sơ thương hiệu cắm-rút (tùy chọn, mặc định brand: none)
├── projects/                   # Các dự án video V5 (mỗi dự án là 1 HyperFrames composition độc lập)
├── _archive/projects-v4/       # Lưu trữ nguyên vẹn các dự án V4 cũ
└── .agents/skills/
    ├── video-director/         # Skill điều phối sáng tạo V5
    └── ...                     # Bộ skill official HyperFrames, Media, Figma, Reverse, Content Studio
```

---

## 3. Các lệnh CLI (`studio`)

| Lệnh | Công dụng |
| :--- | :--- |
| `npm run doctor` | Kiểm tra HyperFrames, FFmpeg, Assets, CIT Voice, Python Cutout |
| `npm run services` | Mở CIT Voice Studio (`:8001`) |
| `npm run preview -- <id>` | Mở HyperFrames Studio preview cho dự án |
| `npm run studio -- init <id> [opts]` | Tạo dự án mới (`--format 16:9\|9:16\|1:1\|4:5\|WxH`, `--profile broadcast\|music\|silent\|footage`, `--brand none\|<id>`, `--fonts ...`) |
| `npm run studio -- fonts list` | Liệt kê bộ font tiếng Việt cục bộ đã cài |
| `npm run studio -- fonts add "<Family:wght@...>"` | Tải thêm font từ Google Fonts (tự kiểm tra đủ subset `vietnamese`) |
| `npm run studio -- fonts sync <id> --fonts a,b` | Đồng bộ các họ font vào `projects/<id>/assets/fonts/` |
| `npm run studio -- voice <id> --script script.md` | Thu giọng Việt 48kHz + sinh `timing.json`, `timing.js` (`T()`/`E()`/`anchor()`), `.srt`, `word-map.txt` |
| `npm run studio -- captions <id> --style editorial\|karaoke\|minimal --inject` | Sinh `compositions/captions.html` chuẩn không chồng lấp |
| `npm run studio -- silence <media>` | Phân tích khoảng lặng FFmpeg trả JSON các đoạn thoại cần giữ |
| `npm run studio -- cutout <video> <out-dir>` | Tách nền người nói sang WebM alpha trong suốt (RVM ONNX) |
| `npm run studio -- lint <id>` | Kiểm tra fact-check so với `script.md` & brand CTA policy |
| `npm run studio -- render <id>` | Kiểm tra `REVIEW.md` tươi + `lint` + `hyperframes check` → render → EBU R128 2-pass → `verify` |
| `npm run studio -- verify <id>` | Kiểm định kỹ thuật MP4 thích ứng theo profile (`broadcast`/`music`/`silent`/`footage`) |
| `npm run studio -- package <id>` | Trích 3 thumbnail (`hook`/`climax`/`outro`) + `chapters.json` |

---

## 4. Kiểm thử

```powershell
npm test           # Chạy bộ unit test offline nhanh (studio/tests/unit.test.mjs)
npm run test:e2e   # Chạy E2E render thật qua HyperFrames -> Mastering -> Verify
```
