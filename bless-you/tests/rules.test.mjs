// DESIGN.md 的 Rule 表的每一行在这里有一项检查。时间一步是 1/60 秒，与画面相同。
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MODE_PLAYER_COUNTS, OFFERED_MODES } from '../src/modes.js';
import { advanceRound, canBreathe, createRoundState, isTap, purpleShare, roundEndReason, roundResult, roundWinner, sneezeReach } from '../src/rules.js';
import { TUNING } from '../src/tuning.js';

const STEP_SECONDS = 1 / 60;
const { field, breath, sneeze, hit, germs } = TUNING;
const MIDDLE = { x: field.left + field.width / 2, y: field.top + field.height / 2 };
const REST = { x: 0, y: 0, held: false, pressed: false, released: false, interrupted: false };
const HOLD = { ...REST, held: true };
const near = (actual, wanted, label, tolerance = 0.01) => assert.ok(Math.abs(actual - wanted) <= tolerance, `${label}: ${actual}, wanted ${wanted}`);

// 刚刚开始的一局，动作键已经有作用。changes[index] 改变玩家 index
function createOpenRound(changes = [{}, {}]) {
  const round = createRoundState('duo', TUNING);
  return { ...round, openingSecondsLeft: 0, players: round.players.map((player, index) => ({ ...player, ...changes[index] })) };
}

// 用同样的操作前进 seconds 秒，返回最后的 round 与途中全部的事件
function run(round, inputs, seconds) {
  let current = round;
  const events = [];
  for (let step = 0; step < Math.round(seconds / STEP_SECONDS); step += 1) {
    const next = advanceRound(current, inputs, STEP_SECONDS, TUNING);
    current = next.round;
    events.push(...next.events);
  }
  return { round: current, events };
}

const typesOf = (events) => events.map(({ type }) => type);
// 玩家 1 在中央朝右，玩家 2 在他右边 distance 远的地方
const duelAt = (distance, first = {}, second = {}) =>
  createOpenRound([{ ...MIDDLE, facing: 0, ...first }, { x: MIDDLE.x + distance, y: MIDDLE.y, facing: Math.PI, ...second }]);
const FULL = { breathSeconds: breath.fullSeconds };
const letGo = (round) => advanceRound(round, [REST, REST], STEP_SECONDS, TUNING);

test('the game offers two players', () => {
  assert.deepEqual(OFFERED_MODES, ['duo']);
  assert.equal(MODE_PLAYER_COUNTS.duo, 2);
  assert.throws(() => createRoundState('no-such-mode', TUNING), /Unknown mode/);
});

test('Round: only the clock ends it, after 75 seconds', () => {
  const almost = run(createRoundState('duo', TUNING), [REST, REST], 74.9).round;
  assert.equal(roundEndReason(almost), null);
  assert.equal(roundEndReason(run(almost, [REST, REST], 0.2).round), 'timeUp');
});

test('Field: the middle of a figure stays inside the walls', () => {
  const corner = run(createOpenRound(), [{ ...REST, x: -1, y: -1 }, { ...REST, x: 1, y: 1 }], 5).round;
  assert.deepEqual([corner.players[0].x, corner.players[0].y], [field.left, field.top]);
  assert.deepEqual([corner.players[1].x, corner.players[1].y], [field.left + field.width, field.top + field.height]);
});

test('Start: 250 to each side of the middle, facing each other, and the figures pass through each other', () => {
  const [first, second] = createRoundState('duo', TUNING).players;
  assert.deepEqual([first.x, first.y, first.facing], [MIDDLE.x - 250, MIDDLE.y, 0]);
  assert.deepEqual([second.x, second.y, second.facing], [MIDDLE.x + 250, MIDDLE.y, Math.PI]);
  const crossed = run(createOpenRound(), [{ ...REST, x: 1 }, { ...REST, x: -1 }], 1).round.players;
  assert.ok(crossed[0].x > crossed[1].x);
});

test('Walk: 300 per second, 170 while breathing in, the same along a diagonal', () => {
  const start = createOpenRound();
  const walked = (input) => {
    const { players } = run(start, [input, REST], 0.5).round;
    return Math.hypot(players[0].x - start.players[0].x, players[0].y - start.players[0].y);
  };
  near(walked({ ...REST, x: 1 }), 150, 'walking');
  near(walked({ ...REST, x: 1, y: 1 }), 150, 'walking along a diagonal');
  near(walked({ ...HOLD, x: 1 }), 85, 'walking with a breath');
});

