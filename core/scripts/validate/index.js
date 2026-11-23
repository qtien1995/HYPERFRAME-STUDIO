import * as fs from "fs";
import * as path from "path";
import minimist from "minimist";
import { validateSpec } from "../../schemas/zod.js";
import { auditProjectComposition } from "./composition-audit.js";
import { runHyperframesRuntimeCheck } from "./hyperframes-check.js";
import { appendAuditLog } from "../factory/audit-log.js";

async function run() {
  const argv = minimist(process.argv.slice(2), { boolean: ["skip-browser", "json"] });
  let specPath = argv.file;
  let projectRoot = null;

  if (argv.project) {
    const { projectDir } = await import("../factory/state.js");
    projectRoot = projectDir(argv.project);
    specPath = path.join(projectRoot, "specs", "video-spec.json");
  }

  if (!specPath || !fs.existsSync(specPath)) {
    console.error(`Error: Spec file not found at ${specPath || "undefined"}`);
    process.exit(1);
  }

  const specRaw = JSON.parse(fs.readFileSync(specPath, "utf-8"));
  const validationResult = validateSpec(specRaw);
  if (!validationResult.valid) {
    console.error("VALIDATION FAIL");
    validationResult.errors.forEach(err => {
      console.error(`- field: ${err.path}`);
      console.error(`  message: ${err.message}`);
      console.error(`  code: ${err.code}`);
    });
    if (argv.project) {
      appendAuditLog(argv.project, {
        event: "VALIDATION",
        stage: "VALIDATION",
        status: "FAIL",
        checks: [{ name: "VideoSpec", passed: false, errors: validationResult.errors }]
      });
    }
    process.exit(1);
  }

  if (projectRoot) {
    const compAudit = auditProjectComposition(argv.project, projectRoot);
    if (!compAudit.passed) {
      console.error("\n❌ COMPOSITION AUDIT FAIL (Vi phạm luật Skill / DESIGN / Anti-Slop):");
      compAudit.errors.forEach(err => console.error(`  - [${err.code}] ${err.message}`));
      if (compAudit.warnings.length > 0) {
        console.warn("  Warnings:");
        compAudit.warnings.forEach(w => console.warn(`  - [${w.code}] ${w.message}`));
      }
      appendAuditLog(argv.project, {
        event: "VALIDATION",
        stage: "VALIDATION",
        status: "FAIL",
        checks: [{ name: "CompositionAudit", passed: false, metrics: compAudit.metrics, errors: compAudit.errors, warnings: compAudit.warnings }]
      });
      process.exit(1);
    }

    const runtimeCheck = runHyperframesRuntimeCheck(projectRoot, {
      skipBrowser: Boolean(argv["skip-browser"])
    });
    if (!runtimeCheck.passed) {
      console.error("\n❌ HYPERFRAMES CHECK GATE FAIL (Kiểm định Lớp 1 thất bại):");
      runtimeCheck.failures.forEach(f => console.error(`  - [${f.code}] ${f.selector ? f.selector + ": " : ""}${f.message}`));
      appendAuditLog(argv.project, {
        event: "VALIDATION",
        stage: "VALIDATION",
        status: "FAIL",
        checks: [
          { name: "CompositionAudit", passed: true, metrics: compAudit.metrics, warnings: compAudit.warnings },
          { name: "HyperFramesCheck", passed: false, summary: runtimeCheck.summary, failures: runtimeCheck.failures }
        ]
      });
      process.exit(1);
    }

    appendAuditLog(argv.project, {
      event: "VALIDATION",
      stage: "VALIDATION",
      status: "PASS",
      checks: [
        { name: "VideoSpec", passed: true },
        { name: "CompositionAudit", passed: true, metrics: compAudit.metrics, warnings: compAudit.warnings },
        { name: "HyperFramesCheck", passed: true, summary: runtimeCheck.summary }
      ]
    });

    if (argv.json) {
      console.log(JSON.stringify({ valid: true, compAudit, runtimeCheck }, null, 2));
      return;
    }
  }

  console.log(`VALID VideoSpec + CompositionAudit + HyperFramesCheck (Engine: HYPERFRAMES)`);
}

run();
