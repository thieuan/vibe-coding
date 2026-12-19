Ported from mattpocock/skills resolving-merge-conflicts; reads as part of swe-studio.

# Merge conflicts

1. **See the state.** Check whether it is a merge or a rebase, the git history, and the conflicting files.
2. **Find the sources.** For each conflict, learn why each side changed and what it meant to do. Read the commit messages, PRs, and issues.
3. **Resolve each hunk.** Keep both intents where possible. Where they clash, pick the one that matches the merge's goal and note the trade-off. Do not invent new behavior. Always resolve; never `--abort`.
4. **Run the checks.** Find the project's checks and run them: typecheck, then tests, then format. Fix what the merge broke.
5. **Finish.** Stage the resolved files by name and commit. In a rebase, continue until every commit is applied.
