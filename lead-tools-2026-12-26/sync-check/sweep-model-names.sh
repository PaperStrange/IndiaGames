set -euo pipefail

# 用法：bash sweep-model-names.sh
# 在 remote 的每个分支的 head 上找含 model 名字的文件，只列出 origin/main 上没有同样命中的文件；
# 同时数一数写了 jam site 名字或城市的文件
repository=/home/user/IndiaGames
cd "$repository"
work=.scratch/sync-check

git grep -l -i -I -f .scratch/model-words.txt origin/main -- . ':!*phaser*' | sed 's#^origin/main:##' | sort > "$work/model-files-main.txt"
branches=0
with_hits=0
site_hits=0
for ref in $(git for-each-ref --format='%(refname:short)' refs/remotes/origin | grep -v '^origin/HEAD$' | grep -v '^origin$'); do
  branches=$((branches + 1))
  git grep -l -i -I -f .scratch/model-words.txt "$ref" -- . ':!*phaser*' 2>/dev/null | sed "s#^$ref:##" | sort > "$work/model-files-branch.txt" || true
  extra=$(comm -13 "$work/model-files-main.txt" "$work/model-files-branch.txt")
  if [ -n "$extra" ]; then
    with_hits=$((with_hits + 1))
    echo "${ref#origin/}: $(echo "$extra" | wc -l) file(s): $(echo "$extra" | head -4 | tr '\n' ' ')"
  fi
  # 要查的 site 名字放在这个 session 自己的文件里，每行一个，不随脚本进入 repository
  site=$(git grep -l -i -I -f .scratch/site-words.txt "$ref" 2>/dev/null | wc -l || true)
  site_hits=$((site_hits + site))
done
echo "remote branches read: $branches | branches with a file naming a model that main does not have: $with_hits | files naming the site or its city, all branches: $site_hits"
