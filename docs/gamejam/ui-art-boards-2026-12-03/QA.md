# Local technical verification — December 3, 2026

The authored design study passed a local HTTP Chromium sweep using the installed Playwright module. This is scripted navigation through concept states, not game play, actual partner observations, fluent reading or physical-device evidence.

- 144 state combinations: widths 320, 390, 768 and 1440 CSS pixels × English/Japanese/Simplified Chinese × both directions × six states. Current-state markers, document language, selected direction, query state, scene presence, horizontal overflow and 44-pixel button/select target dimensions checked.
- Six additional 320px cases: root font changed from 16px to 32px, with reduced-motion preference, for both directions and all three locales. No page-level horizontal overflow. This is explicit text enlargement, not an actual browser-zoom or physical-phone claim.
- Direction changes retain the state and locale; language changes retain the state. Next/previous boundaries and native keyboard operation checked. Invalid direction/state/language query values return to A / 0 / English.
- No page or console errors during the final sweep. JavaScript syntax check passed. No runtime source or existing 0.3.1 export changed.
- The first enlargement run found overflow in language controls, direction buttons, contribution labels and navigation. Wrapping and narrow-layout flow were corrected, then the complete sweep was repeated. A subsequent visual check corrected cabinet-card spacing and circular direction markers, followed by another passing sweep.

Desktop A/B and enlarged Japanese captures were inspected. Larger text produces a long page; fitting inside the viewport does not establish reading comfort or attractive composition on a real device. All art is editable authored CSS/SVG, and both directions present the same fixed scene meanings. The first lantern test succeeds; the later bridge is a voluntary revision that requires another test, not a fabricated failure.

The four critical-path files total **38,299 bytes** before transfer compression. `ASSETS.json` records their exact hashes and resource origins. This is a conservative HTML/CSS/JS/favicon total, not a measured public-load, decode, GPU or thermal result. No external asset request or font download is required.

Independent review, complete exported-study checks and public publication identity belong to the coordinator's delivery record. Human selection, real-pair experience, fluent translations, actual devices and any later game implementation remain pending.
