Ported from mattpocock/skills codebase-design; reads as part of swe-studio.

# Deep-module design

Aim for **deep modules**: much behavior behind a small interface, at a clean seam, tested through that interface.

## Terms

Use these exactly; not component, service, API, or boundary.

- **Module**: anything with an interface and an implementation, at any scale.
- **Interface**: everything a caller must know: types, invariants, ordering, error modes, config, and performance.
- **Depth**: behavior a caller or test gets per unit of interface learned. Shallow means the interface is nearly as complex as the implementation. Not a line-count ratio.
- **Seam**: where an interface lives; a place to change behavior without editing there.
- **Adapter**: a concrete thing that fills an interface at a seam. It names a role, not contents.
- **Leverage**: what callers get from depth. One implementation serves many callers and tests.
- **Locality**: what maintainers get from depth. Change, bugs, and checks stay in one place.

## Principles

- Depth belongs to the interface. Do not expose **internal seams** just because tests use them.
- **Deletion test**: imagine deleting the module. If complexity vanishes, it was a pass-through; if it reappears in callers, it earns its keep.
- **The interface is the test surface.** If you must test past it, the module has the wrong shape.
- **One adapter is a hypothetical seam; two is a real one.** Add a port only when two adapters are justified, usually production and test.
- To deepen: fewer methods, simpler params, more hidden. Accept dependencies; return results, not side effects.

## Deepening

Classify each dependency; the class sets how to test across the seam.

1. **In-process** (pure, in-memory): merge and test through the new interface. No adapter.
2. **Local stand-in** exists (PGLite, in-memory filesystem): test with the stand-in. The seam stays internal.
3. **Remote but owned** (your services): define a port. Production uses an HTTP, gRPC, or queue adapter; tests use an in-memory one.
4. **True external** (Stripe, Twilio): inject it as a port; tests use a mock adapter.

Replace, do not layer: once tests at the deep interface exist, delete the old shallow-module tests. Assert on outcomes through the interface. A test that breaks on refactor is testing past it.

## Design it twice

1. Frame it: constraints, dependency classes, and a rough sketch.
2. Start 3 or more fresh subagents in parallel (`delegate`), each with a technical brief, these terms, and `CONTEXT.md` terms. Give each a different constraint: 1 to 3 entry points with most leverage; most flexible; trivial common case; ports and adapters.
3. Each returns: interface, usage example, what it hides, dependency strategy, and trade-offs.
4. Compare on depth, locality, and seam placement. Recommend one or a hybrid.
