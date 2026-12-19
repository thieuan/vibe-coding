// Hooks: same contract as extensions/pi-autoresearch/hooks.ts.
import { spawnSync } from "node:child_process";
import * as fs from "node:fs";
import { HOOK_TIMEOUT_MS, HOOK_STDOUT_MAX } from "./util.mjs";
import { hookPath, logPath } from "./session.mjs";
import { readEntries, appendEntry } from "./log.mjs";

export function fireHook(workDir, stage, payload) {
  const script = hookPath(workDir, stage);
  let executable = false;
  try { fs.accessSync(script, fs.constants.X_OK); executable = fs.statSync(script).isFile(); } catch {}
  if (!executable) return null;

  const t0 = Date.now();
  const res = spawnSync("bash", [script], {
    cwd: workDir,
    input: JSON.stringify(payload),
    encoding: "utf8",
    timeout: HOOK_TIMEOUT_MS,
    maxBuffer: 16 * 1024 * 1024,
  });
  const timedOut = res.error && res.error.code === "ETIMEDOUT";
  let stdout = res.stdout || "";
  const stderr = res.stderr || "";
  const exitCode = res.status;
  const stdoutBytes = Buffer.byteLength(stdout, "utf8");
  if (stdoutBytes > HOOK_STDOUT_MAX)
    stdout = Buffer.from(stdout, "utf8").subarray(0, HOOK_STDOUT_MAX).toString("utf8") +
      "\n…[truncated: hook stdout exceeded 8KB]";

  // Observability entry — skipped by run-entry reconstruction (no numeric `run`).
  const p = logPath(workDir);
  if (fs.existsSync(p) && readEntries(workDir).some((e) => e.type === "config")) {
    appendEntry(workDir, {
      type: "hook", stage, exit_code: exitCode,
      duration_ms: Date.now() - t0, stdout_bytes: stdoutBytes, timed_out: !!timedOut,
    });
  }

  if (timedOut) return `[${stage} hook timed out after ${HOOK_TIMEOUT_MS / 1000}s]`;
  if (exitCode !== 0) {
    const parts = [`[${stage} hook exited ${exitCode}]`];
    if (stderr.trim()) parts.push(stderr.trim());
    if (stdout.trim()) parts.push(stdout.trim());
    return parts.join("\n");
  }
  return stdout.trim() || null;
}
