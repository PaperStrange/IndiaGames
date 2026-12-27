// DESIGN.md 的 "The rule in numbers" 的每一行在这里都有检查
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DEFAULT_MODE, MODE_PLAYER_COUNTS, OFFERED_MODES } from '../src/modes.js';
import {
  advanceClock,
  canHear,
  canWhistle,
  countBelievers,
  countLandedBirds,
  createRoundState,
  isLampOn,
  isLanded,
  isRefusing,
  isTap,
  leaderOf,
  roundEndReason,
  roundResult,
  stepRound,
  takeBread,
  takePhoto,
  walk,
  whistle,
} from '../src/rules.js';
import { TUNING } from '../src/tuning.js';
import { createRandom } from './random.mjs';

const STEP_SECONDS = 1 / 60;
const STILL = { x: 0, y: 0 };
const REST = [{ move: STILL, whistles: false }, { move: STILL, whistles: false }];
const PRESS = { move: STILL, whistles: true };
const AWAY = { x: 60, y: 60 };

const start = (seed = 1) => createRoundState('duo', createRandom(seed), TUNING);
const later = (round, seconds) => advanceClock(round, seconds, TUNING);
const open = (seed) => later(start(seed), TUNING.opening.safeSeconds);
const setPlayer = (round, index, changes) => ({ ...round, players: round.players.map((player, position) => (position === index ? { ...player, ...changes } : player)) });
const giveBirds = (round, owners) => ({ ...round, birds: round.birds.map((bird, position) => ({ ...bird, owner: owners[position] ?? null })) });
const countOwned = (round, owner) => round.birds.filter((bird) => bird.owner === owner).length;
const blow = (round, index) => whistle(round, index, TUNING);

// 从 round 开始一步一步前进，直到过去了 seconds 秒。返回最后的 round 与途中发生的事
function run(round, seconds, inputs = REST) {
  let current = round;
  const happenings = [];
  for (let step = 0; step < Math.round(seconds / STEP_SECONDS); step += 1) {
    const next = stepRound(current, STEP_SECONDS, inputs, TUNING);
    current = next.round;
    happenings.push(...next.happenings);
  }
  return { round: current, happenings };
}

test('the title offers a round for two players and nothing else', () => {
  assert.deepEqual(OFFERED_MODES, ['duo']);
  assert.equal(DEFAULT_MODE, 'duo');
  assert.equal(MODE_PLAYER_COUNTS.duo, 2);
  assert.throws(() => createRoundState('noSuchMode', createRandom(1), TUNING), /Unknown mode "noSuchMode"/);
});

test('a round starts with full belief, birds that hear on the square and bread in the middle', () => {
  const round = start();
  assert.deepEqual(round.players.map(({ x, y }) => ({ x, y })), [{ x: 400, y: 360 }, { x: 880, y: 360 }]);
  for (const player of round.players) {
    assert.equal(player.belief, 3);
    assert.equal(player.hasBread, false);
    assert.equal(player.photos, 0);
  }
  assert.equal(round.birds.length, 12);
  assert.ok(round.birds.every((bird) => bird.owner === null && canHear(round, bird)));
  assert.deepEqual(round.bread, { x: 640, y: 360 });
  assert.equal(round.secondsLeft, 72);
});

test('the same random numbers give the same round', () => {
  assert.deepEqual(start(5), start(5));
  assert.notDeepEqual(start(5).chance, start(6).chance);
});

test('a player walks 340 a second at once, inside the field, and diagonal steps have the same length', () => {
  const round = start();
  const moved = walk(round, [{ x: 1, y: 0 }, { x: Math.SQRT1_2, y: Math.SQRT1_2 }], 0.5, TUNING);
  assert.equal(moved.players[0].x, 400 + 170);
  assert.ok(Math.abs(Math.hypot(moved.players[1].x - 880, moved.players[1].y - 360) - 170) < 1e-9);
  const corner = walk(round, [{ x: -1, y: -1 }, { x: 1, y: 1 }], 10, TUNING);
  assert.deepEqual(corner.players.map(({ x, y }) => ({ x, y })), [{ x: 60, y: 60 }, { x: 1220, y: 660 }]);
});

test('players walk through each other', () => {
  const crossed = run(start(), 2, [{ move: { x: 1, y: 0 }, whistles: false }, { move: { x: -1, y: 0 }, whistles: false }]).round;
  assert.ok(crossed.players[0].x > crossed.players[1].x);
});