test('Facing: the last walked direction, kept while standing', () => {
  const walked = run(createOpenRound(), [{ ...REST, y: 1 }, REST], 0.1).round;
  assert.equal(walked.players[0].facing, Math.PI / 2);
  assert.equal(run(walked, [REST, REST], 0.5).round.players[0].facing, Math.PI / 2);
});

test('Germs: 10 each at the start, and 1 more each at every 5 seconds', () => {
  const start = createRoundState('duo', TUNING);
  const germsOf = (round) => round.players.map((player) => player.germs);
  assert.deepEqual(germsOf(start), [10, 10]);
  const early = run(start, [REST, REST], 4.9);
  assert.deepEqual(germsOf(early.round), [10, 10]);
  const later = run(early.round, [REST, REST], 0.2);
  assert.deepEqual(germsOf(later.round), [11, 11]);
  assert.deepEqual(typesOf(later.events), ['grow']);
  assert.deepEqual(germsOf(run(start, [REST, REST], 75.1).round), [24, 24]);
});

test('Opening: the key works from 0.7 seconds, and a press before that is refused', () => {
  const start = createRoundState('duo', TUNING);
  assert.equal(canBreathe(start, 0), false);
  const { events } = advanceRound(start, [{ ...REST, pressed: true, released: true }, REST], STEP_SECONDS, TUNING);
  assert.deepEqual(events, [{ type: 'refused', player: 0 }]);
  const held = run(start, [HOLD, REST], 0.65);
  assert.equal(held.round.players[0].breathSeconds, null);
  assert.ok(run(held.round, [HOLD, REST], 0.1).round.players[0].breathSeconds > 0, 'a key held through the opening starts the breath');
});

test('Breath: full at 2.5 seconds, and it bursts out by itself at 4.0 seconds', () => {
  const almost = run(createOpenRound(), [HOLD, REST], 2.4);
  assert.deepEqual(typesOf(almost.events), ['breath']);
  const full = run(almost.round, [HOLD, REST], 0.2);
  assert.deepEqual(typesOf(full.events), ['full']);
  const held = run(full.round, [HOLD, REST], 1.35);
  assert.deepEqual(held.events, []);
  const burst = run(held.round, [HOLD, REST], 0.1);
  assert.equal(burst.events[0].type, 'sneeze');
  assert.equal(burst.events[0].full, true);
});

test('Breath: one press and release between two steps is a small sneeze', () => {
  const first = advanceRound(createOpenRound(), [{ ...REST, pressed: true, released: true }, REST], STEP_SECONDS, TUNING);
  assert.deepEqual(typesOf(first.events), ['breath']);
  const second = letGo(first.round);
  assert.deepEqual(second.events.map(({ type, full }) => ({ type, full })), [{ type: 'sneeze', full: false }]);
});

test('Breath: an interruption ends it without a sneeze, and the next press starts a new one', () => {
  for (const breathSeconds of [0.5, breath.fullSeconds, breath.fullSeconds + breath.holdSeconds]) {
    const { round, events } = advanceRound(duelAt(80, { breathSeconds }), [{ ...REST, interrupted: true }, REST], STEP_SECONDS, TUNING);
    assert.deepEqual(events, [], `a breath of ${breathSeconds} s`);
    assert.equal(round.players[0].breathSeconds, null);
    assert.deepEqual(round.players.map((player) => player.germs), [germs.start, germs.start]);
    assert.equal(canBreathe(round, 0), true, 'the key needs no rest');
  }
  const both = advanceRound(duelAt(80, FULL, FULL), [{ ...REST, interrupted: true }, REST], STEP_SECONDS, TUNING);
  assert.deepEqual(both.events.map(({ type, player }) => [type, player]), [['sneeze', 1], ['hit', 1]], 'only the breath of the interrupted player ends');
  const again = advanceRound(duelAt(80, FULL), [{ ...HOLD, pressed: true, interrupted: true }, REST], STEP_SECONDS, TUNING);
  assert.deepEqual(typesOf(again.events), ['breath']);
});

test('Sneeze: it hits up to 30 degrees to each side of the facing direction', () => {
  const at = (degrees) => {
    const angle = (degrees * Math.PI) / 180;
    return createOpenRound([{ ...MIDDLE, facing: 0, ...FULL }, { x: MIDDLE.x + Math.cos(angle) * 200, y: MIDDLE.y + Math.sin(angle) * 200 }]);
  };
  for (const degrees of [0, 29, -29]) assert.equal(letGo(at(degrees)).events[0].hit, true, `${degrees} degrees`);
  for (const degrees of [31, -31, 180]) assert.equal(letGo(at(degrees)).events[0].hit, false, `${degrees} degrees`);
});

