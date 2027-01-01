set -eu
# 把 lead 自己的 helper scripts 提交到本 session 的开发分支：容器被回收后，另一个 session 可以取回它们。
# board 的源文件留在 artifact 里（slug eaff0c18-1035-4125-a6d1-d4d66e9bd628），不进入 repository
# 用法：save-lead-tools.sh "<commit subject>"

repository=/home/user/IndiaGames
scratch="$repository/.scratch"
branch=ccr-b5f9f96b-8jmijd
checkout="$scratch/save-jam-readiness"
folder=lead-tools-2026-12-26
subject=$1

git -C "$repository" fetch -q origin "$branch"
git -C "$checkout" merge -q --ff-only "origin/$branch"

mkdir -p "$checkout/$folder/plan-board-check" "$checkout/$folder/page-checks" "$checkout/$folder/public-play" "$checkout/$folder/q5"
cp "$scratch/merge-ready-pr.sh" "$scratch/merge-notebook-pr.sh" "$scratch/wait-automatic-review.sh" "$scratch/readback-pages.sh" "$scratch/save-jam-readiness.sh" "$scratch/save-three-d.sh" "$scratch/save-lead-tools.sh" "$checkout/$folder/"
cp "$scratch/board-3/check/check.cjs" "$scratch/board-3/check/views.cjs" "$scratch/board-3/check/data-diff.cjs" "$scratch/board-3/check/heights.cjs" "$checkout/$folder/plan-board-check/"
cp "$scratch/page-checks/check-pages.cjs" "$scratch/page-checks/host.html" "$checkout/$folder/page-checks/"
cp "$scratch/notebook-public-check/play-public.cjs" "$scratch/session-build-check/smoke.cjs" "$checkout/$folder/public-play/"
cp "$scratch"/q5/*.py "$scratch"/q5-challenge/*.py "$checkout/$folder/q5/"
# 给 owner 的 play sheet 与填写页，以及它们的 browser check；第二次 step back 的推送脚本
mkdir -p "$checkout/$folder/owner-sheets"
cp "$scratch/table/files/tonight-play-sheet.html" "$scratch/table/files/tonight-2-play-sheet.html" "$scratch/table/files/after-the-play-30-december.html" "$scratch/table/files/tonight-one-new-friend.html" "$scratch/table/check-sheet.cjs" "$scratch/table/sheet-2/check-sheet-2.cjs" "$scratch/table/sheet-3/check-sheet-3.cjs" "$scratch/table/sheet-4/check-sheet-4.cjs" "$checkout/$folder/owner-sheets/"
cp "$scratch/push-step-back-2.sh" "$checkout/$folder/"
# 三个 sketch 的页面：switch 页面、从记录的 commit 重新 build 的脚本、页面的 browser check；读 workflow journal 的脚本
mkdir -p "$checkout/$folder/sketches-page" "$checkout/$folder/workflow-read"
cp "$scratch/sketches/page/index.html" "$scratch/sketches/build-sketches.sh" "$scratch/sketches/check-page.cjs" "$scratch/sketches/run-check.sh" "$checkout/$folder/sketches-page/"
cp "$scratch/workflow-read/print-results.py" "$scratch/workflow-read/print-claims.py" "$scratch/workflow-read/find-phrase.py" "$scratch/workflow-read/bless-you-verify.txt" "$checkout/$folder/workflow-read/"
# 27 December 的 sync check；jam entry study 的脚本。它们读出的列表含参赛者自己写的文字，留在本机，可由脚本从公开的 dataset 重新得到
mkdir -p "$checkout/$folder/sync-check" "$checkout/$folder/ggj-study"
cp "$scratch"/sync-check/*.sh "$checkout/$folder/sync-check/"
cp "$scratch"/ggj-study/scripts/* "$checkout/$folder/ggj-study/"
# main 上 16 December 的三份 audit 提到的脚本和页面：只取前两层目录里的脚本和 html，保留各自的子目录
mkdir -p "$checkout/$folder/polish-audits"
(cd "$scratch" && find polish-audit-feedback polish-audit-feedback-sound polish-audit-first-minute polish-audit-touch -maxdepth 2 -type f \( -name '*.js' -o -name '*.cjs' -o -name '*.mjs' -o -name '*.sh' -o -name '*.py' -o -name '*.html' \) -exec cp --parents {} "$checkout/$folder/polish-audits/" \;)

git -C "$checkout" add "$folder"
trailers=$(cat "$scratch/commit-trailers.txt")
git -C "$checkout" commit -q -m "$subject" -m "$trailers"
git -C "$checkout" push -q origin "HEAD:$branch"

echo "local  $(git -C "$checkout" rev-parse HEAD)"
echo "remote $(git -C "$repository" ls-remote origin "refs/heads/$branch" | cut -f1)"
echo "files in $folder: $(git -C "$checkout" ls-files "$folder" | wc -l)"
# 要查的词放在这个 session 自己的文件里，每行一个，不随脚本进入 repository
echo "files there that name a model: $(git -C "$checkout" grep -l -i -f "$scratch/model-words.txt" -- "$folder" | wc -l)"
