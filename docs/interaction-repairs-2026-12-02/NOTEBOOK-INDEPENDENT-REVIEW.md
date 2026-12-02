# Independent Notebook 0.2.1 review

**Approved for development publication** at runtime `1e5bfc24a625e2ae71ae1c1a43c72f053577739c`, with documentation/test evidence at `a7382336eb6f749268a71b065e4cf30f0190dbe0`. No blocking findings. Reviewed against `18b4ab092988029582044e79473eeeac724a78e2`; the later evidence commit changes no game/workflow files.

The implementation restores an equivalent surviving ID/action/folio target after rerender; disabled or removed controls use an available canvas/gallery target. Gallery and navigation buttons sharing page numbers are distinguished. Keyboard navigation reveals its new focus; pointer changes preserve scroll. The patch preserves geometry, story rules, save key and the separate original product. Version/copy/export command updates consistently identify 0.2.1; workflow changes only update its development mount/version.

Independent review requested explicit viewport checks for new keyboard targets and protected-save fallback. Those were addressed. The author retained the first visibility-check failure: the correctly focused canvas was -0.125 CSS pixels beyond an edge; the final test allows one CSS pixel rounding, with actual diagnostic geometry preserved.

An independent native-keyboard probe failed at Eraser focus on the immutable 0.2.0 build. On 0.2.1 it passed three full journeys at a 390×844 browser viewport, one per language, covering Eraser and next Tab, Save/Motion toggles, last Undo, all three folio solutions, Next canvas focus, Finish heading and gallery-thumbnail return. It used native keyboard events with no garden-state injection, verified focus intersects the viewport, and observed zero page errors. The Simplified Chinese returned-folio capture was visually inspected. Known solution routes do not establish unaided discovery or fluent understanding.

An independent isolated compile matched all ten export files (1101108 bytes; inventory `69c231eca8241443af7afa838a375369614b6e6a60fa9810cf68671910a5f58d`). Seventeen compiled input files matched the immutable runtime commit. The independent exercised snapshot, clean export, authored 23-case/332-assertion browser report and independent report share exactly those file hashes. Build input fingerprint: `f3fe8cb5d11ee0df34b8be873db60e92c72e5c6a1a7b829bdfe5f388cd37418e`.

No public-browser publication, physical devices, fluent language approval, screen-reader support, enjoyment or official release approval is established. These remain development engineering results.
