#!/usr/bin/env bash
# 从 templates/game-starter 复制出一个新游戏，放在仓库根目录的 <slug>/ 下。
# 在以游戏命名的 branch 上运行：一个 branch 只存放一个游戏，main 与 master 上没有游戏源码。
# 用法: scripts/new-game.sh <slug>
#   例: scripts/new-game.sh lantern-on-loan
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
slug="${1:?usage: scripts/new-game.sh <slug>}"
destination="$root/$slug"

if [[ ! "$slug" =~ ^[a-z][a-z0-9]*(-[a-z0-9]+)*$ ]]; then
  echo "slug must be kebab-case: lowercase letters, digits and single dashes, e.g. lantern-on-loan" >&2
  exit 1
fi
if [[ -e "$destination" ]]; then
  echo "$destination already exists" >&2
  exit 1
fi
branch="$(git -C "$root" rev-parse --abbrev-ref HEAD)"
if [[ "$branch" == "main" || "$branch" == "master" ]]; then
  echo "this is '$branch': game source lives on the game's own branch" >&2
  exit 1
fi

cp -R "$root/templates/game-starter" "$destination"
rm -rf "$destination/node_modules" "$destination/dist"

cat <<NEXT
Created $destination

Edit these by hand:
  $slug/package.json      "name": "$slug"
  $slug/index.html        <title>, and the aria-label of <div id="game">, which names the sample game's controls
  $slug/src/locales.js    the "title" text in en, ja and zh-Hans
  $slug/DESIGN.md         the design record
  $slug/README.md         it describes the starter and its sample game; rewrite it for this game

Then:
  cd $slug && npm install && npm run check
NEXT
