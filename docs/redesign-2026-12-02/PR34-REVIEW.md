# PR #34 independent review — 2026-12-02

**Disposition: close without merging, as requested by the owner.** Preserve the immutable research reference and adopt the bounded observations below; do not import its coverage verdict or product requirements wholesale. The earlier automated-review quota failure is not a review verdict.

Reviewed head: `abb98ab2d1e5871bf51137a2eb71f75b205951ea`, against main `f7bf48fdb2737e685c895190b52b5ab421672753`. All PR citations below resolve under:

`https://github.com/PaperStrange/IndiaGames/blob/abb98ab2d1e5871bf51137a2eb71f75b205951ea/docs/gamejam/competitor-plays-2026-11-24/`

Review scope: README, critique, coverage and decision records; all five application-plan Markdown files; the adversarial self-questioning note; Counterfoil, Jigsaw, Stickman, Gartic and Agar session records; relevant verification notes; five independently inspected PNGs; file counts, PDF hashes and local Markdown/HTML asset targets. This is an evidence and design review, not new competitor gameplay or human validation.

## What the evidence establishes

| Claim | Independently checked evidence | Safe interpretation |
|---|---|---|
| Counterfoil case completed | `counterfoil/01-night-porters-log.png` and `03-case-closed.png`: **Both halves (solo)**; CASE CLOSED; 4 min; 3 answers; 2 hints | One agent completed a short free case with assistance. It supports studying a bounded deduction activity. It does not establish human cooperation, unaided deduction, or depth of a full paid game. |
| Jigsaw activity completed | `jigsaw-together/01-core-33pct.png` and `03-solved-dialog.png`: partial fox, 33%, second cursor/two avatars; then 100% and “2 players finished” | One operator used two browser seats and completed a 12-piece shared board. Shared-state functionality and visible progress are supported; negotiation, conflict, intimacy and independent pair behavior are not. |
| ADOFAI partial interaction | `adofai/01-mid-path.png`: title/CONTINUE screen, “Highest Level Reached: 0,” colored tiles and orbiting planets | Menu-path interaction is visible. A separately identified playable level or completed tutorial is not. The verification note itself calls “level 0 = lobby path” the task's framing. |

These support two completed activities from different families, with start/core/end checkpoints. “Full captures” does not mean a continuous recording or a recoverable action-by-action reasoning trace. Keep this distinction when using the word *deep*. The package consistently labels the sessions as agent observations and excludes them from human release denominators; preserve those labels.

## Findings to resolve before adopting the plan

### 1. The coverage denominator contradicts its own eligibility rule

**High planning impact.** `records/coverage--2026-11-24.md:3` excludes listing-only/access-blocked entries, but lines 28 and 33 count 15 studies by including Fireboy and TETR.IO as “partial surface studies.” Their own rows at lines 19 and 23 report blocked gameplay; `notes/verify/coop/VERIFIED.md:20` explicitly says Fireboy was not played. Gartic's telephone loop was also not exercised; Slope's run is task prose with no gameplay capture.

The table has **15 numbered rows**, not 16, and omits **Agar.io**, although the decision and a dedicated record include it. The max-two-per-family limit is explicitly exceeded at line 30. Disclosing that exception is useful; it does not make the stated contract pass.

**Action:** report attempted, entry-only, capture-supported gameplay/results, secondary-only gameplay and completed activities separately. Rebuild each game's relevant six-competitor roster and map the two completed cross-family activities explicitly. Do not close every game's research requirement from one global headline. A conservative wave-level partition is 10 titles with captured core play or results, one interactive menu-path attempt (ADOFAI), one lobby/settings-only entry (Gartic), one reported run without gameplay captures (Slope), and three blocked entries. This is an evidence classification, not a new release gate.

### 2. Automation failures are incorrectly promoted into interaction recommendations

**High design impact.** `critique--one-page-2026-11-24.md:16` and coverage line 11 use failed agent drawing as an argument for choice-based design. Critique line 17 and coverage line 12 imply SVG works while canvas does not. The records describe tool round trips, targeting errors, print failures and inaccessible held keys, not a controlled human comparison or renderer experiment. The main synthesis already includes successful Sandspiel interaction.

**Action:** reject the blanket inference. Preserve Notebook's freehand ink, fading, erasure and recovery. Improve hit targets, feedback and input reliability, then observe actual touch/mouse use. Technology choice must follow the implementation requirements, not an agent capture limitation. Likewise, two planets in ADOFAI do not demonstrate a two-person game.

### 3. Small Hours' PRD upgrades incomplete evidence to REAL

**High evidence impact.** `application-plan/prd--small-hours-2026-11-25.md:30` cites this wave's Gartic shareable album as [REAL], but `records/session--gartic-phone-agent-2026-11-24.md:22` and :29 say it was never revealed or captured. PRD line 32 calls functioning wings [REAL], while the Stickman session line 34 explicitly classifies wings, weight and bucket as [SECONDARY].

**Action:** cite the actual earlier album artifact if available, and restrict Stickman transfer to the visible drawing/character/scene checkpoints. Do not silently upgrade source strength in synthesis. Counterfoil's closing statistics really do show two hints; its session line 31 should say the **hint contents beside Q1**, rather than the number of hints, were not visible.

### 4. Retention is an untested hypothesis, and its gates are underspecified

**Medium design/research impact.** All four PRDs add daily or second-session retention based on score, percentile and countdown surfaces. No observed voluntary next-day return is supplied. `critique--one-page-2026-11-24.md:27` additionally asserts that none of the own games has a reason to return, without a current-build audit that supports that absolute claim. Notebook PRD line 34 inaccurately describes 2048 as supplying a new decision “each day.”

