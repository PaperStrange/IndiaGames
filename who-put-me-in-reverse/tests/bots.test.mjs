import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createBot, createRandom, PLANS } from '../src/bots.js';
import { playDuel } from './duel.mjs';

const car = (changes = {}) => ({ x: 0, y: 0, heading: 0, steer: 0, gear: 1, ducks: 3, pulls: 0, isInWater: false, isKeyAwake: true, ...changes });
const field = (players, elapsedSeconds = 10) => ({ elapsedSeconds, duck: { x: 0, y: -200 }, players });

// bot 看同一刻的场地，经过 seconds 秒，返回它第一次按动作键的时刻；没有按时返回 null
function firstPress(plan, players, seconds) {
  const bot = createBot(plan, createRandom(1));
  bot(field(players(0), 10), 0);
  for (let time = 1 / 60; time <= seconds; time += 1 / 60) if (bot(field(players(time), 10 + time), 0).act) return time;
  return null;
}

test('act pulls when the rival has the water right behind, and leaves the lever alone when the rival is in the middle', () => {
  // 车顶没有满，所以没有可以随便用掉的鸭子
  const own = car({ x: -100, y: 0, heading: 0, gear: 1, ducks: 2 });
  const atShore = car({ x: 250, y: 0, heading: 0, gear: -1 });
  assert.ok(firstPress(PLANS.act, () => [own, atShore], 0.5) !== null);
  assert.equal(firstPress(PLANS.act, () => [own, car({ x: 60, heading: Math.PI / 2, gear: -1 })], 0.5), null);
});

test('act presses in vain with no duck when its own car is lost', () => {
  const lost = car({ x: 265, y: 0, heading: 0, gear: 1, ducks: 0 });
  assert.ok(firstPress(PLANS.act, () => [lost, car({ gear: -1 })], 0.5) !== null);
});

test('wait answers a pull of the rival after 0.28 to 0.48 s, once, and presses nothing by itself', () => {
  const calm = [car(), car({ x: 100, gear: -1 })];
  assert.equal(firstPress(PLANS.wait, () => calm, 3), null);
  const answer = firstPress(PLANS.wait, (time) => [car({ gear: time > 0 ? -1 : 1 }), car({ x: 100, pulls: time > 0 ? 1 : 0 })], 3);
  assert.ok(answer >= 0.28 && answer <= 0.48 + 2 / 60, `the answer comes after ${answer} s`);
});

test('never presses nothing for a whole round, and one seed gives one round', () => {
  assert.equal(playDuel(['never', 'act'], 4).players[0].pulls, 0);
  assert.deepEqual(playDuel(['act', 'act'], 2), playDuel(['act', 'act'], 2));
});

test('every direction of a bot is a key that a player has', () => {
  const bot = createBot(PLANS.act, createRandom(1));
  const { x, y } = bot(field([car(), car({ x: 100, gear: -1 })]), 0);
  assert.ok([-1, 0, 1].includes(x));
  assert.equal(y, 0);
});
