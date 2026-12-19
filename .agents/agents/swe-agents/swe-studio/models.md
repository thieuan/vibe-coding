# Model modes

Exception, applied first: for a skill change, the tester and grader always use `cheap`, whatever mode is set. Its reviewer uses `cheap` over a `budget` or `heavy` mode, unless the user names a mode for that skill task; `custom` review choices still apply. Otherwise resolve mode in this order: the latest valid user selection in this conversation, the inherited mode in the kickoff, then `budget` when SWE Studio is active. Do not ask when no mode is specified. Keep inherited `custom` role choices; ask only for missing ones, never for the tester and grader of a skill change. Put the mode and the resolved model and effort for every role in each kickoff, so agents continue without history.

Exception for `deep-question`: its worker and advisor use the `budget` work and review rows in `budget` and `cheap`, and the mode's own rows in `heavy` and `custom`. This is allowed above the work row in `cheap`.

For a skill change, outside `custom`, each role resolves as below for the chosen vendor. The mode only sets the author; the other three roles use the `cheap` rows.

| Role in a skill change | anthropic | google | openai | cognition | xai | meta |
|---|---|---|---|---|---|---|
| Author (`budget` work row) | `sonnet`, medium | `gemini-4-hydrogen`, medium | `terra`, medium | `swe-2.1`, medium | `grok-4.7`, medium | `muse-spark-1.3` |
| Tester (`cheap` work) | `haiku`, xhigh | `gemini-4-hydrogen`, medium | `luna`, xhigh | `swe-2.1`, low | `grok-4.7`, low | `muse-ember-1.0` |
| Grader (`cheap` grade) | `sonnet`, high | `gemini-4-hydrogen`, high | `sol`, high | `swe-2.1`, high | `grok-4.7`, high | `muse-spark-1.3` |
| Reviewer (`cheap` review) | `opus`, medium | `gemini-4-neon`, medium | `sol`, medium | `swe-2.1`, high | `grok-4.7`, high | `muse-wonder-1.0` |

A mode change mid-task applies to agents started afterward; running agents keep their model. In Codex this table configures child agents only; use `/model <model> --reasoning=<level>` to change the current chat.

Three roles. **Work**: author, tester, research, other work. **Review**: independent reviewers, security reviewers, and the `escalate` advisor. **Grade**: the grader of `real-test`, who checks a report against criteria.

**Vendors**, in priority order: `anthropic`, `google`, `openai`, `cognition`, `xai`, `meta`. Choose the vendor once per task: the first in the order that can launch every role, and keep it for all roles and agents of the task; if it later fails to launch a role, end that role `blocked` and report it, with no mid-task switch unless the user selects a new vendor or mode. Arena's cross-judge is the one exception and uses a second vendor; in `custom`, only one the user named. Skip a vendor with no launch method and say so. The order for `xai` and `meta` is a default until the user sets it.

| Mode | Role | anthropic | google | openai |
|---|---|---|---|---|
| budget | work | `sonnet`, medium | `gemini-4-hydrogen`, medium | `terra`, medium |
| budget | review | `opus`, medium | `gemini-4-neon`, medium | `sol`, medium |
| cheap | work | `haiku`, xhigh | `gemini-4-hydrogen`, medium | `luna`, xhigh |
| cheap | review | `opus`, medium | `gemini-4-neon`, medium | `sol`, medium |
| heavy | work | `opus`, medium | `gemini-4-neon`, medium | `sol`, medium |
| heavy | review | `fable`, xhigh | `gemini-4-carbon`, high | `astra`, xhigh |
| budget, heavy | grade | `sonnet`, high | `gemini-4-hydrogen`, high | `terra`, high |
| cheap | grade | `sonnet`, high | `gemini-4-hydrogen`, high | `sol`, high |
| custom | each | the user names vendor, model and effort per role | same | same |

| Mode | Role | cognition | xai | meta |
|---|---|---|---|---|
| budget | work | `swe-2.1`, medium | `grok-4.7`, medium | `muse-spark-1.3` |
| budget, cheap | review | `swe-2.1`, high | `grok-4.7`, high | `muse-wonder-1.0` |
| cheap | work | `swe-2.1`, low | `grok-4.7`, low | `muse-ember-1.0` |
| heavy | work | `swe-2.1`, high | `grok-4.7`, high | `muse-wonder-1.0` |
| heavy | review | `swe-2.1`, max | `grok-4.7`, xhigh | `muse-wonder-1.0` |
| any | grade | `swe-2.1`, high | `grok-4.7`, high | `muse-spark-1.3` |

