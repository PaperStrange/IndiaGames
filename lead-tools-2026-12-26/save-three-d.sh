set -eu
# 把 3D study 的文字与 probe 代码提交到本 session 的开发分支，供 Notebook studio 读取。
# 不提交 node_modules、抓取的网页（ai-reaction-pages、craft-src 等）和 build 输出

repository=/home/user/IndiaGames
branch=ccr-b5f9f96b-8jmijd
checkout="$repository/.scratch/save-jam-readiness"
source="$repository/.scratch/three-d"
folder=three-d-2026-12-23

git -C "$repository" fetch -q origin "$branch"
git -C "$checkout" merge -q --ff-only "origin/$branch"

mkdir -p "$checkout/$folder"
cp "$source"/*.md "$checkout/$folder/"
for run in object-run line-run light-run judge-light critic-run; do
  mkdir -p "$checkout/$folder/$run"
  # 只取这一层的源文件与结果：.js、.mjs、.html、.json、.txt、.md
  find "$source/$run" -maxdepth 1 -type f \( -name '*.js' -o -name '*.mjs' -o -name '*.html' -o -name '*.json' -o -name '*.txt' -o -name '*.md' \) -size -400k -exec cp {} "$checkout/$folder/$run/" \;
done

git -C "$checkout" add "$folder"
# commit 的署名行放在这个 session 自己的文件里，不随脚本进入 repository
trailers=$(cat /home/user/IndiaGames/.scratch/commit-trailers.txt)
git -C "$checkout" commit -q -m "Record the study of 3D directions for Tom's Notebook with its probes" -m "$trailers"
git -C "$checkout" push -q origin "HEAD:$branch"

echo "local  $(git -C "$checkout" rev-parse HEAD)"
echo "remote $(git -C "$repository" ls-remote origin "refs/heads/$branch" | cut -f1)"
find "$checkout/$folder" -type f | wc -l
du -sh "$checkout/$folder"
