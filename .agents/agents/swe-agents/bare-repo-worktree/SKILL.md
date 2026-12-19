---
name: bare-repo-worktree
description: Manage Git repositories that use a hidden bare repository and sibling full or sparse worktrees. Use this skill when the repository has the hidden-bare layout (a .bare directory and a .git pointer file), or when the user wants an ordinary clone converted to it. Trigger it whenever the user asks to create or initialize that workspace, start work from its stable main worktree, move a task into a new branch worktree, create a focused checkout for selected files or paths, locate a branch worktree, list worktrees, or remove a worktree. For an ordinary clone, convert only on request.
user-invocable: true
---

# Bare repository worktrees

Use this skill to keep one Git object database and one branch per working
directory. The project root is a control directory. It is not a normal
checkout and must not become one.

## Layout

The supported layout looks like this:

```text
project/
├── .bare/                 # the bare Git repository
├── .git                  # text file: gitdir: ./.bare
├── main/                 # optional worktree for main
├── new-feature/          # worktree for a feature branch
└── bug-fix/              # another worktree
```

All worktrees share the history, references, and object database in `.bare`.
The `.git` pointer lets Git commands find that repository from the control
directory, while `git worktree` keeps each branch in its own directory.

## Detect the layout first

Before changing anything, inspect the repository from the current directory.
The first command is `pwd` because `git rev-parse --show-toplevel` fails when
the current directory is the bare control directory:

```sh
pwd
git rev-parse --git-common-dir
git rev-parse --is-bare-repository
git worktree list --porcelain
```

Treat the repository as a bare-repo workspace when the control directory has a
`.git` file, the common Git directory resolves to its hidden bare repository,
and `git worktree list` can read the repository. For the standard layout, also
verify:

```sh
test -f .git
grep -qx 'gitdir: ./.bare' .git
test -d .bare
git --git-dir=.bare rev-parse --is-bare-repository
```

If `git rev-parse --is-bare-repository` is false, the current directory is an
existing worktree. In that case, use `git rev-parse --show-toplevel` to locate
the worktree and find the control directory from
`git rev-parse --git-common-dir`. Run worktree lifecycle commands from that
control directory. Do not create a second clone inside an existing worktree.

If `.git` is a directory instead of a pointer file, the repository is an
ordinary clone. Do not create `.bare` or replace `.git` yourself. Follow
[`convert.md`](convert.md): it moves the checkout into a folder named after the
current branch (`master`, `main`, or whatever the user has) under a new control
directory. Convert only when the user asked for worktrees or this layout; if
they only mentioned worktrees in passing, ask first.

## Start implementation from the main worktree

After the hidden-bare layout check passes, treat the default or `main` worktree
as a stable launchpad. Read-only planning, issue-tracker work, and status checks
may run there, but do not edit it when the user asks for implementation
changes. Create a task worktree before the first file edit:

```sh
main_root="$(git rev-parse --show-toplevel)"
control_git_dir="$(git -C "$main_root" rev-parse --git-common-dir)"
control_root="$(dirname "$control_git_dir")"
branch="feature/<short-task-name>"
task_root="$control_root/<short-task-name>"
base_branch="$(git -C "$main_root" branch --show-current)"

if [ -n "$(git -C "$main_root" status --porcelain)" ]; then
  printf '%s\n' 'main worktree is dirty; resolve it before creating a task worktree' >&2
  exit 1
fi
if [ -z "$base_branch" ]; then
  printf '%s\n' 'main worktree is detached; choose a branch before creating a task worktree' >&2
  exit 1
fi

git -C "$control_root" worktree add -b "$branch" "$task_root" "$base_branch"
```

If the main worktree is dirty, stop before creating the task worktree. Do not
silently stash, reset, or copy those changes. Ask whether they should be
committed, preserved, or intentionally excluded from the task branch.

Use the current branch as the base. This supports repositories whose default
branch is `main`, `master`, `trunk`, or another name without assuming a
particular branch name. If the current branch is not the repository's default
branch, confirm that it is the intended task base before creating the worktree.

After creation, announce the absolute `task_root` and treat it as the active
workspace. Every subsequent file read, edit, test, commit, and PR preparation
must use that path. A `cd` inside one shell command does not persist to later
tool calls, so pass the task path as the command working directory or use
absolute paths. Do not continue implementation commands from `main`.

