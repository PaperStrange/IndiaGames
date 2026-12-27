import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  advanceRound,
  canBump,
  createRoundState,
  distanceBetween,
  foreignPieceCount,
  isRattling,
  isReady,
  isTap,
  leaderOf,
  pieceCount,
  roundResult,
  secondsLeft,
  workingDrops,
} from '../src/rules.js';
import { STEPS_PER_SECOND } from '../src/steps.js';
import { TUNING } from '../src/tuning.js';

const REST = { x: 0, y: 0, press: false };
const RIGHT = { x: 1, y: 0, press: false };
const LEFT = { x: -1, y: 0, press: false };
const press = (x, y = 0) => ({ x, y, press: true });
const OPENING_STEPS = Math.ceil(TUNING.opening.safeSeconds * STEPS_PER_SECOND);
const slotsOf = (own, count) => Array.from({ length: TUNING.pot.allPieces }, (unused, slot) => (slot < count ? own : null));

// 一局的开始段落已经过去；changes[index] 改变玩家 index，场地上没有蜜，除非 honey 给出
function roundWith(changes = [{}, {}], { honey = [], ...rest } = {}) {
  const round = createRoundState('duo', 1, TUNING);
  return { ...round, stepCount: OPENING_STEPS, honey, players: round.players.map((player, index) => ({ ...player, drops: 0, ...changes[index] })), ...rest };
}

// 前进 stepCount 步，第一步用 orders，之后继续同样的方向，不再按键
function advance(round, orders, stepCount) {
  const happenings = [];
  let current = round;
  for (let step = 0; step < stepCount; step += 1) {
    const result = advanceRound(current, step === 0 ? orders : orders.map((order) => ({ ...order, press: false })), TUNING);
    current = result.round;
    happenings.push(...result.happenings);
  }
  return { round: current, happenings };
}
const idsOf = ({ happenings }) => happenings.map(({ id }) => id);
const steps = (seconds) => Math.round(seconds * STEPS_PER_SECOND);

test('a round starts with twelve pieces and one drop each, and six drops away from both pots', () => {
  for (const seed of [1, 2, 3, 4, 5]) {
    const round = createRoundState('duo', seed, TUNING);
    assert.deepEqual(round.players.map(pieceCount), [12, 12]);
    assert.deepEqual(round.players.map(({ drops }) => drops), [1, 1]);
    assert.equal(round.honey.length, 6);
    for (const drop of round.honey) {
      for (const player of round.players) assert.ok(distanceBetween(player, drop) >= 150);
      assert.ok(drop.x >= 100 && drop.x <= 1180 && drop.y >= 210 && drop.y <= 550);
    }
  }
  assert.throws(() => createRoundState('trio', 1, TUNING), /Unknown mode "trio"/);
  assert.throws(() => createRoundState('duo', undefined, TUNING), /expected an integer/);
});

test('the same seed and the same orders give the same round, and the round given stays as it was', () => {
  const round = createRoundState('duo', 9, TUNING);
  const before = structuredClone(round);
  assert.deepEqual(advance(round, [RIGHT, LEFT], 200), advance(round, [RIGHT, LEFT], 200));
  assert.deepEqual(round, before);
});

test('a pot moves 250 a second and stays on the table', () => {
  const start = roundWith([{ x: 400 }, { y: 200 }]);
  assert.ok(Math.abs(advance(start, [RIGHT, REST], STEPS_PER_SECOND).round.players[0].x - 650) < 1e-6);
  assert.equal(advance(start, [LEFT, REST], 5 * STEPS_PER_SECOND).round.players[0].x, 96);
});

test('a pot picks up honey up to three drops, and a new drop comes one second later', () => {
  const honey = [{ x: 440, y: 380, waitSeconds: 0, taker: null, appearances: 1 }];
  const taken = advance(roundWith([{ x: 380, drops: 1 }, {}], { honey }), [RIGHT, REST], 10);
  assert.deepEqual(taken.happenings.filter(({ id }) => id === 'gather').map(({ player, drops }) => ({ player, drops })), [{ player: 0, drops: 2 }]);
  assert.ok(taken.round.honey[0].waitSeconds > 0);
  const later = advance(taken.round, [REST, REST], STEPS_PER_SECOND).round.honey[0];
  assert.equal(later.waitSeconds, 0);
  assert.equal(later.appearances, 2);
  const full = advance(roundWith([{ x: 380, drops: 3 }, {}], { honey }), [RIGHT, REST], 10);
  assert.equal(full.round.honey[0].waitSeconds, 0);
});

