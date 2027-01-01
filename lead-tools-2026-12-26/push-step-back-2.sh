set -eu
# 把第二次 step back 的文件推到 checkpoint/step-back-2027-01-01，放在 docs/step-back-2027-01-01/ 之下。
# 留在本机的：frames、别人写的 review 与网页的全文、游戏源码的副本、四个超过 400 KB 的测量文件、图片与 PDF。
# 用法：push-step-back-2.sh "<commit subject>"
repository=/home/user/IndiaGames
scratch="$repository/.scratch"
source="$scratch/step-back-2"
checkout="$scratch/step-back-2-branch"
branch=checkpoint/step-back-2027-01-01
folder=docs/step-back-2027-01-01
subject=$1

git -C "$repository" fetch -q origin main
git -C "$repository" worktree add -q -b "$branch" "$checkout" origin/main
mkdir -p "$checkout/$folder/picture" "$checkout/$folder/comparables"
cp "$source"/README.md "$source"/REPORT.md "$source"/EVIDENCE.md "$source"/DEFECTS.md "$source"/LAST-LOOK.md "$source"/VENUES.md "$source"/COMPARABLES.md "$source"/REVIEW.md "$source"/REVIEW-ANSWERS.md "$checkout/$folder/"
cp "$source"/picture/index.html "$source"/picture/check.mjs "$source"/picture/check.txt "$checkout/$folder/picture/"
cp -r "$source"/models "$source"/tools "$source"/data "$checkout/$folder/"
find "$source/comparables" -maxdepth 1 -type f -exec cp {} "$checkout/$folder/comparables/" \;
find "$checkout/$folder/data" -type f -size +400k -print -delete

# 推送之前检查：地点的词、owner 其它项目的词、model 的词、邮箱地址、时区
site_hits=$(grep -r -l -i -f "$scratch/site-words.txt" "$checkout/$folder" | wc -l)
model_hits=$(grep -r -l -i -f "$scratch/model-words.txt" "$checkout/$folder" | wc -l)
other_hits=$(grep -r -l -i -f "$scratch/other-words.txt" "$checkout/$folder" | wc -l)
mail_hits=$(grep -r -l -E '[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]{2,}' "$checkout/$folder" | wc -l)
echo "files with site words: $site_hits, with model words: $model_hits, with other projects or a zone: $other_hits, with a mail address: $mail_hits"
if [ "$site_hits" != 0 ] || [ "$model_hits" != 0 ] || [ "$other_hits" != 0 ] || [ "$mail_hits" != 0 ]; then
  echo "a word check found something: nothing is committed"
  grep -r -l -i -f "$scratch/model-words.txt" "$checkout/$folder" | sed "s#$checkout/##"
  grep -r -l -E '[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]{2,}' "$checkout/$folder" | sed "s#$checkout/##"
  exit 1
fi

git -C "$checkout" add "$folder"
git -C "$checkout" commit -q -m "$subject" -m "$(cat "$scratch/commit-trailers.txt")"
git -C "$checkout" push -q -u origin "$branch"
echo "local  $(git -C "$checkout" rev-parse HEAD)"
echo "remote $(git -C "$repository" ls-remote origin "refs/heads/$branch" | cut -f1)"
echo "files: $(git -C "$checkout" ls-tree -r --name-only HEAD "$folder" | wc -l), size $(du -sh "$checkout/$folder" | cut -f1)"
