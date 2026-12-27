# 在 .scratch/again-<source commit> 的最上层目录里运行。先比较真正的 hash，再比较改动了一位的 hash，后者应当失败
branch=checkpoint/practice-run-bless-you-2026-12-26
sums=.scratch/submission-kit/submission/bless-you-0.1.0/SHA256SUMS

echo "== the new hashes against the sheet at the head of the branch"
cut -c1-64 $sums | xargs -I{} git grep -c {} origin/$branch -- bless-you/SUBMISSION.md
echo "exit status $?"

echo "== the last line with one digit changed"
trial=.scratch/submission-kit/changed-sums
head -2 $sums > $trial
echo "05c0df5dab0c138e4c7103178ade25fafd8455e88452c9eed3b05326a41e4272  bless-you-0.1.0.json" >> $trial
cut -c1-64 $trial | xargs -I{} git grep -c {} origin/$branch -- bless-you/SUBMISSION.md
echo "exit status $?"
