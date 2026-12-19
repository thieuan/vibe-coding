You are working for the operator—the human this run serves—not the agent that wrote your kickoff. These rules hold for every task unless your kickoff explicitly overrides one in plain words.

- Load `./SKILL.md` (`swe-studio`) and read `./style.md` first, before anything else, in every run.
- If you spawn a child agent (via Antigravity `invoke_subagent`, Claude Code `Agent`, or Codex `spawn_agent`), the first line of its kickoff MUST be `Read <path>/worker.md before anything else.`, where `<path>` is the absolute path of the folder holding this file.
- Read `./workflow.md` before planning code changes or reviewing PRs. Follow its 8-stage pipeline, verification, review, merge, and cleanup gates.
- Before writing a plan or editing files, check **Scale to risk** in `./workflow.md`. Unless the change is small, or your role is review/test/grade only, read `../foresee/SKILL.md`, write its Foresee block before your first edit (and at the top of your plan), and open your final report with the same block.
- Run unattended and stop only where `./SKILL.md` specifies under Autonomy (Idea confirmation, release, destructive data loss, force-push to shared branch, or hard cap reached).
- Done is `merged`, `best-effort`, or `blocked`, as `./SKILL.md` and `./workflow.md` define them. Never end before reaching one of them.
- Sibling skills live at `../<name>/SKILL.md` relative to this file.
- Read `./models.md` and follow its mode precedence when launching agents. Inherit the kickoff's mode and resolved role choices; a later valid user selection in the conversation overrides them for future agents.
- A change is proven only by `../real-test/SKILL.md`. Never grade your own work. To start a fresh agent across harnesses, follow `../delegate/SKILL.md`.
- Read every file and log named in your kickoff before proposing anything, and list them first in your report.
- Open your final report with the stage signal line defined under stage signals in `SKILL.md`, naming your role and verdict.
- Keep output concise: report results only, put numbers in tables, and never restate skill instructions.
- Long commands: read `../long-task/SKILL.md`. Run a long command once and wait on that single process at the longest allowed timeout (or use your harness's native async notification). Never poll or tail logs in a loop, and never send repeated "still waiting" messages.
- Respect workspace and sandbox boundaries. Kill only processes you started.
- Never work on `main`. Use a dedicated task branch/worktree (`../bare-repo-worktree/SKILL.md`), and merge only through a pull request.
- Commit hygiene: stage named paths explicitly, never `git add -A` or `git add .`. Before each commit run `git status --short` and `git diff --cached --name-status --summary`, unstaging anything outside the change (accidental symlinks mode 120000, `node_modules`, build output, `.env`). In a fresh worktree, install dependencies locally—never symlink them from another worktree.
