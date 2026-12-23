import assert from 'node:assert/strict';
import { test } from 'node:test';
import { OFFERED_MODES } from '../src/modes.js';
import { advanceRound, createRoundState, isTap, isWarning, keyEffect, lungeLength, pointsAt, pressKey, roundResult, walkSpeed } from '../src/rules.js';
import { TUNING } from '../src/tuning.js';

const REST = [{ x: 0, y: 0 }, { x: 0, y: 0 }];
const STEP_SECONDS = 1 / 60;

// 把玩家与院子放在指定的位置。players 的每一项是这个玩家要改变的部分
function place({ isDay = false, players = [{}, {}], yards = [[], []], ...changes }) {
  const round = createRoundState('duo', TUNING);
  let id = 0;
  return {
    ...round,
    isDay,
    phaseSecondsLeft: isDay ? TUNING.daySeconds : TUNING.nightSeconds,
    players: round.players.map((player, index) => ({ ...player, ...players[index] })),
    yards: yards.map((yard) => yard.map(({ x, y }) => ({ id: id++, x, y }))),
    nextSockId: 100,
    ...changes,
  };
}

function advance(round, seconds, moves = REST) {
  const events = [];
  let current = round;
  for (let elapsed = 0; elapsed < seconds - STEP_SECONDS / 2; elapsed += STEP_SECONDS) {
    const step = advanceRound(current, STEP_SECONDS, moves, TUNING);
    current = step.round;
    events.push(...step.events);
  }
  return { round: current, events };
}

const positions = (yard) => yard.map(({ x, y }) => ({ x, y }));
const types = (events) => events.map(({ type }) => type);

test('the game offers two players, and a round starts as DESIGN.md says', () => {
  assert.deepEqual(OFFERED_MODES, ['duo']);
  const round = createRoundState('duo', TUNING);
  assert.deepEqual(round.players.map(({ x, y, socks, score }) => ({ x, y, socks, score })), [
    { x: 540, y: 400, socks: 0, score: 0 },
    { x: 740, y: 400, socks: 0, score: 0 },
  ]);
  assert.deepEqual(round.yards, [[], []]);
  assert.equal(round.secondsLeft, 80);
  assert.equal(round.isDay, true);
  assert.throws(() => createRoundState('solo', TUNING), /Unknown mode "solo"/);
});

test('a round is four times 8 s of day and 12 s of night, whatever the length of a step', () => {
  for (const seconds of [1 / 60, 0.2, 7]) {
    let round = createRoundState('duo', TUNING);
    const changes = [];
    while (!round.finished) {
      const step = advanceRound(round, seconds, REST, TUNING);
      changes.push(...types(step.events));
      round = step.round;
    }
    assert.deepEqual(changes, Array.from({ length: 4 }, () => ['dusk', 'dawn']).flat());
    assert.ok(Math.abs(round.elapsedSeconds - 80) < 1e-6, `${round.elapsedSeconds} seconds`);
    assert.equal(round.secondsLeft, 0);
  }
});

test('the warning covers the last 2 s of each day and each night', () => {
  const day = createRoundState('duo', TUNING);
  assert.equal(isWarning(advance(day, 5.9).round, TUNING), false);
  assert.equal(isWarning(advance(day, 6.1).round, TUNING), true);
  assert.equal(isWarning(advance(day, 8.1).round, TUNING), false);
  assert.equal(isWarning(advance(day, 17.9).round, TUNING), false);
  assert.equal(isWarning(advance(day, 18.1).round, TUNING), true);
});

test('walking is 340 px/s, and 34 px/s less for each sock', () => {
  for (const socks of [0, 1, 2, 3]) {
    const start = place({ players: [{ x: 300, y: 300, socks }, {}] });
    const [player] = advance(start, 0.5, [{ x: 0, y: 1 }, { x: 0, y: 0 }]).round.players;
    assert.ok(Math.abs(player.y - 300 - (340 - 34 * socks) / 2) < 1e-6, `${socks} socks: ${player.y - 300} px in half a second`);
  }
});

