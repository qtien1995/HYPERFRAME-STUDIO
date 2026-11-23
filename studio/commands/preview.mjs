import { spawnSync } from "node:child_process";
import { ROOT, resolveHyperframesCli, resolveProjectDir } from "../lib/paths.mjs";

export function runPreview(idOrPath) {
  const targetDir = idOrPath ? resolveProjectDir(idOrPath) : ROOT;
  const cli = resolveHyperframesCli();
  const res = spawnSync(cli.bin, [...cli.prefixArgs, "preview", targetDir], {
    cwd: targetDir,
    stdio: "inherit",
    shell: cli.shell,
  });
  if (res.status !== 0) {
    throw new Error(`hyperframes preview ket thuc voi ma loi ${res.status}`);
  }
}
