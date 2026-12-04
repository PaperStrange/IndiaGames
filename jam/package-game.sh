#!/usr/bin/env bash
# Zip a jam game for upload (itch.io, the GGJ site). No build step: the
# folder is the game. Usage: jam/package-game.sh <slug>
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
slug="${1:?usage: jam/package-game.sh <slug>}"
src="$here/games/$slug"
[ -f "$src/index.html" ] || { echo "no game at $src" >&2; exit 1; }
mkdir -p "$here/out"
out="$here/out/$slug-$(date +%Y%m%d-%H%M).zip"
(cd "$src" && zip -qr "$out" . -x 'node_modules/*' 'tests/*' 'package*.json' '*.bak' '.DS_Store')
(cd "$src" && zip -qr "${out%.zip}-source.zip" . -x 'node_modules/*' 'tests/out/*' '.DS_Store')
echo "Playable build: $out ($(du -h "$out" | cut -f1))"
echo "Source archive: ${out%.zip}-source.zip"
