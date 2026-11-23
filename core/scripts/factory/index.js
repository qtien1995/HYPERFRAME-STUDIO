import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import minimist from "minimist";
import { validateSpec } from "../../schemas/zod.js";
import { duration } from "./media.js";
import { appendAuditLog } from "./audit-log.js";
import { auditProjectComposition } from "../validate/composition-audit.js";
import qcValidator from "./qc-validator.cjs";
import {
  ROOT,
  artifactPath,
  approveGate,
  evaluate,
  invalidateFrom,
  narrationFromScript,
  projectDir,
  readState,
  recordStage,
  stageInput
} from "./state.js";
import { loadProjectConfig } from "./project-config.js";

const { validateQcSignoff } = qcValidator;

// Kiểm tra CTA bị cấm theo brand của dự án (chỉ chạy khi dự án có brand và brand khai báo forbiddenCtaPatterns)
function checkBrandCta(project, content, filename) {
  const { brandProfile } = loadProjectConfig(project);
  if (!brandProfile || !Array.isArray(brandProfile.forbiddenCtaPatterns)) return;
  for (const pattern of brandProfile.forbiddenCtaPatterns) {
    if (new RegExp(pattern, "i").test(content)) {
      throw new Error(
        `[BRAND CTA VIOLATION]: '${filename}' chứa CTA bị cấm bởi brand '${brandProfile.id}' (pattern: ${pattern}). ` +
        (brandProfile.cta ? `Dùng CTA chuẩn của brand: ${brandProfile.cta}` : "")
      );
    }
  }
}

function requireDesign(project) {
  const file = artifactPath(project, "DESIGN.md");
  if (!fs.existsSync(file) || fs.statSync(file).size < 500) {
    throw new Error(
      `[PHASE 1 LOCK]: Thiếu hoặc chưa hoàn chỉnh 'projects/${project}/DESIGN.md' (yêu cầu >= 500 bytes). ` +
      `Bắt buộc hoàn thành bản hợp đồng thiết kế DESIGN.md (Design Tokens :root, Typography, Motion, Anti-AI Slop) trước khi chốt Gate 2.`
    );
  }
  const content = fs.readFileSync(file, "utf8");
  if (!content.includes(":root")) {
    throw new Error(
      `[PHASE 1 LOCK]: 'projects/${project}/DESIGN.md' thiếu hệ token ':root'. Phải khóa bảng màu bằng CSS variables trước khi qua Gate 2.`
    );
  }
  checkBrandCta(project, content, `projects/${project}/DESIGN.md`);
}

function requireBlueprint(project) {
  const file = artifactPath(project, "PRODUCTION-BLUEPRINT.md");
  if (!fs.existsSync(file) || fs.statSync(file).size < 800) {
    throw new Error(
      `[PHASE 2/3 LOCK]: Thiếu hoặc chưa hoàn chỉnh 'projects/${project}/PRODUCTION-BLUEPRINT.md' (yêu cầu >= 800 bytes). ` +
      `Cấm nhảy cóc từ TTS sang viết code! Bắt buộc hoàn thành PRODUCTION-BLUEPRINT.md (Word Map/anchor, Palette :root, DOM/SVG và kịch bản GSAP T(wordIndex)) trước khi sang code.`
    );
  }
  const content = fs.readFileSync(file, "utf8");
  const requiredTokens = ["anchor", "T(", ":root"];
  const missing = requiredTokens.filter(t => !content.includes(t));
  if (missing.length > 0) {
    throw new Error(
      `[PHASE 2/3 LOCK]: 'projects/${project}/PRODUCTION-BLUEPRINT.md' thiếu các thành phần kỹ thuật bắt buộc: [${missing.join(", ")}]. ` +
      `Phải định nghĩa đủ anchor(), T(wordIndex) và :root palette trong Blueprint.`
    );
  }
  checkBrandCta(project, content, `projects/${project}/PRODUCTION-BLUEPRINT.md`);
}

