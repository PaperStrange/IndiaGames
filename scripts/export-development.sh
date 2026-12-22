#!/usr/bin/env bash
# 把一个从 templates/game-starter 起步的游戏导出成 development preview。
# build 只使用已经 commit 的文件：用 git archive 把 HEAD 中的游戏目录导出到
# <仓库根目录>/.scratch/<game-id>-<version>-<short commit>/，在那里安装依赖，
# 运行全部检查（单元测试、build、浏览器测试），再把其中的 dist/ 复制到
# <output-root>/development/<game-id>/<version>/，并写出 build manifest。
# dist/ 里是 index.html 与它包含的代码的许可文字：index.html 是完整的游戏，双击就能打开。
# 版本号取自 HEAD 中游戏的 package.json；已经存在的版本号不会被覆盖。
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
short_commit="$(git -C "$source_folder" rev-parse --short HEAD)"
version="$(git -C "$source_folder" show HEAD:./package.json | node -p "JSON.parse(require('fs').readFileSync(0, 'utf8')).version")"
destination="$output_root/development/$game_id/$version"
build_folder="$root/.scratch/$game_id-$version-$short_commit"

if [[ -e "$destination" || -e "$root/development/$game_id/$version" ]]; then
  echo "development/$game_id/$version exists: published versions are immutable, raise the version in package.json" >&2
  exit 1
fi
if [[ -e "$build_folder" ]]; then
  echo "$build_folder exists: remove it, then run the export again" >&2
  exit 1
fi

# 在 game folder 内运行的 git archive 只导出这个目录在 HEAD 中的文件，路径相对于这个目录
mkdir -p "$build_folder"
git -C "$source_folder" archive --format=tar HEAD | tar -x -C "$build_folder"
(cd "$build_folder" && npm ci --no-audit --no-fund && npm run check)

mkdir -p "$destination"
cp -R "$build_folder/dist/." "$destination/"
python3 "$root/scripts/write-build-manifest.py" \
  --build "$destination" --game "$game_id" --version "$version" \
  --source-commit "$source_commit" --output "$output_root/$game_id-$version.json"

echo "Export: $destination"
echo "This is a development preview. It is not an official release."
