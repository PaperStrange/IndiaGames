set -euo pipefail

# 用法：bash check-pushed-branch.sh <branch> <session 报告的 head>
# 对一个 sub-session 新推送的分支：remote 上的 head 是否等于它报告的 commit；
# 相对 origin/main，有没有新出现的含 model 名字的文件；有没有文件写了 jam site 的名字或城市
repository=/home/user/IndiaGames
cd "$repository"
branch=$1
reported=$2

remote_head=$(git rev-parse --short=7 "origin/$branch")
git grep -l -i -I -f .scratch/model-words.txt origin/main -- . ':!*phaser*' | sed 's#^origin/main:##' | sort > .scratch/sync-check/model-files-main.txt
git grep -l -i -I -f .scratch/model-words.txt "origin/$branch" -- . ':!*phaser*' | sed "s#^origin/$branch:##" | sort > .scratch/sync-check/model-files-branch.txt || true
new_model_files=$(comm -13 .scratch/sync-check/model-files-main.txt .scratch/sync-check/model-files-branch.txt | wc -l)
# 要查的 site 名字放在这个 session 自己的文件里，每行一个，不随脚本进入 repository
site_files=$(git grep -l -i -I -f .scratch/site-words.txt "origin/$branch" | wc -l || true)
echo "$branch: reported $reported, remote $remote_head | files naming a model that main does not have: $new_model_files | files naming the site or its city: $site_files"
comm -13 .scratch/sync-check/model-files-main.txt .scratch/sync-check/model-files-branch.txt | sed 's#^#    #'
