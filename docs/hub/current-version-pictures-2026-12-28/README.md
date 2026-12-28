# Captures of the current versions · December 28, 2026

Four pictures for the dashboard, one for each game, made from the published development versions Small Hours 0.4.0, Keeper's Frame (Vivid) 0.4.0, The Thirteenth Bell 0.5.0 and Tom's Notebook 0.3.1. Each shows the first screen on which the world of the game is visible. The owner agreed on 28 December 2026 to show captures of the current versions on the dashboard.

Evidence class: automated demo QA. The captures show that each version opens and draws its first world in Chromium on this day. They are no human session and no evidence from a physical device.

| Picture | Address on the site | Browser window | Steps |
|---|---|---|---|
| [`small-hours-opening-0-4-0.png`](small-hours-opening-0-4-0.png) | `/IndiaGames/development/small-hours/0.4.0/` | 744 × 900 | Dashboard, play link, scroll to the opening picture |
| [`vivid-iona-opening-0-4-0.png`](vivid-iona-opening-0-4-0.png) | `/IndiaGames/development/keepers-frame/0.4.0/` | 1440 × 900 | Dashboard, play link, first story card "A Place for the Promise", scroll to the harbour |
| [`bell-town-0-5-0.png`](bell-town-0-5-0.png) | `/IndiaGames/development/thirteenth-bell/0.5.0/?mode=contrast` | 1200 × 900 | Dashboard, play link, "Begin Contrast run", scroll to the town |
| [`toms-notebook-opening-0-3-1.png`](toms-notebook-opening-0-3-1.png) | `/IndiaGames/development/toms-notebook/0.3.1/` | 1440 × 1080 | Dashboard, play link |

**How each picture was made.** The files of `main` at commit `71397a75b6c76d7557166d4a92776f45b88e61da` were served from a local server under `/IndiaGames/`. Playwright opened the dashboard in English, clicked the play link of the game, used the start control of the game where the table names one, and scrolled with the mouse wheel. The picture is a screenshot of one region of that window at one image pixel for each CSS pixel. The region has the world of the game in its middle, holds all of it and cuts no text. No game state was set from outside, and the files are the unchanged output of the browser.

[`captures.json`](captures.json) holds for each picture the time, the address, the window, the region, the source commit and the build hash of the version, the size, the SHA-256 hash, the texts inside the region, the accessibility tree and the measurements.

**Checks.** Each file has the size of its region, holds between 629 and 1548 colours, and varies in brightness in all four quarters, so no picture is blank. The main colours are those of the [look that the owner picked](../../polish-sprint-2026-12-16/LOOK.md) for each game. No page reported an error, and no page asked for an address outside the site. Four runs gave the same bytes. On 28 December 2026 no person had looked at the pictures; whether they show the games well is for the owner's eye.

**The words for the pictures.** The captions and alternative texts in [`hub-presentation.json`](../../../data/hub-presentation.json) come from the texts and the accessibility tree of the page at the moment of the capture, and the places and shapes come from the drawing in the program code. In Small Hours 0.4.0 the accessibility label of the opening picture names a table, a window and two cups, while the drawing in `views.js` holds an amber screen, a visitor and two object puppets. The alternative text of that capture follows the drawing.
