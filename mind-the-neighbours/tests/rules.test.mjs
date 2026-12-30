import assert from 'node:assert/strict';
import test from 'node:test';
import { DAYS } from '../src/days.js';
import { advanceRound, bricksOfWall, canSwing, chip, chipAnswer, createRoundState, isDayOver, looseCount, swingHammer } from '../src/rules.js';
import { TUNING } from '../src/tuning.js';

const STEP_SECONDS = 1 / 60;
// 总在中间的随机数：墙倾斜向右 5 度，每一下的力量是 push，没有风
const middle = () => 0.5;
const dayNumberOf = (id) => DAYS.findIndex((day) => day.id === id) + 1;
const startDay = (id, settings = {}) => createRoundState({ mode: 'solo', dayNumber: dayNumberOf(id), bricks: 20, hasKeepsake: false, ...settings }, TUNING, middle);
const withLoose = (round, count) => ({ ...round, isStarted: true, wall: { ...round.wall, chips: { left: Math.ceil(count / 2), right: Math.floor(count / 2) } } });
const upright = (round) => ({ ...round, wall: { ...round.wall, lean: 0, speed: 0 } });

// 前进 seconds 秒，返回最后的 round 与途中发生的全部事
function pass(round, seconds) {
  let next = round;
  const happenings = [];
  for (let step = 0; step < Math.round(seconds / STEP_SECONDS); step += 1) {
    const result = advanceRound(next, STEP_SECONDS, TUNING, middle);
    next = result.round;
    happenings.push(...result.happenings);
  }
  return { round: next, happenings, ids: happenings.map(({ id }) => id) };
}

test('the clock and the wall wait for the first chip, or for the end of the news', () => {
  const morning = startDay('plain');
  const waited = pass(morning, TUNING.newsSeconds - 0.5).round;
  assert.equal(waited.secondsLeft, TUNING.roundSeconds);
  assert.deepEqual(waited.wall, morning.wall);
  const begun = pass(chip(morning, -1, TUNING, middle).round, 1).round;
  assert.ok(begun.secondsLeft < TUNING.roundSeconds);
  const later = pass(morning, TUNING.newsSeconds + 1).round;
  assert.ok(later.secondsLeft < TUNING.roundSeconds);
  assert.equal(later.wall.lean, morning.wall.lean, 'a wall without a loose brick stands still');
});

test('a chip loosens one brick and pushes the wall to its side', () => {
  const morning = upright(startDay('plain'));
  for (const side of [-1, 1]) {
    const { round, happenings } = chip(morning, side, TUNING, middle);
    assert.equal(looseCount(round.wall), 1);
    assert.equal(round.wall.speed, side * TUNING.chip.push);
    assert.deepEqual([happenings[0].id, happenings[0].side, happenings[0].loose], ['chip', side, 1]);
    assert.equal(Math.sign(pass(round, 0.3).round.wall.lean), side);
  }
  assert.equal(looseCount(morning.wall), 0, 'the round that went in stays as it was');
});

test('a chip against the lean is told apart from a chip with the lean', () => {
  const morning = startDay('plain');
  const leanSide = Math.sign(morning.wall.lean);
  assert.equal(chip(morning, -leanSide, TUNING, middle).happenings[0].isAgainstLean, true);
  assert.equal(chip(morning, leanSide, TUNING, middle).happenings[0].isAgainstLean, false);
});

test('more loose bricks make the same wall lean faster, and a tall wall faster than a low one', () => {
  const leanAfter = (id, loose) => pass(withLoose(startDay(id), loose), 0.5).round.wall.lean;
  assert.ok(leanAfter('plain', 2) < leanAfter('plain', 6));
  assert.ok(leanAfter('plain', 4) < leanAfter('town', 4));
});

test('a second chip within the pause and a ninth chip are refused', () => {
  const once = chip(startDay('plain'), -1, TUNING, middle).round;
  assert.equal(chipAnswer(once, TUNING), 'early');
  assert.deepEqual(chip(once, 1, TUNING, middle), { round: once, happenings: [{ id: 'refused', act: 'chip', side: 1, reason: 'early' }] });
  const full = withLoose(startDay('plain'), TUNING.chip.mostLoose);
  assert.equal(chip(full, 1, TUNING, middle).happenings[0].reason, 'full');
});

test('the hammer works from three loose bricks and pays one brick, the loose bricks and the pay of the day', () => {
  const few = withLoose(startDay('town'), TUNING.hammer.leastLoose - 1);
  assert.equal(canSwing(few, TUNING), false);
  assert.equal(swingHammer(few, TUNING).happenings[0].reason, 'few');
  const three = upright(withLoose(startDay('town'), TUNING.hammer.leastLoose));
  assert.equal(bricksOfWall(three, TUNING), 1 + 3 + 3);
  const { round, ids } = pass(swingHammer(three, TUNING).round, TUNING.hammer.swingSeconds + 0.05);
  assert.deepEqual(ids, ['down']);
  assert.deepEqual([round.bricks, round.wallCount, round.fullCount, round.phase], [27, 1, 0, 'dust']);
});

