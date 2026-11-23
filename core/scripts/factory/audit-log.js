import fs from "node:fs";
import path from "node:path";
import { projectDir } from "./state.js";

/** Return the append-only JSONL audit log path for a project. */
function auditLogPath(projectId) {
  return path.join(projectDir(projectId), "logs", "factory-audit.jsonl");
}

/**
 * Append a deterministic audit record to `projects/<id>/logs/factory-audit.jsonl`.
 * Model attribution is optional (`HF_MODEL` or `entry.model`) and never blocks execution.
 */
export function appendAuditLog(projectId, entry) {
  const file = auditLogPath(projectId);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const model = entry.model || process.env.HF_MODEL || undefined;
  const record = {
    ts: new Date().toISOString(),
    projectId,
    ...(model ? { model } : {}),
    ...entry
  };
  fs.appendFileSync(file, JSON.stringify(record) + "\n", "utf8");
  return record;
}

/** Read parsed audit log entries for diagnostics and tests. */
export function readAuditLog(projectId) {
  const file = auditLogPath(projectId);
  if (!fs.existsSync(file)) return [];
  return fs
    .readFileSync(file, "utf8")
    .split(/\r?\n/)
    .filter(Boolean)
    .map(line => JSON.parse(line));
}
