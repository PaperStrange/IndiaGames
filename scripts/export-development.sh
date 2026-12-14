#!/usr/bin/env bash
# 把一个从 templates/game-starter 起步的游戏导出成 development preview：
# 安装依赖，运行全部检查（单元测试、build、浏览器测试），
# 把 dist/ 复制到 <output-root>/development/<game-id>/<version>/，再写出 build manifest。
# 版本号取自游戏的 package.json；已经存在的版本号不会被覆盖。
# 用法: scripts/export-development.sh <game-folder> <game-id> <output-root>
#   例: scripts/export-development.sh ./lantern-on-loan lantern-on-loan .scratch/export
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
source_folder="${1:?usage: scripts/export-development.sh <game-folder> <game-id> <output-root>}"
game_id="${2:?game id}"
output_root="${3:?output root}"

if [[ ! "$game_id" =~ ^[a-z][a-z0-9]*(-[a-z0-9]+)*$ ]]; then
  echo "game id must be kebab-case, e.g. lantern-on-loan" >&2
  exit 1
fi
if [[ -n "$(git -C "$source_folder" status --porcelain -- .)" ]]; then
  echo "uncommitted changes in $source_folder: commit first so the export matches a source commit" >&2
  exit 1
fi

source_commit="$(git -C "$source_folder" rev-parse HEAD)"
version="$(node -p "require('$(cd "$source_folder" && pwd)/package.json').version")"
destination="$output_root/development/$game_id/$version"

if [[ -e "$destination" || -e "$root/development/$game_id/$version" ]]; then
  echo "development/$game_id/$version exists: published versions are immutable, raise the version in package.json" >&2
  exit 1
fi

(cd "$source_folder" && npm ci --no-audit --no-fund && npm run check)

mkdir -p "$destination"
cp -R "$source_folder/dist/." "$destination/"
python3 "$root/scripts/write-build-manifest.py" \
  --build "$destination" --game "$game_id" --version "$version" \
  --source-commit "$source_commit" --output "$output_root/$game_id-$version.json"

echo "Export: $destination"
echo "This is a development preview. It is not an official release."
