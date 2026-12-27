import assert from 'node:assert/strict';
import test from 'node:test';
import {
  advanceRound,
  canRip,
  countCells,
  createRoundState,
  gainAt,
  holeCentre,
  holeSteps,
  isTap,
  isTumbling,
  lawnShares,
  leaderOf,
  roundResult,
  roundSteps,
  toSteps,
} from '../src/rules.js';
import { STEPS_PER_SECOND } from '../src/steps.js';
import { TUNING } from '../src/tuning.js';

const REST = { x: 0, y: 0, press: false };
const RIP = { x: 0, y: 0, press: true };
const RIGHT = { x: 1, y: 0, press: false };
const { field, hole: HOLE } = TUNING;

// 一局刚刚开始的样子。changes[index] 换上玩家 index 的数值，lawn 换上 owner 等数值
function roundWith(changes = [{}, {}], lawn = {}) {
  const round = createRoundState('duo', TUNING);
  return { ...round, ...lawn, players: round.players.map((player, index) => ({ ...player, ...changes[index] })) };
}

// 用同样的操作前进 stepCount 步，第一步之后不再按动作键
function advance(start, orders, stepCount) {
  let round = start;
  const happenings = [];
  for (let step = 0; step < stepCount; step += 1) {
    const result = advanceRound(round, step === 0 ? orders : orders.map((order) => ({ ...order, press: false })), TUNING);
    round = result.round;
    happenings.push(...result.happenings);
  }
  return { round, happenings };
}

const idsOf = ({ happenings }) => happenings.map(({ id }) => id);
const lawnOf = (ownerOf) => ({
  owner: Array.from({ length: field.columns * field.rows }, (unused, cell) => ownerOf(cell % field.columns, Math.floor(cell / field.columns))),
});

test('both players start with half of the lawn, and the border steps left and right', () => {
  const round = createRoundState('duo', TUNING);
  assert.deepEqual(countCells(round), [140, 140]);
  assert.equal(leaderOf(round), null);
  const cellsInRow = (row) => round.owner.slice(row * field.columns, (row + 1) * field.columns).filter((owner) => owner === 0).length;
  assert.deepEqual([0, 2, 4].map(cellsInRow), [16, 12, 14]);
});

test('a player walks 260 a second, and stops 20 before the edge of the lawn', () => {
  const { round } = advance(roundWith(), [RIGHT, REST], STEPS_PER_SECOND);
  assert.ok(Math.abs(round.players[0].x - (480 + 260)) < 1e-6);
  const far = advance(roundWith(), [{ ...RIGHT, x: -1 }, REST], STEPS_PER_SECOND * 3).round.players[0];
  assert.equal(far.x, field.left + 20);
});

test('a press opens a hole 80 ahead of the player, and it closes 1.8 seconds later', () => {
  assert.equal(holeSteps(TUNING), 108);
  const ripped = advance(roundWith(), [RIP, REST], 1);
  assert.deepEqual(idsOf(ripped), ['rip']);
  const [hole] = ripped.round.holes;
  assert.deepEqual([hole.player, hole.x, hole.y], [0, 560, 380]);
  ripped.round.open.forEach((id, cell) => {
    const x = field.left + ((cell % field.columns) + 0.5) * field.cellSize;
    const y = field.top + (Math.floor(cell / field.columns) + 0.5) * field.cellSize;
    assert.equal(id === hole.id, Math.hypot(x - hole.x, y - hole.y) <= HOLE.radius, `cell ${cell}`);
  });
  const almost = advance(ripped.round, [REST, REST], holeSteps(TUNING) - 2).round;
  assert.equal(almost.holes.length, 1);
  const closed = advance(almost, [REST, REST], 1).round;
  assert.equal(closed.holes.length, 0);
  assert.ok(closed.open.every((id) => id === 0));
});