test('the nearer pot gets a drop that both reach', () => {
  const honey = [{ x: 640, y: 380, waitSeconds: 0, taker: null, appearances: 1 }];
  const { round } = advance(roundWith([{ x: 601 }, { x: 670, y: 400, safeSecondsLeft: 9 }], { honey }), [REST, REST], 1);
  assert.deepEqual(round.players.map(({ drops }) => drops), [0, 1]);
});

test('after the third drop the lid rattles for its time and the bump counts as two, then the pot glows', () => {
  const honey = [{ x: 380, y: 380, waitSeconds: 0, taker: null, appearances: 1 }];
  const taken = advance(roundWith([{ x: 380, drops: 2 }, {}], { honey }), [REST, REST], 1).round;
  assert.ok(isRattling(taken.players[0]));
  assert.equal(workingDrops(taken.players[0]), 2);
  const almost = advance(taken, [REST, REST], steps(TUNING.rattleSeconds) - 2);
  assert.ok(isRattling(almost.round.players[0]));
  const glowing = advance(almost.round, [REST, REST], 1);
  assert.deepEqual(idsOf(glowing), ['glow']);
  assert.ok(isReady(glowing.round.players[0], TUNING));
  assert.equal(workingDrops(glowing.round.players[0]), 3);
});

for (const [drops, pieces] of TUNING.bump.piecesByDrops.entries()) {
  test(`a bump of ${drops} drops takes ${pieces} pieces, uses the honey up and throws the other pot 180 away`, () => {
    const start = roundWith([{ x: 500, drops }, { x: 580, drops: 0 }]);
    const { round, happenings } = advance(start, [press(1), REST], 2);
    const hit = happenings.find(({ id }) => id === 'hit');
    assert.deepEqual([hit.player, hit.drops, hit.origins.length], [0, drops, pieces]);
    assert.deepEqual(round.players.map(pieceCount), [12 + pieces, 12 - pieces]);
    assert.equal(foreignPieceCount(round.players[0], 0), pieces);
    assert.equal(round.players[0].drops, 0);
    assert.equal(round.players[0].bigBumps, drops === 3 ? 1 : 0);
    assert.ok(Math.abs(round.players[1].x - (580 + TUNING.hit.throwDistance)) < 1e-6);
    assert.ok(round.players[1].wobbleSecondsLeft > 0 && round.players[1].safeSecondsLeft > 0);
  });
}

test('a bump takes at most the pieces that the other pot has, and a pot with no piece plays on', () => {
  const start = roundWith([{ x: 500, drops: 3, slots: slotsOf(0, 21) }, { x: 580, slots: slotsOf(1, 3) }]);
  const { round } = advance(start, [press(1), REST], 2);
  assert.deepEqual(round.players.map(pieceCount), [24, 0]);
  assert.equal(round.finished, false);
  assert.ok(canBump(round, 1, TUNING));
});

test('the pot that is hit loses honey, and three drops only go to a bump of three', () => {
  const dropsAfter = (own, other) => advance(roundWith([{ x: 500, drops: own }, { x: 580, drops: other }]), [press(1), REST], 2).round.players[1].drops;
  assert.equal(dropsAfter(1, 2), 1);
  assert.equal(dropsAfter(2, 1), 0);
  assert.equal(dropsAfter(2, 3), 3);
  assert.equal(dropsAfter(3, 3), 0);
});

test('two bumps that meet both count, each with the pieces from before', () => {
  const start = roundWith([{ x: 560, drops: 3 }, { x: 660, drops: 2 }]);
  const { round, happenings } = advance(start, [press(1), press(-1)], 2);
  assert.deepEqual(happenings.filter(({ id }) => id === 'hit').map(({ player, origins }) => [player, origins.length]), [[0, 8], [1, 2]]);
  assert.deepEqual(round.players.map(pieceCount), [18, 6]);
  assert.deepEqual(round.players.map(({ drops }) => drops), [0, 0]);
  const full = roundWith([{ x: 560, drops: 3, slots: slotsOf(0, 24) }, { x: 660, drops: 3, slots: slotsOf(1, 0) }]);
  assert.deepEqual(advance(full, [press(1), press(-1)], 2).round.players.map(pieceCount), [16, 8]);
});