test('Reach: from 90 to 280 with the breath, from middle to middle', () => {
  assert.equal(sneezeReach(0, TUNING), 90);
  assert.equal(sneezeReach(1.25, TUNING), 185);
  assert.equal(sneezeReach(2.5, TUNING), 280);
  assert.equal(sneezeReach(3.9, TUNING), 280);
  assert.equal(letGo(duelAt(279, FULL)).events[0].hit, true);
  assert.equal(letGo(duelAt(281, FULL)).events[0].hit, false);
  assert.equal(letGo(duelAt(184, { breathSeconds: 1.25 })).events[0].hit, true);
  assert.equal(letGo(duelAt(186, { breathSeconds: 1.25 })).events[0].hit, false);
});

test('Reach: with both on one spot the other one flies in the facing direction', () => {
  const { round, events } = letGo(duelAt(0, { ...FULL, facing: Math.PI / 2 }));
  assert.equal(events[0].hit, true);
  const [, target] = run(round, [REST, REST], 0.4).round.players;
  near(target.x, MIDDLE.x, 'x', 0.5);
  near(target.y, MIDDLE.y + 160, 'y', 0.5);
});

test('What moves: 5 germs with a full sneeze, 1 with an early one, never more than the sneezer has', () => {
  const germsAfter = (first) => letGo(duelAt(80, first)).round.players.map((player) => player.germs);
  assert.deepEqual(germsAfter(FULL), [5, 15]);
  assert.deepEqual(germsAfter({ breathSeconds: 2.4 }), [9, 11]);
  assert.deepEqual(germsAfter({ ...FULL, germs: 3 }), [0, 13]);
  const { round, events } = letGo(duelAt(80, { ...FULL, germs: 0 }));
  assert.deepEqual(round.players.map((player) => player.germs), [0, 10]);
  assert.equal(events[1].moved, 0);
  assert.equal(round.lastHitter, 0, 'a hit with no germ counts for the tie');
  assert.ok(round.players[1].flySecondsLeft > 0, 'a hit with no germ blows the other one away');
});

test('Hit: 160 straight away in 0.3 seconds, and 0.8 seconds without steering', () => {
  const { round } = letGo(duelAt(100, FULL));
  const flown = run(round, [REST, { ...REST, y: 1 }], 0.3).round.players[1];
  near(flown.x, MIDDLE.x + 260, 'the flight', 0.5);
  assert.equal(flown.y, MIDDLE.y);
  const tumbling = run(round, [REST, { ...REST, y: 1 }], 0.75).round.players[1];
  assert.equal(tumbling.y, MIDDLE.y);
  assert.ok(run(round, [REST, { ...REST, y: 1 }], 0.9).round.players[1].y > MIDDLE.y);
});

test('Hit: the flight stops at a wall without sliding', () => {
  const right = field.left + field.width;
  const round = createOpenRound([
    { x: right - 100, y: MIDDLE.y - 40, facing: Math.atan2(40, 60), ...FULL },
    { x: right - 40, y: MIDDLE.y },
  ]);
  const target = run(letGo(round).round, [REST, REST], 0.5).round.players[1];
  near(target.x, right, 'the wall');
  near(target.y, MIDDLE.y + (40 * 40) / 60, 'the place where the flight meets the wall', 0.5);
});

test('Protection: 1.2 seconds from the hit no sneeze hits, and the figure acts from 0.8 seconds', () => {
  const { round } = letGo(duelAt(100, FULL));
  const at = (seconds) => {
    const later = run(round, [REST, REST], seconds).round;
    const [first, second] = later.players;
    return { ...later, players: [{ ...first, ...FULL, x: second.x - 100 }, second] };
  };
  assert.equal(letGo(at(1.1)).events[0].hit, false);
  assert.equal(letGo(at(1.25)).events[0].hit, true);
  const back = run(at(0.85), [HOLD, { ...HOLD, x: -1 }], 0.1).round.players[1];
  assert.ok(back.safeSecondsLeft > 0 && back.breathSeconds > 0 && back.facing === Math.PI, 'it walks and breathes in while protected');
});