test('the fence is closed by day and open by night, and the walking area has its borders', () => {
  const inward = [{ x: 1, y: 0 }, { x: -1, y: 0 }];
  const [left, right] = advance(place({ isDay: true }), 2, inward).round.players;
  assert.ok(left.x < 640 && right.x > 640, `${left.x} and ${right.x}`);
  const [thief, otherThief] = advance(place({}), 1, inward).round.players;
  assert.ok(thief.x > 640 && otherThief.x < 640);
  const corner = Math.SQRT1_2;
  const [topLeft, bottomRight] = advance(place({}), 5, [{ x: -corner, y: -corner }, { x: corner, y: corner }]).round.players;
  assert.deepEqual([topLeft.x, topLeft.y, bottomRight.x, bottomRight.y], [20, 110, 1260, 700]);
});

test('the cart gives a sock every 0.3 s within 60 px, by day, until the arms hold 3', () => {
  const near = place({ isDay: true, players: [{ x: 580 }, { x: 701 }] });
  const { round, events } = advance(near, 0.65);
  assert.equal(round.players[0].socks, 2);
  assert.equal(round.players[1].socks, 0, '61 px away there is no sock');
  assert.deepEqual(events.map(({ type, player, socks }) => ({ type, player, socks })), [
    { type: 'receive', player: 0, socks: 1 },
    { type: 'receive', player: 0, socks: 2 },
  ]);
  const full = advance(near, 3).round;
  assert.equal(full.players[0].socks, 3);
  assert.equal(full.cartSocks, 13);
  assert.equal(advance({ ...near, cartSocks: 1 }, 3).round.players[0].socks, 1, 'the cart holds what is left');
  assert.equal(advance(place({ players: [{ x: 600 }, {}] }), 3).round.players[0].socks, 0, 'by night the cart is gone');
});

test('the cart is new each morning', () => {
  const night = place({ cartSocks: 2, phaseSecondsLeft: 0.1 });
  assert.equal(advance(night, 0.2).round.cartSocks, 16);
});

test('the first case that fits applies: catch, hang, snatch, lunge', () => {
  // 玩家 1 在自己的院子里带着袜子，小偷就在旁边：catch 在 hang 之前
  const thiefNear = { players: [{ x: 300, y: 300, socks: 1 }, { x: 350, y: 300 }] };
  assert.equal(keyEffect(place(thiefNear), 0, TUNING), 'catch');
  assert.equal(keyEffect(place({ players: [thiefNear.players[0], { x: 381, y: 300 }] }), 0, TUNING), 'hang', 'the thief is 81 px away');
  assert.equal(keyEffect(place({ players: [{ x: 300, y: 300, socks: 0 }, { x: 381, y: 300 }] }), 0, TUNING), 'lunge');
  // 离自己挂着的袜子太近时，手里的袜子挂不上
  const crowded = { players: [{ x: 300, y: 300, socks: 1 }, {}], yards: [[{ x: 370, y: 300 }], []] };
  assert.equal(keyEffect(place(crowded), 0, TUNING), 'lunge');
  assert.equal(keyEffect(place({ ...crowded, yards: [[{ x: 371, y: 300 }], []] }), 0, TUNING), 'hang');
  // 在对手的院子里
  const robbery = { players: [{ x: 800, y: 300, socks: 2 }, { x: 1200, y: 600 }], yards: [[], [{ x: 870, y: 300 }]] };
  assert.equal(keyEffect(place(robbery), 0, TUNING), 'snatch');
  assert.equal(keyEffect(place({ ...robbery, yards: [[], [{ x: 871, y: 300 }]] }), 0, TUNING), 'lunge');
  assert.equal(keyEffect(place({ ...robbery, players: [{ x: 800, y: 300, socks: 3 }, robbery.players[1]] }), 0, TUNING), 'lunge', 'full arms');
});

test('by day the key hangs or lunges', () => {
  const near = { isDay: true, players: [{ x: 620, y: 300, socks: 1 }, { x: 660, y: 300 }] };
  assert.equal(keyEffect(place(near), 0, TUNING), 'hang');
  assert.equal(keyEffect(place(near), 1, TUNING), 'lunge');
});

