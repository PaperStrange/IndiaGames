# Bell 0.3.1 development — keep the keyboard journey visible

Original's action receipt disabled the currently focused choice; continuing hid the focused Continue button. In all three languages, a keyboard-only route could therefore lose its visible point of interaction even though the game advanced correctly. Contrast already restored a meaningful target.

The bounded repair focuses the completed Original result text after its final wording is applied, including mastered-scene skipping, and returns focus to the district just visited after an ordinary phase advance. Existing midnight, ending and restart targets remain. The story, costs, modes, saved clues and all action meanings are unchanged. Version labels advance to 0.3.1; earlier public versions remain comparison builds.

[Plan committed before code](PLAN.md) · [Issue 29–31 applicability](ISSUE-APPLICABILITY.md)

## Evidence

| Check | Result | Record |
| --- | --- | --- |
| Before repair | Original lost visible meaningful focus in en/ja/zh-Hans; Contrast retained it | [Native Tab/Enter baseline](evidence/keyboard-before.json) |
| Targeted keyboard regression | 6 mode × locale journeys passed, 309 native-control activations; normal receipts/returns, learned skip, anchoring, early catastrophe, third-loop end and restart | [After repair](evidence/keyboard-after.json) |
| Existing Square journeys | 17 scenarios passed; draft/cancel, normal/borrowed/interrupted route, ending/restart, keyboard, touch/text reflow and portable export | [Square report](evidence/square-journey.json) |
| Existing localized journeys | All 3 locale groups passed, including both modes' full ending/restart, locale switch, denied storage, rotation and text-size proxies | [Locale report](evidence/locale-journeys.json) |
| Rules/build | All 5 Node test files passed; 13 Python inventory contracts passed; static checks and two isolated identical builds passed | [Build inventory](evidence/build-inventory.json) |

Reports identify exact file hashes. Their `source`/`source_commit` fields identify the plan commit that was HEAD during the uncommitted repair; the captured source/build hashes identify the tested implementation. Independent review binds these hashes to the eventual source commit. Paths to private captures and logs are diagnostic references, not promised repository files.

Portable entry: 309011 bytes, SHA256 `2dd6fcea2878dec1115527efa0387676c4d52e4230d48189816e0416b479b369`. Locale catalog: 269 bytes, SHA256 `577e3e0827c16557aa0fdf93101b33013fc973d992f94692853d0a28e25fbbda`. Publication and independent review are recorded by the coordinator; these local results alone do not establish deployment.

## Reproduce

From this source branch, using installed Playwright and Chromium:

```sh
node --test tests/*.test.cjs
node build.mjs
python3 tests/check_static.py
python3 -B -m unittest discover -s tests -p 'test_reproducible.py' -v
PLAYWRIGHT_MODULE=/path/to/playwright node tests/keyboard-journey.cjs
PLAYWRIGHT_MODULE=/path/to/playwright node tests/square-journey.cjs
PLAYWRIGHT_MODULE=/path/to/playwright node tests/localized-journey.cjs
```

The keyboard suite starts and closes its own HTTP server and browser. `CHROME_BIN` selects Chromium and `BELL_KEYBOARD_EVIDENCE` selects a new report directory. `BELL_URL` can instead point to a served portable export. Only native Tab/Enter activate controls; no state or focus is injected.

## Limits and retained failures

These are scripted agent checks, using Chromium 151 and emulated sizes/inputs. They do not establish fresh-player comprehension, screen-reader compatibility, fluent translation approval, physical-device behavior or enjoyment. The next substantial gameplay choice remains TBD; fresh human observations and all official release gates remain pending.

Two early new-test fixture errors were retained privately: a broad `data-place` selector also matched the hidden skip control, and the first early-catastrophe fixture mistakenly chose a one-Fracture action. The final fixture uses `.place` and the existing two-Fracture Glassworks action. Both original failures are distinct from the reproduced production focus defect. The existing frozen historical comparison's optional Google Fonts certificate failure remains declared in its Square report; current source and portable export are self-contained.
