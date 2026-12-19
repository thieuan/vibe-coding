import { die, out, formatNum, flag } from "../util.mjs";
import { resolveWorkDir, maxIterations, readState, writeState } from "../session.mjs";
import {
  readEntries, appendEntry, reconstruct, segmentResults, baselineMetric, computeConfidence,
  sessionSnapshot, setLearning,
} from "../log.mjs";
import { git, revertChanges, updateFrontierBranches, frontierBranchName } from "../git.mjs";
import { fireHook } from "../hooks.mjs";
import {
  paretoObjectives, buildCandidates, computeFrontier, classifyCandidate, dominates, objectiveNames,
} from "../pareto.mjs";

export const LOG_USAGE = "Usage: autoresearch.mjs log --status keep|discard|crash|checks_failed --metric <n> --commit <sha> --description \"<text>\" [--metrics '<json>'] [--asi '<json>'] [--hypothesis \"<why>\"] [--prev-learning \"<takeaway>\"] [--keep-on-tie] [--revisits-run <n>] [--force]";

function jsonObject(raw, label) {
  let v;
  try { v = JSON.parse(raw); } catch { die(`❌ ${label} must be a JSON object`); }
  if (!v || typeof v !== "object" || Array.isArray(v)) die(`❌ ${label} must be a JSON object`);
  return v;
}

