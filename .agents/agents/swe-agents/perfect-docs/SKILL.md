---
name: perfect-docs
description: Use when writing, restructuring or auditing a library's docs site, deciding where a piece of documentation belongs, or adding a check that keeps docs true to the code.
---

Ported from pstack.

# Perfect docs

Measure a docs site against this target. Every gap is a finding, and every change moves the site toward it. The target holds for any language and docs tool. Each automated check says what it must guarantee, and the project picks the tool. Output: a list of gaps against the target, or the changed docs. Done when each gap has a finding or a fix and each check below passes. For prose habits, follow `../swe-studio/style.md`.

Read `vocabulary.md` first. Use its words in its senses: Learn, Quick start, Mode, Guide, Reference, Concept, Learning graph, Forward mention, Home, Entry, Aside, Fold. Say concept where topic comes to mind, and entry where API doc does.

## The sections

| Section   | Owns                                                       | Links out to                              |
| --------- | ---------------------------------------------------------- | ----------------------------------------- |
| Learn     | what each concept is, why it exists, the order to learn it | Reference, on every export mention        |
| Guides    | the steps and choices of one task                          | Learn for concepts, Reference for exports |
| Reference | what each export does                                      | Learn, for the concept behind it          |

A fact lives in exactly one home. Every other page links there, with at most a one-line gloss. Then a behavior change is a one-place edit and the site cannot contradict itself.

Every mode has a quick start, first in the navigation, before Learn. It has the shape of a Guide: it ends with working, checked code and teaches nothing, so each concept links to its Learn home and each export to its entry. Quick starts, Learn and Reference are complete: every mode has a quick start, every concept has a home, every public export has an entry. Guides are extra.

## Topic files

Read the one that matches the work.

- `learn.md`: reading order from the learning graph, breadth and depth, the problem-first arc, asides.
- `guides.md`: choosing Guide topics and their shape.
- `reference.md`: the shape of an entry and the coverage check.
- `examples.md`: concise examples, folds, the examples check.
- `links.md`: cross-link rules, the link check, the URL list and redirects.
- `style.md`: prose style, glossary terms, the style review.

## Automated checks

Each runs in CI and fails the build on a violation.

1. **Examples**: every code block is checked by the project's compiler or type checker against current source.
2. **Coverage**: every public export has an entry, and every entry names a public export.
3. **Cross-links**: every export mention in Learn and Guides links to its entry, and every entry links to Learn.
4. **Links**: every internal link and anchor resolves.
5. **Redirects**: every page or anchor that leaves the URL list has a redirect or alias.

What no check can judge, such as reading order, the problem each section opens with, and the prose, is the job of the style review in `style.md`.
