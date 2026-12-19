import { die, out, DENIED_METRIC_NAMES } from "../util.mjs";
import { resolveWorkDir, maxIterations } from "../session.mjs";
import { readEntries, appendEntry, reconstruct, sessionSnapshot } from "../log.mjs";
import { fireHook } from "../hooks.mjs";
import { parseObjectiveFlag } from "../pareto.mjs";

export const INIT_USAGE = "Usage: autoresearch.mjs init --name \"<goal>\" (--metric <name> [--unit <u>] [--direction lower|higher] | --objective name:unit:lower|higher[:minDeltaPercent] ... (2 or more))";

export function cmdInit(args) {
  const name = args.name;
  const objSpecs = (args.__all.objective || []).filter((s) => s !== true);
  if (!name || (!args.metric && !objSpecs.length)) die(INIT_USAGE);
  if (args.metric && objSpecs.length) die("❌ Pass either --metric or --objective, not both.\n" + INIT_USAGE);

  const objectives = [];
  for (const spec of objSpecs) {
    const r = parseObjectiveFlag(spec);
    if (r.error) die(r.error);
    if (DENIED_METRIC_NAMES.has(r.def.name) || objectives.some((o) => o.name === r.def.name))
      die(`❌ Objective name "${r.def.name}" is reserved or repeated.`);
    objectives.push(r.def);
  }
  const multi = objectives.length >= 2;
  // One --objective is a single metric.
  const lead = objectives[0];
  const metric = lead ? lead.name : args.metric;
  const unit = lead ? lead.unit : typeof args.unit === "string" ? args.unit : "";
  const direction = lead ? lead.direction : args.direction === "higher" ? "higher" : "lower";
  const cwd = process.cwd();
  const workDir = resolveWorkDir(cwd);
  const maxIter = maxIterations(cwd);

  const hadConfig = readEntries(workDir).some((e) => e.type === "config");
  const entry = { type: "config", name, metricName: metric, metricUnit: unit, bestDirection: direction };
  if (multi) { entry.objectives = objectives; entry.selectionStrategy = "pareto"; }
  appendEntry(workDir, entry);

  if (!hadConfig) {
    const st = reconstruct(readEntries(workDir));
    const steer = fireHook(workDir, "before", {
      event: "before", cwd: workDir, next_run: 1, last_run: null, session: sessionSnapshot(st),
    });
    if (steer) out(`\n${steer}\n`);
  }

  const reinit = hadConfig ? " (re-initialized — previous results archived, new baseline needed)" : "";
  const limitNote = maxIter !== null ? `\nMax iterations: ${maxIter} (from .auto/config.json)` : "";
  const workDirNote = workDir !== cwd ? `\nWorking directory: ${workDir}` : "";
  const head = multi
    ? `Objectives (Pareto frontier, ${objectives.length}): ${objectives.map((o) => `${o.name} (${o.unit || "unitless"}, ${o.direction} is better${o.minDeltaPercent ? `, min delta ${o.minDeltaPercent}%` : ""})`).join("; ")}\nKeep = the run advances the frontier; frontier branches: autoresearch/frontier/run-<N>.`
    : `Metric: ${metric} (${unit || "unitless"}, ${direction} is better)`;
  out(`✅ Experiment initialized: "${name}"${reinit}\n${head}${limitNote}${workDirNote}\nConfig written to .auto/log.jsonl. Now run the baseline with: autoresearch.mjs run`);
}
