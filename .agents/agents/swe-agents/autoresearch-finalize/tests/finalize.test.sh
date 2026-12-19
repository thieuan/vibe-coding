#!/usr/bin/env bash
# Offline test for finalize.sh in temp git repos. Prints "ok" on success.
set -euo pipefail
script="$(cd "$(dirname "$0")/.." && pwd)/finalize.sh"
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_SYSTEM=/dev/null
export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@t GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@t
pass=0
check() { if [ "$1" = true ]; then pass=$((pass+1)); else echo "FAIL: $2" >&2; exit 1; fi; }
ok() { eval "$1" >/dev/null 2>&1 && echo true || echo false; }

# make_repo <dir> [with_stash]: main with a.txt,b.txt; branch exp with 2 commits (one file each)
make_repo() {
  local d="$1"; mkdir -p "$d"; cd "$d"
  git init -q -b main; echo a0 > a.txt; echo b0 > b.txt; git add .; git commit -q -m base
  if [ "${2:-}" = stash ]; then echo other >> a.txt; git stash push -q -m unrelated-test-entry; fi
  git checkout -q -b exp
  echo a1 > a.txt; git commit -q -am "exp a"; C1=$(git rev-parse HEAD)
  echo b1 > b.txt; git commit -q -am "exp b"; C2=$(git rev-parse HEAD)
  BASE=$(git rev-parse main)
  cat > "$d/../groups-$(basename "$d").json" <<J
{"base":"$BASE","trunk":"main","final_tree":"$C2","goal":"toy","groups":[
{"title":"A","body":"metric 1 -> 0 (-100%)","last_commit":"$C1","slug":"a"},
{"title":"B","body":"metric 1 -> 0 (-100%)","last_commit":"$C2","slug":"b"}]}
J
  G="$d/../groups-$(basename "$d").json"
}

# Case 1: clean tree, no stash. Inputs: 2 groups. Expect exactly 2 branches, 0 stash entries.
make_repo "$tmp/clean"
bash "$script" "$G" >"$tmp/out1" 2>&1 || { cat "$tmp/out1"; exit 1; }
check "$(ok '[ "$(git branch --list "autoresearch/toy/*" | wc -l)" -eq 2 ]')" "clean: expected 2 branches"
check "$(ok '[ "$(git show autoresearch/toy/01-a:a.txt)" = a1 ] && [ "$(git show autoresearch/toy/02-b:b.txt)" = b1 ]')" "clean: branch content"
check "$(ok '[ "$(git show autoresearch/toy/01-a:b.txt)" = b0 ]')" "clean: branches independent"
check "$(ok '[ -z "$(git stash list)" ] && [ "$(git branch --show-current)" = exp ]')" "clean: no stash, back on exp"

# Case 2: dirty tree (modified tracked a.txt + untracked new.txt + staged b.txt) with one unrelated pre-existing stash.
make_repo "$tmp/dirty" stash
before=$(git stash list --format='%H %gs')
head_before=$(git rev-parse exp)
echo local-edit >> a.txt; echo untracked > new.txt
bash "$script" "$G" >"$tmp/out2" 2>&1 || { cat "$tmp/out2"; exit 1; }
after=$(git stash list --format='%H %gs')
check "$([ "$before" = "$after" ] && echo true || echo false)" "dirty: stash list changed"
check "$(ok '[ "$(git stash list | wc -l)" -eq 1 ]')" "dirty: stash entries not exactly 1"
check "$(ok '[ "$(git branch --list "autoresearch/toy/*" | wc -l)" -ge 2 ]')" "dirty: at least 2 branches"
check "$(ok '[ "$(git rev-parse exp)" = "$head_before" ]')" "dirty: WIP commit not removed"
check "$(ok 'grep -qx local-edit a.txt && [ "$(cat new.txt)" = untracked ]')" "dirty: files lost"
check "$(ok 'git status --short | grep -q "^ M a.txt" && git status --short | grep -q "^?? new.txt"')" "dirty: files not restored as unstaged/untracked"
check "$(ok '! git show autoresearch/toy/01-a:a.txt | grep -q local-edit; ! git cat-file -e autoresearch/toy/01-a:new.txt')" "dirty: leaked into branches"

# Case 3: unresolved merge conflict is refused, nothing created, stash list unchanged (input: conflicted index).
make_repo "$tmp/conf"
git checkout -q -b side main; echo x > a.txt; git commit -q -am sidex; git checkout -q exp
git merge side >/dev/null 2>&1 || true
check "$(ok '[ -n "$(git ls-files --unmerged)" ]')" "conflict: setup"
set +e; bash "$script" "$G" >"$tmp/out3" 2>&1; rc=$?; set -e
check "$([ $rc -ne 0 ] && echo true || echo false)" "conflict: should exit non-zero"
check "$(ok 'grep -q "Unresolved merge conflicts" "$tmp/out3"')" "conflict: message"
check "$(ok '[ "$(git branch --list "autoresearch/toy/*" | wc -l)" -eq 0 ] && [ -z "$(git stash list)" ]')" "conflict: left branches or stash"

# Case 4: script source has no stash commands.
check "$(ok '! grep -nE "git stash" "$script"')" "script still mentions git stash"

echo "ok ($pass checks)"
