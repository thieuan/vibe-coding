import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { spawnSync } from "node:child_process";
import {
  die, out, formatNum, truncateTail, TAIL_LINES, TAIL_BYTES, CHECKS_TAIL_LINES,
} from "../util.mjs";
import { resolveWorkDir, measurePath, checksPath, maxIterations, readState, writeState } from "../session.mjs";
import { readEntries, reconstruct, segmentResults, setLearning } from "../log.mjs";
import { spawnCapture, parseMetricLines, isMeasureCommand } from "../exec.mjs";
import { paretoObjectives, buildCandidates, computeFrontier, classifyCandidate, hasValidObjectives } from "../pareto.mjs";

export async function cmdRun(args) {
  const cwd = process.cwd();
  const workDir = resolveWorkDir(cwd);
  const st = reconstruct(readEntries(workDir));
  const maxIter = maxIterations(cwd);
  if (maxIter !== null && segmentResults(st).length >= maxIter) {
    out(`🛑 Maximum experiments reached (${maxIter}). The experiment loop is done. To continue, run init again to start a new segment.`);
    return;
  }

  const measure = measurePath(workDir);
  let command = args._.join(" ").trim();
  if (!command) command = `bash ${path.relative(workDir, measure) || measure}`;
  if (fs.existsSync(measure) && !isMeasureCommand(command)) {
    const rel = path.relative(workDir, measure) || path.basename(measure);
    die(`❌ ${rel} exists — you must run it instead of a custom command.\n\nFound: ${measure}\nYour command: ${command}\n\nUse: autoresearch.mjs run "bash ${rel}" or autoresearch.mjs run "./${rel}"`);
  }

  // The takeaway about the previous run goes on that run's asi before the next run starts.
  const prevLearning = typeof args["prev-learning"] === "string" ? args["prev-learning"].trim() : "";
  if (prevLearning && st.results.length) setLearning(workDir, st.results[st.results.length - 1].run, prevLearning);

  const timeoutS = Number.parseFloat(args.timeout ?? "600");
  const t0 = Date.now();
  const res = await spawnCapture(command, workDir, timeoutS * 1000);
  const timedOut = res.killed;
  const exitCode = res.code;
  const output = res.output;
  const duration = (Date.now() - t0) / 1000;
  const benchmarkPassed = exitCode === 0 && !timedOut;

  let checksPass = null;
  let checksTimedOut = false;
  let checksOutput = "";
  let checksDuration = 0;
  const checks = checksPath(workDir);
  if (benchmarkPassed && fs.existsSync(checks)) {
    const checksTimeoutS = Number.parseFloat(args["checks-timeout"] ?? "300");
    const ct0 = Date.now();
    const cr = spawnSync("bash", [checks], {
      cwd: workDir, encoding: "utf8",
      timeout: checksTimeoutS * 1000, maxBuffer: 16 * 1024 * 1024,
    });
    checksDuration = (Date.now() - ct0) / 1000;
    checksTimedOut = !!(cr.error && cr.error.code === "ETIMEDOUT");
    checksPass = cr.status === 0 && !checksTimedOut;
    checksOutput = ((cr.stdout || "") + "\n" + (cr.stderr || "")).trim();
  }
  writeState(workDir, {
    checksPass,
    checksOutput: checksOutput.slice(-2000),
    checksDuration,
    lastDuration: duration,
    hypothesis: typeof args.hypothesis === "string" ? args.hypothesis.trim() : "",
  });

  const parsed = parseMetricLines(output);
  const parsedObj = parsed.size ? Object.fromEntries(parsed) : null;
  const parsedPrimary = parsed.get(st.metricName) ?? null;
  const objs = paretoObjectives(st);

  let text = "";
  if (timedOut) text += `⏰ TIMEOUT after ${duration.toFixed(1)}s\n`;
  else if (!benchmarkPassed) text += `💥 FAILED (exit code ${exitCode}) in ${duration.toFixed(1)}s\n`;
  else {
    text += `✅ Benchmark PASSED in ${duration.toFixed(1)}s\n`;
    if (checksTimedOut) text += `⏰ Checks TIMED OUT after ${checksDuration.toFixed(1)}s — log as 'checks_failed'.\n`;
    else if (checksPass === false) text += `💥 Checks FAILED in ${checksDuration.toFixed(1)}s — log as 'checks_failed' (keep is blocked).\n`;
    else if (checksPass === true) text += `✓ Checks passed (${checksDuration.toFixed(1)}s)\n`;
  }
  if (parsedObj) {
    text += `📈 Parsed metrics: ${JSON.stringify(parsedObj)}\n`;
    if (parsedPrimary !== null) text += `→ primary ${st.metricName}: ${formatNum(parsedPrimary, st.metricUnit)}\n`;
  }
  if (objs && benchmarkPassed) {
    const values = Object.fromEntries(parsed);
    const missing = objs.filter((o) => !parsed.has(o.name)).map((o) => o.name);
    if (missing.length) text += `⚠️ Missing objective METRIC line(s): ${missing.join(", ")} — fix .auto/measure.sh before logging.\n`;
    else if (!hasValidObjectives(values, objs)) text += `⚠️ Invalid objective value (higher-is-better must be > 0): fix .auto/measure.sh.\n`;
    else if (checksPass !== false && !checksTimedOut) {
      const v = classifyCandidate(values, computeFrontier(buildCandidates(st), objs).frontier, objs, false);
      text += v.status === "keep"
        ? `🧬 Pareto preview: advances the frontier — log as keep.\n`
        : `🧬 Pareto preview: ${v.reason} — log as discard${v.kind === "tie" ? " (or keep with --keep-on-tie if intended)" : ""}.\n`;
    }
  }
  if (checksPass === false || checksTimedOut) {
    const tail = truncateTail(checksOutput, CHECKS_TAIL_LINES, 16 * 1024);
    text += `--- checks output ---\n${tail.content}\n`;
  }
  const tail = truncateTail(output, TAIL_LINES, TAIL_BYTES);
  if (tail.content.trim()) {
    text += `--- output tail ---\n${tail.content}\n`;
  }
  if (tail.truncated) {
    const tmp = path.join(os.tmpdir(), `autoresearch-run-${Date.now()}.log`);
    fs.writeFileSync(tmp, output);
    text += `[truncated — full output: ${tmp}]\n`;
  }
  out(text.replace(/\n$/, ""));
}
