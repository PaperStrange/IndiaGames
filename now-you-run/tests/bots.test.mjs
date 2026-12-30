import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createViewer, PLANS, REACTION_SECONDS } from '../src/bots.js';
import { createRoundState } from '../src/rules.js';
import { STEPS_PER_SECOND } from '../src/steps.js';
import { TUNING } from '../src/tuning.js';
import { countChases } from './animals.mjs';
import { playDuel } from './duel.mjs';

const ROUNDS_A_CELL = 40;

// first 对 second 玩 ROUNDS_A_CELL 局，每隔一局交换座位，返回 first 赢的局数减去 second 赢的局数，单位是百分点
function leadOf(first, second) {
  let lead = 0;
  for (let round = 0; round < ROUNDS_A_CELL; round += 1) {
    const isSwapped = round % 2 === 1;
    const { leader } = playDuel(isSwapped ? [second, first] : [first, second], TUNING, round * 7919 + 1).result;
    if (leader !== null) lead += (leader === 0) === isSwapped ? -1 : 1;
  }
  return (100 * lead) / ROUNDS_A_CELL;
}

test('every plan answers with directions and a press that a keyboard can give', () => {
  const round = { ...createRoundState('duo', TUNING, 1), introSecondsLeft: 0 };
  for (const [name, plan] of Object.entries(PLANS)) {
    for (const index of [0, 1]) {
      const { x, y, act } = plan(round, index);
      assert.ok([-1, 0, 1].includes(x) && [-1, 0, 1].includes(y) && typeof act === 'boolean', name);
    }
  }
});

test('a bot sees the other player as they were REACTION_SECONDS ago, and itself as it is now', () => {
  const viewer = createViewer(STEPS_PER_SECOND);
  const base = createRoundState('duo', TUNING, 1);
  const at = (x) => ({ ...base, players: base.players.map((player) => ({ ...player, x })) });
  const delaySteps = Math.round(REACTION_SECONDS * STEPS_PER_SECOND);
  for (let count = 0; count <= delaySteps + 5; count += 1) viewer.remember(at(count));
  const seen = viewer.see(at(delaySteps + 5), 0);
  assert.equal(seen.players[0].x, delaySteps + 5);
  assert.equal(seen.players[1].x, 5);
});

// 一只动物被追多少秒之后被抓到一次。老鼠、猫与大象之间最多相差 1.5 倍，所以没有哪一只快得抓不到
test('the three animals are equally hard to catch', () => {
  const seconds = Object.values(countChases(TUNING, ROUNDS_A_CELL)).map((counts) => counts.seconds / counts.caught);
  assert.ok(Math.max(...seconds) / Math.min(...seconds) < 1.5, seconds.map((value) => value.toFixed(1)).join(', '));
});

test('the three plans of round 1 make a circle, and one key alone loses to each of them', () => {
  const { turnAndHunt, runAndEat, guardThePad, oneKey } = PLANS;
  for (const [winner, loser] of [[guardThePad, turnAndHunt], [turnAndHunt, runAndEat]]) assert.ok(leadOf(winner, loser) > 0);
  for (const plan of [turnAndHunt, runAndEat, guardThePad]) assert.ok(leadOf(plan, oneKey) >= 90);
});