test('a rival across the fence is safe', () => {
  const across = place({ players: [{ x: 620, y: 300 }, { x: 645, y: 300, socks: 2 }] });
  assert.equal(keyEffect(across, 0, TUNING), 'lunge');
  const { round, event } = pressKey(across, 0, TUNING);
  assert.equal(event.type, 'lunge');
  assert.deepEqual([round.players[1].x, round.players[1].socks], [645, 2]);
  // 小偷也抓不到主人
  assert.equal(keyEffect(place({ players: [{ x: 700, y: 300 }, { x: 710, y: 300 }] }), 0, TUNING), 'lunge');
});

test('hanging puts one sock on the spot, and snatching takes the nearest one', () => {
  const hung = pressKey(place({ isDay: true, players: [{ x: 300, y: 300, socks: 2 }, {}] }), 0, TUNING).round;
  assert.deepEqual(positions(hung.yards[0]), [{ x: 300, y: 300 }]);
  assert.equal(hung.players[0].socks, 1);
  const yard = [{ x: 850, y: 300 }, { x: 820, y: 300 }, { x: 760, y: 300 }];
  const snatched = pressKey(place({ players: [{ x: 800, y: 300 }, {}], yards: [[], yard] }), 0, TUNING);
  assert.deepEqual(positions(snatched.round.yards[1]), [yard[0], yard[2]]);
  assert.equal(snatched.round.players[0].socks, 1);
  assert.deepEqual([snatched.event.x, snatched.event.y], [820, 300]);
});

test('a catch sends the thief home and gives the socks to the catcher', () => {
  for (const [index, homeX] of [[0, 1220], [1, 60]]) {
    const thief = { x: index === 0 ? 350 : 930, y: 250, socks: 2 };
    const catcher = { x: index === 0 ? 300 : 980, y: 250 };
    const { round } = pressKey(place({ players: index === 0 ? [catcher, thief] : [thief, catcher] }), index, TUNING);
    assert.deepEqual([round.players[1 - index].x, round.players[1 - index].y, round.players[1 - index].socks], [homeX, 250, 0]);
    assert.equal(round.players[index].socks, 2);
    assert.deepEqual(round.yards, [[], []]);
  }
});

test('what the arms of the catcher cannot hold hangs where the thief stood, also close to another sock', () => {
  const caught = pressKey(place({ players: [{ x: 300, y: 250, socks: 2 }, { x: 350, y: 250, socks: 3 }], yards: [[{ x: 360, y: 250 }], []] }), 0, TUNING).round;
  assert.equal(caught.players[0].socks, 3);
  assert.deepEqual(positions(caught.yards[0]), [{ x: 360, y: 250 }, { x: 350, y: 250 }, { x: 350, y: 250 }]);
  assert.equal(new Set(caught.yards[0].map(({ id }) => id)).size, 3, 'every sock has its own id');
  const full = pressKey(place({ players: [{ x: 300, y: 250, socks: 3 }, { x: 350, y: 250, socks: 1 }] }), 0, TUNING).round;
  assert.equal(full.players[0].socks, 3);
  assert.equal(full.yards[0].length, 1);
});

test('at dawn a thief goes home and leaves the socks in the yard they came from; at home the socks stay in the arms', () => {
  const night = place({ players: [{ x: 1100, y: 200, socks: 2 }, { x: 900, y: 600, socks: 1 }], phaseSecondsLeft: 0.01 });
  const { round, events } = advanceRound(night, 0.02, REST, TUNING);
  assert.deepEqual(round.players.map(({ x, y, socks }) => ({ x, y, socks })), [{ x: 540, y: 200, socks: 0 }, { x: 900, y: 600, socks: 1 }]);
  assert.deepEqual(positions(round.yards[1]), [{ x: 1100, y: 200 }, { x: 1100, y: 200 }]);
  assert.deepEqual(round.players.map(({ score }) => score), [0, 6], 'both socks count 3 for player 2, the sock in the arms counts nothing');
  assert.deepEqual(types(events), ['dawn', 'count', 'count']);
  assert.equal(round.isDay, true);
  assert.ok(round.secondsLeft < night.secondsLeft, 'the clock goes on');
  const second = advanceRound(place({ players: [{}, { x: 100, y: 500, socks: 1 }], phaseSecondsLeft: 0.01 }), 0.02, REST, TUNING).round;
  assert.deepEqual([second.players[1].x, second.players[1].y, second.yards[0].length, second.players[0].score], [740, 500, 1, 3]);
});

