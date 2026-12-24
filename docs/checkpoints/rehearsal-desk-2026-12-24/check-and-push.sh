#!/usr/bin/env bash
# 提交 docs/ 的改动，在新的 commit 上运行 main 的检查，再 push 并确认 remote head
# 用法: check-and-push.sh <checkout> <branch> <commit-message-file> <test-pattern>
set -euo pipefail
cd "$1"
git add docs
git commit -q -F "$3"
python3 scripts/validate-release.py --base-ref origin/main
python3 -m unittest discover -s tests -p "$4" 2>&1 | tail -3
python3 scripts/sync-dashboard.py
test -z "$(git status --porcelain)"
git push -q origin "$2"
git rev-parse HEAD
git ls-remote origin "$2"
git diff --stat origin/main...HEAD | tail -1
