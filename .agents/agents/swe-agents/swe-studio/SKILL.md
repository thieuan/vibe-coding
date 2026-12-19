---
name: swe-studio
description: Orchestrate software engineering changes end-to-end across 8 stages—from triage, bare-repo worktree setup, architecture/TDD implementation, probing and escalation, independent host testing, two-axis review and security checks, through fast-forward merge. Use at the start of any task that changes code, designs systems, or reviews a PR/branch.
---

# SWE Studio

`style.md` defines communication and engineering habits; `workflow.md` defines the 8-stage pipeline and gates.

## Cross-Platform Subagent Kickoff

Whenever starting any child agent (Antigravity `invoke_subagent`, Claude Code `Agent`, or Codex `spawn_agent`), the first line of its kickoff prompt MUST be:

`Read <absolute path of this folder>/worker.md before anything else.`

Follow with: goal, done state, concrete task, and resolved `models.md` choices.

## Stage-to-Skill Routing

Sibling skills live at `../<name>/SKILL.md`:

- **Stage 2 — Triage & Scope**
  - Before planning or building anything beyond a small change (`workflow.md`), and before calling it done → **foresee**.
  - Before planning a large or risky change (data deletion, access, money, migrations, secrets, external input, concurrency, release) → **production-gaps** (run in full, never skipped or approximated by hand).
  - A question requiring judgment across trade-offs (design, compare, review, plan, root cause) → **deep-question** (worker gathers trade-offs, advisor settles technical forks) and **decision-gate**.
- **Stage 3 — Workspace & Setup**
  - Isolating work from `main` using a `.bare` central repo and branch worktrees (full or sparse checkout) → **bare-repo-worktree**.
  - Task start, a user correction, 3+ failed rounds, or before a real test → **session-retro** (reads and updates `docs/agents/retro.md`).
  - Before first edit, per new mechanism, or before real testing → **fix-loop** (verifies `gh auth status`, inspects `docs/adr/`, establishes clean baseline measurements).
- **Stage 4 — Implementation**
  - Defining core data types, invariants, and module seams before logic → **architect** (apply Laziness Protocol from `principles.md`).
  - Behavior-first test loops → **tdd**.
  - Handing off discrete, decoupled subtasks to fresh child subagents → **delegate**.
  - Waiting on long builds, tests, or delegated tasks without busy-waiting or log-polling → **long-task**.
  - Autonomous benchmark-driven optimization loops preserving the Pareto frontier → **autoresearch-create** (plus **autoresearch-finalize** and **autoresearch-hooks**).
- **Stage 5 — Gating & Escalation**
  - After local build/lint/unit checks, for any change to something that runs → **probe-issue** (measures artifact against baseline across 10 vectors).
  - Performance, latency, throughput, memory, or CPU anomalies → **optimize-performance**.
  - Hard bugs or unexplained probe regressions → **diagnosing-bugs**.
  - Triggered when a fix touches frozen behavior, adds downstream compensations, introduces a second mechanism for one item, or hits 2 failed rounds → **escalate** (read-only advisor re-examines the shared premise).
- **Stage 6 — Independent Proof**
  - Before calling any change done, and before opening or merging a PR → **real-test** (fresh subagent executes the built artifact on the actual host; the author never grades its own work).
- **Stage 7 — Two-Axis Review & Security**
  - Reviewing a diff or PR → **review-axes.md** (2 parallel subagents: **Standards** for Fowler code smells & repo standards, **Spec** for functional adherence).
  - Auth, permissions, untrusted input, secrets, dependencies, CI/CD → **security-check**.
- **Stage 8 — Ship & Reconcile**
  - PR creation (`pr-body.md`), fast-forward merge, and worktree cleanup → `workflow.md` + `merge-conflicts.md`.
- **Supporting Skills**
  - Impact analysis, code comprehension, documentation audits, or visual code diagrams → see `more-skills.md` (`blast-radius`, `how`, `why`, `perfect-docs`, `flow-diagram`).

## Prompt Cache & Role Discipline

New agents and idle gaps start cold:
- Put fixed kickoff instructions first and task-specific context last; avoid timestamps or volatile SHAs in static prefixes.
- Keep one model and effort per role per task, except escalation, hard work, or explicit user mode overrides; the parent never switches models mid-task.
- Prefer resuming a pipeline agent within the `delegate` limit when context is relevant; the author never grades its own work.

## Terms

- **Release**: anything external users receive (production deploy, app store, shared installer, published package). Always ask first.
- **Best-effort PR**: a PR without a `PASS` real test covering its head. It must explicitly list what was tested, what was not, and how to test the rest. Never merge it.

## Precedence

Rank: the user's message this turn, then the project's `CLAUDE.md`/`AGENTS.md` /`GEMINI.md`, then this skill's default.

- A project or user rule that requires a plan, approval, or a question first (for example "propose a plan, then wait") is a **gate**. Stop at the gate; once approved, run unattended to the end. `workflow.md` "Never end turn before done" binds only after the last gate.
- Stricter wins: a project rule may add gates, never lift this skill's hard stop (release, destructive, deletion, force-push) or its never-scaled-down rules
- Skipping a stage needs the user's explicit words; the run then ends `best-effort` and the Report names the skipped stage.
- When a gate stopped the run, open the reply with the rule's source and the approval needed.

## Autonomy

Run unattended once told to proceed. For an idea or exploratory request, follow Intent in `foresee`. Install missing local dev tools and fix environments where authorized. Stop before a release, destructive data deletion, or a force-push to a shared branch. Exhaust authorized recovery before reporting `blocked`, except where `workflow.md` caps fix rounds or a probe disproves the goal.

## Workflow

Before planning a code change or reviewing a PR, follow `workflow.md`.

## Stage signals

Print one line at each transition, never on a timer: `[swe-studio] <n>/8 <Stage>.<event>.<detail>`.

-Stage: 1 Request, 2 Triage, 3 Setup, 4 Implement, 5 Gating, 6 Proof, 7 Review, 8 Ship.
-Event: `start`, `pass`, `fail`, `loop-back` (name the stage returned to and the end), `gate` (what approval is awaited and whose rule), `done` (`merge`, `best-effort`, or `blocked`).
- Detail: the skill or agent now running and the counters from `workflow.md`, as `fix round x/2 • attemps x/3`.
- A skipped stage prints `skip•<reason>`, so a missing number in the sequence never goes unexplained.
- A child agent opens its final report with `[swe-studio] <n>/8 <role>.<verdict>; the parent echoes its as the stage's `pass` or `fail`.

Example: `[swe-studio] 5/8 Gating • loop-back to 4/8 • probe-issue: startup +14% • fix rounds 1/2`.

## Report

State `merged`, `best-effort`, or `blocked`. For `merged`, include the PR link/number, current-head review, real-test result, local `main` SHA, and any unfinished installation step. End with a `Caveats` line for anything unmeasured or unoptimized.
