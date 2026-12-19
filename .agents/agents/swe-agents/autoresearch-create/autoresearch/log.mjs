// log.jsonl: read, append, rebuild session state, and the stats derived from it.
// Same reconstruction rules as extensions/pi-autoresearch/jsonl.ts. Old logs (no
// objectives, no hypothesis/learning fields) load exactly as before.
import * as fs from "node:fs";
import * as path from "node:path";
import { logPath } from "./session.mjs";

export function readEntries(workDir) {
  const p = logPath(workDir);
  if (!fs.existsSync(p)) return [];
  return fs.readFileSync(p, "utf8").split("\n").filter(Boolean).map((line) => {
    try { const e = JSON.parse(line); return e && typeof e === "object" && !Array.isArray(e) ? e : null; }
    catch { return null; }
  }).filter(Boolean);
}
export function appendEntry(workDir, entry) {
  const p = logPath(workDir);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.appendFileSync(p, JSON.stringify(entry) + "\n");
}

/** Attach `learning` to the asi of the logged run `runNumber` (the last matching line is rewritten). */
export function setLearning(workDir, runNumber, learning) {
  const p = logPath(workDir);
  if (!fs.existsSync(p)) return false;
  const lines = fs.readFileSync(p, "utf8").split("\n");
  for (let i = lines.length - 1; i >= 0; i--) {
    if (!lines[i].trim()) continue;
    let e;
    try { e = JSON.parse(lines[i]); } catch { continue; }
    if (e && typeof e === "object" && e.run === runNumber) {
      const asi = e.asi && typeof e.asi === "object" && !Array.isArray(e.asi) ? e.asi : {};
      e.asi = { ...asi, learning };
      lines[i] = JSON.stringify(e);
      const tmp = `${p}.${process.pid}.tmp`;
      fs.writeFileSync(tmp, lines.join("\n"));
      fs.renameSync(tmp, p); // atomic: a kill mid-write never truncates the log
      return true;
    }
  }
  return false;
}

function objectivesFrom(value) {
  if (!Array.isArray(value)) return [];
  const out = [];
  for (const o of value) {
    if (!o || typeof o !== "object" || typeof o.name !== "string" || !o.name.trim()) continue;
    const def = {
      name: o.name.trim(),
      unit: typeof o.unit === "string" ? o.unit : "",
      direction: o.direction === "higher" ? "higher" : "lower",
    };
    if (typeof o.minDeltaPercent === "number" && o.minDeltaPercent > 0) def.minDeltaPercent = o.minDeltaPercent;
    out.push(def);
  }
  return out;
}

export function reconstruct(entries) {
  const st = {
    name: null, metricName: "metric", metricUnit: "", bestDirection: "lower", currentSegment: 0,
    results: [], secondaryMetrics: [], objectives: [], selectionStrategy: null,
  };
  let segment = 0;
  for (const e of entries) {
    if (e.type === "config") {
      if (typeof e.name === "string") st.name = e.name;
      if (typeof e.metricName === "string") st.metricName = e.metricName;
      if (typeof e.metricUnit === "string") st.metricUnit = e.metricUnit;
      st.bestDirection = e.bestDirection === "higher" ? "higher" : "lower";
      st.objectives = objectivesFrom(e.objectives);
      st.selectionStrategy = e.selectionStrategy === "pareto" || e.selectionStrategy === "geomean" ? e.selectionStrategy : null;
      if (st.results.length > 0) { st.secondaryMetrics = []; segment++; }
      st.currentSegment = segment;
      continue;
    }
    if (typeof e.run !== "number") continue; // skips hook entries
    const run = {
      run: e.run,
      commit: typeof e.commit === "string" ? e.commit : "",
      metric: typeof e.metric === "number" ? e.metric : 0,
      metrics: e.metrics && typeof e.metrics === "object" ? e.metrics : {},
      status: ["discard", "crash", "checks_failed"].includes(e.status) ? e.status : "keep",
      description: typeof e.description === "string" ? e.description : "",
      segment,
      asi: e.asi && typeof e.asi === "object" ? e.asi : undefined,
      raw: e,
    };
    st.results.push(run);
    for (const n of Object.keys(run.metrics))
      if (!st.secondaryMetrics.includes(n)) st.secondaryMetrics.push(n);
  }
  return st;
}
export const segmentResults = (st) => st.results.filter((r) => r.segment === st.currentSegment);
export const isBetter = (c, b, dir) => (dir === "lower" ? c < b : c > b);
function median(values) {
  if (!values.length) return 0;
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 === 0 ? (s[mid - 1] + s[mid]) / 2 : s[mid];
}
export function baselineMetric(st) {
  const cur = segmentResults(st);
  return cur.length ? cur[0].metric : null;
}
export function bestMetric(st) {
  const kept = segmentResults(st).filter((r) => r.status === "keep").map((r) => r.metric);
  if (!kept.length) return null;
  return st.bestDirection === "lower" ? Math.min(...kept) : Math.max(...kept);
}
export function computeConfidence(st) {
  const cur = segmentResults(st).filter((r) => r.metric > 0);
  if (cur.length < 3) return null;
  const med = median(cur.map((r) => r.metric));
  const mad = median(cur.map((r) => Math.abs(r.metric - med)));
  if (mad === 0) return null;
  const baseline = baselineMetric(st);
  if (baseline === null) return null;
  let best = null;
  for (const r of cur)
    if (r.status === "keep" && (best === null || isBetter(r.metric, best, st.bestDirection))) best = r.metric;
  if (best === null || best === baseline) return null;
  return Math.abs(best - baseline) / mad;
}
export function sessionSnapshot(st) {
  return {
    metric_name: st.metricName,
    metric_unit: st.metricUnit,
    direction: st.bestDirection,
    baseline_metric: baselineMetric(st),
    best_metric: bestMetric(st),
    run_count: st.results.length,
    goal: st.name || "autoresearch",
  };
}

/** Why-fields the loop reads back so it does not repeat a discarded idea. */
export const NOTE_KEYS = ["hypothesis", "learning", "revisits_run", "keep_on_tie", "discard_reason", "dominated_by"];
export const runNotes = (r) => NOTE_KEYS.filter((k) => r.asi && r.asi[k] !== undefined);
export const usesNotes = (st) => st.results.some((r) => runNotes(r).length > 0);
export function noteLines(r, indent = "    ") {
  const parts = [];
  const a = r.asi || {};
  if (typeof a.hypothesis === "string") parts.push(`hypothesis: ${a.hypothesis}`);
  if (typeof a.learning === "string") parts.push(`learning: ${a.learning}`);
  if (a.revisits_run !== undefined) parts.push(`revisits #${a.revisits_run}`);
  if (a.keep_on_tie === true) parts.push("kept on tie");
  if (typeof a.discard_reason === "string") parts.push(`why discarded: ${a.discard_reason}`);
  return parts.map((p) => `${indent}${p}`);
}
