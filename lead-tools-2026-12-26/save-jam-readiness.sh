set -eu
# 把 .scratch 里的阶段性记录提交到本 session 的开发分支：容器被回收后仍然可以读取
# 用法：save-jam-readiness.sh "<commit subject>" <来源目录> [<来源目录> ...]

repository=/home/user/IndiaGames
branch=ccr-b5f9f96b-8jmijd
checkout="$repository/.scratch/save-jam-readiness"
folder=jam-readiness-2026-12-22
subject=$1
shift

git -C "$repository" fetch -q origin "$branch"
if [ ! -d "$checkout" ]; then
  git -C "$repository" worktree add -q --detach "$checkout" "origin/$branch"
fi
git -C "$checkout" merge -q --ff-only "origin/$branch"

mkdir -p "$checkout/$folder"
for source in "$@"; do
  # 记录既有 .md 也有 .txt（workflow 的原始结果），两种都要进入分支
  cp "$source"/*.md "$source"/*.txt "$checkout/$folder/"
done

git -C "$checkout" add "$folder"
# commit 的署名行放在这个 session 自己的文件里，不随脚本进入 repository
trailers=$(cat "$repository/.scratch/commit-trailers.txt")
git -C "$checkout" commit -q -m "$subject" -m "$trailers"
git -C "$checkout" push -q origin "HEAD:$branch"

echo "local  $(git -C "$checkout" rev-parse HEAD)"
echo "remote $(git -C "$repository" ls-remote origin "refs/heads/$branch" | cut -f1)"
ls -l "$checkout/$folder"