`cognition` and `xai` have one model, so only effort changes; outside the merge gate, prefer another vendor for an independent review. `meta` sets no effort.

If no grade pair resolves on any vendor, report grading blocked.

## Hard work

Judgment work runs on the **hard pair**, so the stronger model runs only where it pays. The parent marks a task `hard` at kickoff and puts the pair in it; a work agent never upgrades itself. Hard pair: the chosen vendor's budget review row (for example `opus` medium) in `budget` and `cheap`; in `heavy` the work row already is that pair; in `custom`, the user's review pair, never invented.

| Hard work | Stays on the work row |
|---|---|
| A design, interface, or naming | Edits that follow an agreed design |
| A choice among options that `decision-gate` covers | Tests, builds, and fixes with a known cause |
| A `production-gaps` plan, when delegated | Research and file reads |
| A bug diagnosis after one failed fix (load `diagnosing-bugs` if installed) | |
| Re-checking a non-hard agent's proposal before you build on it (read-only, following the `escalate` steps) | |

This is an exception to the never-stronger rule below, and applies in a skill change too. Grading keeps its own row. Only the design, interface, or naming trigger of `escalate` skips a hard agent; its other triggers still apply. Re-checking a non-hard proposal on the hard pair is that trigger's advisor call, not a second check.

## Escalation

Applies to **work** and **review** only; **grade** stays fixed. After 3 unsuccessful attempts at the same task, run the next attempt on the pair below, by resuming the agent on it when the harness allows and the `delegate` resume limit permits, otherwise a new agent with the original brief, a short summary, and log paths. This is the model-level step of the 3-attempt cap in `workflow.md`. If it fails too, or the pair equals the failed stage's model and effort, try the one different route in `workflow.md` and report escalation unavailable. The merge-gate reviewer never escalates; if its resolved pair cannot launch, the merge is blocked. In `custom`, never invent an escalation model.

| Mode | anthropic | google | openai |
|---|---|---|---|
| budget, cheap | `fable`, medium | `gemini-4-carbon`, medium | `astra`, medium |
| heavy | `fable`, max | `gemini-4-carbon`, high | `astra`, max |

For `cognition`, `xai`, and `meta` in any mode, and `google` in `heavy`, there is no stronger pair than the heavy review row; if the failed stage already used it, follow the rule above (one different route, then report escalation unavailable).

## Custom

Honor the user's exact model and effort per role, except the tester and grader of a skill change, which use `cheap`. Report unavailable choices instead of substituting. The merge-gate reviewer uses the user's exact review pair; if it cannot launch, do not merge. Honor a full custom model ID. If no launch method supports a custom choice, report that role blocked.

## Pstack and launching

Pstack roles: map `feature, refactoring`, `bug-fix`, `perf-issue`, `hillclimb`, `judgment and prose`, `arena runners`, `swarm workers` to **work**; `arena cross-judge pool` and `interrogate reviewers` to **review**; a real-test grader to **grade**. Under SWE Studio this mapping overrides the Pstack settings file; keep each panel's seat count. Arena's cross-judge needs a verified parent vendor and a different verified candidate vendor, the next one in the order that can launch; otherwise skip it and say why.

Under SWE Studio these rows govern every started agent across supported harnesses:
- **Antigravity**: Use `invoke_subagent` (`Model`: `flash` for cheap work, `inherit` for budget work, `pro` for review/hard/escalation) and `send_message` to resume an existing subagent within the `delegate` limit.
- **Claude Code**: A fresh `Agent` takes `model` (alias) and `effort`; a same-family alias can inherit the parent's version, so verify the resolved model, or use a full ID via `claude -p --model <full-id> --effort <level>`. `CLAUDE_CODE_EFFORT_LEVEL` overrides effort; if it conflicts, launch a separate CLI with it unset.
- **Codex (OpenAI)**: `codex exec -m <model> -c model_reasoning_effort=<level>`, or `spawn_agent` with `fork_turns: "none"`; list slugs with `jq -r '.models[].slug' ~/.codex/models_cache.json`.
- **Other vendors** (`cognition`, `xai`, `meta`): Use the vendor's own CLI or API and verify slugs before the first launch.

Never use a stronger model than the work row (except Hard work, `deep-question`, and the escalation step above), nor, for a reviewer, a weaker tier than the review row.
