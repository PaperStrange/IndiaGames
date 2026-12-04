#!/usr/bin/env bash
# Start a new game from templates/game-starter so it is playable on minute one.
# Run on the game's own branch (one game per branch): the game lands in ./<slug>/.
# Usage: scripts/new-game.sh <slug> ["Display Title"]
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
slug="${1:?usage: scripts/new-game.sh <slug> [\"Display Title\"]}"
title="${2:-$slug}"
[[ "$slug" =~ ^[a-z0-9][a-z0-9-]*$ ]] || { echo "slug must be lowercase letters, digits and dashes" >&2; exit 1; }
dest="$root/$slug"
[ -e "$dest" ] && { echo "$dest already exists" >&2; exit 1; }
branch="$(git -C "$root" rev-parse --abbrev-ref HEAD 2>/dev/null || echo '?')"
case "$branch" in main|master) echo "warning: you are on '$branch'. Game source belongs on its own branch, e.g. git switch -c $slug" >&2 ;; esac
cp -R "$root/templates/game-starter" "$dest"
rm -rf "$dest/tests/out" "$dest/node_modules" "$dest/README.md"
safe_title="$(printf '%s' "$title" | sed -e 's/[\\&|]/\\&/g')"
sed -i.bak "s|<title>Game Starter</title>|<title>${safe_title}</title>|" "$dest/index.html"
sed -i.bak "s|const GAME_ID = 'game-starter'|const GAME_ID = '${slug}'|" "$dest/src/main.js"
sed -i.bak "s|\"name\": \"game-starter\"|\"name\": \"${slug}\"|" "$dest/package.json"
find "$dest" -name '*.bak' -delete
cat > "$dest/DESIGN.md" <<DOC
# ${title}

One page for a fast start. The full prompts are in templates/game-demo/ (01 concept,
02 player journey, 03 systems contract, 04 art and UX); expand into them when the
game continues past its first playable. Leave unknown fields visibly unknown.

Theme / brief:
Who it is for and why they would play:
How it differs from what they could play instead:
The distinctive experience (one sentence a stranger understands):
The verb (what the player's hands do every second):

## Scope
- Must (complete loop: start, play, end, restart):
- Should:
- Could:
- Cut first:

## Evidence so far
- Agent checks (what was run, on which commit):
- Human sessions (who watched whom, on which build): none yet

## Iteration speed (fill after each working session; feeds the engine decision)
- Brief or theme received -> first playable:
- Typical time from "change requested" to "change checked in a browser":
- Hours lost to tooling rather than the game, and on what:
- What a player or visitor asked for that a browser canvas does not give well:

## Lessons (five lines after a rehearsal)

## Credits and tools
- People:
- AI tools used and for what:
- Third-party assets (name, author, licence, link): none
DOC
echo "Created $dest"
echo "Run:   cd $slug && python3 -m http.server 8200   then open http://127.0.0.1:8200/?debug"
echo "Check: cd $slug && npm run check"
