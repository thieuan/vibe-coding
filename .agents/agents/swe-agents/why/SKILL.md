---
name: why
description: Use for "why does X work this way", "why we picked Y", design rationale, regressions, postmortems, or data-backed thresholds. Returns a cited read on decisions and tradeoffs. Use how for runtime behavior.
---

Ported from pstack.

# Why

Answer from the record, not the code. Output: a cited read on the decision. Done when each claim cites a source, each inference is marked as an inference, and the gaps in the record are named.

1. Read the commits and PR discussions that introduced the target and each later change. Use other sources, such as issues and docs, if the trail is thin.
2. Cite what the authors wrote. Mark your own inferences as inferences.
3. Say what the record does not answer.

For runtime behavior, use `how`. For a bug to fix, use `../diagnosing-bugs/SKILL.md`.
