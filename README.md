# HyperFrame Studio V6

**Craft-First HyperFrames Video Toolbox** — Không gian sản xuất video tự do mọi thể loại dựa trên **HyperFrames CLI v0.9.15**, đi kèm kho tài nguyên Việt hóa cục bộ và bộ CLI gọn nhẹ (`studio`).

## Yêu cầu hệ thống

- **Node.js** `>= 20` · **HyperFrames CLI** (`hyperframes@^0.9.15`) · **FFmpeg & FFprobe** (`.tools/ffmpeg/` hoặc `PATH`)
- *(Tùy chọn)* **CIT Voice Studio (`:8001`)**: thu giọng tiếng Việt 48kHz (`npm run services`)
- *(Tùy chọn)* **Python + `onnxruntime` + `Pillow` + `numpy`**: tách nền video bằng `studio cutout`

```powershell
npm run doctor
```

## Cấu trúc Workspace

```text
├── AGENTS.md           # Hướng dẫn sáng tạo gọn nhẹ V6
├── studio/
│   ├── cli.mjs         # CLI entrypoint
│   ├── lib/            # paths, config, services, media-probe, EBU R128 master
│   ├── commands/       # doctor, init, fonts, voice, captions, footage, render, verify, preview, package
│   ├── tools/          # cutout.py (RVM), start-services.ps1
│   └── tests/          # unit.test.mjs & e2e.test.mjs
├── assets/
│   ├── fonts/          # 5 họ font Việt WOFF2 (Be Vietnam Pro, Roboto Mono, Playfair Display, Oswald, Patrick Hand)
│   ├── audio/sfx/      # 11 SFX cục bộ
│   └── vendor/         # gsap.min.js, three.module.js, three.core.js
├── projects/           # Các dự án video độc lập
└── .agents/skills/     # 15 skill chuẩn HyperFrames (animation, audio, core, creative, media-use, reverse, ...)
```

## Lệnh CLI (`studio`)

| Lệnh | Công dụng |
| :--- | :--- |
| `npm run doctor` | Kiểm tra HyperFrames, FFmpeg, Assets (Fonts/SFX/GSAP/Three.js), CIT Voice, Cutout |
| `npm run services` | Mở CIT Voice Studio (`:8001`) |
| `npm run preview -- <id>` | Mở HyperFrames Studio preview |
| `npm run studio -- init <id> [opts]` | Tạo dự án mới (`--format`, `--fps`, `--duration`, `--profile`, `--three`, `--fonts`) |
| `npm run studio -- fonts list\|add\|sync` | Quản lý kho font tiếng Việt cục bộ |
| `npm run studio -- voice <id> --scenes scenes.json` | Thu giọng Việt 48kHz tách từng cảnh (có padding + `timing.json`/`timing.js`/`.srt`) |
| `npm run studio -- voice <id> --script script.md` | Thu giọng Việt 48kHz nguyên bài |
| `npm run studio -- captions <id> --style karaoke-clean --inject` | Sinh phụ đề (`karaoke-clean`, `karaoke`, `editorial`, `minimal`) không chồng tween |
| `npm run studio -- silence <media>` | Phát hiện khoảng lặng và trả JSON đoạn thoại cần giữ |
| `npm run studio -- cutout <video> <out-dir>` | Tách nền người nói sang WebM alpha (RVM ONNX) |
| `npm run studio -- render <id>` | `hyperframes check` → `render` → EBU R128 2-pass → `verify` |
| `npm run studio -- verify <id>` | Kiểm định MP4 theo profile (`broadcast`/`music`/`silent`/`footage`) |
| `npm run studio -- package <id>` | Trích 3 thumbnail (`hook`/`climax`/`outro`) + `chapters.json` |

## Kiểm thử

```powershell
npm test           # Unit tests nhanh (studio/tests/unit.test.mjs)
npm run test:e2e   # E2E render thật qua HyperFrames -> Mastering -> Verify
```