export function cmdLog(args) {
  const requested = args.status;
  if (!["keep", "discard", "crash", "checks_failed"].includes(requested)) die(LOG_USAGE);
  let status = requested;
  const metric = Number.parseFloat(args.metric);
  if (Number.isNaN(metric)) die("❌ --metric must be a number");
  const commit = typeof args.commit === "string" ? args.commit : "";
  const description = typeof args.description === "string" ? args.description : "";
  if (!description) die("❌ --description is required");

  let metrics = {};
  if (args.metrics && args.metrics !== true) {
    metrics = jsonObject(args.metrics, "--metrics");
    for (const [k, v] of Object.entries(metrics)) if (typeof v !== "number") delete metrics[k];
  }
  let asi;
  if (args.asi && args.asi !== true) {
    try { const p = JSON.parse(args.asi); if (p && typeof p === "object" && !Array.isArray(p)) asi = p; }
    catch { die("❌ --asi must be a JSON object"); }
  }
  const force = flag(args.force);
  const keepOnTie = flag(args["keep-on-tie"]);
  let revisits;
  if (args["revisits-run"] !== undefined) {
    revisits = Number(args["revisits-run"]);
    if (!Number.isInteger(revisits) || revisits < 1) die("❌ --revisits-run must be a positive run number");
  }

  const cwd = process.cwd();
  const workDir = resolveWorkDir(cwd);
  const state = readState(workDir);

  // Gate: cannot keep when last run's checks failed
  if (status === "keep" && state.checksPass === false) {
    die(`❌ Cannot keep — .auto/checks.sh failed.\n\n${(state.checksOutput || "").slice(-500)}\n\nLog as 'checks_failed' instead. The benchmark metric is valid but correctness checks did not pass.`);
  }

  const entries = readEntries(workDir);
  const st = reconstruct(entries);
  const objs = paretoObjectives(st);
  const prevRunNo = st.results.length ? st.results[st.results.length - 1].run : null;

  // Secondary metrics consistency (same rules as the extension). A Pareto crash may omit objectives.
  const known = new Set(st.secondaryMetrics);
  const provided = new Set(Object.keys(metrics));
  const skipMissing = objs && !["keep", "discard"].includes(status);
  if (known.size > 0) {
    const missing = [...known].filter((n) => !provided.has(n));
    if (missing.length && !skipMissing)
      die(`❌ Missing secondary metrics: ${missing.join(", ")}\n\nYou must provide all previously tracked metrics. Expected: ${[...known].join(", ")}\nGot: ${[...provided].join(", ") || "(none)"}\n\nFix: include ${missing.map((m) => `"${m}": <value>`).join(", ")} in --metrics.`);
    const fresh = [...provided].filter((n) => !known.has(n));
    if (fresh.length && !force)
      die(`❌ New secondary metric${fresh.length > 1 ? "s" : ""} not previously tracked: ${fresh.join(", ")}\n\nExisting metrics: ${[...known].join(", ")}\n\nIf this metric has proven very valuable to watch, run log again with --force to add it. Otherwise, remove it from --metrics.`);
  }

  // Pareto: keep means non-dominated. All objective values must be present on keep or discard.
  const notes = {};
  let verdict = null;
  if (objs && ["keep", "discard"].includes(status)) {
    const values = { [st.metricName]: metric, ...metrics };
    const absent = objectiveNames(objs).filter((n) => values[n] === undefined);
    if (absent.length)
      die(`❌ Pareto session: missing objective value(s): ${absent.join(", ")}. Pass the first objective (${st.metricName}) as --metric and the others in --metrics '{"${absent[0]}": <n>}'.`);
    const kept = buildCandidates(st);
    verdict = classifyCandidate(values, computeFrontier(kept, objs).frontier, objs, keepOnTie);
    // Every kept run this one dominates loses its branch, also a tie-kept run that never entered the frontier.
    if (verdict.status === "keep")
      verdict.dominatedRuns = kept.filter((c) => dominates(values, c.values, objs)).map((c) => c.run);
    if (status === "keep" && verdict.status === "discard") {
      status = "discard";
      notes.downgraded = `requested keep, but ${verdict.reason}`;
    }
    if (status === "discard" && verdict.status === "discard") {
      notes.discard_reason = verdict.reason;
      if (verdict.dominatedBy.length) notes.dominated_by = verdict.dominatedBy;
    }
  }

  const experiment = {
    commit: commit.slice(0, 7),
    metric,
    metrics,
    status,
    description,
    timestamp: Date.now(),
    segment: st.currentSegment,
    confidence: null,
  };
  const hypothesis = (typeof args.hypothesis === "string" ? args.hypothesis.trim() : "") || state.hypothesis || "";
  const extra = {};
  if (hypothesis && !(asi && asi.hypothesis)) extra.hypothesis = hypothesis;
  if (revisits !== undefined) extra.revisits_run = revisits;
  if (keepOnTie) extra.keep_on_tie = true;
  if (notes.discard_reason && !(asi && asi.discard_reason)) extra.discard_reason = notes.discard_reason;
  if (notes.dominated_by) extra.dominated_by = notes.dominated_by;
  if (status === "keep" && objs) extra.frontier_branch = frontierBranchName(st.results.length + 1);
  if (status === "keep" && verdict && verdict.dominatedRuns.length) extra.dominated_runs = verdict.dominatedRuns;
  if (asi || Object.keys(extra).length) experiment.asi = { ...(asi || {}), ...extra };
  st.results.push({ ...experiment, run: st.results.length + 1 });
  st.bestMetric = baselineMetric(st);
  experiment.confidence = computeConfidence(st);

  const segCount = segmentResults(st).length;
  let text = `Logged #${st.results.length}: ${status} — ${description}`;
  if (notes.downgraded) text += `\n🧬 Pareto: ${notes.downgraded} — logged as discard.`;
  if (revisits !== undefined) {
    const old = st.results.find((r) => r.run === revisits);
    text += old && old.status !== "keep" && revisits < st.results.length
      ? `\n↻ Revisiting #${revisits} (${old.status}: ${old.description})`
      : `\n⚠️ --revisits-run ${revisits} is not an earlier discarded run; recorded anyway.`;
  }
  if (args["prev-learning"] !== undefined && typeof args["prev-learning"] === "string" && prevRunNo !== null) {
    const learning = args["prev-learning"].trim();
    if (learning && setLearning(workDir, prevRunNo, learning)) text += `\n📝 Learning attached to #${prevRunNo}`;
  }
  if (st.bestMetric !== null) {
    text += `\nBaseline ${st.metricName}: ${formatNum(st.bestMetric, st.metricUnit)}`;
    if (segCount > 1 && status === "keep" && metric > 0) {
      const delta = metric - st.bestMetric;
      const pct = ((delta / st.bestMetric) * 100).toFixed(1);
      text += ` | this: ${formatNum(metric, st.metricUnit)} (${delta > 0 ? "+" : ""}${pct}%)`;
    }
  }
  if (Object.keys(metrics).length > 0) {
    const baseRun = segmentResults(st)[0];
    const parts = [];
    for (const [n, v] of Object.entries(metrics)) {
      let unit = "";
      if (n.endsWith("µs")) unit = "µs"; else if (n.endsWith("_ms")) unit = "ms";
      else if (n.endsWith("_s") || n.endsWith("_sec")) unit = "s";
      else if (n.endsWith("_kb")) unit = "kb"; else if (n.endsWith("_mb")) unit = "mb";
      let part = `${n}: ${formatNum(v, unit)}`;
      const bv = baseRun?.metrics?.[n];
      if (bv !== undefined && bv !== 0 && st.results.length > 1) {
        const d = v - bv;
        part += ` (${d > 0 ? "+" : ""}${((d / bv) * 100).toFixed(1)}%)`;
      }
      parts.push(part);
    }
    text += `\nSecondary: ${parts.join("  ")}`;
  }
  const shownAsi = experiment.asi;
  if (shownAsi) {
    const parts = Object.entries(shownAsi).map(([k, v]) => {
      const s = typeof v === "string" ? v : JSON.stringify(v);
      return `${k}: ${s.length > 80 ? s.slice(0, 77) + "…" : s}`;
    });
    if (parts.length) text += `\n📋 ASI: ${parts.join(" | ")}`;
  }
  if (experiment.confidence !== null) {
    const c = experiment.confidence.toFixed(1);
    if (experiment.confidence >= 2.0) text += `\n📊 Confidence: ${c}× noise floor — improvement is likely real`;
    else if (experiment.confidence >= 1.0) text += `\n📊 Confidence: ${c}× noise floor — improvement is above noise but marginal`;
    else text += `\n⚠️ Confidence: ${c}× noise floor — improvement is within noise. Consider re-running to confirm before keeping.`;
  }
  const maxIter = maxIterations(cwd);
  text += `\n(${segCount} experiments${maxIter !== null ? ` / ${maxIter} max` : ""})`;

  // Auto-commit only on keep — discards/crashes get reverted anyway
  if (status === "keep") {
    const resultData = { status, [st.metricName || "metric"]: metric, ...metrics };
    const commitMsg = `${description}\n\nResult: ${JSON.stringify(resultData)}`;
    const add = git(workDir, ["add", "-A"]);
    if (add.code !== 0) text += `\n⚠️ git add failed (exit ${add.code}): ${add.out.trim().slice(0, 200)}`;
    else if (git(workDir, ["diff", "--cached", "--quiet"]).code === 0) text += `\n📝 Git: nothing to commit (working tree clean)`;
    else {
      const c = git(workDir, ["commit", "-m", commitMsg]);
      if (c.code === 0) {
        text += `\n📝 Git: committed — ${(c.out.trim().split("\n")[0] || "")}`;
        const sha = git(workDir, ["rev-parse", "--short=7", "HEAD"], 5000).out.trim();
        if (sha.length >= 7) experiment.commit = sha;
      } else text += `\n⚠️ Git commit failed (exit ${c.code}): ${c.out.trim().slice(0, 200)}`;
    }
    if (objs) {
      const fb = updateFrontierBranches(workDir, st.results.length, verdict.dominatedRuns);
      text += fb.branch
        ? `\n🌿 Frontier branch: ${fb.branch}${fb.pruned.length ? ` (pruned dominated: ${fb.pruned.map((n) => `#${n}`).join(", ")})` : ""}`
        : `\n⚠️ Frontier branch not created: ${fb.error}`;
      if (!fb.branch) delete experiment.asi.frontier_branch;
    }
  }
  if (objs) {
    const pf = computeFrontier(buildCandidates(st), objs).frontier;
    if (pf.length) text += `\n🧬 Pareto frontier (${pf.length}): ${pf.map((p) => `#${p.run} (${frontierBranchName(p.run)})`).join(", ")}`;
  }

  const entry = { run: st.results.length, ...experiment };
  if (!experiment.asi) delete entry.asi;
  try { appendEntry(workDir, entry); }
  catch (e) { text += `\n⚠️ Failed to write .auto/log.jsonl: ${e.message}`; }

  if (status !== "keep") {
    try { revertChanges(workDir); text += `\n📝 Git: reverted changes (${status}) — autoresearch files preserved`; }
    catch (e) { text += `\n⚠️ Git revert failed: ${e.message}`; }
  }

  writeState(workDir, { checksPass: null, checksOutput: "", lastDuration: null, hypothesis: "" });

  // Hooks: after → then before for the next iteration (mirrors the extension).
  const session = sessionSnapshot(st);
  const afterSteer = fireHook(workDir, "after", { event: "after", cwd: workDir, run_entry: entry, session });
  if (afterSteer) text += `\n\n${afterSteer}`;

  const limitReached = maxIter !== null && segCount >= maxIter;
  if (limitReached) {
    text += `\n\n🛑 Maximum experiments reached (${maxIter}). STOP the experiment loop now.`;
  } else {
    text += "\n\nBefore choosing the next experiment, consider whether this result or discovery invalidates a previous discard's rollback reason. If so, name what changed and weigh a targeted retry against other candidates. Otherwise, move on. Don't revive a discarded idea without a changed assumption. Verification reruns to resolve measurement noise are separate.";
    const beforeSteer = fireHook(workDir, "before", {
      event: "before", cwd: workDir, next_run: st.results.length + 1, last_run: entry, session,
    });
    if (beforeSteer) text += `\n\n${beforeSteer}`;
  }
  out(text);
}