test('two thieves at the same dawn both go home, and each leaves the socks in the yard they came from', () => {
  const night = place({
    players: [{ x: 1100, y: 200, socks: 2 }, { x: 400, y: 500, socks: 3 }],
    yards: [[{ x: 600, y: 300 }], [{ x: 900, y: 600 }]],
    phaseSecondsLeft: 0.01,
  });
  const { round } = advanceRound(night, 0.02, REST, TUNING);
  assert.deepEqual(round.players.map(({ x, y, socks }) => ({ x, y, socks })), [{ x: 540, y: 200, socks: 0 }, { x: 740, y: 500, socks: 0 }]);
  assert.deepEqual(positions(round.yards[0]), [{ x: 600, y: 300 }, { x: 400, y: 500 }, { x: 400, y: 500 }, { x: 400, y: 500 }]);
  assert.deepEqual(positions(round.yards[1]), [{ x: 900, y: 600 }, { x: 1100, y: 200 }, { x: 1100, y: 200 }]);
  assert.equal(new Set(round.yards.flat().map(({ id }) => id)).size, 7, 'every sock has its own id');
  // 院子 0：1 + 3 x 2；院子 1：2 + 2 x 3
  assert.deepEqual(round.players.map(({ score }) => score), [7, 8]);
});

test('at the last dawn a thief’s socks count for the owner of the yard, and the result holds these points', () => {
  const night = place({
    players: [{ x: 300, y: 600, socks: 1, score: 10 }, { x: 200, y: 350, socks: 2, score: 12 }],
    yards: [[], [{ x: 700, y: 300 }]],
    cycle: TUNING.cycles - 1,
    phaseSecondsLeft: 0.01,
    secondsLeft: 0.01,
  });
  const { round } = advanceRound(night, 0.02, REST, TUNING);
  assert.equal(round.finished, true);
  assert.deepEqual([round.players[1].x, round.players[1].y, round.players[1].socks], [740, 350, 0]);
  assert.deepEqual(positions(round.yards[0]), [{ x: 200, y: 350 }, { x: 200, y: 350 }]);
  // 玩家 1：10 + 2 x 3；玩家 2：12 + 1
  const result = roundResult(round);
  assert.deepEqual(result.players.map(({ score }) => score), [16, 13]);
  assert.equal(result.leader, 0);
});

test('hanging socks stay for the next day and count again at each dawn', () => {
  const start = place({ yards: [[{ x: 500, y: 300 }], [{ x: 900, y: 300 }]] });
  const first = advance(start, 12.05).round;
  assert.deepEqual(first.players.map(({ score }) => score), [1, 2]);
  const secondDawn = advance(first, 20).round;
  assert.deepEqual(secondDawn.players.map(({ score }) => score), [2, 4]);
});

test('a sock is worth 1 below 200 px from the fence, 2 from 200, and 3 from 400', () => {
  for (const side of [-1, 1]) {
    const worth = [0, 199, 200, 399, 400, 620].map((distance) => pointsAt({ x: 640 + side * distance }, TUNING));
    assert.deepEqual(worth, [1, 1, 2, 2, 3, 3]);
  }
});

test('a lunge is 45 px at most, and shorter by the time since the last one', () => {
  for (const [seconds, length] of [[0, 0], [0.6, 22.5], [1.2, 45], [9, 45]]) assert.ok(Math.abs(lungeLength(seconds, TUNING) - length) < 1e-9);
  const start = place({ players: [{ x: 300, y: 300 }, {}] });
  const lungeDown = (round) => advanceRound(pressKey(round, 0, TUNING, { x: 0, y: 1 }).round, TUNING.lunge.seconds, REST, TUNING).round;
  const first = lungeDown(start);
  assert.ok(Math.abs(first.players[0].y - 345) < 1e-6, `the first lunge of a round goes ${first.players[0].y - 300} px`);
  assert.ok(first.players[0].lungeSecondsLeft < 1e-9);
  const second = lungeDown(first);
  assert.ok(Math.abs(second.players[0].y - first.players[0].y - 4.5) < 1e-6, 'a second one at once goes 0.12 / 1.2 of 45 px');
});

