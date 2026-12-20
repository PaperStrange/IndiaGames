# Polish sprint — 16 December 2026

A sprint on the four dashboard games, organized by topic. Each topic crosses all four games, so one role looks at the same question in every game and the games learn from each other. It runs beside the first play sessions of the rehearsal game With Interest.

## The owner's decisions, 16 December 2026

- "I don't like the art design and would not like to adopt the provided researches from the past team." The visual studies under `design-studies/ui-art-2026-12-03/` are rejected as a direction. The published study packets stay as they are, byte for byte, as history.
- "Set a parallel sprint on the polish of existing games grouped by topics not game genres."

The sprint therefore starts from the owner's own complaints about the games (unclear how to play or why the goal matters, loops that repeat, ordinary interactions, silence) and from measurements on the published builds.

## Games

| Game | Published build under audit | Source branch |
|---|---|---|
| Small Hours | `development/small-hours/0.3.1/` | `memorable-moments-game` |
| Vivid / Keeper's Frame | `development/keepers-frame/0.3.1/` | `vivid-2.5d-photo-game` |
| The Thirteenth Bell | `development/thirteenth-bell/0.4.0/` | `the-thirteenth-bell` |
| Tom's Notebook / Margin Garden | `development/toms-notebook/0.2.1/` | `toms_notebook` (`game/` only) |

Briar & Barter stays outside the sprint: its preview is paused at the owner's request.

## Topics

| Topic | The question it answers | What is measured on each build | Role that owns the topic |
|---|---|---|---|
| First minute | Does a newcomer know what to do and why it matters, and does the game answer their hands at once? | Seconds and inputs from load to the first response of the game; whether a goal and a stake are stated on screen before the first action; words on screen before the first action; the way back to a new start | `game-designer` with `writer-localizer` |
| Feedback | Does every action show its consequence? | For each action of the opening loop: a visible change, a number or state that names the consequence, movement tied to the committed event | `game-artist` with `gameplay-engineer` |
| Sound | Do the games make any sound, and which moments need one? | Whether an audio context exists, which actions request sound, a mute control; a list of the events per game that a sound layer would cover | `audio-designer` |
| Touch, frames and motion | Does the game work on a phone, inside another page and for people who ask for less motion? | Text sizes and touch targets at 844 × 390 and 390 × 844 in three languages, lines that overflow, keyboard focus after one click inside a frame, behaviour with reduced motion | `gameplay-engineer` |
| Words | Is the text short and complete in three languages? | Words per screen of the opening loop in en, ja and zh-Hans, missing or untranslated lines | `writer-localizer` |
| Look | What should each game look like, now that the studies are rejected? | Three style options per game on one pick page, each with its palette, its contrast ratios and its detail budget; the owner picks by eye | `game-artist`, from the owner's direction below |

## The owner's direction for the look, 16 December 2026

"I would like to experience those games with strong sense of personal art style instead of always keeping a harmony, warmful design. Meanwhile, where to be delicate on details where to be pixel-like need balance in case we have no professional game art director and game master on all genres of games but only me so far."

Two rules follow from it for every game:

- **A personal style.** Each game takes one clear visual stance of its own and holds it everywhere. Harmony and warmth are choices a game may make.
- **A detail budget.** Each game names at most two things that get delicate, careful drawing: the things a player looks at longest. Everything else is drawn in a plain, flat or pixel-like way on purpose. The budget keeps the work within what one owner and code-drawn art can hold to a consistent level.

The options are recorded in `LOOK.md`. The owner picked one per game on 18 December 2026, and each pick is the direction for that game's look card.

## Method

1. **Audit by topic.** Three audits measure the four published builds and cover five topics: `AUDIT-first-minute-and-words.md`, `AUDIT-feedback-and-sound.md` and `AUDIT-touch-frames-and-motion.md` in this folder. The topic "Look" has its own record, `LOOK.md`. Evidence class: automated demo QA by an agent on the published build, with emulated viewports and touch. An audit changes nothing.
2. **Cards.** `game-designer` turns the audits into cards in `CARDS.md`, grouped by topic: the change, the measurement that supports it, an exit test stated as a number, the owning role, and an order. Each card is polish inside the game's existing rules. A change to rules or goals needs its own decision by the owner.
3. **The owner trims the cards.** The cards of the topic "First minute" are repaired while the trim is open: each is a reproduced barrier for a first-time player and depends on no other decision. A card the owner drops leaves the game before a version is published.
4. **Repairs by topic.** For each game, the cards of one topic go on a working branch cut from the game's branch (`fix/<topic>-<game-id>-<date>`), one commit per card, each with a check that fails before the repair and passes after it, and with the game's own checks passing. The handover of each game names the invariants that stay: saves, semantic ids, privacy promises, Original modes. The owner decides when a working branch joins its game branch.
5. **New versions.** A changed game takes a new version under `development/<game-id>/<version>/`; published versions keep their bytes. The cards enter `docs/games/<game>/tasks.json` and `TODO.md` in the same pull request, with the dashboard data and the handover section.
6. **Review and merge.** Each pull request gets a review by `independent-reviewer` that follows the scope of what the iteration changed, the owner merges, and the deployed files are read back.

## Cost

The sprint follows the arrangement measured on 15 and 16 December: narrow briefs that name files and commands, at most two agents at a time, and the lead only launching and integrating. No agent starts above 75% of a 5-hour window, running agents stop at 88%, and the work continues after the reset.

## What stays for people

Whether a polished game is clearer or more fun is known when people play it. The sprint's own evidence is measurement by agents. Listening to any new sound, fluent review of Japanese and Simplified Chinese text, and physical devices stay open for every game.