test('a whistle calls 4 birds for each step of belief, and 12 with bread', () => {
  for (const [belief, called] of [[3, 12], [2, 8], [1, 4], [0, 0]]) {
    const round = setPlayer(open(), 0, { belief });
    assert.equal(countBelievers(round.players[0], TUNING), called);
    const answer = blow(round, 0);
    assert.equal(answer.believers, called);
    assert.equal(answer.answeredCount, called);
    assert.equal(countOwned(answer.round, 0), called);
    assert.equal(answer.refusingBirds.length, 12 - called);
    const withBread = blow(setPlayer(round, 0, { hasBread: true }), 0);
    assert.equal(withBread.answeredCount, 12);
  }
});

test('a whistle takes the birds of the rival, then those of the square, then calls the own ones', () => {
  const owners = [0, 0, 0, 1, 1, 1, null, null, null, null, null, null];
  const four = blow(setPlayer(giveBirds(open(), owners), 0, { belief: 1 }), 0).round;
  assert.deepEqual([countOwned(four, 0), countOwned(four, 1), countOwned(four, null)], [7, 0, 5]);
  const isOwnDeaf = (round) => round.birds.slice(0, 3).map((bird) => !canHear(round, bird));
  assert.deepEqual(isOwnDeaf(four), [false, false, false]);
  const twelve = blow(giveBirds(open(), owners), 0).round;
  assert.equal(countOwned(twelve, 0), 12);
  assert.deepEqual(isOwnDeaf(twelve), [true, true, true]);
});

test('a called bird changes its owner at once, lands after 0.7 s and hears again after 1.5 s', () => {
  const called = blow(open(), 0).round;
  assert.equal(countOwned(called, 0), 12);
  assert.equal(countLandedBirds(called, 0), 0);
  assert.equal(countLandedBirds(later(called, 0.69), 0), 0);
  assert.equal(countLandedBirds(later(called, 0.7), 0), 12);
  assert.equal(canHear(later(called, 1.49), called.birds[0]), false);
  assert.equal(canHear(later(called, 1.5), called.birds[0]), true);
});

test('birds that cannot hear are passed over, and none of them refuses', () => {
  const answer = blow(later(blow(open(), 0).round, 0.5), 1);
  assert.equal(answer.answeredCount, 0);
  assert.deepEqual(answer.refusingBirds, []);
  assert.equal(countOwned(answer.round, 0), 12);
  assert.equal(answer.round.players[1].belief, 2, 'the whistle takes a step of belief although no bird can hear it');
});

test('an own bird that is called again stays, keeps counting and hears nothing for 1.5 s', () => {
  const settled = later(blow(open(), 0).round, 1.5);
  const again = blow(settled, 0).round;
  assert.equal(countOwned(again, 0), 12);
  const called = again.birds.filter((bird) => !canHear(again, bird));
  assert.equal(called.length, 8);
  assert.ok(called.every((bird) => isLanded(again, bird)));
  assert.equal(countLandedBirds(again, 0), 12);
});

test('birds that hear a whistle and do not believe it turn to the player for a moment and stay', () => {
  const { round, refusingBirds } = blow(setPlayer(open(), 1, { belief: 1 }), 1);
  assert.equal(refusingBirds.length, 8);
  for (const position of refusingBirds) {
    assert.equal(round.birds[position].owner, null);
    assert.equal(round.birds[position].refusedPlayer, 1);
    assert.equal(isRefusing(round, round.birds[position]), true);
    assert.equal(isRefusing(later(round, TUNING.bird.refuseSeconds), round.birds[position]), false);
    assert.equal(canHear(round, round.birds[position]), true);
  }
});

test('a whistle without bread takes one step of belief, a whistle with bread gives all of it back', () => {
  const lied = blow(open(), 0).round;
  assert.equal(lied.players[0].belief, 2);
  assert.equal(lied.breadReturnsAt, null);
  const honest = blow(setPlayer(lied, 0, { hasBread: true, belief: 0 }), 0).round;
  assert.equal(honest.players[0].belief, 3);
  assert.equal(honest.players[0].hasBread, false);
  assert.deepEqual([honest.players[0].whistles, honest.players[0].emptyWhistles], [2, 1]);
  const unheard = blow(setPlayer(lied, 0, { hasBread: true }), 0);
  assert.equal(unheard.answeredCount, 0);
  assert.equal(unheard.round.players[0].hasBread, false, 'the bread is used although no bird can hear');
});

test('belief comes back one step after each 9 s, up to 3', () => {
  const round = setPlayer(open(), 0, { belief: 1 });
  assert.equal(later(round, 8.99).players[0].belief, 1);
  assert.equal(later(round, 9).players[0].belief, 2);
  assert.equal(later(later(round, 9), 9).players[0].belief, 3);
  assert.equal(later(later(later(round, 9), 9), 9).players[0].belief, 3);
  assert.equal(run(round, 9).round.players[0].belief, 2, 'the same in steps of 1/60 s');
});

