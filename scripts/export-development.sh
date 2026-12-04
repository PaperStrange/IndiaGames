#!/usr/bin/env bash
# Export a no-build browser game folder as a versioned development preview,
# in the same shape as development/<game>/<version>/ on main, with a build
# manifest from the existing inventory tool. It never overwrites a version.
# Usage: scripts/export-development.sh <game-folder> <game-id> <version> <output-root>
#   e.g. scripts/export-development.sh ./tide-pool tide-pool 0.1.0 /tmp/export
# Then copy <output-root>/development/<game-id>/<version>/ into a branch from main.
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
src="${1:?game folder}"; game="${2:?game id}"; version="${3:?version, e.g. 0.1.0}"; out="${4:?output root}"
[[ "$version" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || { echo "version must be three numbers, e.g. 0.1.0" >&2; exit 1; }
[ -f "$src/index.html" ] || { echo "no index.html in $src" >&2; exit 1; }
dest="$out/development/$game/$version"
[ -e "$dest" ] && { echo "$dest exists: published versions are immutable, choose a new version" >&2; exit 1; }
[ -e "$root/development/$game/$version" ] && { echo "development/$game/$version is already in this checkout: choose a new version" >&2; exit 1; }
if [ -n "$(git -C "$src" status --porcelain -- . 2>/dev/null)" ]; then
  echo "uncommitted changes in $src: commit first so the export matches a source commit" >&2; exit 1
fi
commit="$(git -C "$src" rev-parse HEAD)"
mkdir -p "$dest"
(cd "$src" && tar -c --exclude='./tests' --exclude='./node_modules' --exclude='./docs' --exclude='./package*.json' \
  --exclude='./DESIGN.md' --exclude='./README.md' --exclude='*.bak' --exclude='.DS_Store' .) | tar -x -C "$dest"
bytes="$(find "$dest" -type f -exec cat {} + | wc -c | tr -d ' ')"
python3 "$root/scripts/validate-release.py" --inventory "$dest" > "$out/inventory.json"
python3 - "$out/inventory.json" "$out/$game-$version.json" "$game" "$version" "$commit" "$bytes" <<'PY'
import json, sys
inv_path, manifest_path, game, version, commit, size = sys.argv[1:7]
inv = json.load(open(inv_path))
json.dump({
    "schema_version": 1,
    "kind": "development-preview",
    "official_release": False,
    "game": game,
    "version": version,
    "source_commit": commit,
    "build_inventory_sha256": inv["sha256"],
    "build_files": inv["files"],
    "build_bytes": int(size),
    "public_path": f"development/{game}/{version}/",
}, open(manifest_path, "w"), indent=2)
open(manifest_path, "a").write("\n")
PY
rm "$out/inventory.json"
echo "Export:   $dest ($(find "$dest" -type f | wc -l | tr -d ' ') files, $bytes bytes)"
echo "Manifest: $out/$game-$version.json (source $commit)"
echo "This is a development preview, not an official release."
