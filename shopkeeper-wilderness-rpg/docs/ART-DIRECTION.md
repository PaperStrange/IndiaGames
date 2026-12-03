# Briar & Barter — art and interaction direction

**Approved direction: bright illustrated fantasy.** December 3, 2026. The player should recognize a welcoming woodland shop, purposeful outdoor choices, and the consequences of risking saleable stock. The art supports those decisions; this document does not assert that human visual-comprehension testing has passed.

## Composition and visual language

Use an original, warm storybook treatment: soft organic shapes, readable dark outlines, layered foliage, amber wood, cream paper, moss greens, and restrained berry/red danger accents. Distinguish characters by silhouette, clothing, props, and expression, not color alone. Keep illustrative detail behind the interactive labels rather than inside small icons.

The shop's key composition is **customer behind counter, goods and offer in the foreground**. Probably Stolen's inspected counter framing is a compositional reference, not an asset or a request to reproduce its cyberpunk setting. Give the healer, guard, and collector a consistent portrait location and recognizable need. Keep stock, price, and the result of a sale close enough to compare without searching the scene.

The wilderness uses a branching trail presentation and separate command battles. Do not introduce a movement grid. Show resources and danger beside a route's illustration. In battle, separate hero status, enemy intentions, target choice, and commands; backgrounds must not compete with intention numbers.

The approved illustrated direction supersedes a generic dashboard or a dark industrial skin. This is a design choice from the owner, not the result of a completed visual-preference experiment. No alternate direction is being implemented for the first slice.

## Journey storyboard

| Beat | What must be noticed | Composition and feedback | Static / reduced-motion equivalent |
|---|---|---|---|
| Choose a profession | One shop action and one battle identity per role. | Three differentiated portraits, concise skills, one clear selection. | Selected border/icon and full text. |
| Prepare at home | Today's demand, permanent gear, and carried supplies. | A welcoming shop scene with the demand notice above the preparation actions. | Labels and counts always visible. |
| Choose a route | Likely resource, danger, and retreat option. | Branches and illustrated route signs, with the selected path emphasized after action. | Textual route names, stage count, and visible outcome. |
| Commit a battle action | Target, AP cost, incoming intent, and changed HP/status. | Target framing and a brief attack/guard response; avoid screen shake as required information. | HP/AP/status labels and action message. |
| Choose a boon or return | What was earned, what is temporary, and whether to risk another stage. | Clearly separated haul and boon cards; banked-versus-carried wording. | The same counts and descriptions without motion. |
| Stock and offer | Which stock is listed, its price, and the customer's need. | Three stable displays and a counter-facing customer portrait. | Native controls with names, levels, and totals. |
| Accept or reject a sale | What left stock, what gold arrived, and why. | Customer reaction plus stock/gold change and a readable sentence. | Persistent last-sale result; no emotion inferred from color alone. |
| Recover or win | Defeat losses, surviving progress, and the next useful action; or both victory goals. | A clear summary and one obvious continuation; celebrate victory modestly. | Explicit loss/retention list and goal counts. |

Sound is optional and must not carry unique information. A screenshot cannot establish audio quality. There are no reaction timers, forced autoplay audio, or required drag interactions.

## Assets and provenance

Ship only original SVG illustrations and original UI styling produced for this demo. All six retained competitor screenshots live under `docs/research/`, are individually attributed in [RESEARCH.md](RESEARCH.md), and must never be referenced by runtime HTML, CSS, or JavaScript. No competitor video files, extracted sprites, fonts, or textures belong in the game package.

**Asset execution record, December 3:** the illustration agent authored [src/art.js](../src/art.js), an editable JavaScript SVG library. Its paths, shapes, gradients, portraits, props, and scenery are original code-drawn art produced for this project. No image-generation model, downloaded image, third-party illustration, or reference-game asset was used. This provenance records authorship; it does not add an unverified third-party license or ownership claim.

| Export / asset family | SVG view box | Subjects and use |
|---|---|---|
| `shopScene(customerId)` | 960 × 560 | Original shelves, props, counter, and current customer. |
| `forestScene(kind)` | 960 × 560 | Layered woodland route/battle landscape. |
| `portrait(id)` | 240 × 280 | Three professions and three customers with distinct costume, hair, skin, and props. |
| `enemyArt(id)` | 240 × 240 | Thornling, mossboar, wisp, and Guardian silhouettes. |
| `itemIcon(id)` | 64 × 64 | Goods and equipment symbols. |

The art library uses accessible SVG titles/labels and unique gradient/clip identifiers. The selected palette is parchment `#f0e6c6`, timber `#aa7148`, forest ink `#263f36`, leaf `#548461`, jade `#87b5a4`, brass `#d6ab5b`, terracotta `#a85132`, and plum `#6d6987`.

**Executed art-side checks:** the illustration owner reported `node --check` passed and visually inspected four Chromium renders: shop with healer, forest, broker portrait, and Guardian. Temporary capture paths are `/tmp/briar-art-shop.png`, `/tmp/briar-art-forest.png`, `/tmp/briar-art-broker.png`, and `/tmp/briar-art-guardian.png`; these are local working evidence, not durable repository links.

**Rendered-game integration, December 3:** the full interface was inspected and the [browser suite passed 11 checks](verification/browser-report.json). Durable frames show [profession selection](verification/desktop-landing.png), [battle](verification/desktop-battle.png), [victory](verification/desktop-victory.png), and [900px trading](verification/touch-900-shop.png). The report separately records a 390px emulated-touch sale. These observations establish working rendering and the tested viewport flows; a systematic contrast/target-size audit, physical-device use and human visual comprehension remain unperformed. See [VERIFICATION.md](VERIFICATION.md) for integration corrections and [PLAYTEST.md](PLAYTEST.md) for coverage limits.

## Desktop, tablet, and readability

- Use an orderly reading sequence: current phase and goal → relevant state → decision → result. Keep the next primary action close to the outcome it advances.
- Make controls keyboard reachable, visibly focused, and operable with mouse or touch. A stable 44-pixel minimum target is the intended tablet design baseline; verify the rendered result.
- On tablet, reflow panels rather than shrink all art and text. Portrait and landscape review are useful; phone-specific layouts are outside the first slice.
- Give danger, selection, rarity, intention, and sale outcome text/symbol equivalents. Avoid relying on red/green distinctions or portrait expression alone.
- Support reduced motion; keep messages, HP/AP changes, and inventory totals available after transitions. Restoring a save or moving to the next customer should not leave focus on a removed element.
- Use self-contained assets so a private preview remains functional without third-party image or font requests. Show loading/error feedback only when it helps the player act.

## Acceptance evidence and remaining review

The retained implementation frames above cover profession selection, a shop offer, battle intentions and victory. Route and defeat-recovery frames are not part of the committed screenshot selection. Future review should retain those states, record viewport/input, and verify the intended 44-pixel targets and contrast systematically. Keep implementation frames distinct from competitor research and automated viewport results distinct from a human's ability to understand the scene.

Visual delivery is assessed against the actual game, the implementation contract, and the owner's chosen style. The original illustrations and integrated interface have received agent review; that review does not establish enjoyment, broad accessibility or human comprehension.