test('a press during a lunge starts the next one', () => {
  const start = pressKey(place({ players: [{ x: 300, y: 300 }, {}] }), 0, TUNING, { x: 1, y: 0 }).round;
  const again = pressKey(advance(start, 0.05).round, 0, TUNING, { x: 0, y: 1 });
  assert.equal(again.event.type, 'lunge');
  assert.equal(again.round.players[0].lungeSecondsLeft, TUNING.lunge.seconds);
  assert.equal(again.round.players[0].lunges, 2);
});

// 夜晚带着袜子从对手的院子向左走，每隔 intervalSeconds 秒 lunge 一次，比一直走路多走的比例
function lungeGain(socks, intervalSeconds) {
  const presses = 20;
  const startX = 1250;
  const toLeft = { x: -1, y: 0 };
  let round = place({ players: [{ x: startX, y: 300, socks }, {}] });
  let travelled = 0;
  for (let press = 0; press < presses; press += 1) {
    round = pressKey(round, 0, TUNING, toLeft).round;
    for (const seconds of [TUNING.lunge.seconds, intervalSeconds - TUNING.lunge.seconds]) {
      round = advanceRound(round, seconds, [toLeft, { x: 0, y: 0 }], TUNING).round;
    }
    travelled += startX - round.players[0].x;
    round = { ...round, phaseSecondsLeft: TUNING.nightSeconds, players: [{ ...round.players[0], x: startX }, round.players[1]] };
  }
  assert.equal(round.players[0].lunges, presses);
  return travelled / (walkSpeed({ socks }, TUNING) * intervalSeconds * presses) - 1;
}

test('a habit of lunging every 1.2 s gains 1.0% with free arms and stays below 5.8% with full arms; every other habit gains less', () => {
  const { distance, seconds, fullAfterSeconds } = TUNING.lunge;
  for (const [socks, limit] of [[0, 0.0103], [1, 0.0226], [2, 0.0379], [3, 0.0576]]) {
    const speed = walkSpeed({ socks }, TUNING);
    const expected = (distance - speed * seconds) / (speed * fullAfterSeconds);
    const measured = lungeGain(socks, fullAfterSeconds);
    assert.ok(Math.abs(measured - expected) < 1e-6, `${socks} socks: ${measured} measured, ${expected} calculated`);
    assert.ok(measured <= limit, `${socks} socks: a gain of ${(measured * 100).toFixed(2)}%`);
    for (const interval of [0.15, 0.3, 0.6, 0.9, 1.5, 2.4]) assert.ok(lungeGain(socks, interval) < measured, `${socks} socks, a lunge every ${interval} s`);
  }
});

test('the result names the higher score, or a tie', () => {
  const scored = (first, second) => roundResult(place({ players: [{ score: first }, { score: second }] }));
  assert.equal(scored(5, 4).leader, 0);
  assert.equal(scored(4, 5).leader, 1);
  assert.equal(scored(4, 4).leader, null);
  assert.deepEqual(scored(5, 4).players[0], { score: 5, hung: 0, snatched: 0, caught: 0 });
});

test('the rule functions leave the round they receive as it is', () => {
  const round = place({ players: [{ x: 300, y: 250, socks: 2 }, { x: 350, y: 250, socks: 3 }] });
  const copy = structuredClone(round);
  pressKey(round, 0, TUNING);
  advanceRound(round, 13, REST, TUNING);
  assert.deepEqual(round, copy);
});

test('a tap is short and nearly still', () => {
  assert.equal(isTap(TUNING.input.tapMilliseconds, TUNING.input.tapTravel, TUNING), true);
  assert.equal(isTap(TUNING.input.tapMilliseconds + 1, 0, TUNING), false);
  assert.equal(isTap(0, TUNING.input.tapTravel + 1, TUNING), false);
});
