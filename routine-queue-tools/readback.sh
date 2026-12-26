set -euo pipefail

# 比较 Pages 提供的字节与 merge commit 里的字节。参数：merge commit、它之前的 main
merge_commit=$1
previous_main=$2
site=https://paperstrange.github.io/IndiaGames
repository=/home/user/IndiaGames

matched=0
total=0
while IFS= read -r path; do
  total=$((total + 1))
  committed=$(git -C "$repository" show "$merge_commit:$path" | sha256sum | cut -d' ' -f1)
  served=$(curl -fsS "$site/$path?at=$merge_commit" | sha256sum | cut -d' ' -f1)
  if [[ "$committed" == "$served" ]]; then
    matched=$((matched + 1))
    echo "same     $path"
  else
    echo "differs  $path"
  fi
done < <(git -C "$repository" diff --name-only --diff-filter=AM "$previous_main" "$merge_commit")
echo "$matched of $total changed files match $merge_commit"
