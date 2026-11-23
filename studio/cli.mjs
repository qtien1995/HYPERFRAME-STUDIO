#!/usr/bin/env node
import minimist from "minimist";
import { runDoctor } from "./commands/doctor.mjs";
import { initProject } from "./commands/init.mjs";
import { addFontFamily, listFonts, syncProjectFonts } from "./commands/fonts.mjs";
import { generateVoice } from "./commands/voice.mjs";
import { buildCaptions } from "./commands/captions.mjs";
import { runCutout, runSilenceDetect } from "./commands/footage.mjs";
import { lintProject } from "./commands/lint.mjs";
import { renderProject } from "./commands/render.mjs";
import { verifyProject } from "./commands/verify.mjs";
import { runPreview } from "./commands/preview.mjs";
import { packageProject } from "./commands/package.mjs";

function printHelp() {
  console.log(`
🎬 HyperFrame Studio V5 — HyperFrames-Native Creative Video OS
================================================================
Usage: npm run studio -- <command> [args] [options]

Commands:
  doctor [--json]                         Kiem tra suc khoe moi truong
  init <id> [options]                     Tao du an HyperFrames-native moi
       [--format 16:9|9:16|1:1|4:5|WxH] [--fps 30] [--duration 4]
       [--profile broadcast|music|silent|footage] [--brand none|<id>]
       [--fonts be-vietnam-pro,roboto-mono] [--title "..."]
  fonts list [--json]                     Xem kho font tieng Viet cuc bo
  fonts add "<Family:wght@...>" [--category sans|serif|display|mono|hand] [--allow-latin-only]
  fonts sync <id> [--fonts a,b]           Copy font vao du an & tao fonts.css
  voice <id> [--text "..." | --script <file>] [--voice "Hải Đăng"] [--speed 1.0] [--out assets/audio/narration.mp3] [--align]
  captions <id> [--timing assets/audio/timing.json] [--style editorial|karaoke|minimal] [--max-words 4] [--inject]
  cutout <video> <out-dir> [--format webm|frames|both] [--ratio 0.4] [--start 0] [--dur <sec>]
  silence <media> [--noise -30] [--min-dur 0.45] [--pad 0.12] [--out <json>]
  lint <id>                               Kiem tra Fact-check (script.md) & Brand Policy
  render <id> [--quality looks|draft|delivery] [--profile auto|broadcast|music|silent|footage] [--raw-audio] [--force]
  verify <id> [--target output/final.mp4] [--profile auto|...] [--max-freeze 3.0] [--max-black 1.5] [--json]
  preview [id]                            Mo HyperFrames Studio preview
  package <id> [--target output/final.mp4] Trich 3 thumbnails + chapters.json
`);
}

async function main() {
  const argv = minimist(process.argv.slice(2), {
    boolean: ["json", "force", "inject", "align", "raw-audio", "skip-lint", "skip-check", "skip-verify", "allow-latin-only", "help"],
    string: ["format", "profile", "brand", "fonts", "title", "voice", "text", "script", "out", "timing", "style", "category", "target", "quality", "vf"],
  });

  const [cmd, subOrTarget, third] = argv._;
  if (!cmd || cmd === "help" || argv.help) {
    printHelp();
    return;
  }

  switch (cmd) {
    case "doctor": {
      const report = await runDoctor({ json: argv.json });
      if (!report.ok) process.exitCode = 1;
      return;
    }
    case "init": {
      const target = subOrTarget || argv.project;
      await initProject(target, argv);
      return;
    }
    case "fonts": {
      if (!subOrTarget || subOrTarget === "list") {
        listFonts({ json: argv.json });
      } else if (subOrTarget === "add") {
        await addFontFamily(third || argv.family, {
          category: argv.category || "sans",
          allowLatinOnly: argv["allow-latin-only"],
        });
      } else if (subOrTarget === "sync") {
        const target = third || argv.project;
        syncProjectFonts(
          (await import("./lib/paths.mjs")).resolveProjectDir(target),
          argv.fonts ? argv.fonts.split(",") : undefined
        );
        console.log(`✅ Da sync font cho ${target}`);
      } else {
        throw new Error(`Khong ro lenh con 'fonts ${subOrTarget}'. Dung: list | add | sync`);
      }
      return;
    }
    case "voice": {
      const target = subOrTarget || argv.project;
      await generateVoice(target, argv);
      return;
    }
    case "captions": {
      const target = subOrTarget || argv.project;
      buildCaptions(target, argv);
      return;
    }
    case "cutout": {
      runCutout(subOrTarget, third, argv);
      return;
    }
    case "silence": {
      runSilenceDetect(subOrTarget, argv);
      return;
    }
    case "lint": {
      const target = subOrTarget || argv.project;
      const res = lintProject(target);
      if (!res.passed) process.exitCode = 1;
      return;
    }
    case "render": {
      const target = subOrTarget || argv.project;
      renderProject(target, argv);
      return;
    }
    case "verify": {
      const target = subOrTarget || argv.project;
      const res = verifyProject(target, argv);
      if (!res.passed) process.exitCode = 1;
      return;
    }
    case "preview": {
      runPreview(subOrTarget || argv.project);
      return;
    }
    case "package": {
      const target = subOrTarget || argv.project;
      packageProject(target, argv);
      return;
    }
    default:
      throw new Error(`Lenh khong ton tai: '${cmd}'. Chay 'npm run studio -- help' de xem huong dan.`);
  }
}

main().catch((err) => {
  console.error(`\n❌ [studio] ${err.message}`);
  process.exitCode = 1;
});
