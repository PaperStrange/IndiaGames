# Tables of the model

Made by `node model/tables.mjs 400`, 400 rounds a cell. Each number is the share of rounds that the cat wins. All players are bots.

## plain

{}

| Cat wins, % | followCat | tidyUp | holdMiddle | oneKey | beginner | Mean over three butlers |
|---|---|---|---|---|---|---|
| strikeFar | 15 | 68 | 80 | 100 | 91 | 54 |
| rockAll | 93 | 23 | 36 | 100 | 63 | 50 |
| baitThenStrike | 62 | 20 | 32 | 100 | 56 | 38 |
| oneKey | 0 | 0 | 0 | 0 | 0 | 0 |
| beginner | 2 | 14 | 13 | 100 | 48 | 9 |
| Mean over three cats | 57 | 37 | 49 | 100 | 70 | 47.5 |

- Best cat: strikeFar; answer followCat, the butler wins 85.3%.
- Best butler: tidyUp; answer strikeFar, the cat wins 68.0%.
- Two beginners: the cat wins 48.0%.
- A break or a save by second 10: 100.0%, lowest pair 100.0%; beginners 99.3%.
- 10 seconds before the end: 73.9% have no winner yet; 38.3% are open (the cat is within 3 breaks of the goal), and from there the cat wins 56%.
- At least three things stand or rock on the shelf during 99.9% of the time.
- Broken 7.9, saved 10.3, length 51 s; mean broken by pair: strikeFar/followCat 4.5, baitThenStrike/holdMiddle 8.3, strikeFar/tidyUp 9.3, rockAll/followCat 9.9, strikeFar/holdMiddle 9.7, rockAll/tidyUp 5.0, baitThenStrike/followCat 9.1, rockAll/holdMiddle 7.7, baitThenStrike/tidyUp 7.8.

## cushions

{"cushionSlots":[0,5],"goalBroken":7}

| Cat wins, % | followCat | tidyUp | holdMiddle | oneKey | beginner | Mean over three butlers |
|---|---|---|---|---|---|---|
| strikeFar | 24 | 60 | 37 | 100 | 90 | 40 |
| rockAll | 97 | 25 | 22 | 100 | 64 | 48 |
| baitThenStrike | 90 | 42 | 30 | 100 | 75 | 54 |
| oneKey | 0 | 0 | 0 | 0 | 0 | 0 |
| beginner | 1 | 9 | 8 | 98 | 37 | 6 |
| Mean over three cats | 70 | 42 | 29 | 100 | 76 | 47.3 |

- Best cat: baitThenStrike; answer holdMiddle, the butler wins 70.3%.
- Best butler: holdMiddle; answer strikeFar, the cat wins 37.0%.
- Two beginners: the cat wins 37.3%.
- A break or a save by second 10: 99.7%, lowest pair 99.5%; beginners 88.8%.
- 10 seconds before the end: 64.5% have no winner yet; 28.0% are open (the cat is within 3 breaks of the goal), and from there the cat wins 42%.
- At least three things stand or rock on the shelf during 100.0% of the time.
- Broken 4.8, saved 12.1, length 49 s; mean broken by pair: rockAll/holdMiddle 3.1, baitThenStrike/tidyUp 5.2, strikeFar/followCat 3.3, baitThenStrike/holdMiddle 4.1, strikeFar/tidyUp 5.9, rockAll/followCat 7.0, strikeFar/holdMiddle 4.5, rockAll/tidyUp 3.5, baitThenStrike/followCat 6.8.

## goal9

{"goalBroken":9}

| Cat wins, % | followCat | tidyUp | holdMiddle | oneKey | beginner | Mean over three butlers |
|---|---|---|---|---|---|---|
| strikeFar | 24 | 82 | 91 | 100 | 97 | 65 |
| rockAll | 98 | 26 | 45 | 100 | 68 | 56 |
| baitThenStrike | 74 | 41 | 48 | 100 | 75 | 54 |
| oneKey | 0 | 3 | 100 | 100 | 32 | 34 |
| beginner | 4 | 21 | 23 | 100 | 63 | 16 |
| Mean over three cats | 65 | 50 | 61 | 100 | 80 | 58.7 |

- Best cat: strikeFar; answer followCat, the butler wins 76.3%.
- Best butler: tidyUp; answer strikeFar, the cat wins 81.8%.
- Two beginners: the cat wins 62.8%.
- A break or a save by second 10: 100.0%, lowest pair 100.0%; beginners 99.3%.
- 10 seconds before the end: 62.5% have no winner yet; 37.2% are open (the cat is within 3 breaks of the goal), and from there the cat wins 57%.
- At least three things stand or rock on the shelf during 99.9% of the time.
- Broken 7.4, saved 9.9, length 49 s; mean broken by pair: strikeFar/holdMiddle 8.9, rockAll/tidyUp 4.8, baitThenStrike/followCat 8.5, rockAll/holdMiddle 7.3, baitThenStrike/tidyUp 7.6, strikeFar/followCat 4.4, baitThenStrike/holdMiddle 8.0, strikeFar/tidyUp 8.7, rockAll/followCat 9.0.

