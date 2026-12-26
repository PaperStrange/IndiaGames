set -euo pipefail

# 用法：bash build-sketches.sh
# 从 Practice 4 记录的三个 commit 各 build 一个 sketch，把 dist/index.html 放进 page/，并打印 SHA-256 供对照记录
root=/home/user/IndiaGames
work="$root/.scratch/sketches"
mkdir -p "$work/page" "$work/browser-files"
export TMPDIR="$work/browser-files"
export npm_config_cache="$root/.scratch/bless-you-verify-run/npm-cache"

build_sketch() {
  local name="$1" folder="$2" commit="$3"
  local checkout="$work/checkout-$name"
  git -C "$root" worktree add --detach "$checkout" "$commit" > "$work/$name.log" 2>&1
  (cd "$checkout/$folder" && npm ci --no-audit --no-fund && npm run build) >> "$work/$name.log" 2>&1
  cp "$checkout/$folder/dist/index.html" "$work/page/$name.html"
  sha256sum "$work/page/$name.html"
}

build_sketch bless-you bless-you 682e3f4
build_sketch get-off-my-line get-off-my-line e3594fe
build_sketch who-put-me-in-reverse who-put-me-in-reverse fbe5fbc