function requireCompiler(project) {
  const compilerFile = artifactPath(project, "build-index.cjs");
  const htmlFile = artifactPath(project, "index.html");
  if (!fs.existsSync(compilerFile) || fs.statSync(compilerFile).size < 1000) {
    throw new Error(
      `[PHASE 3 LOCK]: Thiếu trình biên dịch 'projects/${project}/build-index.cjs' (>= 1000 bytes). ` +
      `Engine yêu cầu viết build-index.cjs đồng bộ từng từ từ timing.json để sinh index.html, video-spec.json và storyboard.json.`
    );
  }
  if (!fs.existsSync(htmlFile) || fs.statSync(htmlFile).size < 1000) {
    throw new Error(
      `[PHASE 3 LOCK]: Thiếu hoặc rỗng 'projects/${project}/index.html'. Chạy 'node projects/${project}/build-index.cjs' trước.`
    );
  }
  const code = fs.readFileSync(compilerFile, "utf8");
  checkBrandCta(project, code, `projects/${project}/build-index.cjs`);

  const compAudit = auditProjectComposition(project, projectDir(project));
  if (!compAudit.passed) {
    const details = compAudit.errors.map(e => `  - [${e.code}] ${e.message}`).join("\n");
    throw new Error(`[COMPOSITION AUDIT BLOCKED]: 'projects/${project}' vi phạm chuẩn thiết kế/chất lượng:\n${details}`);
  }
}

function requireSpec(project) {
  const file = artifactPath(project, "specs/video-spec.json");
  const spec = JSON.parse(fs.readFileSync(file, "utf8"));
  const result = validateSpec(spec);
  if (!result.valid) throw new Error(`Invalid VideoSpec: ${JSON.stringify(result.errors)}`);
  for (const scene of spec.script.scenes) {
    for (const asset of scene.assets) {
      const assetFile = artifactPath(project, asset.path);
      if (!fs.existsSync(assetFile) || fs.statSync(assetFile).size === 0) throw new Error(`Missing asset: ${asset.path}`);
    }
  }
  return spec;
}

function requireTechnicalQa(project) {
  const file = artifactPath(project, "output/final-qc.json");
  const qc = JSON.parse(fs.readFileSync(file, "utf8"));
  if (!qc.pass || qc.kind !== "final") throw new Error("final technical QA did not pass");
  return qc;
}

function requireVisualQa(project) {
  const check = validateQcSignoff(projectDir(project), { allowPending: false, requireFrames: false });
  if (!check.passed) {
    throw new Error(`[VISUAL QA BLOCKED - ${check.code}]: ${check.message}`);
  }
}

function status(project) {
  const result = evaluate(project);
  const { signatures, ...visible } = result;
  return visible;
}

/** Generate compact word-map lookup table (`assets/audio/word-map.txt`) from timing.json. */
export function exportWordMapFile(project, timing) {
  const outPath = artifactPath(project, "assets/audio/word-map.txt");
  const words = Array.isArray(timing?.words) ? timing.words : [];
  const durSec = Number(timing?.durationSec || 0);
  const durMs = Number(timing?.durationMs || Math.round(durSec * 1000));
  const fps = Number(timing?.fps || 30);
  const frames = Number(timing?.durationFrames || Math.ceil(durSec * fps));
  const lines = [
    `=== WORD MAP: ${project} ===`,
    `Total words: ${words.length}`,
    `Total duration: ${durSec.toFixed(3)}s (${durMs}ms) / ${frames} frames @ ${fps}fps`,
    `Voice: ${timing?.voice || "unknown"} | Speed: ${timing?.speed ?? 1.0}`,
    "-------------------------------------------------------"
  ];
  words.forEach((w, idx) => {
    const s = (Number(w.startMs || 0) / 1000).toFixed(3);
    const e = ((Number(w.startMs || 0) + Number(w.durationMs || 0)) / 1000).toFixed(3);
    lines.push(`[${String(idx).padStart(3, " ")}] "${w.word}" (${s}s -> ${e}s)`);
  });
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, lines.join("\n") + "\n", "utf8");
  return outPath;
}