test('a whistle starts the 9 s again, and at belief 0 without bread the count goes on', () => {
  const waited = later(setPlayer(open(), 0, { belief: 2 }), 5);
  assert.equal(later(blow(waited, 0).round, 8.9).players[0].belief, 1);
  const distrusted = later(setPlayer(open(), 0, { belief: 0 }), 5);
  const refused = blow(distrusted, 0).round;
  assert.equal(refused.players[0].belief, 0);
  assert.equal(later(refused, 4).players[0].belief, 1);
  const honest = blow(setPlayer(distrusted, 0, { hasBread: true }), 0).round;
  assert.equal(honest.players[0].beliefSeconds, 0);
});

test('the key rests for 0.3 s after a whistle while walking goes on, and in the opening of a round', () => {
  assert.equal(canWhistle(start(), 0), false);
  assert.equal(canWhistle(later(start(), 0.7), 0), true);
  const early = stepRound(start(), STEP_SECONDS, [PRESS, REST[1]], TUNING);
  assert.deepEqual(early.happenings, [{ type: 'resting', player: 0 }]);
  assert.equal(early.round.players[0].belief, 3);

  const whistled = stepRound(open(), STEP_SECONDS, [PRESS, REST[1]], TUNING).round;
  const held = run(whistled, 0.25, [{ move: { x: -1, y: 0 }, whistles: true }, REST[1]]);
  assert.equal(held.round.players[0].whistles, 1);
  assert.ok(held.round.players[0].x < whistled.players[0].x);
  assert.equal(canWhistle(later(whistled, 0.3), 0), true);
  assert.equal(canWhistle(whistled, 1), true, 'the rest belongs to one player');
});

test('two whistles in one step: chance decides which is heard first, and the second finds no bird that can hear', () => {
  const winners = Array.from({ length: 40 }, (unused, seed) => {
    const { happenings } = stepRound(open(seed + 1), STEP_SECONDS, [PRESS, PRESS], TUNING);
    const whistles = happenings.filter(({ type }) => type === 'whistle');
    assert.deepEqual(whistles.map(({ answeredCount }) => answeredCount), [12, 0]);
    return whistles[0].player;
  });
  assert.deepEqual([...new Set(winners)].sort(), [0, 1]);
});

test('bread is taken within 40, one for each pocket', () => {
  const round = start();
  assert.equal(takeBread(setPlayer(round, 0, { x: 599, y: 360 }), TUNING).taker, null);
  const taken = takeBread(setPlayer(round, 0, { x: 600, y: 360 }), TUNING);
  assert.equal(taken.taker, 0);
  assert.equal(taken.round.players[0].hasBread, true);
  assert.equal(taken.round.bread, null);
  assert.equal(takeBread(setPlayer(taken.round, 1, { x: 640, y: 360 }), TUNING).taker, null);
});

test('two who reach the bread in one step: chance decides', () => {
  const place = { x: 640, y: 360 };
  const takers = Array.from({ length: 40 }, (unused, seed) => takeBread(setPlayer(setPlayer(start(seed + 1), 0, place), 1, place), TUNING).taker);
  assert.deepEqual([...new Set(takers)].sort(), [0, 1]);
});

test('no bread lies on the square while somebody carries it, and the next comes 10 s after its use', () => {
  const carried = setPlayer(takeBread(setPlayer(open(), 0, { x: 640, y: 360 }), TUNING).round, 0, AWAY);
  assert.equal(run(carried, 15).round.bread, null);
  const used = blow(carried, 0).round;
  assert.equal(run(used, 9.9).round.bread, null);
  const { bread } = later(used, 10);
  assert.ok(bread.x >= 160 && bread.x <= 1120 && bread.y >= 60 && bread.y <= 660);
});

test('17 photos: the first at 4 s, the last at 72 s, 3.6 to 5 s apart, each after 2 to 2.8 s of the lamp', () => {
  for (let seed = 1; seed <= 200; seed += 1) {
    const { photos } = start(seed).chance;
    assert.equal(photos.length, 17);
    assert.equal(photos[0].at, 4);
    assert.equal(photos.at(-1).at, 72);
    photos.slice(1).forEach(({ at }, index) => {
      const gap = at - photos[index].at;
      assert.ok(gap > 3.6 - 1e-9 && gap < 5 + 1e-9, `seed ${seed}: a gap of ${gap} s`);
    });
    for (const { at, lampAt } of photos) assert.ok(at - lampAt > 2 - 1e-9 && at - lampAt < 2.8 + 1e-9);
  }
});

