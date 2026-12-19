# SWE Studio Workflow (8-Stage Pipeline)

## Run to the end

- **Done** is one of three states:
  - `merged`: the PR merged with a posted two-axis `REVIEW` and a `PASS` real test covering its head, and Stage 8 reconciliation finished.
  - `best-effort`: the PR is open and explicitly documents why no `PASS` exists. Never merge it.
  - `blocked`: progress requires a release, an irreversible action, a user-only merge, or an external constraint no authorized recovery resolves.
- Never end a turn before done, except when `foresee` (Idea mode) awaits confirmation or a gate from Precedence in `SKILL.md` awaits approval. A subagent report, green unit test, or open PR is only an input.
- **Two caps:**
  1. After 3 failed attempts under unchanged conditions (same brief, inputs, and environment), a work or review agent (never the merge-gate reviewer) takes the `models.md` escalation step once and tries one different route; if that fails, end `blocked`.
  2. After 2 fix rounds, the `escalate` advisor runs before the next tester or reviewer; a failure after a third round ends `blocked`, with evidence and a recommendation. Never claim an unproven `PASS`.
- Loop with the harness's native autonomy mode (Antigravity `/goal`, Claude Code loop, Codex autopilot) with explicit turn or cost limits.
- Before reporting `merged`, verify via `gh pr view <n> --json state,headRefOid,comments`: require `MERGED`, plus the latest `REVIEW` and latest `PASS` verdict naming the head (or a head `real-test` step 6 covers).

---

## Scale to risk

- **Small changes** (docs, typos, one-line config fixes with zero behavior change; never skills, `AGENTS.md`/`GEMINI.md`/`CLAUDE.md`, or gate rules): may skip `foresee` and `production-gaps` and use one fresh verifier.
- **Risky changes** (data deletion, access control, money, migrations, secrets, untrusted external input, concurrency, release): must run `production-gaps` in full and `security-check`.
- **Never scaled down**: isolated task branch/worktree, PR merge, no self-grading, a fresh verifier's real run, protected user state, and hard stops before release, deleted data, or force-push.

---

## The 8 Stages (Cheapest Gates First)

### Stage 1 — Idea / Request
Restate the user's goal and the smallest change that satisfies it. Classify risk using **Scale to risk** above.

### Stage 2 — Triage & Scope
1. Run `foresee`: classify intent (`Idea` vs. `Go`), edge cases, unfinished work, and long-term lock-in. Stop and confirm if intent is `Idea`.
2. For risky or large changes, run `production-gaps` in full (concurrency, data integrity, timeouts, migrations, rollback).
3. For unresolved technical forks, run `deep-question` / `decision-gate` (worker gathers trade-offs; advisor settles the fork).
4. If the goal claims a measurable outcome, run the cheapest real-target **Probe** that could disprove it; if disproved, end `blocked` with numbers.

### Stage 3 — Workspace & Setup
1. Spin up a dedicated branch worktree via `bare-repo-worktree` (keeping `.bare` central and protecting `main`). Never work directly on `main`.
2. Run `session-retro` to load historical learnings from `docs/agents/retro.md`.
3. Run `fix-loop` preflight: verify `gh auth status`, inspect `docs/adr/`, and record clean baseline measurements.

### Stage 4 — Implementation
1. Define core data types, invariants, and module seams first via `architect` (`design-vocab.md`, `principles.md` Laziness Protocol).
2. Implement using `tdd` (test behavior, not implementation).
3. Offload discrete, decoupled subtasks via `delegate` to fresh child subagents with strict boundaries and output formats.
4. Use `long-task` for builds, test suites, or delegated jobs (never busy-wait or poll logs).
5. For benchmark-driven optimization goals, run autonomous experiment loops via `autoresearch-create` (+ `autoresearch-hooks` and `autoresearch-finalize`).

### Stage 5 — Gating & Escalation
1. **Local checks**: run project-native build, linter, typecheck, and unit tests.
2. **Probe issue** (`probe-issue`): for changes to runnable artifacts, measure baseline vs. changed across the 10 vectors (latency, startup, memory, CPU, regressions, etc.). Route anomalies to `optimize-performance` or `diagnosing-bugs` before real testing; include probe tables in PR `## Verification`.
3. **Escalate** (`escalate`): triggered if a fix touches frozen behavior, adds downstream compensation, introduces a second mechanism for one item, or hits 2 failed rounds. Call a read-only advisor to attack the shared premise (`principles.md`) before Round 3.

