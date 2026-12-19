Ported from mattpocock/skills code-review; reads as part of swe-studio.

# Two-axis review

- **Standards**: does the code follow this repo's documented coding standards?
- **Spec**: does the code do what the issue or spec asked?

A change can pass one and fail the other.

## 1. Pin the fixed point

Use the commit, branch, or tag you were given; if none, use `origin/main`. Check it with `git rev-parse`. The diff is `git diff --merge-base <fixed-point>` plus `git ls-files --others --exclude-standard`; commits are `git log <fixed-point>..HEAD --oneline`. Stop on a bad ref or empty diff.

## 2. Find the spec

In order: issue references in commit messages (`#123`), via `gh issue view`; a path you were given; a spec under `docs/`, `specs/`, or `.scratch/` matching the branch. If none, skip Spec and say "no spec available".

## 3. Find the standards

List every file that says how code should be written, always including `CODING_STANDARDS.md` and `CONTRIBUTING.md` if present. Add the smell baseline.

### Smell baseline

Fowler smells (_Refactoring_, ch. 3). A documented repo standard always wins. Each smell is a judgement call ("possible Feature Envy"), so a `nit`. Skip what tooling enforces.

- **Mysterious Name**: name hides what it does. Rename it.
- **Duplicated Code**: same logic shape twice. Extract it.
- **Feature Envy**: method uses another object's data more than its own. Move it there.
- **Data Clumps**: same fields travel together. Bundle into one type.
- **Primitive Obsession**: a primitive stands in for a domain concept. Give it a type.
- **Repeated Switches**: same `switch` on the same type recurs. Use polymorphism or one shared map.
- **Shotgun Surgery**: one change edits many files. Gather it into one module.
- **Divergent Change**: one module changes for unrelated reasons. Split it.
- **Speculative Generality**: hooks or params the spec does not need. Delete them.
- **Message Chains**: long `a.b().c()` walks. Hide the walk behind one method.
- **Middle Man**: mostly delegates. Call the target directly.
- **Refused Bequest**: subclass ignores most of what it inherits. Use composition.

## 4. Run both axes in parallel

Start two fresh subagents at once (`delegate`), each with the diff commands and commits. Each answers in under 400 words.

- **Standards** gets the standards files and the full smell baseline. It cites each broken standard (file and rule) and names each smell with the quoted hunk.
- **Spec** gets the spec. It reports requirements missing or partial, behavior not asked for, and requirements done wrong, quoting the spec line for each.

## 5. Report

Report under `## Standards` and `## Spec`, each finding marked `blocker` or `nit` per `workflow.md`. Do not merge or rerank across axes. End with findings per axis, worst first.
