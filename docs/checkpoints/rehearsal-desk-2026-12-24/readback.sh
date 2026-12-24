#!/usr/bin/env bash
# 比较一个 pull request 新增的文件：Pages 提供的 bytes 与 merge commit 中的 bytes
# 用法: readback.sh <pull-request-number>
set -euo pipefail
cd /home/user/IndiaGames
repository=repos/PaperStrange/IndiaGames
merge_commit="$(gh api "$repository/pulls/$1" --jq .merge_commit_sha)"
git fetch -q origin main
echo "merge commit $merge_commit"
git log -1 --format='%H%n%B' "$merge_commit"
gh api "$repository/pages/builds/latest" --jq '[.status, .commit]' || true
gh api "$repository/deployments?environment=github-pages&per_page=1" --jq '.[0] | [.sha, .created_at]'
gh api "$repository/pulls/$1/files?per_page=100" --jq '.[].filename' | while read -r path; do
  expected="$(git show "$merge_commit:$path" | sha256sum | cut -d' ' -f1)"
  served="$(curl -sS "https://paperstrange.github.io/IndiaGames/$path?readback=$merge_commit" | sha256sum | cut -d' ' -f1)"
  if [[ "$expected" == "$served" ]]; then echo "same      $path"; else echo "different $path"; fi
done
