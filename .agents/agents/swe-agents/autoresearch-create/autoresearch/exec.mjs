// Running the benchmark: METRIC parsing, command check, process capture.
import { spawn } from "node:child_process";
import { DENIED_METRIC_NAMES } from "./util.mjs";

export function parseMetricLines(output) {
  const map = new Map();
  const regex = /^METRIC\s+([\w.µ]+)=(\S+)\s*$/gm;
  let m;
  while ((m = regex.exec(output)) !== null) {
    const [, name, raw] = m;
    if (DENIED_METRIC_NAMES.has(name)) continue;
    const value = Number.parseFloat(raw);
    if (!Number.isNaN(value)) map.set(name, value);
  }
  return map;
}

export function isMeasureCommand(command) {
  let cmd = command.trim();
  cmd = cmd.replace(/^(?:\w+=\S*\s+)+/, "");
  let prev;
  do {
    prev = cmd;
    cmd = cmd.replace(/^(?:env|time|nice|nohup)(?:\s+-\S+(?:\s+\d+)?)*\s+/, "");
  } while (cmd !== prev);
  return /^(?:(?:bash|sh|source)\s+(?:-\w+\s+)*)?(?:\/|\.{1,2}\/|[\w.-]+\/)*(?:autoresearch\.sh|\.auto\/measure\.sh)(?:\s|$)/.test(cmd);
}

/**
 * Run a command like the extension's run_experiment: detached process group so
 * a timeout kills the whole tree (benchmarks that spawn servers/trainers must
 * not leak orphans). Output is combined stdout+stderr, tail-capped.
 */
export function spawnCapture(command, cwd, timeoutMs) {
  return new Promise((resolve) => {
    let output = "";
    let killed = false;
    let done = false;
    const child = spawn("bash", ["-c", command], {
      cwd,
      detached: true,
      stdio: ["ignore", "pipe", "pipe"],
    });
    const finish = (code) => {
      if (done) return;
      done = true;
      if (timer) clearTimeout(timer);
      resolve({ code, killed, output });
    };
    const timer =
      timeoutMs > 0
        ? setTimeout(() => {
            killed = true;
            try { process.kill(-child.pid, "SIGKILL"); }
            catch { try { child.kill("SIGKILL"); } catch { /* already dead */ } }
          }, timeoutMs)
        : null;
    const onData = (d) => {
      output += d.toString("utf8");
      if (output.length > 8 * 1024 * 1024) output = output.slice(-4 * 1024 * 1024);
    };
    child.stdout.on("data", onData);
    child.stderr.on("data", onData);
    child.on("error", () => finish(null));
    child.on("close", (code) => finish(code));
  });
}
