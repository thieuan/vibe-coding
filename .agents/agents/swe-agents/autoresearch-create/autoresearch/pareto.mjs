// Pareto frontier over co-equal objectives. Ported from extensions/pi-autoresearch/pareto.ts
// (full-frontier mode only; the geometric-mean strategy is not ported).

const better = (a, b, dir) => (dir === "lower" ? a < b : a > b);
const atLeastAsGood = (a, b, dir) => (dir === "lower" ? a <= b : a >= b);

/** The session's objectives, lead (primary metric) first, when it runs a Pareto frontier. Else null. */
export function paretoObjectives(st) {
  return st.objectives.length >= 2 && st.selectionStrategy === "pareto" ? st.objectives : null;
}
export const objectiveNames = (objs) => objs.map((o) => o.name);

/** Kept runs of the current segment as candidates: values = { lead: metric, ...metrics }. */
export function buildCandidates(st) {
  return st.results
    .filter((r) => r.segment === st.currentSegment && r.status === "keep")
    .map((r) => ({
      run: r.run, commit: r.commit, description: r.description,
      keepOnTie: !!(r.asi && r.asi.keep_on_tie === true),
      values: { [st.metricName]: r.metric, ...r.metrics },
    }));
}

/** Finite everywhere, and above 0 for "higher" objectives, so a broken harness zero never anchors the frontier. */
export function hasValidObjectives(values, objs) {
  return objs.every((o) => {
    const v = values[o.name];
    if (!Number.isFinite(v)) return false;
    return o.direction === "higher" ? v > 0 : v >= 0;
  });
}

export function dominates(a, b, objs) {
  let strictlyBetter = false;
  for (const o of objs) {
    const va = a[o.name], vb = b[o.name];
    if (!Number.isFinite(va) || !Number.isFinite(vb)) return false;
    if (!atLeastAsGood(va, vb, o.direction)) return false;
    if (better(va, vb, o.direction)) strictlyBetter = true;
  }
  return strictlyBetter;
}
const exactTie = (a, b, objs) => objs.every((o) => a[o.name] === b[o.name]);

function clearsNoiseMargin(cand, existing, objs) {
  for (const o of objs) {
    const vc = cand[o.name], ve = existing[o.name];
    if (!Number.isFinite(vc) || !Number.isFinite(ve) || !better(vc, ve, o.direction)) continue;
    const minPct = o.minDeltaPercent ?? 0;
    if (minPct <= 0 || ve === 0) return true;
    if ((Math.abs(vc - ve) / Math.abs(ve)) * 100 >= minPct) return true;
  }
  return false;
}
const runList = (runs) => runs.map((n) => `#${n}`).join(", ");
const plural = (n) => (n > 1 ? "s" : "");

/** keep = non-dominated (and, unless keepOnTie, not an exact tie or within the noise margin). */
export function classifyCandidate(cand, frontier, objs, keepOnTie = false) {
  if (!hasValidObjectives(cand, objs))
    return { status: "discard", kind: "invalid", dominatedBy: [], reason: "invalid or zero objective value" };
  const dominatedBy = frontier.filter((f) => dominates(f.values, cand, objs)).map((f) => f.run);
  if (dominatedBy.length)
    return { status: "discard", kind: "dominated", dominatedBy, reason: `dominated by frontier run${plural(dominatedBy.length)} ${runList(dominatedBy)}` };
  if (!keepOnTie) {
    const tied = frontier.filter((f) => exactTie(f.values, cand, objs)).map((f) => f.run);
    if (tied.length)
      return { status: "discard", kind: "tie", dominatedBy: tied, reason: `exact tie with frontier run${plural(tied.length)} ${runList(tied)} (pass --keep-on-tie to keep)` };
    if (objs.some((o) => (o.minDeltaPercent ?? 0) > 0)) {
      const within = frontier.filter((f) => !clearsNoiseMargin(cand, f.values, objs)).map((f) => f.run);
      if (within.length)
        return { status: "discard", kind: "tie", dominatedBy: within, reason: `within min delta noise margin of frontier run${plural(within.length)} ${runList(within)}` };
    }
  }
  const dominatedRuns = frontier.filter((f) => dominates(cand, f.values, objs)).map((f) => f.run);
  return { status: "keep", dominatedRuns };
}

export function computeFrontier(candidates, objs) {
  let frontier = [];
  for (const c of candidates) {
    if (!hasValidObjectives(c.values, objs)) continue;
    // A run kept on purpose with --keep-on-tie stays on the frontier it was kept into.
    const v = classifyCandidate(c.values, frontier, objs, c.keepOnTie === true);
    if (v.status === "keep") {
      const pruned = new Set(v.dominatedRuns);
      frontier = [...frontier.filter((f) => !pruned.has(f.run)), c];
    }
  }
  const champions = {};
  for (const o of objs) {
    let best = null;
    for (const p of frontier) if (!best || better(p.values[o.name], best.values[o.name], o.direction)) best = p;
    if (best) champions[o.name] = best;
  }
  return { frontier, champions };
}

/** Parse `name:unit:lower|higher[:minDeltaPercent]`. Returns { def } or { error }. */
export function parseObjectiveFlag(spec) {
  const parts = String(spec).split(":");
  const [name, unit = "", direction, delta] = parts;
  if (parts.length < 3 || parts.length > 4 || !/^[\w.µ]+$/.test(name || "") || !["lower", "higher"].includes(direction))
    return { error: `❌ Bad --objective "${spec}". Use name:unit:lower|higher[:minDeltaPercent], e.g. latency_ms:ms:lower:1.5 (empty unit: tps::higher).` };
  const def = { name, unit, direction };
  if (delta !== undefined) {
    const n = Number(delta);
    if (!Number.isFinite(n) || n < 0) return { error: `❌ Bad min delta percent in --objective "${spec}".` };
    if (n > 0) def.minDeltaPercent = n;
  }
  return { def };
}

export const formatValues = (values, objs) =>
  objs.map((o) => `${o.name}=${values[o.name] === undefined ? "—" : values[o.name] + (o.unit || "")}`).join(" ");
