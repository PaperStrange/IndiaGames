1. **The feeling is payback.** It comes within the first 3 seconds of the clock in 9 of 10 rounds of the model, at the moment when the one who runs steps on a picture and turns round. A watcher sees it by one sign: the words "RUN!" and "CATCH!" over the two animals change places, and the wide slab and the thin slab change sides.
2. **The best plan is to guard the picture that the other one needs, and it is beaten by "just run and eat cheese"**, 54 : 42 in 600 rounds of the model, a lead of 12 points. "Just run and eat" is beaten by "step on every picture and hunt", 60 : 37, and that one by the guard, 70 : 25. The tables stand in [`BALANCE.md`](BALANCE.md).
3. **Three numbers may be changed while guests are there.** Each is one line of `SECOND_VERSIONS` in `src/tuning.js`, the address switch `?change=<name>` turns it on, and `BALANCE.md` holds its table: `tired-paws` (the pounce rests for 2.2 seconds), `slow-hunter` (the hunter runs at 340), `cheese-heap` (six pieces of cheese, each back after 6 seconds).

# Now YOU Run!

A chase for two people at one keyboard. The written design comes from the shared direction of the genre demos (`docs/genre-demos-2026-12-29/BRIEFS.md` on branch `checkpoint/genre-demos-direction-2026-12-29`). Every sentence here on how something is felt or understood is a hypothesis until people have played.

## Brief

- Who plays: two people at one device, with keys alone. A tap starts, pauses and restarts.
- The verb: run, and pounce.
- The distinctive experience: the one who hunts you is one step on a picture away from being hunted by you.
- The rule in one sentence: the elephant fears the mouse, the mouse fears the cat and the cat fears the elephant. Step on a picture to become that animal, and catch the one who fears you.
- The goal line, on the screen in every round: a catch gives 3, a piece of cheese gives 1, most points win.
- The strength that visitors should remember: open, named by the owner.

## The rules in numbers

All values stand in `src/tuning.js`.

- A round lasts at most 60 seconds: 2 seconds for its name, then 57 seconds of clock and the pause after it.
- **The mouse catches the elephant, the cat catches the mouse, the elephant catches the cat.** Two equal animals pass each other.
- **Only the one who runs eats.** The hunter cannot eat. When both are the same animal, nobody hunts and both eat.
- Two cats, one elephant and one mouse lie on the floor as pictures, mirrored left and right, so both seats are equal: 51 : 46 between equal plans in 600 rounds of the model.
- A catch gives 3. The animals stand still for 0.5 seconds, both go home, and the one who was caught hunts next with a new pair of animals chosen by chance.
- A pounce is a leap of 145 world pixels in 0.16 seconds, and the key rests for 1.6 seconds.

## A sitting of many rounds

- Every third round is "Cheese Party": more cheese that comes back sooner. "Just run and eat" leads every listed plan in it, so the best plan of the rounds before it leads no longer.
- The result screen and the title count the rounds that each side has won, and the ties. The count lives until the page closes, N starts it from 0, and T goes to the title.
- The one who lost hunts first in the next round, and the result screen says so. In the 2 seconds before the next round can start, the pounce key of the loser makes the loser's animal hop.
- One person can play against the computer, which follows the plan "step on every picture and hunt" and sees the other animal 0.3 seconds late. This seat passes no gate of an entry.

## Who hunts, seen at every moment

1. A word over each animal: "CATCH!" over the hunter, "RUN!" over the one who runs, "EAT!" over both when nobody hunts.
2. The slab behind the hunter is wide, and the slab behind the one who runs is thin.
3. The picture that turns the chase round carries a ring.

## What the screen teaches

- The opening of a usual round asks "Who runs from whom?" and answers it in one line, which also stands on the pause screen.
- The line at the bottom fits the role of its player. The one who runs reads "step on the ring and hunt", the hunter reads "run into the other one". Each line leaves once its player has done it, and the pounce comes last.
- A hunter who runs over the picture with the ring becomes the one who is hunted. This is a rule of the game: the hunter has to go round it, and a plan that does so wins more rounds.
- The round pauses when the window loses the keyboard. On the result screen a hand that presses all the time stays there, and the next round starts with a press after half a second of rest.

## The two quiet spots

- **Two people who only run and eat** still meet 6.7 catches in a round, because a catch makes the caught one the hunter.
- **Two people who both make peace** by stepping on the same picture get 0.7 catches in a round. This plan loses 1 : 99 to "just run and eat", and it stays in the game under this name.

## Scope

- Must: the chase, its sound and the sign of who hunts; start, pause, end, restart.
- Should: the changed round in round three, the count board across the sitting.
- Could: a seat for the computer on the title.
- Cut first: the seat for the computer.
