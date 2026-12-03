# Bounded technical check — December 3, 2026

This is scripted Chromium inspection of the new concept study, not gameplay, human evidence, physical-device qualification or fluent translation approval. The previous study and playable Small Hours 0.3.1 remain unchanged.

| Check | Observed result |
| --- | --- |
| Six states × English/Japanese/Simplified Chinese × 390/1440 px | 36 cases passed: one current state, matching URL/language, SVG present, nonempty meaning, no page overflow, buttons/select at least 44 × 44 CSS px |
| State 4 enlarged text at 320/390 px, three locales | 6 cases passed with root font increased from 16 to 32 px; no horizontal page overflow. This is text sizing, not browser zoom. |
| Reduced-motion setting in enlarged-text cases | Preference detected; study has no animation/audio and static cues carry the state. |
| Keyboard navigation into both endpoints at 390/1440 px | 4 cases passed: focused Next from 4→5 or Previous from 1→0 becomes disabled; focus transfers to the fully visible state heading. |
| Invalid step/language plus obsolete direction query, ordinary keyboard step, reload | Defaults and normalized query passed; ordinary Next retains focus; reload preserves state. |
| Runtime diagnostics | No console, page or HTTP response errors during this bounded check. |
| Source syntax and scope | `node --check board.js`; old study and runtime compared against source baseline with no changes. |

Six unretouched private captures were produced: English state 4 at 1200 × 1000 and 390 × 1000, each as `#scene` and full page; Japanese state 4 full page at 320/390 px with doubled root text. The desktop/phone pages and both enlarged Japanese pages were visually inspected for contribution labels, reading order and clipping. Exact capture URLs, viewport, element and byte hashes are held in the coordinator's private evidence directory; publication inventories bind copies to the final source commit.

The doubled-text phone pages are necessarily long. No claim is made that page length, reading effort, first-action clarity, cooperation or visual taste has been accepted by people. In particular, the schematic pieces do not illustrate arbitrary text names, and state 5 compresses retesting, agreement and the later keepsake. The study does not add these as runtime controls.

## Remaining review

- Independent integrated-site check after the coordinator copies exact source bytes.
- Compare this identity with the other three games in the public gallery; ask whether the games now feel distinct.
- Human understanding of equal contributions, the successful lantern outcome, and why revision requires a new test.
- Fluent English/Japanese/Simplified Chinese review and real phone/tablet/desktop comfort.
- A separate implementation decision before any game runtime is changed.
