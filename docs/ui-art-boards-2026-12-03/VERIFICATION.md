# Visual state-board verification · December 3, 2026

This milestone publishes **scripted design studies**, not new playable game versions or human findings. Two visual directions cover each game; Vivid includes both Iona and Mara. The five scenarios contain 60 authored direction/state combinations, each available in three draft locales. Navigation selects a composition, story, language and state; it does not simulate gameplay or save progress.

## Source and publication identity

| Study | Reviewed source commit | Files copied exactly | Total source bytes |
| --- | --- | ---: | ---: |
| small-hours | `2bee2304d27bad0daeb80bcb86582ad7ebbfdcfa` | 7 | 51,512 |
| keepers-frame | `04980b79d400add08ba74c718bf700bbe46f39c9` | 5 | 63,517 |
| thirteenth-bell | `8cfde431c74ab8882336f80e915f5883c52a5360` | 5 | 60,605 |
| toms-notebook | `1eb5c6a7e2fd9a7973983b8addd1bcea4682c961` | 5 | 57,165 |

The [catalog](catalog.json) pins every copied file's SHA-256, source directory, commit and complete inventory hash. [Capture provenance](captures.json) identifies the eight direct scene-element screenshots used by the gallery. They are concept captures, with no image retouching, not gameplay recordings. The [gallery resource record](gallery-assets.json) separately identifies its original interface and inherited favicon. Each source study carries its own ASSETS.json with origin, rights boundaries, system-font treatment and editable CSS/SVG groups. No new external art, font or dependency was acquired.

## Technical evidence

[Independent study QA](checks.json) passes against all four exact final source heads in Chromium 151.0.7922.173:

| Check | Coverage / result |
| --- | --- |
| Layout and state | **720/720**: 320/390/768/1440 CSS px × three locales × two directions × six states, including both Vivid stories |
| Root-path journeys | 30 direction/locale/story groups visit all six states forward/back and reload |
| Query handling | 22 cases; invalid/default/shareable values |
| Keyboard | 10 control groups plus **40 visible-focus boundary cases** at 390/1440px, English, all stories/directions, both endpoints |
| 200% text | **60 targeted step-4 cases** at 320/390px, all locales/stories/directions; computed HTML fonts and numeric line heights doubled |
| Reduced motion | 10 static-content cases at 390px; same state information |
| Browser errors | Zero console or request errors in final sweeps |

These are CSS viewport and scripted checks, not physical-device, fluent-language or assistive-technology certification. The enlarged-text subset must not be described as all states at 200%. Raw drivers, unsuccessful drafts, logs and diagnostic screenshots stay outside Git and are preserved in the coordinator's restart backup. [Gallery integration checks](gallery-checks.json) pass at both root and project mounts across the four widths: eight groups, 64 image/aspect-ratio checks, 64 actual study-link journeys, 96 visible-focus checks and eight keyboard Enter journeys, with no console errors or server 404s. The four current playable links remain separate from concept links. All 32 checked input files stayed unchanged during the final run.

The existing hub browser suite passes four viewport/mount groups, eight additional scenarios and seven static checks against the final source manifest. Independent file/provenance review confirms all 22 copied study files and eight direct capture PNGs; the 90 preexisting development files and their file set remain unchanged. Local link/task checks verify prospective Pages destinations, pinned GitHub source objects, the prior 114 task records, four active UI cards and authored/generated task parity. The existing release gate reports zero official releases and still requires human review.

Independent design review checked the examples against unchanged source rules. Corrections made during review include Bell's future crowd in a current-state diagram, Notebook's offset prior-contact trace, enlarged-text overflow, Vivid and Small Hours losing keyboard focus at navigation boundaries, Notebook focusing an offscreen heading and leaking an unfocused Japanese skip link over the header at doubled text, and Bell's selected-state focus visibility, and Vivid's implicit missing favicon request when opened from the integrated gallery. A separate Notebook documentation clarification names the already implemented reference-state mapping; that clarification was not a gameplay or rendering fix. Unsuccessful drafts and diagnostics remain separate from final passing results.

## Unchanged boundaries

- Main baseline: `90fe179418e7d9eab248636f3b18cb556b3741af`. Each game branch adds only `docs/gamejam/ui-art-boards-2026-12-03/`; existing runtime sources and published development/candidate exports are unchanged.
- Playable versions remain Small Hours/Vivid/Bell **0.3.1**, Notebook **0.2.1**. Bell Original and all earlier versions remain available.
- The earlier 114 task records are unchanged. SH-31/KF-38/TB-30/TN-19 are **active**, with no completion evidence; the board remains **74/118 done**. Composition is delivered; larger direction selection and runtime implementation remain open.
- No new human results, fluent-language approval, physical-device qualification or official release. English, Japanese and Simplified Chinese remain required for an eventual release, with real desktop/phone/tablet evidence and independent human approval through master. November 20 has passed; no replacement date is promised.
- Issues [#26](https://github.com/PaperStrange/IndiaGames/issues/26) and [#27](https://github.com/PaperStrange/IndiaGames/issues/27) remain open. The gallery's natural-ratio captures and HTML labels do not establish that existing dashboard loading/readability concerns are solved.

## Hosting evidence

At the source-commit stage, public deployment is pending. The merge PR's publication comment records the exact main commit, Pages build, normal-TLS response bytes/hashes/MIME and route checks after deployment; local browser results alone must not be described as a public pass. Public Chromium HTTPS previously encounters this environment's certificate error; no certificate bypass is used. Local Chromium checks and separate normal-TLS public response verification provide different evidence.

For a source inspection, serve the repository through static HTTP and open `design-studies/ui-art-2026-12-03/`. Compare A/B at the same state, try all three language selectors, both Vivid stories, navigation boundaries and keyboard focus. Read the [review guide](REVIEW-GUIDE.md) before showing a fresh player the sequence: exposure teaches the answer and cannot count as unaided first play.
