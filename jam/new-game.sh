#!/usr/bin/env bash
# Copy the starter into jam/games/<slug> so a new game starts playable.
# Usage: jam/new-game.sh <slug> ["Display Title"]
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
slug="${1:?usage: jam/new-game.sh <slug> [\"Display Title\"]}"
title="${2:-$slug}"
[[ "$slug" =~ ^[a-z0-9][a-z0-9-]*$ ]] || { echo "slug must be lowercase letters, digits and dashes" >&2; exit 1; }
dest="$here/games/$slug"
[ -e "$dest" ] && { echo "$dest already exists" >&2; exit 1; }
mkdir -p "$here/games"
cp -R "$here/starter" "$dest"
rm -rf "$dest/tests/out" "$dest/node_modules" "$dest/README.md"
safe_title="$(printf '%s' "$title" | sed -e 's/[\\&|]/\\&/g')"
sed -i.bak "s|<title>Jam Starter</title>|<title>${safe_title}</title>|" "$dest/index.html"
sed -i.bak "s|const GAME_ID = 'jam-starter'|const GAME_ID = '${slug}'|" "$dest/src/main.js"
sed -i.bak "s|\"name\": \"jam-starter\"|\"name\": \"${slug}\"|" "$dest/package.json"
find "$dest" -name '*.bak' -delete
cat > "$dest/DESIGN.md" <<DOC
# ${title}

Theme:
One-sentence hook:
The verb (what the player does every second):
Why it fits the theme:

## Scope
- Must (playable loop by hour 6):
- Should (by hour 24):
- Could (only after the build is submitted-quality):
- Cut first:

## Credits and tools
- People:
- AI tools used and for what:
- Third-party assets (name, author, licence, link): none
DOC
echo "Created $dest"
echo "Run:   cd $dest && python3 -m http.server 8200   then open http://127.0.0.1:8200/?debug"
echo "Check: cd $dest && npm run check"
