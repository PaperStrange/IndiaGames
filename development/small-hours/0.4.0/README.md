# Small Hours · development 0.4.0

A cooperative browser toy for two people sharing one screen. A brings a real or imagined object. B adds another and moves it around A's object to give the pair an impossible job. Test three arrangements, revise either contribution, then agree on an invention. Act it out together and keep a card recording both objects, the chosen arrangement, its consequence and one optional memory from each person.

The pocket museum, impossible postcard and pocket weather remain separate authored scenes. Each has three visible outcomes. Private choices and predictions remain an optional extra after assembly. This is local pass-and-play: there is no remote room, account, AI partner, camera or upload, and the one runtime library, Tone.js for sound, ships in this folder.

**Development experiment, not an approved release.** Solo rehearsal offers the complete interaction and labels its card honestly. One operator can enact both roles; completing that route does not prove shared enjoyment or a contribution from two real people. English, Japanese and Simplified Chinese are included. Japanese/Chinese copy is an editorial draft awaiting fluent review. Physical desktop/phone/tablet and human-pair qualification remain open.

## Play and revise

1. Choose a language before starting; choose pair play or solo rehearsal.
2. Choose a scene. A names an object or explicitly uses an imagined example. Pass the screen to B, who adds a second object.
3. Drag B's piece onto a marked position, or tap a position. Keyboard: focus B's piece; Up/Left selects the upper position, Right the side, Down the lower position. The keyboard and pointer use the same rules.
4. Test the invention. A visible route and scene reaction show the selected consequence. Try another position or edit either object. A change needs a fresh test before agreement.
5. Agree together, make the small offscreen moment, and add optional memory details. Revising the final invention preserves both memory lines.
6. Download the SVG only if both want a copy. Reload or End & forget clears this tab.

## Data and access

Objects are intentionally shared with the other role; private predictions and private memory turns are hidden until their reveal. Handoff curtains are courtesy screens, not a security boundary. Answers, objects and writing stay in tab memory. Only the language preference (`small-hours.locale.v1`) and the sound choice (`small-hours.sound.v1`, `on` or `muted`) enter local storage.

## Sound

Each player action and consequence makes a quiet synthesized sound for both players; every one keeps its visual equivalent, and rules and timing do not depend on sound. The header's sound button on every screen mutes all of it, and the choice is kept across a reload. Tone.js loads only at the first sound, inside the first press, so nothing plays before a user gesture and nothing loads while muted. `sounds.js` holds the table of sounds: per event, what it should sound like and what to listen for. The sounds are untested by ear; the owner judges them.

Third-party file: `Tone.js` is the unchanged UMD build `build/Tone.js` of the npm package `tone@15.1.22` (https://github.com/Tonejs/Tone.js), SHA-256 `e290952fa43d9a7a780182a83c6fccf44d79cb7ae2cba102ef1f2b9d98124e22`, package tarball SHA-256 `86dec0a9521dd69a59e7b824a83b132afd1ef8284bda1e7799449ab9d84d9f62`. MIT License, Copyright (c) 2014-2020 Yotam Mann; `Tone.js.LICENSE.txt` is the package's own licence notice for the build, shipped beside it. The MIT permission notice:

> Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

Downloads contain shared objects, agreement and memory details, never private predictions.

Object names allow 40 grapheme clusters; memory lines allow 120. Active IME composition is never truncated or submitted. Committed text uses `Intl.Segmenter` with a conservative fallback. SVG text is escaped, wraps and grows with content. XML-invalid clipboard characters are omitted only when serializing the download; ordinary Unicode writing remains intact. Fonts use installed CJK families; no network font ships. Browser checks cannot establish actual OS IME behavior, physical touch, font coverage, translation tone, native file opening or enjoyment.

## Run the source

From the repository root:

```sh
python3 -m http.server 8111 --bind 127.0.0.1 --directory memorable-moments-game/play
```

Open `http://127.0.0.1:8111/`. Use HTTP(S), not `file://`. A static host must serve all fifteen files from the public `play/` directory together; nested mounting is supported. Do not serve private study records.

From `memorable-moments-game/`:

```sh
npm test
PLAY_URL=http://127.0.0.1:8111/ EVIDENCE_DIR=/new/external/directory PLAYWRIGHT_PATH=/path/to/playwright npm run test:workshop
```

The browser suites need an installed Playwright and Chromium, neither of which ships to players. Each evidence directory must be new. `test:browser` checks optional prediction/privacy routes; `test:locales` checks all languages, writing, composition and actual SVG delivery/reopening; `test:xml` checks actual downloads with synthetic XML-invalid clipboard input. `verify:development -- --repo PATH --commit FULL_SHA --output NEW_EXTERNAL_DIRECTORY` builds two immutable exports and exercises root and nested mounts, workshop, language, privacy, XML export and timer checks. It pins committed blobs, not a dirty checkout.

The fifteen-file public export is separate from the frozen human-study ZIP. See the [redesign and honest progress record](https://github.com/PaperStrange/IndiaGames/blob/memorable-moments-game/docs/gamejam/redesign-2026-12-02/README.md), [existing frozen-baseline guide](https://github.com/PaperStrange/IndiaGames/blob/memorable-moments-game/docs/gamejam/readiness-2026-11-05/FACILITATOR-SETUP.md), and [module ownership](https://github.com/PaperStrange/IndiaGames/blob/memorable-moments-game/memorable-moments-game/docs/COLLABORATION.md). Earlier baselines and research records are unchanged.
