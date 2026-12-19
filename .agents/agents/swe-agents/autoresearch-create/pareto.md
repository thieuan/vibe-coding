# Pareto sessions and run notes

Rare detail for `SKILL.md`. Ported from pi-autoresearch 2.4 `pareto.ts`, full-frontier mode only (the weighted geometric-mean strategy is not ported).

## Start

```
node <skill-dir>/autoresearch.mjs init --name "<goal>" \
  --objective latency_ms:ms:lower:1.5 --objective throughput:tok/s:higher
```

`--objective name:unit:lower|higher[:minDeltaPercent]`, repeat it for each objective (2 or more; one alone is a single metric). The unit may be empty (`tps::higher`). `minDeltaPercent` is a noise guard: a run must beat a frontier point by that much on at least one objective. Do not pass `--metric` as well. Omit the margin on clean benchmarks, or keep it near the measured jitter (0.5 to 2 percent).

`.auto/measure.sh` must print a `METRIC` line for every objective. A `higher` objective must be above 0 (a broken zero would anchor the frontier).

## Log

The first objective is `--metric`; the others go in `--metrics`:

```
... log --status keep --metric 80 --commit x --description "cache" --metrics '{"throughput":45}'
```

- All objective values are required on `keep` and `discard`. A `crash` or `checks_failed` still needs `--metric` (pass `0` for a crash) but may leave `--metrics` out.
- `keep` means the run is not dominated by any kept run. A run **dominates** another when it is at least as good on every objective and strictly better on one.
- If you log `keep` for a dominated run, an exact tie, or a run inside the noise margin, the runtime logs it as `discard`, reverts the code, and records `discard_reason` and `dominated_by` in `asi`. `--keep-on-tie` allows an exact tie or noise-margin run (a dominated run is still a discard); a tie kept this way stays on the frontier.
- On a real keep the runtime commits, points branch `autoresearch/frontier/run-<N>` at the commit, deletes the branches of runs it now dominates, and records `frontier_branch` and `dominated_runs` in `asi`.
- `run` prints a preview (advances the frontier or dominated by #N) before you log.

## Read

`status` shows every objective, the frontier with its branches, the best run per objective, and each not-kept run with its reason. `dashboard` adds one card per objective and a frontier table. When the frontier has several points, pick or combine points from different branches (a crossover) as new ideas.

## Run notes

| Flag | Stored as | Notes |
|---|---|---|
| `--hypothesis` | `asi.hypothesis` | On `run`, kept until the next `log`. |
| `--prev-learning` | `asi.learning` of the previous logged run | Rewrites that run's log line. |
| `--revisits-run N` | `asi.revisits_run` | Warns when N is not an earlier discarded run. |
| `--keep-on-tie` | `asi.keep_on_tie` | In a single-metric session it only records a deliberate tie keep; you still choose the status. |

Old logs (no objectives, no notes) load and print as before.
