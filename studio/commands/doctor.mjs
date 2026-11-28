import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { ASSETS_DIR, ROOT, resolveHyperframesCli, resolveMediaBinary } from "../lib/paths.mjs";
import { ensureCitVoiceStudio } from "../lib/services.mjs";

function checkHyperframes() {
  const cli = resolveHyperframesCli();
  try {
    const res = spawnSync(cli.bin, [...cli.prefixArgs, "--version"], {
      encoding: "utf8",
      shell: cli.shell,
      timeout: 15000,
    });
    if (res.status === 0) {
      let version = (res.stdout || "").trim() || "unknown";
      const pkgPath = path.join(ROOT, "node_modules", "hyperframes", "package.json");
      if (fs.existsSync(pkgPath)) {
        try {
          version = JSON.parse(fs.readFileSync(pkgPath, "utf8")).version || version;
        } catch {}
      }
      return { ok: true, detail: `hyperframes v${version}` };
    }
    return { ok: false, detail: res.stderr || "HyperFrames CLI exited non-zero" };
  } catch (err) {
    return { ok: false, detail: err.message };
  }
}

function checkFfmpeg() {
  const ffmpeg = resolveMediaBinary("ffmpeg", { required: false });
  const ffprobe = resolveMediaBinary("ffprobe", { required: false });
  if (ffmpeg && ffprobe) {
    return { ok: true, detail: `ffmpeg (${ffmpeg}) + ffprobe (${ffprobe})` };
  }
  return { ok: false, detail: "Khong tim thay ffmpeg/ffprobe hoat dong" };
}

function checkPythonCutout() {
  try {
    const res = spawnSync("python", ["-c", "import onnxruntime, PIL, numpy; print('ok')"], {
      encoding: "utf8",
      timeout: 8000,
    });
    if (res.status === 0 && res.stdout.includes("ok")) {
      return { ok: true, detail: "Python + onnxruntime + Pillow + numpy san sang (studio cutout)" };
    }
  } catch {}
  return {
    ok: false,
    detail: "Chua du Python/onnxruntime (tuy chon — chi can khi chay studio cutout)",
  };
}

function checkSharedAssets() {
  const manifestPath = path.join(ASSETS_DIR, "fonts", "manifest.json");
  let fontCount = 0;
  let fontNames = [];
  if (fs.existsSync(manifestPath)) {
    try {
      const m = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
      fontNames = Object.keys(m.families || {});
      fontCount = fontNames.length;
    } catch {}
  }

  const sfxDir = path.join(ASSETS_DIR, "audio", "sfx");
  const sfxCount = fs.existsSync(sfxDir)
    ? fs.readdirSync(sfxDir).filter((f) => /\.(mp3|wav|ogg|m4a)$/i.test(f)).length
    : 0;
  const hasGsap = fs.existsSync(path.join(ASSETS_DIR, "vendor", "gsap.min.js"));
  const hasThree = fs.existsSync(path.join(ASSETS_DIR, "vendor", "three.module.js"));

  return {
    ok: fontCount > 0 && hasGsap,
    detail: `${fontCount} ho font Viet (${fontNames.join(", ") || "none"}), ${sfxCount} SFX, GSAP ${hasGsap ? "OK" : "MISSING"}, Three.js ${hasThree ? "OK" : "OPTIONAL"}`,
  };
}

export async function runDoctor({ json = false } = {}) {
  const hf = checkHyperframes();
  const ff = checkFfmpeg();
  const cit = await ensureCitVoiceStudio(2000);
  const py = checkPythonCutout();
  const assets = checkSharedAssets();

  const report = {
    ok: hf.ok && ff.ok && assets.ok,
    checks: [
      { id: "node", name: "Node.js Runtime", required: true, status: "PASS", detail: `${process.version} (${process.platform})` },
      { id: "hyperframes", name: "HyperFrames CLI", required: true, status: hf.ok ? "PASS" : "FAIL", detail: hf.detail },
      { id: "ffmpeg", name: "FFmpeg & FFprobe", required: true, status: ff.ok ? "PASS" : "FAIL", detail: ff.detail },
      { id: "assets", name: "Shared Studio Assets", required: true, status: assets.ok ? "PASS" : "FAIL", detail: assets.detail },
      {
        id: "citVoice",
        name: "CIT Voice Studio (:8001)",
        required: false,
        status: cit.ok ? "READY" : "STANDBY",
        detail: cit.ok
          ? "Online tai http://127.0.0.1:8001 (san sang tao giong Viet 48kHz)"
          : "Offline (tuy chon — chay 'npm run services' khi can thu voice Viet)",
      },
      {
        id: "pythonCutout",
        name: "Python Cutout AI (RVM)",
        required: false,
        status: py.ok ? "READY" : "STANDBY",
        detail: py.detail,
      },
    ],
  };

  if (json) {
    console.log(JSON.stringify(report, null, 2));
    return report;
  }

  console.log("\n==================================================");
  console.log("   HYPERFRAME STUDIO V6 — SYSTEM HEALTH CHECK");
  console.log("==================================================\n");
  for (const item of report.checks) {
    const icon = item.status === "PASS" || item.status === "READY" ? "✅" : item.status === "STANDBY" ? "🟡" : "❌";
    console.log(`${icon} [${item.status}] ${item.name}`);
    console.log(`   └─ ${item.detail}\n`);
  }
  console.log("--------------------------------------------------");
  console.log(report.ok ? "🎉 Core Studio V6 san sang hoat dong!\n" : "⚠️ Mot so thanh phan bat buoc dang thieu.\n");
  return report;
}