For a focused task, apply the sparse-worktree workflow below instead of the
plain `git worktree add` command. For a full task, the new worktree is a normal
checkout.

## PR handoff and cleanup

Before handoff, verify the task worktree, branch, tests, and commit. Push the
task branch and open the PR from the task worktree using the repository's
GitHub workflow. Report the task path and PR URL, then leave the worktree in
place while the user reviews it.

Do not remove the task worktree merely because a remote PR was opened or a
GitHub review changed state. Remove it once its PR has merged, or when the user
approves cleanup:

```sh
git -C <task-root> status --short --ignored   # must print nothing: removal also deletes ignored files
git -C <task-root> submodule deinit --all   # only when it has submodules
git -C <control-root> worktree remove <task-root>   # with submodules it needs --force, even after deinit
git -C <control-root> worktree list
```

Run `deinit` only after the status check shows nothing to keep. First check
`git -C <task-root> submodule status` for `+`, and each module with
`git -C <module> rev-list --all --not --remotes` and
`git -C <module> status --short --ignored`, because removal deletes the module data.

If the task worktree is dirty, stop and report the files instead of forcing
removal. After a merge, confirm `gh pr view <pr> --json state` reports `MERGED`, then
delete the local branch with `git branch -D`, because `-d` rejects squash merges.
Otherwise keep the local and remote branch unless the user asks to delete them.

## Safety rules

- Inspect paths, branch names, remotes, and existing worktrees before acting.
- Never overwrite a non-empty destination directory, an existing `.bare`
  repository, or an existing `.git` file. Stop and report the conflict. The
  one move of an ordinary clone's own files is the conversion in `convert.md`.
- Never use `git worktree add --force` unless the user explicitly requests it
  after the branch and current worktree state are understood.
- Before removing a worktree, run `git -C <worktree> status --short --ignored` and stop
  if it has staged, modified, untracked, or ignored files. Preserve that work unless
  the user explicitly authorizes a destructive removal.
- Use `git worktree remove` for removal. Do not delete a worktree directory
  with `rm -rf` and do not remove `.bare` as part of ordinary cleanup.
- Do not delete branches when removing worktrees, except a merged PR's local
  branch, unless the user asks for branch deletion.
- Keep ordinary development commands inside the selected worktree. The
  control directory is only for repository and worktree management.
- Scope filesystem discovery to the selected worktree root. From a worktree,
  use `git rev-parse --show-toplevel` as the search root and do not traverse
  its parent directory, `.bare`, or sibling worktrees unless the user asks for
  worktree management.
- Remember that issue-tracker records and Git references are shared. A map,
  ticket, or temporary branch created by a planning or research workflow may
  be visible from every worktree, but that does not authorize editing files in
  another worktree.

## Create a new bare workspace

Use this workflow when the user gives a remote URL and a new project
directory. Require a destination that does not exist, or an explicitly empty
directory that the user has identified for this purpose.

```sh
if [ -e project ]; then
  if [ ! -d project ] || [ -n "$(find project -mindepth 1 -maxdepth 1 -print -quit)" ]; then
    printf '%s\n' 'project must be absent or empty' >&2
    exit 1
  fi
else
  mkdir -- project
fi
cd project
git clone --bare <remote-url> .bare
printf 'gitdir: ./.bare\n' > .git
git config remote.origin.fetch '+refs/heads/*:refs/remotes/origin/*'
git fetch origin --prune
```

After fetching, set upstreams only for local branches that have a matching
remote-tracking branch:

```sh
git for-each-ref --format='%(refname:short)' refs/heads |
while IFS= read -r branch; do
  if git show-ref --verify --quiet "refs/remotes/origin/$branch"; then
    git branch --set-upstream-to="origin/$branch" "$branch"
  fi
done
```

Read the default branch from the bare repository instead of assuming that it
is called `main`:

```sh
git symbolic-ref --short HEAD
```

If the remote has no default branch, or the requested base branch is missing,
report that clearly and ask which commit or branch should be used.

Do not create a checkout in the control directory automatically. Create the
first worktree only when the user requests it.

## Add a worktree

Resolve these values before running the command:

- `branch`: the local branch to create or attach
- `path`: the worktree directory
- `base`: the starting branch or commit for a new branch
- `paths`: optional files or path patterns needed for a focused task

