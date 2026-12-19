// Git helpers: commit/revert plumbing and frontier branches.
import { spawnSync } from "node:child_process";
import { AUTO_DIR } from "./util.mjs";

export function git(workDir, argv, timeoutMs = 10_000) {
  const r = spawnSync("git", argv, { cwd: workDir, encoding: "utf8", timeout: timeoutMs });
  return { code: r.status ?? 1, out: (r.stdout || "") + (r.stderr || "") };
}
export function revertChanges(workDir) {
  // Same pathspec exclusions as the extension: .auto/** and legacy autoresearch.* preserved.
  const script = `
    git checkout -- . ':(exclude,glob)**/${AUTO_DIR}' ':(exclude,glob)**/${AUTO_DIR}/**' ':(exclude,glob)**/autoresearch.*' ':(exclude,glob)**/autoresearch.*/**'
    git clean -fd -e '${AUTO_DIR}' -e '**/${AUTO_DIR}/**' -e 'autoresearch.*' -e '**/autoresearch.*/**' 2>/dev/null
  `;
  spawnSync("bash", ["-c", script], { cwd: workDir, timeout: 10_000 });
}

export const FRONTIER_BRANCH_PREFIX = "autoresearch/frontier/run-";
export const frontierBranchName = (run) => `${FRONTIER_BRANCH_PREFIX}${run}`;

/** Point `autoresearch/frontier/run-<run>` at HEAD and delete the branches of runs it now dominates. */
export function updateFrontierBranches(workDir, run, dominatedRuns) {
  const branch = frontierBranchName(run);
  const made = git(workDir, ["branch", "-f", branch, "HEAD"]);
  if (made.code !== 0) return { branch: null, error: made.out.trim().slice(0, 200), pruned: [] };
  const pruned = [];
  for (const n of dominatedRuns) if (git(workDir, ["branch", "-D", frontierBranchName(n)]).code === 0) pruned.push(n);
  return { branch, error: null, pruned };
}
