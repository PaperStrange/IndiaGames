set -euo pipefail

# 在一个 checkout 里运行 main 的四项检查，再给改动分类。
# 参数：checkout 的目录、保存分类结果的 JSON 文件、可选的上一次已审查的 commit
checkout=$1
scope_file=$2
since=${3:-}

folder="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$folder/test-files"
export TMPDIR="$folder/test-files"

cd "$checkout"
python3 -m unittest discover -s tests -p 'test_release_gate.py' 2>&1 | tail -3
python3 -m unittest discover -s tests -p 'test_change_scope.py' 2>&1 | tail -3
python3 scripts/validate-release.py --base-ref origin/main
python3 scripts/sync-dashboard.py
test -z "$(git status --porcelain)" && echo "clean tree"
if [[ -n "$since" ]]; then
  python3 scripts/classify-change-scope.py --base origin/main --head HEAD --since "$since" > "$scope_file"
else
  python3 scripts/classify-change-scope.py --base origin/main --head HEAD > "$scope_file"
fi
grep -E '"level"|published_bytes|owner_reviewed_paths' "$scope_file"
git rev-parse HEAD
