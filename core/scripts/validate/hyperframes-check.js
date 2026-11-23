import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { ROOT } from "../factory/state.js";

function resolveHyperframesInvocation() {
  const entry = path.join(ROOT, "node_modules", "hyperframes", "bin", "hyperframes.mjs");
  if (fs.existsSync(entry)) {
    return { bin: process.execPath, prefixArgs: [entry], shell: false };
  }
  return { bin: "hyperframes", prefixArgs: [], shell: process.platform === "win32" };
}

function estimateSamples(projectRoot, explicitSamples) {
  if (explicitSamples) return String(explicitSamples);
  const sbPath = path.join(projectRoot, "storyboard.json");
  if (fs.existsSync(sbPath)) {
    try {
      const sb = JSON.parse(fs.readFileSync(sbPath, "utf8"));
      if (Array.isArray(sb.scenes) && sb.scenes.length > 0) {
        return String(Math.max(12, Math.min(36, sb.scenes.length * 2)));
      }
    } catch {}
  }
  return "16";
}

function collectCraftBlockers(craftSection) {
  const blockers = [];
  const findings = Array.isArray(craftSection?.findings) ? craftSection.findings : [];
  for (const f of findings) {
    if (f.code === "text_below_floor" || f.code === "line_unread" || f.code === "blank_start" || f.code === "dead_stretch") {
      blockers.push({
        code: `CRAFT_${String(f.code).toUpperCase()}`,
        selector: f.selector || "",
        message: f.message || f.code
      });
    }
  }
  return blockers;
}

/**
 * Run `hyperframes check --json` with caption-zone & frame-check errors enabled
 * and enforce zero lint/runtime/layout/contrast/craft-readability blockers.
 */
export function runHyperframesRuntimeCheck(projectRoot, { samples, skipBrowser = false, timeoutMs = 180000 } = {}) {
  if (skipBrowser || process.env.FACTORY_SKIP_BROWSER_CHECK === "1") {
    return { passed: true, skipped: true, failures: [], warnings: [], summary: { skipped: true } };
  }

  const inv = resolveHyperframesInvocation();
  const sampleCount = estimateSamples(projectRoot, samples);
  const args = [
    ...inv.prefixArgs,
    "check",
    projectRoot,
    "--json",
    "--samples", sampleCount,
    "--caption-zone", "x0=0;y0=.82;x1=1;y1=1;severity=error",
    "--frame-check", "severity=error",
    "--max-issues", "80"
  ];

  const proc = spawnSync(inv.bin, args, {
    cwd: ROOT,
    encoding: "utf8",
    shell: inv.shell,
    maxBuffer: 25 * 1024 * 1024,
    timeout: timeoutMs,
    stdio: ["ignore", "pipe", "pipe"]
  });

  if (proc.error) {
    return {
      passed: false,
      skipped: false,
      failures: [{ code: "HYPERFRAMES_SPAWN_ERROR", message: proc.error.message }],
      warnings: [],
      summary: {}
    };
  }

  let report;
  try {
    const raw = (proc.stdout || "").trim();
    const jsonStart = raw.indexOf("{");
    if (jsonStart < 0) throw new Error("No JSON output from hyperframes check");
    report = JSON.parse(raw.slice(jsonStart));
  } catch (err) {
    return {
      passed: false,
      skipped: false,
      failures: [{
        code: "HYPERFRAMES_PARSE_ERROR",
        message: `${err.message} | stderr: ${(proc.stderr || "").slice(-500)}`
      }],
      warnings: [],
      summary: {}
    };
  }

  const failures = [];
  const warnings = [];
  const categories = ["lint", "runtime", "layout", "contrast", "motion"];
  for (const cat of categories) {
    const sec = report[cat];
    if (!sec) continue;
    if ((sec.errorCount || 0) > 0) {
      for (const f of (sec.findings || []).filter(x => x.severity === "error")) {
        failures.push({
          code: `${cat.toUpperCase()}_${String(f.code || "ERROR").toUpperCase()}`,
          selector: f.selector || "",
          message: f.message || `${cat} error`
        });
      }
      if ((sec.findings || []).filter(x => x.severity === "error").length === 0) {
        failures.push({ code: `${cat.toUpperCase()}_ERROR`, message: `${cat} reported ${sec.errorCount} error(s)` });
      }
    }
    for (const f of (sec.findings || []).filter(x => x.severity === "warning")) {
      warnings.push({ code: `${cat.toUpperCase()}_${String(f.code || "WARN").toUpperCase()}`, message: f.message });
    }
  }

  const craftBlockers = collectCraftBlockers(report.craft);
  failures.push(...craftBlockers);

  // Also capture unmasked layout warnings that affect readability/overlap
  for (const f of (report.layout?.findings || [])) {
    if (f.severity === "warning" && /overlap|occlusion|caption_zone|frame_out/i.test(f.code || "")) {
      failures.push({
        code: `LAYOUT_${String(f.code).toUpperCase()}`,
        selector: f.selector || "",
        message: f.message
      });
    }
  }

  const summary = {
    samples: Number(sampleCount),
    lintErrors: report.lint?.errorCount || 0,
    lintWarnings: report.lint?.warningCount || 0,
    runtimeErrors: report.runtime?.errorCount || 0,
    layoutErrors: report.layout?.errorCount || 0,
    layoutWarnings: report.layout?.warningCount || 0,
    contrastErrors: report.contrast?.errorCount || 0,
    contrastChecked: report.contrast?.checked || 0,
    contrastPassed: report.contrast?.passed || 0,
    craftWarnings: report.craft?.warningCount || 0,
    craftBlockers: craftBlockers.length
  };

  return {
    passed: failures.length === 0 && proc.status === 0,
    skipped: false,
    failures,
    warnings,
    summary
  };
}
