import { out, formatNum } from "../util.mjs";
import { resolveWorkDir } from "../session.mjs";
import { readEntries, reconstruct, sessionSnapshot, computeConfidence, noteLines, usesNotes, segmentResults } from "../log.mjs";
import { paretoObjectives, buildCandidates, computeFrontier, formatValues } from "../pareto.mjs";
import { frontierBranchName } from "../git.mjs";

export function cmdStatus() {
  const workDir = resolveWorkDir(process.cwd());
  const st = reconstruct(readEntries(workDir));
  if (!readEntries(workDir).length) { out("No autoresearch session (.auto/log.jsonl not found)."); return; }
  const snap = sessionSnapshot(st);
  const objs = paretoObjectives(st);
  let text;
  if (objs) {
    const base = segmentResults(st)[0];
    const pf = computeFrontier(buildCandidates(st), objs);
    text = `Session: ${snap.goal}\nObjectives (Pareto frontier, ${objs.length}): ${objs.map((o) => `${o.name} (${o.unit || "unitless"}, ${o.direction} is better${o.minDeltaPercent ? `, min delta ${o.minDeltaPercent}%` : ""})`).join("; ")}`;
    text += `\nBaseline: ${base ? formatValues({ [st.metricName]: base.metric, ...base.metrics }, objs) : "—"}  Runs: ${snap.run_count}`;
    text += `\nFrontier (${pf.frontier.length}):`;
    for (const p of pf.frontier) text += `\n  #${p.run} ${frontierBranchName(p.run)} ${formatValues(p.values, objs)} — ${p.description}`;
    const champs = objs.filter((o) => pf.champions[o.name]).map((o) => `${o.name} #${pf.champions[o.name].run} (${formatNum(pf.champions[o.name].values[o.name], o.unit)})`);
    if (champs.length) text += `\nBest per objective: ${champs.join(", ")}`;
  } else {
    text = `Session: ${snap.goal}\nMetric: ${snap.metric_name} (${snap.metric_unit || "unitless"}, ${snap.direction} is better)\nBaseline: ${formatNum(snap.baseline_metric, snap.metric_unit)}  Best kept: ${formatNum(snap.best_metric, snap.metric_unit)}  Runs: ${snap.run_count}`;
  }
  const conf = computeConfidence(st);
  if (conf !== null) text += `\nConfidence: ${conf.toFixed(1)}× noise floor`;
  text += "\n\nRuns:";
  for (const r of st.results.slice(-20)) {
    const shown = objs ? formatValues({ [st.metricName]: r.metric, ...r.metrics }, objs) : formatNum(r.metric, snap.metric_unit);
    text += `\n  #${r.run} [${r.status}] ${r.commit || "—"} ${shown} — ${r.description}`;
    for (const l of noteLines(r)) text += `\n${l}`;
  }
  if (objs || usesNotes(st)) {
    const dropped = segmentResults(st).filter((r) => r.status !== "keep");
    if (dropped.length) {
      text += "\n\nNot kept (do not retry without a changed assumption; use --revisits-run <n> if you do):";
      for (const r of dropped.slice(-15)) text += `\n  #${r.run} [${r.status}] ${r.description}`;
    }
  }
  out(text);
}
