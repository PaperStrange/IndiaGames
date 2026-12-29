#!/usr/bin/env bash
# 提交 CHECKPOINT.md、WAVES.md、DESIGN.md 与记录目录，合并远端 branch 后 push，并核对远端 commit。
# 用法：save-records.sh "<commit subject>"，在主 checkout 的任意目录运行。
set -euo pipefail

remote_branch="checkpoint/practice-run-out-you-go-2026-12-29"
session_link="https://claude.ai/code/session_01AqxdFgcJ442hx5hJr3h91f"

cd "$(git rev-parse --show-toplevel)"
git add out-you-go/CHECKPOINT.md out-you-go/WAVES.md out-you-go/DESIGN.md docs/ggj-2027/practice-6-2026-12-29
git commit --quiet -m "$1" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: ${session_link}"
git pull --quiet --no-rebase --no-edit origin "$remote_branch"
git push --quiet origin "HEAD:$remote_branch"

remote_commit="$(git ls-remote origin "refs/heads/$remote_branch" | cut -f1)"
[ "$remote_commit" = "$(git rev-parse HEAD)" ]
echo "pushed ${remote_commit:0:8} at $(date -u +%H:%M) UTC"
