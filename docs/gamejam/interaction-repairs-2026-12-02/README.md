# Notebook 0.2.1 — keyboard continuity

**Prepared and locally verified; independent review and publication are pending.** This repair addresses directly observed keyboard input failures. It does not select a new game mechanic or qualify an official release.

## Before and after

| Action | 0.2.0 observation | 0.2.1 verified behavior |
| --- | --- | --- |
| Tab to Eraser, then Enter | Tool selected, but focus fell to BODY; next Tab restarted at the brand link | Eraser keeps focus; next Tab follows the local toolbar order |
| Toggle Save or Reduce motion with Space | Updated preference, then focus fell to BODY | Updated checkbox retains focus and state |
| Undo the last mark | Replacement button becomes disabled | Focus moves to the editable page |
| Turn a folio, finish, revisit and return | Removed controls did not establish a next focus target | Canvas or gallery heading receives focus; keyboard navigation brings the target into view |
| Newer protected save encountered while toggling Save | Save protection remains required | Disabled Save uses the available canvas fallback; the newer save remains byte-unchanged |

The [plan](PLAN.md) was committed before runtime changes. [Matched before/after observations](focus-before-after.json) cover all nine locale/viewport combinations using keyboard input. New focus targets distinguish the gallery buttons from the navigation buttons with the same page number. Pointer changes retain their scroll position. Geometry, story rules, existing save key and original notebook product are unchanged; catalog differences are version labels only.

## Exact local delivery

| Identity or check | Result |
| --- | --- |
| Runtime source | `1e5bfc24a625e2ae71ae1c1a43c72f053577739c` |
| Game / story | `0.2.1` / `margin-garden` version `1` |
| Build input SHA256 | `f3fe8cb5d11ee0df34b8be873db60e92c72e5c6a1a7b829bdfe5f388cd37418e` |
| Export inventory SHA256 | `69c231eca8241443af7afa838a375369614b6e6a60fa9810cf68671910a5f58d` |
| Geometry, catalog and persistence tests | 7 passed |
| Export guards and determinism tests | 6 passed |
| Authored browser matrix | 23 cases / 332 assertions passed; no page/console errors or external runtime requests |
| Compiled / checked / exported bytes | All 10 files match; export reports clean game source |

[Browser report](browser-report.json) · [Export manifest](development-manifest.json) · [Verification summary](verification.json).

The matrix retains nine localized pointer/touch journeys, adds nine native-keyboard tool/preference cases, expands all-folio keyboard/navigation checks to all three viewport sizes, and retains Tab-commit plus protected/legacy-save checks. Use the owning `game/README.md` commands and a new private output directory. `--locale`/`--viewport` filter the nine-case matrices; additional keyboard and persistence cases remain included.

First check failures were retained. Default sandbox nested Git reads returned `spawnSync git EPERM`; the same six exporter checks passed under the permitted environment capability without weakening guards. A new visibility assertion initially rejected a correctly focused canvas at `top=-0.125` CSS pixels. A separate diagnostic preserved disabled state, active element, focus-visible, viewport and scroll position; the check now allows one CSS pixel of boundary rounding. The complete matrix then passed. These are environment/assertion diagnostics, not concealed game fixes.

## Representative keyboard focus captures

| Desktop | Phone viewport | Tablet viewport |
| --- | --- | --- |
| [Gallery focus](evidence/desktop-keyboard-gallery-focus.png) | [Gallery focus](evidence/phone-keyboard-gallery-focus.png) | [Gallery focus](evidence/tablet-keyboard-gallery-focus.png) |

Browser emulation does not establish physical-device accessibility, screen-reader behavior, fluent translation or human enjoyment. English, Japanese and Simplified Chinese remain draft translations. Keep 0.2.0 and 0.1.0 public bytes as comparison artifacts. The default-main dashboard must independently publish and verify 0.2.1 before its link is described as live. New gameplay selection, current-build human observations and official release approval remain open.
