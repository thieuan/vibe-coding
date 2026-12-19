# Convert a normal clone to the hidden-bare layout

Use this when `.git` is a directory (an ordinary clone) and the user asked for worktrees or for this layout. If worktrees were only mentioned in passing, ask first. The conversion moves files, so check every precondition and stop on the first failure.

## Preconditions

```sh
stop() { echo "STOP: $1" >&2; bad=1; false; }
root="$(git rev-parse --show-toplevel)" && cd "$root" &&
test -d .git || stop "not an ordinary clone"
test ! -e .bare || stop ".bare exists"
branch="$(git branch --show-current)"        # master, main, trunk, or any other name
test -n "$branch" || stop "detached HEAD"
git diff --quiet && git diff --cached --quiet || stop "tracked changes"
test "$(git worktree list --porcelain | grep -c '^worktree ')" -eq 1 || stop "more than one worktree"
for f in MERGE_HEAD CHERRY_PICK_HEAD REVERT_HEAD rebase-merge rebase-apply; do
  test ! -e ".git/$f" || stop "$f in progress"
done
test -z "$(git ls-files -v | grep '^[Sh]')" || stop "skip-worktree or assume-unchanged file"
before="$(mktemp)"; git status --short --ignored > "$before"
```

Run Preconditions, Move, and Verify in the same shell, because they share `$branch`, `$before`, `$folder`, and `$bad`. Run the block as one command and go on only if it prints no `STOP:` line; Move also refuses to start when `$bad` is set.

`reset` drops skip-worktree bits, so stop if any file has one. Keep `$before`: Verify compares with it.

Untracked and ignored files are fine: they move with the checkout. The folder name is the current branch with `/` replaced by `-`.

## Submodules

A converted checkout cannot keep its submodule checkouts, because their `.git` files point at `../.git/modules/...`. If `.gitmodules` exists, run `git submodule status` first. Stop if any module shows `+`, or if `git -C <module> status --short --ignored` or `git -C <module> rev-list --all --not --remotes` prints anything (local changes, ignored files, or unpushed commits; this works on a detached HEAD), because `deinit` deletes the module's working folder. Otherwise run `git submodule deinit --all` before the move and `git submodule update --init` after it. The old `.bare/modules` stays behind and can be deleted later; the new worktree clones its modules again.

## Move

```sh
if [ -n "$bad" ] || [ -z "$branch" ]; then echo "STOP: preconditions did not pass" >&2; else
folder="$(printf '%s' "$branch" | tr / -)"
tmp="$(mktemp -d ./.move.XXXXXX)"
find . -mindepth 1 -maxdepth 1 -not -name .git -not -name "$(basename "$tmp")" -exec mv -- {} "$tmp/" \;
mv .git .bare
git --git-dir=.bare config core.bare true
printf 'gitdir: ./.bare\n' > .git
git worktree add --no-checkout "$folder" "$branch"
find "$tmp" -mindepth 1 -maxdepth 1 -exec mv -- {} "$folder/" \; && rmdir "$tmp"
git -C "$folder" reset -q
fi
```

`git worktree add --no-checkout` registers the folder without touching files; `reset` rebuilds its index from `HEAD`, so tracked files stay unchanged. Finish with `git -C "$folder" submodule update --init` when the repo has submodules.

## Verify

- `git -C "$folder" status --short --ignored` prints the same lines as `$before` (the same untracked and ignored files, nothing else).
- `git worktree list` shows the bare control directory and `$folder` on `$branch`.
- `git -C "$folder" log --oneline -1` matches the commit from before.

If anything differs, stop. Nothing was deleted: the files are in `$folder` or still in `$tmp`, and `.bare` is the old `.git`.

Afterwards the control directory is not a checkout. Work in `$folder`, and use the other workflows in `SKILL.md` for new worktrees. Move large data that is not code into `.shared` as `shared-data.md` describes.
