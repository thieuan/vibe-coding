#!/usr/bin/env node
// Offline test of the portable runtime. Runs in temp git repos; needs only node, git and bash.
// Usage: node autoresearch-create/tests/runtime.test.mjs
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

const ENTRY = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "autoresearch.mjs");
let passed = 0;
const failures = [];
function test(name, fn) {
  try { fn(); passed++; console.log(`ok - ${name}`); }
  catch (e) { failures.push(name); console.log(`not ok - ${name}\n${e.stack}`); }
}

function sh(cwd, cmd) {
  const r = spawnSync("bash", ["-c", cmd], { cwd, encoding: "utf8" });
  if (r.status !== 0) throw new Error(`${cmd}\n${r.stdout}${r.stderr}`);
  return r.stdout.trim();
}
function repo() {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "ar-test-"));
  sh(d, `git init -q -b main && git config user.email t@t && git config user.name t && git config commit.gpgsign false`);
  fs.mkdirSync(path.join(d, ".auto"));
  // The toy benchmark reads src.txt: line 1 = lat, line 2 = tps.
  fs.writeFileSync(path.join(d, "src.txt"), "100\n50\n");
  fs.writeFileSync(path.join(d, ".auto", "measure.sh"), `#!/bin/bash\nset -e\necho "METRIC lat=$(sed -n 1p src.txt)"\necho "METRIC tps=$(sed -n 2p src.txt)"\n`);
  sh(d, `echo ".auto/" > .git/info/exclude && git add -A && git commit -qm base`);
  return d;
}
const ar = (cwd, ...args) => {
  const r = spawnSync("node", [ENTRY, ...args], { cwd, encoding: "utf8" });
  return { code: r.status, out: r.stdout + r.stderr, stdout: r.stdout };
};
const setSrc = (d, lat, tps) => fs.writeFileSync(path.join(d, "src.txt"), `${lat}\n${tps}\n`);
const entries = (d) => fs.readFileSync(path.join(d, ".auto", "log.jsonl"), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
const runs = (d) => entries(d).filter((e) => typeof e.run === "number");
const branches = (d) => sh(d, "git branch --list 'autoresearch/frontier/*' --format='%(refname:short)'").split("\n").filter(Boolean);

// --- single metric ---------------------------------------------------------
test("single: init, run, keep, discard, checks failure", () => {
  const d = repo();
  let r = ar(d, "init", "--name", "toy", "--metric", "lat", "--unit", "ms", "--direction", "lower");
  assert.equal(r.code, 0);
  assert.match(r.out, /Metric: lat \(ms, lower is better\)/);
  assert.ok(!/Objectives/.test(r.out));
  r = ar(d, "run");
  assert.match(r.out, /Benchmark PASSED/);
  assert.match(r.out, /primary lat: 100ms/);
  r = ar(d, "log", "--status", "keep", "--metric", "100", "--commit", "x", "--description", "baseline", "--metrics", '{"tps":50}');
  assert.match(r.out, /Logged #1: keep — baseline/);
  assert.equal(entries(d).at(-1).type === undefined, true);
  assert.equal(JSON.stringify(Object.keys(runs(d)[0])), JSON.stringify(["run", "commit", "metric", "metrics", "status", "description", "timestamp", "segment", "confidence"]));
  // keep with a code change auto-commits
  setSrc(d, 90, 50);
  ar(d, "run");
  r = ar(d, "log", "--status", "keep", "--metric", "90", "--commit", "x", "--description", "faster", "--metrics", '{"tps":50}');
  assert.match(r.out, /Git: committed/);
  assert.equal(branches(d).length, 0, "single metric makes no frontier branches");
  // discard auto-reverts code and preserves .auto/
  fs.writeFileSync(path.join(d, ".auto", "ideas.md"), "- idea\n");
  setSrc(d, 200, 50);
  ar(d, "run");
  r = ar(d, "log", "--status", "discard", "--metric", "200", "--commit", "x", "--description", "worse", "--metrics", '{"tps":50}');
  assert.match(r.out, /reverted changes \(discard\) — autoresearch files preserved/);
  assert.equal(fs.readFileSync(path.join(d, "src.txt"), "utf8"), "90\n50\n");
  assert.ok(fs.existsSync(path.join(d, ".auto", "ideas.md")) && fs.existsSync(path.join(d, ".auto", "log.jsonl")));
  // checks failure blocks keep
  fs.writeFileSync(path.join(d, ".auto", "checks.sh"), "#!/bin/bash\necho broken >&2\nexit 1\n");
  setSrc(d, 80, 50);
  r = ar(d, "run");
  assert.match(r.out, /Checks FAILED/);
  r = ar(d, "log", "--status", "keep", "--metric", "80", "--commit", "x", "--description", "bad", "--metrics", '{"tps":50}');
  assert.equal(r.code, 1);
  assert.match(r.out, /Cannot keep/);
  r = ar(d, "log", "--status", "checks_failed", "--metric", "80", "--commit", "x", "--description", "bad", "--metrics", '{"tps":50}');
  assert.match(r.out, /Logged #4: checks_failed/);
  assert.deepEqual(runs(d).map((e) => e.status), ["keep", "keep", "discard", "checks_failed"]);
  const s = ar(d, "status").out;
  assert.match(s, /Metric: lat \(ms, lower is better\)/);
  assert.match(s, /Baseline: 100ms {2}Best kept: 90ms {2}Runs: 4/);
  assert.ok(!/Not kept/.test(s), "plain sessions keep the old status layout");
});

test("single: an old log.jsonl still loads and old commands work", () => {
  const d = repo();
  fs.writeFileSync(path.join(d, ".auto", "log.jsonl"), [
    '{"type":"config","name":"old","metricName":"lat","metricUnit":"ms","bestDirection":"lower"}',
    '{"run":1,"commit":"abc1234","metric":100,"metrics":{"tps":50},"status":"keep","description":"base","timestamp":1,"segment":0,"confidence":null}',
    '{"run":2,"commit":"abc1235","metric":120,"metrics":{"tps":50},"status":"discard","description":"worse","timestamp":2,"segment":0,"confidence":null,"asi":{"rollback_reason":"slower"}}',
    '{"type":"hook","stage":"after","exit_code":0,"duration_ms":3,"stdout_bytes":0,"timed_out":false}',
  ].join("\n") + "\n");
  const s = ar(d, "status").out;
  assert.match(s, /Session: old/);
  assert.match(s, /Baseline: 100ms {2}Best kept: 100ms {2}Runs: 2/);
  assert.ok(!/Not kept/.test(s));
  setSrc(d, 95, 50);
  const r = ar(d, "log", "--status", "keep", "--metric", "95", "--commit", "x", "--description", "ok", "--metrics", '{"tps":50}');
  assert.match(r.out, /Logged #3: keep — ok/);
  assert.equal(ar(d, "dashboard").code, 0);
});

// --- new fields ------------------------------------------------------------
test("fields: hypothesis, prev_learning, keep_on_tie, revisits_run round-trip into log.jsonl and status", () => {
  const d = repo();
  ar(d, "init", "--name", "toy", "--metric", "lat", "--unit", "ms");
  ar(d, "log", "--status", "keep", "--metric", "100", "--commit", "x", "--description", "base", "--hypothesis", "baseline is representative");
  setSrc(d, 120, 50);
  ar(d, "run", "--hypothesis", "inlining helps");
  let r = ar(d, "log", "--status", "discard", "--metric", "120", "--commit", "x", "--description", "inline it");
  setSrc(d, 100, 50);
  r = ar(d, "log", "--status", "keep", "--metric", "100", "--commit", "x", "--description", "retry inline with cache",
    "--hypothesis", "cache fixes the slowdown", "--prev-learning", "inlining alone was slower", "--keep-on-tie", "--revisits-run", "2");
  assert.match(r.out, /↻ Revisiting #2 \(discard: inline it\)/);
  assert.match(r.out, /Learning attached to #2/);
  const rs = runs(d);
  assert.equal(rs[0].asi.hypothesis, "baseline is representative");
  assert.equal(rs[1].asi.hypothesis, "inlining helps", "run --hypothesis is picked up by log");
  assert.equal(rs[1].asi.learning, "inlining alone was slower");
  assert.equal(rs[2].asi.hypothesis, "cache fixes the slowdown");
  assert.equal(rs[2].asi.revisits_run, 2);
  assert.equal(rs[2].asi.keep_on_tie, true);
  const s = ar(d, "status").out;
  assert.match(s, /hypothesis: inlining helps/);
  assert.match(s, /learning: inlining alone was slower/);
  assert.match(s, /revisits #2/);
  assert.match(s, /kept on tie/);
  assert.match(s, /Not kept .*\n {2}#2 \[discard\] inline it/);
  // prev_learning on run attaches to the last logged run
  ar(d, "run", "--prev-learning", "ties are fine");
  assert.equal(runs(d)[2].asi.learning, "ties are fine");
  assert.equal(ar(d, "log", "--status", "keep", "--metric", "1", "--commit", "x", "--description", "d", "--revisits-run", "0").code, 1);
});

// --- Pareto ----------------------------------------------------------------
const OBJ = ["--objective", "lat:ms:lower", "--objective", "tps:tok/s:higher:1"];
function paretoSession() {
  const d = repo();
  const r = ar(d, "init", "--name", "pareto", ...OBJ);
  assert.equal(r.code, 0, r.out);
  return d;
}
const logP = (d, status, lat, tps, desc, ...more) =>
  ar(d, "log", "--status", status, "--metric", String(lat), "--commit", "x", "--description", desc, "--metrics", JSON.stringify({ tps }), ...more);

test("pareto: init records objectives; bad flags are rejected", () => {
  const d = paretoSession();
  const cfg = entries(d)[0];
  assert.equal(cfg.selectionStrategy, "pareto");
  assert.equal(cfg.metricName, "lat");
  assert.deepEqual(cfg.objectives, [{ name: "lat", unit: "ms", direction: "lower" }, { name: "tps", unit: "tok/s", direction: "higher", minDeltaPercent: 1 }]);
  assert.equal(ar(repo(), "init", "--name", "x", "--objective", "a:ms:sideways", "--objective", "b::lower").code, 1);
  assert.equal(ar(repo(), "init", "--name", "x", "--metric", "m", ...OBJ).code, 1);
  const one = repo();
  assert.match(ar(one, "init", "--name", "x", "--objective", "a:ms:lower").out, /Metric: a \(ms, lower is better\)/);
});

test("pareto: baseline keep, dominated run is a discard, frontier run is a keep with a branch", () => {
  const d = paretoSession();
  setSrc(d, 100, 50);
  let r = ar(d, "run");
  assert.match(r.out, /Pareto preview: advances the frontier/);
  r = logP(d, "keep", 100, 50, "baseline");
  assert.match(r.out, /Frontier branch: autoresearch\/frontier\/run-1/);
  assert.deepEqual(branches(d), ["autoresearch/frontier/run-1"]);
  // dominated: slower and fewer tokens per second. Asked for keep, logged as discard, code reverted.
  setSrc(d, 120, 40);
  r = ar(d, "run");
  assert.match(r.out, /Pareto preview: dominated by frontier run #1/);
  r = logP(d, "keep", 120, 40, "worse on both");
  assert.match(r.out, /Logged #2: discard/);
  assert.match(r.out, /dominated by frontier run #1/);
  assert.equal(fs.readFileSync(path.join(d, "src.txt"), "utf8"), "100\n50\n");
  const dom = runs(d)[1];
  assert.equal(dom.status, "discard");
  assert.deepEqual(dom.asi.dominated_by, [1]);
  assert.match(dom.asi.discard_reason, /dominated by frontier run #1/);
  // trade-off: faster but fewer tokens per second. Non-dominated, so a keep and a second branch.
  setSrc(d, 80, 45);
  r = logP(d, "keep", 80, 45, "trade-off");
  assert.match(r.out, /Logged #3: keep/);
  assert.deepEqual(branches(d).sort(), ["autoresearch/frontier/run-1", "autoresearch/frontier/run-3"]);
  assert.equal(runs(d)[2].asi.frontier_branch, "autoresearch/frontier/run-3");
  // dominates both: both older branches are pruned.
  setSrc(d, 70, 60);
  r = logP(d, "keep", 70, 60, "better on both");
  assert.match(r.out, /pruned dominated: #1, #3/);
  assert.deepEqual(branches(d), ["autoresearch/frontier/run-4"]);
  assert.deepEqual(runs(d)[3].asi.dominated_runs, [1, 3]);
  assert.equal(sh(d, "git rev-parse autoresearch/frontier/run-4"), sh(d, "git rev-parse HEAD"));
});

test("pareto: ties, noise margin, keep_on_tie, missing objective, crash", () => {
  const d = paretoSession();
  logP(d, "keep", 100, 50, "baseline");
  let r = logP(d, "keep", 100, 50, "exact tie");
  assert.match(r.out, /Logged #2: discard/);
  assert.match(r.out, /exact tie with frontier run #1/);
  r = logP(d, "keep", 100, 50, "tie on purpose", "--keep-on-tie");
  assert.match(r.out, /Logged #3: keep/);
  // within the 1% noise margin on tps (lat is not better): discard
  r = logP(d, "keep", 100, 50.2, "noise");
  assert.match(r.out, /noise margin/);
  assert.equal(ar(d, "log", "--status", "keep", "--metric", "90", "--commit", "x", "--description", "m").code, 1);
  r = ar(d, "log", "--status", "crash", "--metric", "0", "--commit", "x", "--description", "boom");
  assert.match(r.out, /Logged #5: crash/);
  // a tie-kept run stays on the frontier (status lists it) and its branch goes when a later run dominates it
  assert.deepEqual(branches(d).sort(), ["autoresearch/frontier/run-1", "autoresearch/frontier/run-3"]);
  assert.match(ar(d, "status").out, /Frontier \(2\):/);
  r = logP(d, "keep", 90, 60, "dominates both");
  assert.match(r.out, /pruned dominated: #1, #3/);
  assert.deepEqual(branches(d), ["autoresearch/frontier/run-6"]);
});

test("log.jsonl: prev_learning rewrite is atomic and keeps every other line", () => {
  const d = repo();
  ar(d, "init", "--name", "t", "--metric", "lat");
  ar(d, "log", "--status", "keep", "--metric", "100", "--commit", "x", "--description", "a");
  const before = fs.readFileSync(path.join(d, ".auto", "log.jsonl"), "utf8").split("\n");
  ar(d, "run", "--prev-learning", "L");
  const after = fs.readFileSync(path.join(d, ".auto", "log.jsonl"), "utf8").split("\n");
  assert.equal(after.length, before.length);
  assert.equal(after[0], before[0]);
  assert.equal(JSON.parse(after[1]).asi.learning, "L");
  assert.deepEqual(fs.readdirSync(path.join(d, ".auto")).filter((f) => f.endsWith(".tmp")), []);
});

test("pareto: status and dashboard show every objective and the frontier", () => {
  const d = paretoSession();
  logP(d, "keep", 100, 50, "baseline", "--hypothesis", "start");
  logP(d, "keep", 120, 40, "worse");
  logP(d, "keep", 80, 45, "trade-off", "--hypothesis", "cache");
  const s = ar(d, "status").out;
  assert.match(s, /Objectives \(Pareto frontier, 2\): lat \(ms, lower is better\); tps \(tok\/s, higher is better, min delta 1%\)/);
  assert.match(s, /Frontier \(2\):/);
  assert.match(s, /#1 autoresearch\/frontier\/run-1 lat=100ms tps=50tok\/s/);
  assert.match(s, /#3 autoresearch\/frontier\/run-3 lat=80ms tps=45tok\/s/);
  assert.match(s, /Best per objective: lat #3 \(80ms\), tps #1 \(50tok\/s\)/);
  assert.match(s, /why discarded: dominated by frontier run #1/);
  const r = ar(d, "dashboard", "--out", path.join(d, "dash.html"));
  assert.equal(r.code, 0);
  const html = fs.readFileSync(path.join(d, "dash.html"), "utf8");
  for (const needle of ["Pareto frontier (2)", "lat (lower)", "tps (higher)", "autoresearch/frontier/run-3", "lat=80ms tps=45tok/s"])
    assert.ok(html.includes(needle), needle);
});

// --- hooks -----------------------------------------------------------------
test("hooks: after and before fire with the new fields in run_entry", () => {
  const d = paretoSession();
  fs.mkdirSync(path.join(d, ".auto", "hooks"));
  const capture = (stage) => {
    const p = path.join(d, ".auto", "hooks", `${stage}.sh`);
    fs.writeFileSync(p, `#!/bin/bash\ncat > ${path.join(d, stage + ".json")}\necho "steer-${stage}"\n`);
    fs.chmodSync(p, 0o755);
  };
  capture("after"); capture("before");
  const r = logP(d, "keep", 100, 50, "baseline", "--hypothesis", "h1", "--revisits-run", "1", "--keep-on-tie");
  assert.match(r.out, /steer-after/);
  assert.match(r.out, /steer-before/);
  const after = JSON.parse(fs.readFileSync(path.join(d, "after.json"), "utf8"));
  assert.equal(after.event, "after");
  assert.equal(after.run_entry.asi.hypothesis, "h1");
  assert.equal(after.run_entry.asi.revisits_run, 1);
  assert.equal(after.run_entry.asi.keep_on_tie, true);
  assert.equal(after.run_entry.asi.frontier_branch, "autoresearch/frontier/run-1");
  const before = JSON.parse(fs.readFileSync(path.join(d, "before.json"), "utf8"));
  assert.equal(before.next_run, 2);
  assert.equal(before.last_run.asi.hypothesis, "h1");
  assert.ok(entries(d).some((e) => e.type === "hook" && e.stage === "after"));
});

test("entry: usage lists the new flags", () => {
  const r = ar(os.tmpdir());
  assert.equal(r.code, 0);
  for (const f of ["--objective", "--hypothesis", "--prev-learning", "--keep-on-tie", "--revisits-run"]) assert.ok(r.out.includes(f), f);
});

console.log(`\n${passed} passed, ${failures.length} failed`);
process.exit(failures.length ? 1 : 0);
