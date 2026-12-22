# Booth set-up

Draft for rehearsal 3 and the jam's booth. The owner ticks each line at the table. A line that cannot be ticked is told to the lead.

**The table**

- [ ] The screen faces the people who walk past, with space for two players side by side in front of it.
- [ ] Laptop, or laptop with a monitor where the Dream Of a Quantum, the owner's jam site, allows one. Screen size in inches: ______
- [ ] A strip of tape on the floor, two metres from the screen.
- [ ] A loudspeaker with its cable, tried at the volume of the room. Headphones shut out the second player and the watchers.
- [ ] Two gamepads, charged or with cables, each one tried in the game. The keyboard stays free as the second way to play.
- [ ] Chargers for laptop and loudspeaker plugged in, an extension lead, cables taped to the floor.
- [ ] The card with the one sentence and the keys, readable from standing height.

**The laptop**

- [ ] Sleep, screen saver, automatic brightness and automatic updates switched off.
- [ ] Notifications off, other programs closed, the wireless network off once the game is open.
- [ ] The build in a folder on the laptop, with a copy on a USB stick.

**The game**

- [ ] The page comes from a local server. In the folder that holds `index.html`: `python3 -m http.server 8200 --bind 127.0.0.1` (on Windows `py -m http.server 8200 --bind 127.0.0.1`; Python has to be installed). A double click on `index.html` shows no game, because the browser refuses the module script from a file address.
- [ ] The address `http://127.0.0.1:8200/?lang=en` is open, with `ja` or `zh-Hans` in place of `en` for the room's language.
- [ ] The browser is in full screen: F11 on Windows and Linux, Control + Command + F on a Mac. Its zoom stands at 100%.
- [ ] One full round played by the owner, with sound, and started again.

**Between two visitors**

1. Load the page again: F5, or Command + R on a Mac. The game is back at its title screen, in the language of the address, with the sound no longer muted.
2. Check that the browser is still in full screen and the volume is where it was.
3. Put the gamepads back on the table, the card upright.
4. Take a new sheet ([`gates-5-and-6.md`](gates-5-and-6.md)).

**The card on the table**

| Line | Text |
|---|---|
| Title | |
| The one sentence | |
| Player 1 presses | |
| Player 2 presses | |

At a mock booth that tests gate 6, the card shows the title and the sentence only, and the game itself teaches the keys.