test('a bump that hits nothing costs one drop and slows the pot down', () => {
  const start = roundWith([{ x: 300, y: 300, drops: 2 }, { x: 900, y: 500 }]);
  const { round, happenings } = advance(start, [press(1), REST], 1 + steps(TUNING.bump.secondsByDrops[2]));
  assert.deepEqual(happenings.map(({ id, drops }) => [id, drops]), [['bump', 2], ['miss', 1]]);
  const slow = advanceRound(round, [RIGHT, REST], TUNING).round;
  assert.ok(Math.abs(slow.players[0].x - round.players[0].x - 125 / STEPS_PER_SECOND) < 1e-6);
});

test('a bump passes through a pot that was hit a moment ago', () => {
  const start = roundWith([{ x: 500, drops: 1 }, { x: 580, safeSecondsLeft: 1.2 }]);
  const passing = advance(start, [press(1), REST], 1 + steps(TUNING.bump.secondsByDrops[1]));
  assert.deepEqual(idsOf(passing), ['bump', 'miss']);
});

test('a press in the opening or in the rest of 0.8 seconds is refused', () => {
  const start = createRoundState('duo', 1, TUNING);
  assert.deepEqual(idsOf(advance(start, [press(1), REST], 1)), ['refused']);
  assert.equal(canBump(start, 0, TUNING), false);
  const bumped = advance(roundWith([{ x: 300, y: 250 }, {}]), [press(0, 1), REST], steps(TUNING.bump.restSeconds) - 1).round;
  assert.equal(canBump(bumped, 0, TUNING), false);
  const rested = advance(bumped, [REST, REST], 1).round;
  assert.equal(canBump(rested, 0, TUNING), true);
});

test('a bump goes the way the pot faces, or the way it is aimed', () => {
  const start = roundWith([{ x: 400, y: 380 }, { x: 1100 }]);
  const faced = advance(advance(start, [{ x: 0, y: -1, press: false }, REST], 1).round, [press(0), REST], 5).round.players[0];
  assert.ok(faced.y < 330 && faced.x === 400);
  const aimed = advance(start, [{ ...press(0), aim: { x: -1, y: 0 } }, REST], 5).round.players[0];
  assert.ok(aimed.x < 350 && aimed.y === 380);
});

test('the round ends at second 75, the pot with the most pieces leads and equal pieces are a draw', () => {
  const last = roundWith([{ slots: slotsOf(0, 13) }, { slots: slotsOf(1, 11) }], { stepCount: TUNING.roundSeconds * STEPS_PER_SECOND - 1 });
  assert.equal(last.finished, false);
  const { round } = advance(last, [REST, REST], 1);
  assert.equal(round.finished, true);
  assert.equal(secondsLeft(round, TUNING), 0);
  assert.throws(() => advanceRound(round, [REST, REST], TUNING), /finished/);
  const result = roundResult(round, 'timeUp');
  assert.equal(result.leader, 0);
  assert.deepEqual(result.players.map(({ score }) => score), [13, 11]);
  assert.equal(leaderOf(createRoundState('duo', 1, TUNING)), null);
});

test('a change of the lead is reported once', () => {
  const { happenings } = advance(roundWith([{ x: 500, drops: 1 }, { x: 580 }]), [press(1), REST], 20);
  assert.deepEqual(happenings.filter(({ id }) => id === 'lead'), [{ id: 'lead', leader: 0 }]);
});

test('a tap is short and stays in place', () => {
  assert.equal(isTap(TUNING.input.tapMilliseconds, TUNING.input.tapTravel, TUNING), true);
  assert.equal(isTap(TUNING.input.tapMilliseconds + 1, 0, TUNING), false);
  assert.equal(isTap(0, TUNING.input.tapTravel + 1, TUNING), false);
});