The PRDs label hypotheses correctly, but “a player returns,” “if players repeat,” and “baseline window” lack denominator, duration, handling of reminders/availability and operational definitions. Bell H1 could fail because a player deliberately prefers the earlier choice, not because a new option lacks value. Three failed onboarding attempts can justify revision; they do not establish that a whole play family should be abandoned.

**Action:** defer daily-content features during the first redesign. Record an offered stop, voluntary continuation and a separately dated return without claiming retention. Define exact build, participant role, count, observation window, assistance and contrary evidence before interpreting a formative test. Keep formative thresholds distinct from the established human release protocol.

### 5. Useful disclosure does not fix the PRD's overly rigid design filter

**Medium design impact.** `application-plan/prd--bell-2026-11-25.md:32` rejects a consequence preview unless it adds a new alternative. Better information can change a meaningful decision among existing alternatives; dismissing it as a mere gesture can preserve the very onboarding problem the owner reported. `notes/self-questioning--application-plan-2026-11-25.md:40` makes the filter itself unfalsifiable.

**Action:** accept improvements that change comprehension, intention, precision, recovery or consequence perception, while measuring those outcomes. New buttons or options are not required for every worthwhile interaction change.

### 6. Cooperative dependence and rehearsal need separate acceptance criteria

**Medium player/operations impact.** Small Hours PRD lines 12 and 28 infer insufficient dependence from one operator producing a keepsake, then require a solo run to look incomplete. One person can enact two roles in any local pass-and-play system; this alone says nothing about the value of two genuine contributions. It also risks degrading the useful solo rehearsal route. Lines 16–24 describe the six-pair gate as the only useful test and can unnecessarily serialize engineering behind recruitment.

**Action:** test that different contributions change the scene and keep their provenance visible. Label rehearsal honestly without sabotaging its ending. Use early formative pair sessions to find problems while engineering continues; retain the approved six-pair release requirements where applicable. The main synthesis explicitly permits formative research without waiting for the larger recruitment cohort.

## What each game should take forward

| Game | Adopt for the next bounded build | Reject or defer | Engineering acceptance before public preview |
|---|---|---|---|
| Small Hours | Clear shared stake, visible turn ownership, one participant's contribution transforming the next participant's available situation; keepsake records both contributions and the resulting decision | Claims of uniqueness or proven pair enjoyment; enforced detection of two humans; daily prompt scope; a broken solo rehearsal | Two different input sequences produce different visible shared outcomes and artifact contents; privacy handoff is readable; undo/restart and rehearsal are honest. Human pair response remains pending. |
| Vivid | One frame intervention with a visible human/world consequence, a purposeful second move and recoverable revision; persistence acknowledges the actual prior action | Same inspect/read loop under new portrait text; retention claims; assuming unplayed 0.2.0 matches frozen 0.1.4 | Inspect current source first, identify the built version, test consequence and undo, reload the actual saved trace, retain flexible cast/story data and all three language surfaces. Compare against a preserved baseline. |
| The Thirteenth Bell | Teach arrival/commit/resolve/advance at the action; make knowledge from an earlier encounter change a later intervention; show the cost before commitment | More exposition as the entire fix; another option solely to satisfy the filter; daily events before the loop works | A known event can resolve differently because of acquired knowledge; timing and costs are visible; consequences recover correctly. Cover Original and Contrast separately and do not transfer English evidence to Japanese/Chinese. |
| Tom's Notebook | Actual stroke geometry, connection, erasure and history affecting a page; recovery and editable personal writing retained; three contrasting material/construction/living-page ideas are worth bounded comparison | Authored phrase-button replacement; SVG-only mandate; automatic selection of a core from incomplete comparisons; unfounded daily-return claims | Draw, revise, erase, fade and recover with visible consequences; reload preserves intended ink/history; pointer and touch paths work. Keep remaining Line Rider/Paperclips and family-matrix work honestly open; a provisional prototype is not completed research. |

The research from this PR does not establish representative player demand or comparative market scores. Keep the three original questions as hypotheses: people may seek shared authorship, consequential care, acquired understanding, or expressive mastery; browser differentiation depends on a short, legible path to those experiences; uniqueness must be tested against relevant alternatives rather than declared from absence in this sample.

## Integrity and delivery checks

| Check | Result |
|---|---|
| Actual immutable diff | 230 files; PR body saying 224 is stale; README says 230 correctly |
| Extensions | 40 Markdown, 1 HTML, 55 PNG, 55 TXT, 79 PDF |
| Unique PDFs by SHA-256 | 77; the two duplicated Fireboy PDFs are disclosed |
| Markdown relative targets | 65 checked, 0 missing within the extracted bundle |
| HTML review assets | Six embedded images; no local external asset targets |
| External competitor availability | Not re-tested in this review; local link success does not establish live availability |
| Research provenance | Agent-operated, unregistered, no human release denominator |

Most PRD evidence references are plain code spans rather than navigable links, and several references point to other branches or the earlier synthesis. A downstream dashboard should use immutable clickable source links. Do not publish the PR's “pending merge” checkboxes as current status after closing it.

For the redesign delivery, publish all four versioned **development previews**, update the dashboard with exact source/build identity and an honest test status, and verify the real HTTPS entry, meaningful interaction, recovery and reload. Preview availability is a delivery milestone, not proof of fun or an official release. English/Japanese/Simplified Chinese, actual desktop/phone/tablet human evidence and independent exact-version release approval remain separate requirements.
