# Art direction

Kept by `art-director`. The card format and the evidence classes are in [`README.md`](README.md).

## Cards

| Id | Lesson | Evidence | How to apply | Status |
|---|---|---|---|---|
| A-1 | Each game takes one clear visual stance of its own and holds it everywhere. Harmony and warmth are a choice a game may make. | Owner's direction, 16 December 2026: "I would like to experience those games with strong sense of personal art style instead of always keeping a harmony, warmful design." | Every look proposal names its stance in one sentence and one rule that breaks harmony on purpose. | Direction |
| A-2 | A game gives delicate, careful drawing to at most two things, the ones a player looks at longest. Everything else is plain, flat or pixel-like on purpose. | Owner's direction, 16 December 2026: "where to be delicate on details where to be pixel-like need balance in case we have no professional game art director … but only me so far." | Every look proposal names its detail budget. A review counts the delicately drawn things. | Direction |
| A-3 | The four directions of the studies under `design-studies/ui-art-2026-12-03/` are closed: saturated cut paper on white, layered warm light, an etched ultramarine town, a white sheet with black ink. | Owner's direction, 16 December 2026: "I don't like the art design and would not like to adopt the provided researches from the past team." | New options start from other stances. The published study packets stay unchanged as history. | Direction |
| A-4 | A style has to clear three floors before the owner sees it: functional text at 14 CSS px or more, touch targets at 44 × 44 CSS px or more, text contrast at 4.5 to 1 or more. | Team rule (`.claude/agents/game-artist.md` for text and targets, `docs/ui-art-2026-12-03/PLAN.md` for contrast); agent measurement on the starter at an emulated 844 × 390 phone: smallest text 15.2 CSS px, smallest target 47.7 × 47.7 CSS px (starter browser suite, commit `5b4ea5c`). Contrast is unmeasured. | The artist measures the three numbers for every option and screen and reports them with the option. | Confirmed by measurement for text and targets; open for contrast |
| A-5 | Jam sites give the look its own award, and two winners of 2026 tied the look to the rule: one place drawn grey with the mask off and as a fairy-tale kingdom with the mask on; a grey world that gains colour mask by mask. | Desk research: `docs/ggj-2027/RESEARCH.md` (One Man Show, Best Art in Milan; Mask of Life, Best Art in Skopje). No agent saw either game. | Ask of every look: which state of the rule does the player read from the picture alone? | Hypothesis |
| A-6 | Agents do not see. A look is checked through numbers (contrast, sizes, overflow, colours in the palette, count of delicately drawn things) and judged by people's eyes: the owner's and those of players. | Team rule (`AGENTS.md`). | Each option reaches people as a live sample. Each pick, each rejection and each remark of a player becomes a card here, in that person's words. | Direction |
| A-7 | The team's sense of art grows beyond the owner's. The team explores widely and brings its own finds. | Owner's direction, 16 December 2026: "I don't want you rely on my art sense and judgement only, be open and be curious, keep going on exploring new world." | Every set of look options holds at least one stance from outside what the owner has asked for, marked as the team's find. The study list reaches past games. | Direction |

## Study list

Each item is one `/learn` study with a source read in full.

1. Palettes that are harsh, cold or loud and still readable: how many colours, which pairs carry text, how one clashing accent is used.
2. Pixel-like drawing in code: grid sizes, limited palettes, scaling without blur, where a pixel grid and a smooth shape can meet in one picture.
3. Type for English, Japanese and Simplified Chinese from system fonts: font lists, sizes and line lengths that hold in all three.
4. Shape language: how silhouette and lightness separate the player, a threat, a goal and a pickup at a glance.
5. The owner's picks from the look options page of the polish sprint, once the owner has seen it.
6. Looks from outside games, one source each: poster and print design, a school of painting, title design in film, a building or a textile tradition. For each: the stance it takes, the few things it draws with care, and what a game drawn in code could learn from it.
7. Early computer graphics and the demoscene: what strong personal styles came out of very small means.
