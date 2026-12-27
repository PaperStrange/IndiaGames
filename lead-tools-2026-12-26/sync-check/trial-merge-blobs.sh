set -euo pipefail

# 用法：bash trial-merge-blobs.sh <真正的 merge commit>
# .scratch/review-pr47-merge 里留着一次没有提交的试合并。对其中与真正的 merge 不同的每个文件，
# 查它暂存的 blob 是否已经出现在 remote 分支的历史里：出现过，这个文件就没有只存在于本机的内容
repository=/home/user/IndiaGames
worktree="$repository/.scratch/review-pr47-merge"
merge_commit=$1

git -C "$worktree" diff --cached --name-only "$merge_commit" -- $(git -C "$worktree" diff --cached --name-only) | while read -r path; do
  blob=$(git -C "$worktree" ls-files -s -- "$path" | awk '{print $2}')
  holder=$(git -C "$repository" log --remotes --find-object="$blob" --format=%h -n 1)
  echo "$path | staged blob ${blob:0:7} | first remote commit that holds it: ${holder:-none}"
done
