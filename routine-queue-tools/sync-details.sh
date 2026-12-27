set -uo pipefail
cd /home/user/IndiaGames

echo "== untracked files"
for folder in .scratch/run1/bell-base .scratch/run2/kf-feedback .scratch/run5/look-row-trial; do
  echo "-- $folder"
  git -C "$folder" ls-files --others --exclude-standard | head -12
done

echo "== clones with a remote on GitHub: changed files, untracked files, commits that the remote does not hold"
find .scratch -maxdepth 8 -type d -name .git -not -path '*/node_modules/*' 2>/dev/null | while read -r entry; do
  clone=$(dirname "$entry")
  address=$(git -C "$clone" remote get-url origin 2>/dev/null || echo none)
  changed=$(git -C "$clone" status --porcelain | wc -l)
  ahead=$(git -C "$clone" log --oneline --branches --not --remotes 2>/dev/null | wc -l)
  case "$address" in
    *github.com*|*/git/*|http*) echo "GITHUB $clone | changed $changed | ahead $ahead" ;;
    *) echo "local  $clone | origin ${address##*/IndiaGames/} | changed $changed | ahead $ahead" ;;
  esac
done

echo "== what the tools branch holds"
git ls-tree -r --name-only origin/checkpoint/routine-queue-tools-2026-12-26 routine-queue-tools

echo "== scripts of this session that are newer than the tools branch"
find .scratch/run5 -maxdepth 2 -type f \( -name '*.sh' -o -name '*.mjs' -o -name '*.cjs' -o -name '*.py' \) -newermt '2026-12-26 09:30' | sort