test('every cell of a hole takes the colour that has more cells on its edge', () => {
  const start = roundWith([{ x: 540, y: 280 }, {}]);
  const expected = gainAt(start, 0, TUNING);
  assert.ok(expected > 0);
  const { round, happenings } = advance(start, [RIP, REST], holeSteps(TUNING));
  const grown = happenings.find(({ id }) => id === 'grow');
  assert.deepEqual([grown.player, grown.by, grown.changedCells.length], [0, 0, expected]);
  assert.deepEqual(countCells(round), [140 + expected, 140 - expected]);
  assert.equal(round.players[0].wonCells, expected);
  assert.deepEqual(happenings.at(-1), { id: 'lead', leader: 0 });
});

test('a hole in the middle of the lawn of the other player changes nothing', () => {
  const start = roundWith([{ x: 920 }, { x: 1160 }]);
  assert.equal(gainAt(start, 0, TUNING), 0);
  const result = advance(start, [RIP, REST], holeSteps(TUNING));
  assert.deepEqual(idsOf(result), ['rip', 'calm']);
  assert.deepEqual(countCells(result.round), [140, 140]);
});

test('an edge with as many cells of both colours leaves every cell as it is', () => {
  // 洞的中心在 x 640，正好在第 14 与第 15 列之间，左右两半的颜色不同
  const start = roundWith([{ x: 560 }, { x: 1160 }], lawnOf((column) => (column < 14 ? 0 : 1)));
  const result = advance(start, [RIP, REST], holeSteps(TUNING));
  assert.deepEqual(idsOf(result), ['rip', 'calm']);
  assert.deepEqual(result.round.owner, start.owner);
});

test('a player who stands still and presses each time the key is free wins the cells', () => {
  let round = roundWith([{ x: 541, y: 380 }, { x: 1160 }]);
  const expected = gainAt(round, 0, TUNING);
  assert.ok(expected >= TUNING.lesson.smallestGain);
  const closedAt = [];
  while (!round.finished) {
    const result = advanceRound(round, [canRip(round, 0) ? RIP : REST, REST], TUNING);
    round = result.round;
    for (const { id, changedCells } of result.happenings) if (id === 'grow') closedAt.push([round.stepCount, changedCells.length]);
  }
  assert.deepEqual(closedAt[0], [holeSteps(TUNING), expected]);
  assert.ok(countCells(round)[0] >= 140 + expected);
});

test('a new hole leaves the cells of an open hole of the same player to that hole', () => {
  const start = roundWith([{ x: 480 }, { x: 1160 }]);
  const first = advance(start, [RIP, REST], toSteps(HOLE.restSeconds)).round;
  const moved = { ...first, players: first.players.with(0, { ...first.players[0], x: 540 }) };
  const second = advance(moved, [RIP, REST], 1).round;
  first.open.forEach((id, cell) => id === 1 && assert.equal(second.open[cell], 1));
  assert.ok(second.open.includes(2));
  const afterFirst = advance(second, [REST, REST], holeSteps(TUNING) - toSteps(HOLE.restSeconds) - 1).round;
  assert.deepEqual(afterFirst.holes.map(({ id }) => id), [2]);
  assert.ok(!afterFirst.open.includes(1));
});

test('a cell under holes of both players belongs to the one ripped last', () => {
  const start = roundWith([{ x: 480 }, { x: 720 }]);
  const first = advance(start, [RIP, REST], 10).round;
  const second = advance(first, [REST, RIP], 1).round;
  const shared = first.open.flatMap((id, cell) => (id === 1 && second.open[cell] === 2 ? [cell] : []));
  assert.ok(shared.length > 0);
  const afterFirst = advance(second, [REST, REST], holeSteps(TUNING) - 11).round;
  assert.deepEqual(afterFirst.holes.map(({ id }) => id), [2]);
  assert.ok(shared.every((cell) => afterFirst.open[cell] === 2));
});

test('the key rests 1.2 seconds after a hole, and a press during the rest does nothing', () => {
  const ripped = advance(roundWith(), [RIP, REST], 1).round;
  assert.equal(canRip(ripped, 0), false);
  const refused = advance(ripped, [RIP, REST], 1);
  assert.deepEqual(idsOf(refused), ['refused']);
  assert.equal(refused.round.players[0].rips, 1);
  const rested = advance(ripped, [REST, REST], toSteps(HOLE.restSeconds) - 1).round;
  assert.equal(canRip(rested, 0), true);
  assert.equal(advance(rested, [RIP, REST], 1).round.players[0].rips, 2);
});

