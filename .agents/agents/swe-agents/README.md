# swe-agents

A cross-platform Software Engineer Agents skill suite that takes a code change from initial idea to a verified, reviewed, and fast-forward merged pull request.

Built to work seamlessly across **Antigravity** (`.agents/skills/`), **Claude Code** (`.claude/skills/`), and **Codex** (`SKILL.md` harnesses).

---

## 8-Stage Engineering Workflow

```mermaid
flowchart TD
    S1["1. Idea / Request"] --> S2["2. Triage & Scope<br/>foresee · production-gaps · deep-question · decision-gate"]
    S2 -->|Idea only| STOP1["Confirm scope with user"]
    S2 -->|Go| S3["3. Workspace & Setup<br/>bare-repo-worktree · session-retro · fix-loop"]
    S3 --> S4["4. Implementation<br/>architect · tdd · delegate · long-task · autoresearch-create"]
    S4 --> S5["5. Gating & Escalation<br/>local check → probe-issue → optimize-performance / diagnosing-bugs"]
    S5 -->|2 failed rounds / frozen behavior / compensation| ESC["escalate<br/>Read-only advisor re-examines premise"]
    ESC -->|New premise| S4
    ESC -->|3rd round fails| BLOCKED["End: blocked"]
    S5 -->|Clean| S6["6. Independent Proof<br/>real-test (fresh subagent on real host)"]
    S6 -->|Fail| S5
    S6 -->|PASS| S7["7. Two-Axis Review & Security<br/>review-axes (Standards + Spec) · security-check"]
    S7 -->|Blocker| S4
    S7 -->|Approved| S8["8. Ship & Reconcile<br/>PR creation → ff-only merge → worktree cleanup"]
```

---

## Core Skill Catalog (26 Skills)

### Orchestrator (`swe-studio/`)
- [`swe-studio`](swe-studio/SKILL.md) — Central orchestrator that enforces the 8-stage workflow, risk scaling, gating order, model matrix, and ship rules.
  - `workflow.md` — End-to-end 8-stage execution contract, round caps, and post-merge reconciliation.
  - `worker.md` — Mandatory kickoff rules for every spawned subagent across Antigravity, Claude Code, and Codex.
  - `principles.md` — Engineering principles (Laziness Protocol, Attack the Premise, Test Behavior Not Implementation, Encode Lessons in Structure).
  - `style.md` — Agent communication habits, candor over flattery, and evidence labeling.
  - `models.md` — Multi-vendor model matrix (`budget`, `cheap`, `heavy`, `custom`), hard-work upgrades, and escalation tiers.
  - `review-axes.md` — Parallel two-axis review protocol (Standards + Fowler code smells vs. Spec compliance).
  - `design-vocab.md` — Deep module design vocabulary and seam placement.
  - `domain-docs.md` — Domain glossary (`CONTEXT.md`) and Architecture Decision Records (`docs/adr/`).
  - `merge-conflicts.md` — Conflict resolution discipline during merge/rebase.
  - `writing-for-agents.md` — Authoring rules for `SKILL.md`, `AGENTS.md`, `GEMINI.md`, and `CLAUDE.md`.
  - `pr-body.md` — Structured pull request body template with verification tables and visual diagrams.
  - `playbooks/` — Step-by-step playbooks for `feature.md`, `refactoring.md`, and `multi-phase-plan.md`.

### Stage 2 — Triage & Scope
| Skill | Purpose |
|---|---|
| [`foresee`](foresee/SKILL.md) | Evaluates intent (Idea vs. Go), edge cases, unfinished work, and long-term lock-in before writing code. |
| [`production-gaps`](production-gaps/SKILL.md) | Traces runtime failure points across concurrency, data integrity, network timeouts, migrations, and rollback. |
| [`deep-question`](deep-question/SKILL.md) | Uses a worker subagent to gather trade-offs and an advisor model to settle technical forks. |
| [`decision-gate`](decision-gate/SKILL.md) | Structured go/no-go decision framing for architectural and product forks. |

### Stage 3 — Workspace & Setup
| Skill | Purpose |
|---|---|
| [`bare-repo-worktree`](bare-repo-worktree/SKILL.md) | Keeps `.bare` as the central repository and spins up isolated branch worktrees (full or sparse checkout) to protect `main`. |
| [`session-retro`](session-retro/SKILL.md) | Reads and maintains historical learnings in `docs/agents/retro.md` to avoid repeating past mistakes. |
| [`fix-loop`](fix-loop/SKILL.md) | Preflight verification: checks `gh auth status`, inspects `docs/adr/`, and establishes a clean baseline measurement. |

### Stage 4 — Implementation
| Skill | Purpose |
|---|---|
| [`architect`](architect/SKILL.md) | Defines core data types and invariants before logic, applying the Laziness Protocol (minimal diffs, favoring deletion). |
| [`tdd`](tdd/SKILL.md) | Test-driven development focused on observable behavior rather than internal implementation. |
| [`delegate`](delegate/SKILL.md) | Hands off discrete, decoupled subtasks to fresh child subagents with strict boundaries and output formats. |
| [`long-task`](long-task/SKILL.md) | Prevents busy-waiting or log-polling during long builds, tests, or delegated tasks. |
| [`autoresearch-create`](autoresearch-create/SKILL.md) | Runs autonomous experiment loops against benchmark metrics while preserving the Pareto frontier. |
| [`autoresearch-finalize`](autoresearch-finalize/SKILL.md) | Consolidates winning experiment commits from an autoresearch session into clean, reviewable commits. |
| [`autoresearch-hooks`](autoresearch-hooks/SKILL.md) | Pre/post-iteration hooks (anti-thrash, hypothesis reflection, auto-tagging winners) for autoresearch loops. |