test('all eight loose bricks pay the prize of the day and show its keepsake once', () => {
  const eight = upright(withLoose(startDay('builder'), TUNING.chip.mostLoose));
  const first = pass(swingHammer(eight, TUNING).round, TUNING.hammer.swingSeconds + 0.05);
  assert.deepEqual(first.happenings, [
    { id: 'fullEight', gained: 9 + 12, isTobit: false },
    { id: 'keepsake', keepsake: 'boot' },
  ]);
  const again = pass(swingHammer(upright(withLoose({ ...eight, foundKeepsake: true }, 8)), TUNING).round, TUNING.hammer.swingSeconds + 0.05);
  assert.deepEqual(again.ids, ['fullEight']);
  const owned = pass(swingHammer(upright(withLoose(startDay('builder', { hasKeepsake: true }), 8)), TUNING).round, TUNING.hammer.swingSeconds + 0.05);
  assert.deepEqual(owned.ids, ['fullEight'], 'a keepsake on the shelf is not found a second time');
});

test('a wall past its limit falls on the house of that side, which costs the price of the day and never more than the bricks at hand', () => {
  for (const [id, bricks, cost] of [['plain', 20, 8], ['roofs', 20, 16], ['roofs', 5, 5]]) {
    const leaning = withLoose(startDay(id, { bricks }), 4);
    const { round, happenings, ids } = pass({ ...leaning, wall: { ...leaning.wall, lean: 11.9, speed: 5 } }, 0.5);
    assert.deepEqual(ids, ['tip', 'roof']);
    assert.deepEqual([happenings[1].side, happenings[1].cost], [1, cost]);
    assert.deepEqual([round.bricks, round.roofCount, round.wallCount], [bricks - cost, 1, 0]);
  }
});

test('a wall can still be lost while the hammer comes down', () => {
  const leaning = withLoose(startDay('plain'), 4);
  const swinging = swingHammer({ ...leaning, wall: { ...leaning.wall, lean: 11.5, speed: 8 } }, TUNING).round;
  assert.deepEqual(pass(swinging, 0.6).ids, ['tip', 'roof']);
});

test('after the dust the worker walks to the next wall, longer in the long street', () => {
  for (const id of ['plain', 'long']) {
    const three = upright(withLoose(startDay(id), 3));
    const { walkSeconds } = DAYS[dayNumberOf(id) - 1];
    const down = pass(swingHammer(three, TUNING).round, TUNING.hammer.swingSeconds + TUNING.dustSeconds + 0.1).round;
    assert.deepEqual([down.phase, down.wall.number, looseCount(down.wall)], ['walk', 2, 0]);
    assert.equal(chip(down, 1, TUNING, middle).happenings.length, 0, 'a press during the walk is no chip');
    const arrived = pass(down, walkSeconds);
    assert.deepEqual([arrived.round.phase, arrived.ids], ['stand', ['arrive']]);
  }
});

test('wind moves a wall only on the windy day', () => {
  const windy = () => 0.9;
  const leanAfter = (id) => {
    let round = upright(withLoose(startDay(id), 1));
    for (let step = 0; step < 30; step += 1) round = advanceRound(round, STEP_SECONDS, TUNING, windy).round;
    return round.wall.lean;
  };
  assert.ok(leanAfter('wind') > 0);
  assert.equal(leanAfter('town'), 0);
});

test('a standing wall counts nothing at the end of the day, and a falling one falls to its end', () => {
  const late = { ...withLoose(startDay('plain'), 5), secondsLeft: 0.01 };
  const over = pass(upright(late), 0.05).round;
  assert.ok(isDayOver(over));
  assert.deepEqual([over.bricks, over.wallCount], [20, 0]);
  const falling = pass({ ...late, wall: { ...late.wall, lean: 11.99, speed: 8 } }, 0.05).round;
  assert.equal(isDayOver(falling), false);
  assert.ok(isDayOver(pass(falling, TUNING.fallSeconds).round));
});

test("the last wall of the seventh day is Tobit's own house, and the day ends after it", () => {
  const late = { ...upright(withLoose(startDay('tobit'), 8)), secondsLeft: TUNING.tobitWallSeconds + 2 };
  const arrived = pass(swingHammer(late, TUNING).round, TUNING.hammer.swingSeconds + TUNING.dustSeconds + 1.6);
  assert.ok(arrived.ids.includes('tobitWall'));
  assert.equal(arrived.round.wall.isTobit, true);
  const down = pass(swingHammer(upright(withLoose(arrived.round, 8)), TUNING).round, TUNING.hammer.swingSeconds + TUNING.dustSeconds + 0.1);
  assert.equal(down.happenings[0].isTobit, true);
  assert.ok(isDayOver(down.round));
});
