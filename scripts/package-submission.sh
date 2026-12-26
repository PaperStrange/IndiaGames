#!/usr/bin/env bash
# 为 jam 的上传准备文件：先调用 export-development.sh 得到 development export，再打包。
# 写出 <output-root>/submission/<game-id>-<version>/，里面有：
#   <game-id>-<version>-build.zip      export 的全部文件，index.html 与 third-party-notices.txt 在 zip 的最上层
#   <game-id>-<version>-source.zip     游戏目录在 HEAD 中的文件，包括必需的 LICENSE，不包括团队的工作记录（team_records）
#   <game-id>-<version>.json           export 的 build manifest
#   SHA256SUMS                         以上三个文件的 sha256
# export 会安装依赖并运行游戏的全部检查，所以之前不需要另外运行 npm run check。
# Node、Git 与 zip 的版本和设置都相同时，同一个 commit 每次得到相同的 zip，因此可以用 sha256 证明重新做出的 zip 等于已经上传的 zip。
# 用法: scripts/package-submission.sh <game-folder> <game-id> <output-root>
#   例: scripts/package-submission.sh ./lantern-on-loan lantern-on-loan .scratch/submission-kit
set -euo pipefail

scripts_folder="$(cd "$(dirname "$0")" && pwd)"
usage="usage: scripts/package-submission.sh <game-folder> <game-id> <output-root>"
source_folder="${1:?$usage}"
game_id="${2:?$usage}"
mkdir -p "${3:?$usage}"
output_root="$(cd "$3" && pwd)"

# 团队的工作记录：里面可以有 owner 的话、测试的结果和没有完成的计划，所以 source archive 不带它们。
# 每一项是 git pathspec，相对于游戏目录；"*" 也匹配子目录里的文件。session-<时间>.json 是 src/session-log.js 保存的记录
team_records=(DESIGN.md WAVES.md FINDINGS.md RESTART.md CHECKPOINT.md SUBMISSION.md AI-STATEMENT.md '*.log' '*session-20*.json')

version="$(git -C "$source_folder" show HEAD:./package.json | node -p "JSON.parse(require('fs').readFileSync(0, 'utf8')).version")"
source_commit="$(git -C "$source_folder" rev-parse HEAD)"
package_name="$game_id-$version"
submission_folder="$output_root/submission/$package_name"
export_folder="$output_root/development/$game_id/$version"

if [[ -e "$submission_folder" ]]; then
  echo "$submission_folder exists: choose a new output root" >&2
  exit 1
fi

# jam 要求团队在上传之前选好游戏的 licence，source archive 带着它。export 需要几分钟，所以在 export 之前检查
if [[ -z "$(git -C "$source_folder" ls-tree HEAD ./LICENSE)" || "$(git -C "$source_folder" cat-file -s HEAD:./LICENSE)" == 0 ]]; then
  echo "HEAD of $source_folder has no LICENSE with text: write the licence that the owner chose into $source_folder/LICENSE and commit it" >&2
  exit 1
fi

"$scripts_folder/export-development.sh" "$source_folder" "$game_id" "$output_root"

# export 运行期间如果有新的 commit，export 与 source archive 会来自不同的 commit
if [[ "$(git -C "$source_folder" rev-parse HEAD)" != "$source_commit" ]]; then
  echo "HEAD of $source_folder moved during the export: run the packaging again with a new output root" >&2
  exit 1
fi

# jam 要求用一个文本文件写明每个开源部分的 licence，Vite 的 build.license 在 build 时写出它
if [[ ! -s "$export_folder/third-party-notices.txt" ]]; then
  echo "the export has no third-party-notices.txt: set build.license.fileName in vite.config.js, commit, and use a new output root" >&2
  exit 1
fi

# 四个文件都写好之后才改成最终的名字，因此 submission_folder 存在就表示 package 完整
mkdir -p "$output_root/submission"
work_folder="$(mktemp -d "$output_root/submission/.packaging-XXXXXX")"
trap 'rm -rf "$work_folder"' EXIT
chmod 755 "$work_folder"

# zip 保存每个文件的时间、权限和顺序，时间按本地时区写入。
# 这四项都固定下来：source commit 的时间、644、按字节排序、UTC
export TZ=UTC
commit_time="$(git -C "$source_folder" show --no-patch --format=%ct "$source_commit")"
find "$export_folder" -type f -exec chmod 644 {} + -exec touch --date="@$commit_time" {} +
(cd "$export_folder" && find . -type f -print0 | LC_ALL=C sort -z | xargs -0 zip -q -X "$work_folder/$package_name-build.zip")
git -C "$source_folder" archive --format=zip --prefix="$package_name-source/" \
  --output="$work_folder/$package_name-source.zip" "$source_commit" -- . "${team_records[@]/#/:(exclude)}"
cp "$output_root/$package_name.json" "$work_folder/"
(cd "$work_folder" && sha256sum "$package_name-build.zip" "$package_name-source.zip" "$package_name.json" > SHA256SUMS)
mv "$work_folder" "$submission_folder"

echo "Submission package: $submission_folder"
echo "index.html of a one-file build opens by a double click. A build with scripts in separate files needs a web server."
echo "The owner uploads and submits."