### Stage 5 — Gating & Escalation
| Skill | Purpose |
|---|---|
| [`probe-issue`](probe-issue/SKILL.md) | Measures the built artifact against a baseline across 10 vectors (latency, startup, memory, CPU, regressions, etc.). |
| [`optimize-performance`](optimize-performance/SKILL.md) | Profiles and optimizes bottlenecks surfaced by probes or hot-path tasks. |
| [`diagnosing-bugs`](diagnosing-bugs/SKILL.md) | Disciplined root-cause diagnosis for hard bugs and probe anomalies. |
| [`escalate`](escalate/SKILL.md) | Triggered when a fix touches frozen behavior, adds downstream compensations, or hits 2 failed rounds; invokes a read-only advisor to attack the shared premise. |

### Stage 6 — Independent Proof
| Skill | Purpose |
|---|---|
| [`real-test`](real-test/SKILL.md) | An independent subagent executes the built binary/artifact on the actual host and grades it against acceptance criteria (the author never self-grades). |

### Stage 7 — Two-Axis Review & Security
| Skill | Purpose |
|---|---|
| [`swe-studio/review-axes.md`](swe-studio/review-axes.md) | Spawns 2 parallel review subagents: **Standards** (Fowler code smells + repo conventions) and **Spec** (functional adherence against issue/spec). |
| [`security-check`](security-check/SKILL.md) | Audits auth, permissions, untrusted input, secrets, dependencies, and CI/CD boundaries. |

### Supporting Engineering & Visual Skills
| Skill | Purpose |
|---|---|
| [`blast-radius`](blast-radius/SKILL.md) | Maps every caller, dependency, and downstream impact before refactoring or API changes. |
| [`how`](how/SKILL.md) | Traces and explains how a subsystem works directly from code. |
| [`why`](why/SKILL.md) | Investigates historical rationale from git history, ADRs, and code context. |
| [`perfect-docs`](perfect-docs/SKILL.md) | Audits and improves technical documentation accuracy and structure. |
| [`flow-diagram`](flow-diagram/SKILL.md) | Generates code-grounded Mermaid diagrams (with happy and failure paths) for PRs and architecture docs. |

---

## Open-Source Foundations

- **Pstack (`poteto-mode`)** — Engineering discipline, `principles.md`, `style.md`, `playbooks/`, `models.md`, `architect`, `tdd`, `blast-radius`, `how`, `why`.
- **mattpocock/skills** — Two-axis review (`review-axes.md`), deep module design (`design-vocab.md`), domain modeling & ADRs (`domain-docs.md`), `merge-conflicts.md`, `writing-for-agents.md`, `diagnosing-bugs`, `perfect-docs`.
- **pi-autoresearch** — Autonomous optimization loops (`autoresearch-create`, `autoresearch-finalize`, `autoresearch-hooks`).
- **show-me** — Visual code diagrams (`flow-diagram`) and PR visual evidence.

See [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md) for full attribution and MIT licenses.

---

## Installation (Cross-Platform)

Copy or symlink the skill folders listed in `core.txt` into your harness's skills directory:

### Antigravity
Copy into your project's `.agents/skills/` (or globally in `~/.gemini/config/skills/`):
```powershell
# Project-scoped (Windows PowerShell)
New-Item -ItemType Directory -Force -Path .agents\skills | Out-Null
Get-Content swe-agents\core.txt | ForEach-Object {
  Copy-Item -Recurse -Force "swe-agents\$_" ".agents\skills\$_"
}
```

### Claude Code
Copy into `.claude/skills/` (or `~/.claude/skills/`):
```bash
mkdir -p .claude/skills
while read -r skill; do
  cp -R "swe-agents/$skill" ".claude/skills/$skill"
done < swe-agents/core.txt
```

### Codex / Generic `SKILL.md` Harnesses
Copy or symlink into `.agents/skills/` or `~/.agents/skills/` using the same `core.txt` list.

---

## Model Budget Modes

| Mode | Use for | Work | Review | Grade |
|---|---|---|---|---|
| `budget` (default) | Most engineering tasks | Mid-tier (`gemini-4-hydrogen` / `sonnet` / `terra`) | Frontier (`gemini-4-neon` / `opus` / `sol`) | Mid-tier high |
| `cheap` | Small edits & low-risk tasks | Fast tier (`gemini-4-hydrogen` / `haiku` / `luna`) | Frontier (`gemini-4-neon` / `opus` / `sol`) | Mid-tier high |
| `heavy` | High-complexity architecture/debugging | Frontier (`gemini-4-neon` / `opus` / `sol`) | Top tier (`gemini-4-carbon` / `fable` / `astra`) | Mid-tier high |
| `custom` | User-specified vendor/model per role | Custom | Custom | Custom |

See [`swe-studio/models.md`](swe-studio/models.md) for the full vendor matrix and launch semantics across Antigravity, Claude Code, and Codex.
