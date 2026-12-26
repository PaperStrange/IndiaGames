# Cold play of three sketches

You are a first-time player of three small games for two people at one keyboard. They are sketches in plain shapes; look and sound are unfinished on purpose. The files stand in `/home/user/IndiaGames/.scratch/cold/`, each a whole game in one HTML file. Play them in this order: `get-off-my-line.html`, `who-put-me-in-reverse.html`, `bless-you.html`.

**What you may use.** The screen alone: the visible texts and their places (the texts of the game and `document.body.innerText`), and the visible objects with their place, size, colour, rotation and movement, read from `window.game`. The three HTML files are the only files of the games that you open, and you open them in the browser. You read no source, no test, no design record, no pitch, no Git history, and no variable of the page that holds the state of the rule. When something can only be learned from such a source, write "the screen does not say". Your knowledge of Playwright and of `window.game` comes from `/home/user/IndiaGames/templates/game-starter/tests/page.mjs`, which belongs to the starter of the team.

**Vision is off.** You open no capture yourself, and you save none.

**How you play.** Chromium through `/opt/node-tools/node_modules/playwright`, 1280 x 720, English, opened by its `file://` address, real key events, both seats: player 1 on W A S D with Space, player 2 on the arrow keys with Enter. Every script is a file under `/home/user/IndiaGames/.scratch/cold/scripts/`, and `TMPDIR` is `/home/user/IndiaGames/.scratch/browser-files`. For play you may write a small program that reads the drawn objects as an eye would and presses the keys; say from which second a program steers, and which plan each seat follows. The two seats try different plans, and in round two they change what round one taught them. When a program needs slower time than a person has, say so.

**For each of the three games, in this order**

1. The opening screen, before any key: what the game is, what to press.
2. **What wins, as you understand it before round one.** One sentence, written down before the first press.
3. Round one, whole, to its end. What each key did and how you noticed; when you understood what wins, in seconds of the round; what you did not understand.
4. **Could both players act?** For each seat: the first second in which its key had an effect that you could see, the longest stretch in which a press did nothing, and whether the screen said why.
5. Round two, whole, started from the result screen. What you did in another way, and whether it changed the result.
6. Both results with their scores, any error of the page or of the console.

**After all three.** Which of the three would you start again, and why, in three sentences or fewer. Say what the order of play may have changed in this answer.

You report what you observed. Fun belongs to people: the answer to the last question is an agent's, it is automated demo QA, and it is labelled so.

**Clock.** 25 minutes for all three. At the limit, report what you have.

**Report**, at most 45 lines, in the order above, with the start and end time (`date -u`). Write it to `/home/user/IndiaGames/.scratch/cold/report.md` as well.
