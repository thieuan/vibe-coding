Ported from mattpocock/skills domain-modeling; reads as part of swe-studio.

# Domain docs

Use when you change the domain model, not just read it. Create `CONTEXT.md` and `docs/adr/` only when there is something to write.

## While working

- When a term clashes with `CONTEXT.md`, say so at once: "The glossary defines X as A, but you mean B. Which is it?"
- When a term is vague or overloaded, propose one precise term.
- Test relationships with concrete edge-case scenarios.
- When a claim about behavior disagrees with the code, surface the contradiction.
- Write each resolved term into `CONTEXT.md` right away. Do not batch.

## Glossary format

```md
# {Context name}

{One or two sentences: what this context is and why it exists.}

## Language

**Invoice**:
A request for payment for an **Order**, sent to its **Customer** after delivery.
_Avoid_: Bill, payment request
```

- Pick one word per concept; list the others under `_Avoid_`.
- One or two sentences per term. Say what it is, not what it does.
- Bold other glossary terms inside a definition.
- Only project-specific terms. No general programming ideas such as timeouts or error types.
- Group terms under subheadings when clusters emerge.
- No implementation details. It is a glossary, not a spec or scratch pad.

With several contexts, a root `CONTEXT-MAP.md` lists each context, its `CONTEXT.md` path, and how contexts relate. System-wide ADRs stay in root `docs/adr/`; context ADRs go in that context's `docs/adr/`.

## ADR format

Name files `docs/adr/NNNN-slug.md`, one above the highest existing number.

```md
# {Short title of the decision}

{1-3 sentences: context, decision, and why.}
```

Add **Considered Options** or **Consequences** only when they add real value.

Offer an ADR only when all three hold:

1. **Hard to reverse.**
2. **Surprising without context**: a reader would ask "why this way?"
3. **A real trade-off**: there were genuine alternatives.

Good fits: architectural shape, integration patterns between contexts, technology with lock-in, scope decisions (the no's count), deliberate deviations from the obvious path, constraints the code cannot show, and non-obvious rejected options.

When the code moves on, write a new ADR, list the old approach under Considered Options with why it was dropped, and delete the old ADR. Delete any ADR that fails the bar.