export async function main(argv = process.argv.slice(2)) {
  const [command, ...rest] = argv;
  const args = minimist(rest, { boolean: ["reviewed", "skip-browser"] });
  if (!command || command === "help") {
    console.log("factory <doctor|status|next|record|approve|check|dirty|tts|render|package> --project <id> [options]");
    return;
  }
  if (command === "doctor" || command === "health") {
    const { runDoctor } = await import("./doctor.js");
    await runDoctor();
    return;
  }
  if (command === "start-services" || command === "start") {
    const psScript = path.join(ROOT, "core", "scripts", "factory", "start-services.ps1");
    spawnSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", psScript], {
      stdio: "inherit"
    });
    return;
  }
  const project = args.project;
  projectDir(project);
  if (command === "package") {
    try {
      const { packageProject } = await import("./package.js");
      const out = await packageProject(project);
      appendAuditLog(project, { event: "PACKAGE", status: "PASS", model: args.model });
      return out;
    } catch (err) {
      appendAuditLog(project, { event: "PACKAGE", status: "FAIL", model: args.model, reason: err.message });
      throw err;
    }
  }
  if (command === "status") { console.log(JSON.stringify(status(project), null, 2)); return; }
  if (command === "next") { console.log(JSON.stringify({ project, next: evaluate(project).next })); return; }
  if (command === "check") {
    const result = status(project);
    console.log(JSON.stringify(result, null, 2));
    if (Object.values(result.stages).some(item => item.status === "dirty")) process.exitCode = 1;
    return;
  }
  if (command === "dirty") {
    const result = invalidateFrom(project, String(args.stage || "").toUpperCase());
    appendAuditLog(project, { event: "INVALIDATE", stage: String(args.stage || "").toUpperCase(), status: "PASS", model: args.model });
    console.log(JSON.stringify(result.stages));
    return;
  }
  if (command === "approve") {
    const gate = String(args.gate || "").toUpperCase();
    try {
      if (gate === "GATE2") requireDesign(project);
      const result = approveGate(project, gate, args.evidence);
      appendAuditLog(project, {
        event: "GATE_APPROVE",
        gate,
        status: "PASS",
        model: args.model,
        evidence: args.evidence
      });
      console.log(JSON.stringify({ approved: gate, next: result.next }));
      return;
    } catch (err) {
      appendAuditLog(project, {
        event: "GATE_APPROVE",
        gate,
        status: "BLOCKED",
        model: args.model,
        reason: err.message
      });
      throw err;
    }
  }
  if (command === "record") {
    const stage = String(args.stage || "").toUpperCase();
    try {
      if (stage === "CREATIVE_DIRECTION") requireDesign(project);
      if (stage === "STORYBOARD") requireBlueprint(project);
      if (["VIDEO_SPEC", "VALIDATION", "PRODUCTION"].includes(stage)) {
        requireBlueprint(project);
        requireCompiler(project);
        requireSpec(project);
      }
      if (stage === "VALIDATION") {
        const valArgs = [path.join(ROOT, "core", "scripts", "validate", "index.js"), "--project", project];
        if (args["skip-browser"] || process.env.FACTORY_SKIP_BROWSER_CHECK === "1") valArgs.push("--skip-browser");
        const checked = spawnSync(process.execPath, valArgs, { cwd: path.join(ROOT, "core"), stdio: "inherit", timeout: 180000 });
        if (checked.status !== 0) throw new Error(`VideoSpec & Composition validation failed: ${checked.status ?? checked.error?.message}`);
      }
      if (stage === "TTS") {
        const voiceSeconds = duration(artifactPath(project, "assets/audio/narration.mp3"));
        const timing = JSON.parse(fs.readFileSync(artifactPath(project, "assets/audio/timing.json"), "utf8"));
        if (Math.abs(timing.durationMs / 1000 - voiceSeconds) > 0.1) throw new Error("TTS timing is not measured from actual audio");
        if (!Array.isArray(timing.words) || !timing.words.length || timing.words.some(word =>
          !Number.isFinite(word.startMs) || !Number.isFinite(word.durationMs) || word.durationMs <= 0)) {
          throw new Error("TTS needs measured word boundaries");
        }
      }
      if (stage === "FINAL_QA") {
        requireTechnicalQa(project);
        requireVisualQa(project);
      }
      const artifacts = args.artifact ? [args.artifact].flat() : [];
      const defaultEngine = stage === "FINAL_RENDER" ? (args.engine || "HYPERFRAMES") : args.engine;
      const metadata = {
        ...(args.reviewed && { reviewed: true }),
        ...(args.voice && { voice: args.voice }),
        ...(args.speed && { speed: Number(args.speed) }),
        ...(args.provider && { provider: args.provider }),
        ...(defaultEngine && { engine: defaultEngine })
      };
      const result = recordStage(project, stage, artifacts, metadata);
      appendAuditLog(project, {
        event: "STAGE_RECORD",
        stage,
        status: "PASS",
        model: args.model,
        artifacts
      });
      console.log(JSON.stringify({ recorded: stage, next: result.next }));
      return;
    } catch (err) {
      appendAuditLog(project, {
        event: "STAGE_RECORD",
        stage,
        status: "BLOCKED",
        model: args.model,
        reason: err.message
      });
      throw err;
    }
  }
  if (command === "tts") {
    try {
      const { ensureCitVoiceStudio } = await import("./services.js");
      await ensureCitVoiceStudio(4000);

      const projCfg = loadProjectConfig(project);
      const resolvedVoice = args.voice ? String(args.voice).trim() : projCfg.voice;
      const resolvedSpeed = args.speed != null ? Number(args.speed) : projCfg.ttsSpeed;

      const settings = {
        voice: resolvedVoice,
        speed: resolvedSpeed,
        provider: "cit-voice-studio",
      };
      const state = readState(project);
      let current = evaluate(project, state);
      const prior = current.signatures.GATE2;
      const wantedInput = prior && stageInput(project, "TTS", state, prior, settings);
      if (current.stages.TTS.status === "complete" && state.stages.TTS?.input === wantedInput) {
        appendAuditLog(project, { event: "TTS", stage: "TTS", status: "PASS", cache: "HIT", model: args.model, voice: resolvedVoice, speed: resolvedSpeed });
        console.log(JSON.stringify({ stage: "TTS", cache: "HIT" })); return;
      }
      if (state.stages.TTS && state.stages.TTS.input !== wantedInput) {
        current = invalidateFrom(project, "TTS");
      }
      if (current.next !== "TTS") throw new Error(`Expected ${current.next} before TTS`);
      const narration = narrationFromScript(project);
      const commandArgs = [path.join(ROOT, "core", "scripts", "tts", "index.js"), "--project", project,
        "--text", narration, "--voice", resolvedVoice, "--speed", String(resolvedSpeed)];
      const result = spawnSync(process.execPath, commandArgs, { cwd: path.join(ROOT, "core"), stdio: "inherit", timeout: 600000 });
      if (result.status !== 0) throw new Error(`TTS failed with code ${result.status ?? result.error?.message}`);
      const voiceSeconds = duration(artifactPath(project, "assets/audio/narration.mp3"));
      const timingFile = artifactPath(project, "assets/audio/timing.json");
      const timing = JSON.parse(fs.readFileSync(timingFile, "utf8"));
      timing.durationSec = voiceSeconds;
      timing.durationMs = Math.round(voiceSeconds * 1000);
      timing.durationFrames = Math.ceil(voiceSeconds * 30);
      timing.measuredBy = "ffprobe";
      fs.writeFileSync(timingFile, JSON.stringify(timing, null, 2) + "\n");
      if (!Array.isArray(timing.words) || !timing.words.length) throw new Error("TTS provider returned no word boundaries");
      exportWordMapFile(project, timing);
      const recorded = recordStage(project, "TTS", [], settings);
      appendAuditLog(project, {
        event: "TTS",
        stage: "TTS",
        status: "PASS",
        cache: "MISS",
        model: args.model,
        voice: resolvedVoice,
        speed: resolvedSpeed,
        words: timing.words.length,
        durationSec: voiceSeconds
      });
      console.log(JSON.stringify({ stage: "TTS", cache: "MISS", next: recorded.next }));
      return;
    } catch (err) {
      appendAuditLog(project, { event: "TTS", stage: "TTS", status: "FAIL", model: args.model, reason: err.message });
      throw err;
    }
  }
  if (command === "render") {
    const stage = "FINAL_RENDER";
    try {
      requireBlueprint(project);
      requireCompiler(project);
      requireSpec(project);
      let current = evaluate(project);
      if (current.stages[stage].status === "complete") {
        appendAuditLog(project, { event: "RENDER", stage, status: "PASS", cache: "HIT", model: args.model });
        console.log(JSON.stringify({ render: "final", cache: "HIT" }));
        return;
      }
      if (current.next !== stage) {
        throw new Error(`Expected ${current.next} before ${stage}`);
      }
      process.env.FACTORY_FINAL_APPROVED = "1";
      try {
        const { renderProject } = await import("../render/index.js");
        const report = await renderProject({ project });
        const recorded = recordStage(project, stage, [], { engine: report.engine });
        appendAuditLog(project, {
          event: "RENDER",
          stage,
          status: "PASS",
          model: args.model,
          engine: report.engine,
          qcPass: report.qc?.pass
        });
        console.log(JSON.stringify({ render: "final", qa: report, next: recorded.next }));
      } finally {
        delete process.env.FACTORY_FINAL_APPROVED;
      }
      return;
    } catch (err) {
      appendAuditLog(project, { event: "RENDER", stage, status: "FAIL", model: args.model, reason: err.message });
      throw err;
    }
  }
  throw new Error(`Unknown factory command: ${command}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
}