If the user names a narrow set of files or directories, prefer a sparse
worktree. Worktrees already share the `.bare` history, so sparse checkout
reduces the working files without creating a second Git object database. Use a
full worktree only when the user needs the whole tree or the task needs files
outside the requested paths.

After creating a full worktree, run `git -C <path> submodule update --init`
when the repository has a `.gitmodules` file, and link any shared data listed
in `.shared/links.txt` as [`shared-data.md`](shared-data.md) describes. Large
untracked data belongs in `.shared`, not in each worktree; Git LFS files stay
tracked, and `shared-data.md` says how to avoid copying them.

Check that `path` does not already exist and that `branch` is not already
checked out by another worktree:

```sh
git worktree list --porcelain
git show-ref --verify --quiet "refs/heads/<branch>"
```

### New branch using the folder name

This is the compact form from the user's workflow. Git creates a new branch
whose name is derived from the final path component and starts it at `HEAD`:

```sh
git worktree add ./my-new-branch
```

Prefer the explicit form when the branch name or base matters:

```sh
git worktree add -b <new-branch> <path> <base>
```

For example:

```sh
git worktree add -b new-feature ./new-feature-folder main
```

Use `origin/<branch>` as the base when the user wants the latest fetched
remote state. Do not silently fetch or rebase unless the user asks for it.

### Focused sparse worktree

For a task limited to selected files or globs, create the worktree without a
checkout, then apply non-cone sparse-checkout patterns. The final `read-tree`
command is required because `--no-checkout` starts without an index in the new
worktree:

```sh
git worktree add --no-checkout -b docs-research ./docs-research main
git -C ./docs-research sparse-checkout init --no-cone
git -C ./docs-research sparse-checkout set 'docs/research/*.md'
git -C ./docs-research read-tree -mu HEAD
```

Use an exact path for one file, such as
`docs/research/plan.md`. The pattern `docs/research/*.md` selects Markdown
files directly inside that directory. Add a recursive pattern such as
`docs/research/**/*.md` when nested Markdown files are also required. Add
tests, configuration, and other support paths when the task needs them:

```sh
git -C ./docs-research sparse-checkout set --no-cone \
  'docs/research/*.md' \
  'tests/docs-research/' \
  'README.md'
git -C ./docs-research read-tree -mu HEAD
```

Widen an existing sparse worktree with `git sparse-checkout set` and restore a
full checkout with:

```sh
git -C ./docs-research sparse-checkout disable
```

Before running tests or tools, check whether their inputs are outside the
sparse paths. Expand the patterns when needed instead of silently treating
missing files as deleted or assuming that a focused worktree is complete.

### Existing local branch

Attach an existing local branch to a new directory:

```sh
git worktree add ./existing-branch-name existing-branch-name
```

If the branch is already attached, return its existing worktree path instead
of forcing a second checkout. If the branch exists only on the remote, explain
that a local branch must be created and use an explicit tracking form after
confirming the requested path:

```sh
git worktree add --track -b <branch> <path> origin/<branch>
```

## List and locate worktrees

Use the Git worktree registry as the source of truth:

```sh
git worktree list
git worktree list --porcelain
```

When reporting results, include the branch and absolute path for every
worktree. If the user asks to work on a branch, tell them the existing path or
create a new worktree after checking for conflicts. Do not switch the control
directory to that branch.

## Remove or repair a worktree

For a clean worktree, remove it with:

```sh
git worktree remove <path>
```

Then verify the registry:

```sh
git worktree list
```

If a worktree directory was deleted outside Git and its registry entry is
stale, inspect the entries first and only then run:

```sh
git worktree prune
```

Never use `--force` to hide uncommitted work. Report dirty state and wait for
the user to decide whether to commit, stash, preserve, or discard it.

## Response format

For every lifecycle operation, report:

```text
Layout: bare repository with control directory <path>
Operation: <create, convert, attach, list, remove, or repair>
Branch: <branch or none>
Base: <base ref or none>
Worktree: <absolute path or none>
Checkout: <full or sparse patterns>
Active workspace: <absolute path used for the next command>
PR: <URL, pending, or none>
Cleanup: <held for approval, removed, or none>
Result: <what changed or why the operation stopped>
```

When the operation succeeds, include the command the user should run to enter
the worktree, for example `cd <absolute-path>`. Keep the control directory and
the `.bare` repository visible in the explanation so the user understands
which directory owns the shared Git state.