test('Breath of the one who is hit: it goes on filling, and a tumbling figure lets it go', () => {
  const { round } = advanceRound(duelAt(100, FULL, { breathSeconds: 1 }), [REST, HOLD], STEP_SECONDS, TUNING);
  const later = run(round, [REST, HOLD], 0.5).round;
  near(later.players[1].breathSeconds, 1.5, 'the breath', 0.05);
  assert.ok(later.players[1].tumbleSecondsLeft > 0);
  const { events } = letGo(later);
  assert.deepEqual([events[0].type, events[0].player, events[0].facing], ['sneeze', 1, Math.PI]);
});

test('Breath of the one who is hit: a breath starts and bursts during a tumble', () => {
  const start = letGo(duelAt(100, FULL)).round;
  assert.deepEqual(typesOf(run(start, [REST, HOLD], 0.1).events), ['breath']);
  const { round } = advanceRound(duelAt(100, FULL, { breathSeconds: 3.7 }), [REST, HOLD], STEP_SECONDS, TUNING);
  const burst = run(round, [REST, HOLD], 0.4);
  assert.deepEqual(typesOf(burst.events).filter((type) => type === 'sneeze'), ['sneeze']);
  assert.ok(burst.round.players[1].tumbleSecondsLeft > 0);
});

test('After a sneeze: the key rests 0.8 seconds while walking goes on, and a held key starts the next breath', () => {
  const { round } = letGo(duelAt(400, FULL));
  const pressed = advanceRound(round, [{ ...HOLD, pressed: true, x: 1 }, REST], STEP_SECONDS, TUNING);
  assert.deepEqual(pressed.events, [{ type: 'refused', player: 0 }]);
  const resting = run(pressed.round, [{ ...HOLD, x: 1 }, REST], 0.7);
  assert.equal(resting.round.players[0].breathSeconds, null);
  assert.ok(resting.round.players[0].x > MIDDLE.x + 200);
  assert.deepEqual(typesOf(run(resting.round, [HOLD, REST], 0.1).events), ['breath']);
});

test('Two sneezes in the same step: both count, the germs cross and both fly', () => {
  const { round, events } = letGo(duelAt(200, { ...FULL, germs: 3 }, { ...FULL, germs: 12 }));
  assert.deepEqual(typesOf(events), ['sneeze', 'hit', 'sneeze', 'hit']);
  assert.deepEqual(round.players.map((player) => player.germs), [3 - 3 + 5, 12 - 5 + 3]);
  assert.ok(round.players.every(({ flySecondsLeft }) => flySecondsLeft > 0));
  assert.equal(round.lastHitter, null);
});

test('Face: pink up to 1.0 second of breath, purple at 2.5 seconds', () => {
  assert.equal(purpleShare(null, TUNING), 0);
  assert.equal(purpleShare(1, TUNING), 0);
  assert.equal(purpleShare(1.75, TUNING), 0.5);
  assert.equal(purpleShare(2.5, TUNING), 1);
  assert.equal(purpleShare(3.9, TUNING), 1);
});

test('Winner: fewer germs, then the last hit, otherwise a draw', () => {
  const winner = (first, second, lastHitter) => roundWinner({ players: [{ germs: first }, { germs: second }], lastHitter });
  assert.equal(winner(8, 12, 1), 0);
  assert.equal(winner(12, 8, 0), 1);
  assert.equal(winner(10, 10, 1), 1);
  assert.equal(winner(10, 10, null), null);
  const quiet = run(createRoundState('duo', TUNING), [REST, REST], 75.1).round;
  assert.deepEqual(roundResult(quiet, 'timeUp'), {
    reason: 'timeUp',
    mode: 'duo',
    players: [0, 1].map(() => ({ germs: 24, sneezes: 0, fullSneezes: 0, fullHits: 0 })),
    winner: null,
  });
});

test('the same inputs give the same round, and a step leaves the round before it alone', () => {
  const start = createOpenRound();
  const copy = structuredClone(start);
  const inputs = [{ ...HOLD, x: 1 }, { ...HOLD, x: -1 }];
  assert.deepEqual(run(start, inputs, 5), run(start, inputs, 5));
  assert.deepEqual(start, copy);
});

test('the numbers are those of the rule table', () => {
  assert.deepEqual([breath.holdSeconds, sneeze.restSeconds, hit.safeSeconds, germs.full, germs.early], [1.5, 0.8, 1.2, 5, 1]);
});

test('a tap is short and hardly travels', () => {
  const { tapMilliseconds, tapTravel } = TUNING.input;
  assert.equal(isTap(tapMilliseconds, tapTravel, TUNING), true);
  assert.equal(isTap(tapMilliseconds + 1, 0, TUNING), false);
  assert.equal(isTap(1, tapTravel + 1, TUNING), false);
});
