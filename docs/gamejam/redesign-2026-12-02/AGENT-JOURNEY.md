# Margin Garden · engineering play and repair record

**Agent-operated, authored verification routes; not an uncoached human session.** Final browser run: December 2, 2026, 05:09:07–05:11:21 UTC; Chromium `151.0.7922.173`, Node `24.19.0`. Desktop 1440×1050, phone profile 390×844 and tablet profile 820×1180. Phone/tablet cases used native Chromium browser touch events with actual 40 ms spacing between move samples and native first-tap controls immediately after release. No post-release wait or tap retry was used. These are not physical devices. Reduced motion was enabled in the authored matrix.

Final build input SHA256: `3cf4fb7dd5b9da0d8a96a454208c8d7d2813216b7586b7f9413ff1aa9b39f5c0`. The [machine report](browser-report.json) records all build-file hashes. Final source commit: `28768ca864b07967871ad5a78a3633e92778e5d9`. Canonical export inventory: `546ca7e382396f68b9da6b09fc05e62fa932be7679f3badcd71659099b01ab7a`. The main dashboard must verify these exact bytes. The earlier `aef2538` export has identical runtime files but precedes the final test-driver commit.

| Stage | Actual authored input | Observed consequence and recovery | Design criticism |
|---|---|---|---|
| Entry | Read first action; release water with a blank page | Dry result explained connecting the drop to seed | This checks explicit instructions, not spontaneous motivation |
| First route | Draw directly through blot | Visible trail reached the blot; spill result prevented next-page progress | A correct path is easy to infer after explanation; fresh players may still miss the blot rule |
| Revision | Erase the connected line, draw an upper route around blot | Water followed the new connected path; seed became a green plant | Broad strokes were reliable in browser profiles; real finger occlusion and precision remain open |
| Changed intention | Draw three sides around two shoots | Ash reached a shoot through the opening | This demonstrates a different spatial rule, not that the puzzle is interesting |
| Shelter repair | Close the boundary; erase a top gap; draw over gap | Protected → exposed → protected; amber leak path made the opening inspectable | The grid is discrete; unusual player drawings still need observation |
| Constructive erasure | Erase only first wall, then second | First cut still blocked moth; second opened a route to the garden | A two-cut authored solution is small; freeform expressiveness beyond the route is unproven |
| Damage | Erase part of round seed bank | Bank failure, integrity below 85%, missing cells highlighted | Numeric bank rule is explicit but may feel arbitrary; record human objections |
| Recovery | Undo last erasure | Previous bank restored; moth could cross again | Repair and undo permit experimentation without consuming lives |
| Keepsake | Finish and inspect gallery | Three actual ordered-mark folios, including erased regions, were retained | A retained artifact is not evidence of attachment or next-day return |
| Return | Opt in to save; reload; switch locale | Current folio and marks survived; locale change did not rewrite them | One immediate reload is not a longitudinal return |

Final verification: **7 geometry/save/catalog tests, 6 export tests, 12 browser cases and 201 browser assertions passed**. Browser cases cover the nine locale/viewport combinations, one complete three-folio keyboard journey, a keyboard Tab-commit regression, and future-save/old-save isolation. No page/console errors or external runtime requests were recorded by the matrix. The source supports pointer capture/cancel, reduced motion and pressure appearance; hardware stylus behavior and assistive-technology usability are not qualified by this report.

Independent read-only review additionally exercised native touch cancellation (partial mark committed once, Undo worked), denied save on keyboard blur (ink remained in memory; saving disabled with a notice), and focus-preserving Tab completion. Review found and prompted repairs to stale keyboard UI, missing single-point gallery marks, misleading stroke-cap text and a stale CI export version. Independent QA passed all 12 separate cases and verified byte-identical final source/export provenance; see [the report and captures](evidence/README.md). Hosted checks remain the main publication task.

## Failures and limits retained

- The first export command failed because the Cloud sandbox disallowed nested `git` child-process execution (`spawnSync git EPERM`). Rerunning with the required execution/network permission passed all six export checks; no exporter guard was removed.
- First browser round: 11 cases / 198 assertions passed, but a rebuild overlapped that diagnostic run. It remains private as `qa-first`; it does not certify a single immutable build. Final `qa-final` held source/build bytes fixed.
- A source migration initially attempted a build before moving its content import. That failed as expected, was corrected, and the TypeScript/build checks then passed. No failed artifact was exported.
- A native-control regression initially failed the first Test tap after an instant synthetic touch stroke. Keeping the canvas stable and removing pointerdown cancellation did not establish a fix. A separate static page with no game handlers reproduced the failure. A physically paced gesture (40 ms between move samples, ordinary timestamps, no post-release wait/retry) passed the static control and the complete Notebook matrix. Backdated timestamp variants were diagnostic only. The final permanent driver uses chronological paced movement; the canvas-stability change stands independently and is not claimed as the cause fix.
- Human comprehension, motivation, enjoyment, pair comparison, market demand and retention are unmeasured. Draft-language checks ensure coverage only. Physical phone/tablet/desktop review, fluent reading and the unchanged human release gates remain open.

Next human work is in [the handoff](HUMAN-HANDOFF.md). Observe unexpected actions and contrary interpretations before expanding these three exploratory folios.