test('a hole under the other player throws that player 150 away from its middle, to stumble for 0.9 seconds', () => {
  const { round, happenings } = advance(roundWith([{ x: 480 }, { x: 600 }]), [RIP, REST], 1);
  assert.deepEqual(happenings.map(({ id, player }) => [id, player]), [['rip', 0], ['toss', 1]]);
  assert.equal(round.players[1].x, 560 + 150);
  assert.deepEqual([round.players[0].tosses, round.players[1].falls], [1, 1]);
  assert.ok(isTumbling(round, 1));
  const stumbling = advance(round, [REST, RIGHT], 10).round;
  assert.ok(Math.abs(stumbling.players[1].x - (710 + (260 * 0.4 * 10) / STEPS_PER_SECOND)) < 1e-6);
  assert.equal(isTumbling(advance(round, [REST, REST], toSteps(0.9)).round, 1), false);
});

test('two holes in the same step throw both players, and both holes stand', () => {
  const { round, happenings } = advance(roundWith([{ x: 600 }, { x: 680 }]), [RIP, RIP], 1);
  assert.deepEqual(happenings.map(({ id }) => id).sort(), ['rip', 'rip', 'toss', 'toss']);
  assert.equal(round.holes.length, 2);
});

test('a tap rips towards its place, and the player looks there afterwards', () => {
  const { round } = advance(roundWith(), [{ ...RIP, aim: { x: 0, y: 1 } }, REST], 1);
  assert.deepEqual([round.holes[0].x, round.holes[0].y], [480, 460]);
  assert.deepEqual(holeCentre(round.players[0], TUNING), { x: 480, y: 460 });
});

test('the shares are whole numbers with the sum 100, and a lead of one cell shows', () => {
  assert.deepEqual(lawnShares(createRoundState('duo', TUNING)), [50, 50]);
  const { owner } = lawnOf((column, row) => (column < 14 || (column === 14 && row === 0) ? 0 : 1));
  assert.deepEqual(lawnShares({ owner }), [51, 49]);
  assert.deepEqual(lawnShares({ owner: owner.map((player) => 1 - player) }), [49, 51]);
  assert.deepEqual(lawnShares({ owner: owner.map(() => 1) }), [0, 100]);
});

test('a round lasts 75 seconds, and its result names the leader or a draw', () => {
  const { round } = advance(roundWith(), [REST, REST], roundSteps(TUNING));
  assert.equal(round.finished, true);
  assert.equal(round.stepCount, 75 * STEPS_PER_SECOND);
  assert.throws(() => advanceRound(round, [REST, REST], TUNING), /The round is over/);
  const draw = roundResult(round, 'timeUp');
  assert.equal(draw.leader, null);
  assert.deepEqual(draw.players[0], { score: 140, share: 50, rips: 0, tosses: 0, wonCells: 0 });
  assert.deepEqual(draw.lawn, { owner: round.owner, gardeners: [{ x: 480, y: 380 }, { x: 800, y: 380 }] });
  assert.equal(roundResult({ ...round, ...lawnOf((column) => (column < 10 ? 0 : 1)) }, 'timeUp').leader, 1);
});

test('advanceRound leaves the round it was given as it was', () => {
  const start = advance(roundWith([{ x: 480 }, { x: 600 }]), [RIP, RIP], holeSteps(TUNING) - 1).round;
  const before = structuredClone(start);
  advanceRound(start, [RIP, RIP], TUNING);
  assert.deepEqual(start, before);
});

test('isTap accepts a short press that stays in place', () => {
  const { tapMilliseconds, tapTravel } = TUNING.input;
  assert.equal(isTap(tapMilliseconds, tapTravel, TUNING), true);
  assert.equal(isTap(tapMilliseconds + 1, 0, TUNING), false);
  assert.equal(isTap(10, tapTravel + 1, TUNING), false);
});