## putBack06

{"putBackSeconds":0.6}

| Cat wins, % | followCat | tidyUp | holdMiddle | oneKey | beginner | Mean over three butlers |
|---|---|---|---|---|---|---|
| strikeFar | 11 | 53 | 67 | 100 | 86 | 44 |
| rockAll | 82 | 20 | 30 | 100 | 56 | 44 |
| baitThenStrike | 32 | 20 | 32 | 100 | 55 | 28 |
| oneKey | 0 | 0 | 0 | 0 | 0 | 0 |
| beginner | 1 | 10 | 13 | 100 | 46 | 8 |
| Mean over three cats | 42 | 31 | 43 | 100 | 66 | 38.6 |

- Best cat: rockAll; answer tidyUp, the butler wins 79.8%.
- Best butler: tidyUp; answer strikeFar, the cat wins 53.0%.
- Two beginners: the cat wins 45.8%.
- A break or a save by second 10: 100.0%, lowest pair 100.0%; beginners 99.3%.
- 10 seconds before the end: 80.2% have no winner yet; 33.6% are open (the cat is within 3 breaks of the goal), and from there the cat wins 55%.
- At least three things stand or rock on the shelf during 100.0% of the time.
- Broken 7.2, saved 13.4, length 53 s; mean broken by pair: strikeFar/tidyUp 8.1, rockAll/followCat 9.5, strikeFar/holdMiddle 8.9, rockAll/tidyUp 4.6, baitThenStrike/followCat 6.5, rockAll/holdMiddle 7.2, baitThenStrike/tidyUp 7.5, strikeFar/followCat 4.0, baitThenStrike/holdMiddle 8.1.

## falling1

{"fallingSeconds":1}

| Cat wins, % | followCat | tidyUp | holdMiddle | oneKey | beginner | Mean over three butlers |
|---|---|---|---|---|---|---|
| strikeFar | 13 | 59 | 69 | 100 | 86 | 47 |
| rockAll | 82 | 25 | 34 | 100 | 61 | 47 |
| baitThenStrike | 58 | 17 | 29 | 100 | 54 | 35 |
| oneKey | 0 | 0 | 0 | 0 | 0 | 0 |
| beginner | 2 | 12 | 11 | 100 | 45 | 8 |
| Mean over three cats | 51 | 34 | 44 | 100 | 67 | 42.8 |

- Best cat: rockAll; answer tidyUp, the butler wins 75.0%.
- Best butler: tidyUp; answer strikeFar, the cat wins 58.8%.
- Two beginners: the cat wins 44.8%.
- A break or a save by second 10: 100.0%, lowest pair 100.0%; beginners 99.3%.
- 10 seconds before the end: 79.5% have no winner yet; 39.0% are open (the cat is within 3 breaks of the goal), and from there the cat wins 57%.
- At least three things stand or rock on the shelf during 99.9% of the time.
- Broken 7.8, saved 10.7, length 52 s; mean broken by pair: strikeFar/followCat 4.4, baitThenStrike/holdMiddle 8.2, strikeFar/tidyUp 9.0, rockAll/followCat 9.6, strikeFar/holdMiddle 9.5, rockAll/tidyUp 5.2, baitThenStrike/followCat 9.1, rockAll/holdMiddle 7.6, baitThenStrike/tidyUp 7.2.

## thread

{"threadOffset":3,"goalBroken":12,"putBackSeconds":0.5,"rockingSeconds":4}

| Cat wins, % | followCat | tidyUp | holdMiddle | oneKey | beginner | Mean over three butlers |
|---|---|---|---|---|---|---|
| strikeFar | 58 | 33 | 59 | 100 | 76 | 50 |
| rockAll | 86 | 14 | 22 | 100 | 52 | 41 |
| baitThenStrike | 67 | 51 | 61 | 100 | 87 | 59 |
| oneKey | 0 | 0 | 0 | 100 | 2 | 0 |
| beginner | 41 | 34 | 46 | 100 | 75 | 40 |
| Mean over three cats | 70 | 33 | 47 | 100 | 71 | 50.0 |

- Best cat: baitThenStrike; answer tidyUp, the butler wins 49.3%.
- Best butler: tidyUp; answer baitThenStrike, the cat wins 50.8%.
- Two beginners: the cat wins 75.0%.
- A break or a save by second 10: 100.0%, lowest pair 100.0%; beginners 99.3%.
- 10 seconds before the end: 69.0% have no winner yet; 24.6% are open (the cat is within 3 breaks of the goal), and from there the cat wins 73%.
- At least three things stand or rock on the shelf during 98.3% of the time.
- Broken 9.3, saved 19.2, length 51 s; mean broken by pair: rockAll/holdMiddle 8.7, baitThenStrike/tidyUp 9.4, strikeFar/followCat 9.9, baitThenStrike/holdMiddle 10.7, strikeFar/tidyUp 7.4, rockAll/followCat 11.6, strikeFar/holdMiddle 10.4, rockAll/tidyUp 5.1, baitThenStrike/followCat 10.4.