### Stage 6 — Independent Proof
1. Run `session-retro` (commits only when adding or pruning an entry).
2. Run `real-test` on a committed head: an independent fresh subagent executes the built binary/artifact on the actual host and grades it against acceptance criteria. The author never self-grades.

### Stage 7 — Two-Axis Review & Security
1. Run `review-axes.md` in parallel with two fresh subagents:
   - **Standards**: checks repo coding standards + Fowler code smells.
   - **Spec**: validates functional adherence against the issue or specification.
2. Run `security-check` whenever auth, permissions, untrusted input, secrets, dependencies, or CI/CD are touched.
3. Classify every finding in one pass as `blocker` (wrong behavior, lost/leaked data, failed acceptance check, contradiction, unproven security/data-loss risk) or `nit`. Fix every `blocker`; list remaining `nit` items under `Caveats`.
4. Re-check findings-only fixes on the delta; rerun `real-test` only if the fix altered tested behavior.

### Stage 8 — Ship & Reconcile
1. **PR Creation**: Open the PR after `real-test` using `pr-body.md`. Post the grader's verdict unedited as a comment, copy probe/test tables into `## Verification`, include the `Retro:` line, and attach a `flow-diagram` Mermaid diagram for flow/architecture changes.
2. **Merge Gate**: Merge only when the latest `REVIEW <head SHA> <model>` and latest `PASS` both name the current head (or a head covered by `real-test` step 6). Only the user can approve an exception in writing on the PR.
3. **Post-Merge Fast-Forward Reconciliation** (run ONLY in the main worktree—never in a bare-repo control dir, task branch, or worktree with local commits):
   1. `git fetch origin`, then `git merge --ff-only origin/main`.
   2. If local changes overlap incoming commits, run `git diff --stat`. If local `main` diverged ("Not possible to fast-forward"), report and stop.
   3. Stash safely with `git stash push -u -m <unique-tag>` (never bare `git stash` or `--autostash`), merge, then `git stash apply <sha>` (lookup via `git stash list --format='%gd %H %gs'`), and drop on clean apply.
   4. If apply conflicts, upstream wins: `git reset --hard origin/main`, keep the stash entry, report its tag, `<sha>`, and any untracked files (do not delete them). Restore any downgraded version pin files with `git checkout <sha> -- <file>`.
4. **Worktree Cleanup**: Report the local `main` SHA, confirm installed paths hold the change if applicable, and remove the clean task worktree and branch.

---

## Rounds Tracking

Keep this table in the PR description so handoffs preserve cap counts (one row per PR):

| PR | head | fix rounds | reviews | tests |
|---|---|---|---|---|

A fix round is one fix commit after a failed check, failed test, or review blocker (a nit-only fix is not a round). When a second fix fails the same gate, write the shared premise and one disproving observation (Attack the Premise in [principles.md](./principles.md)), run that observation, and feed the result to the `escalate` advisor before Round 3.

---

## Brief Requirements

Before any kickoff, read every file, log, and doc the task names and include their exact paths in the brief:
- Route design, interface, or naming work to a `hard` agent (`models.md`).
- Quote the repo's file-size rule (default: split source files over 800 lines) and list exact local check commands (build, lint, tests, generated files).
- Write acceptance bounds with a sign ("no more than 1% slower", never "within 1%").
- For multi-item checks, specify concrete inputs per item (short, ordinary, long) and the raw outcome to record.

---

## Reference

- Merge/rebase conflicts: [merge-conflicts.md](./merge-conflicts.md)
- Two-axis diff review: [review-axes.md](./review-axes.md)
- Deep module design vocabulary: [design-vocab.md](./design-vocab.md)
- Domain glossary (`CONTEXT.md`) & ADRs (`docs/adr/`): [domain-docs.md](./domain-docs.md)
- Communication & judgment habits: [style.md](./style.md)
- Engineering principles: [principles.md](./principles.md)
- Playbooks: [feature.md](./playbooks/feature.md), [refactoring.md](./playbooks/refactoring.md), [multi-phase-plan.md](./playbooks/multi-phase-plan.md)
- PR body template: [pr-body.md](./pr-body.md)
- Authoring agent docs (`SKILL.md`, `AGENTS.md`, `GEMINI.md`, `CLAUDE.md`): [writing-for-agents.md](./writing-for-agents.md)