test('the lamp goes on before the photo and stays on until the photo', () => {
  const round = start();
  const [{ at, lampAt }] = round.chance.photos;
  assert.equal(isLampOn(later(round, lampAt - 0.01)), false);
  assert.equal(isLampOn(later(round, lampAt)), true);
  assert.equal(isLampOn(later(round, at - 0.01)), true);
  assert.equal(isLampOn(takePhoto(later(round, at)).round), false);
  assert.deepEqual(run(round, 4).happenings.map(({ type }) => type), ['lamp', 'photo']);
});

test('a photo belongs to the player with more landed birds, a bird in flight counts for neither, and the birds stay', () => {
  const round = later(start(), 4);
  const more = takePhoto(giveBirds(round, [0, 0, 0, 1, 1]));
  assert.deepEqual([more.isTaken, more.winner], [true, 0]);
  assert.deepEqual(more.round.players.map(({ photos }) => photos), [1, 0]);
  assert.equal(countOwned(more.round, 0), 3);
  const inFlight = giveBirds(round, [0, 0, 0, 1, 1]);
  const flying = { ...inFlight, birds: inFlight.birds.map((bird) => (bird.owner === 0 ? { ...bird, landsAt: 4.5 } : bird)) };
  assert.equal(takePhoto(flying).winner, 1);
});

test('a photo with equal numbers belongs to nobody', () => {
  const equal = takePhoto(giveBirds(later(start(), 4), [0, 0, 1, 1]));
  assert.deepEqual([equal.isTaken, equal.winner, equal.round.lastPhotoWinner], [true, null, null]);
  assert.equal(equal.round.photoIndex, 1);
  assert.equal(takePhoto(equal.round).isTaken, false);
});

test('a step goes through belief, walking, whistles, bread and photo in this order', () => {
  const near = setPlayer(setPlayer(open(), 0, { x: 598, y: 360, belief: 0, beliefSeconds: 9 - STEP_SECONDS / 2 }), 1, { belief: 0 });
  const atFirstPhoto = { ...near, elapsedSeconds: 4 - STEP_SECONDS };
  const { round, happenings } = stepRound(atFirstPhoto, STEP_SECONDS, [{ move: { x: 1, y: 0 }, whistles: true }, REST[1]], TUNING);
  const seen = happenings.filter(({ type }) => type !== 'lamp');
  assert.deepEqual(seen.map(({ type }) => type), ['whistle', 'bread', 'photo']);
  assert.equal(seen[0].believers, 4, 'belief came back before the whistle, and the bread arrived after it');
  assert.equal(seen[2].winner, null, 'the birds of this step are still in the air');
  assert.equal(round.players[0].hasBread, true);
});

test('a round ends by its clock, with its last photo in the same step', () => {
  const almost = run(start(), 72 - STEP_SECONDS);
  assert.equal(roundEndReason(almost.round), null);
  assert.equal(almost.round.photoIndex, 16);
  const ended = stepRound(almost.round, STEP_SECONDS, REST, TUNING);
  assert.equal(roundEndReason(ended.round), 'timeUp');
  assert.equal(ended.round.photoIndex, 17);
});

test('more photos win, equal photos go to the last photo of somebody, and without any the round is a tie', () => {
  const withPhotos = (first, second, lastPhotoWinner) => ({ ...setPlayer(setPlayer(start(), 0, { photos: first }), 1, { photos: second }), lastPhotoWinner });
  assert.equal(leaderOf(withPhotos(5, 4, 1)), 0);
  assert.equal(leaderOf(withPhotos(4, 5, 0)), 1);
  assert.equal(leaderOf(withPhotos(5, 5, 1)), 1);
  assert.equal(leaderOf(withPhotos(0, 0, null)), null);
  assert.equal(roundResult(withPhotos(5, 5, 1), 'timeUp').isDecidedByLastPhoto, true);
  assert.equal(roundResult(withPhotos(5, 4, 1), 'timeUp').isDecidedByLastPhoto, false);
  assert.deepEqual(roundResult(withPhotos(0, 0, null), 'timeUp'), {
    reason: 'timeUp',
    mode: 'duo',
    players: [0, 0].map(() => ({ photos: 0, whistles: 0, emptyWhistles: 0, breads: 0 })),
    leader: null,
    isDecidedByLastPhoto: false,
  });
});

test('a short press without travel is a tap', () => {
  assert.equal(isTap(120, 5, TUNING), true);
  assert.equal(isTap(400, 5, TUNING), false);
  assert.equal(isTap(120, 60, TUNING), false);
});
