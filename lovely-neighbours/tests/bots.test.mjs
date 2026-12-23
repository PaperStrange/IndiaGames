import assert from 'node:assert/strict';
import { test } from 'node:test';
import { act, actOnClock, createMemory, neverPress, stayBehind, wait } from '../src/bots.js';
import { createRoundState } from '../src/rules.js';
import { TUNING } from '../src/tuning.js';
import { createRandom, playRound } from './simulate.mjs';

function field({ isDay = false, players = [{}, {}], yards = [[], []], phaseSecondsLeft = 8 }) {
  const round = createRoundState('duo', TUNING);
  return { ...round, isDay, phaseSecondsLeft, yards, players: round.players.map((player, index) => ({ ...player, ...players[index] })) };
}
const decide = (round, index = 0, memory = createMemory()) => act(round, index, memory, createRandom(1), TUNING);

test('by day Act goes to the cart, and with full arms to a free spot in its own yard', () => {
  assert.deepEqual(decide(field({ isDay: true })).goal, TUNING.cart);
  const loaded = decide(field({ isDay: true, players: [{ socks: 3 }, {}] }));
  assert.ok(loaded.goal.x < TUNING.fence.x);
  const arrived = decide(field({ isDay: true, players: [{ x: loaded.goal.x, y: loaded.goal.y, socks: 3 }, {}] }), 0, loaded.memory);
  assert.equal(arrived.act, true);
});

test('by night Act chases a thief within 400 px and presses when the thief is within reach', () => {
  const chase = decide(field({ players: [{ x: 200, y: 300 }, { x: 500, y: 300 }] }));
  assert.deepEqual([chase.goal.x, chase.goal.y, chase.act], [500, 300, false]);
  assert.equal(decide(field({ players: [{ x: 440, y: 300 }, { x: 500, y: 300 }] })).act, true);
});

test('by night Act takes a sock in the other yard and turns home with full arms', () => {
  const yards = [[], [{ id: 1, x: 900, y: 300 }]];
  const rival = { x: 1200, y: 650 };
  const near = decide(field({ yards, players: [{ x: 860, y: 300 }, rival] }));
  assert.deepEqual([near.goal.x, near.act], [900, true]);
  assert.ok(decide(field({ yards, players: [{ x: 860, y: 300, socks: 3 }, rival] })).goal.x < TUNING.fence.x);
});

test('a bot sees the rival as they were 0.2 s ago', () => {
  let memory = createMemory();
  let decision;
  for (let step = 0; step <= 12; step += 1) {
    const round = { ...field({ players: [{ x: 200, y: 300 }, { x: 300 + step * 10, y: 300 }] }), elapsedSeconds: step / 30 };
    decision = decide(round, 0, memory);
    memory = decision.memory;
  }
  assert.equal(decision.goal.x, 300 + 6 * 10);
});

test('Never walks like Act and never presses', () => {
  const round = field({ players: [{ x: 440, y: 300 }, { x: 500, y: 300 }] });
  const decision = neverPress(round, 0, createMemory(), createRandom(1), TUNING);
  assert.deepEqual(decision.goal, decide(round).goal);
  assert.equal(decision.act, false);
});

test('Wait never presses first, and answers each press of the rival once, 0.2 s later', () => {
  let memory = createMemory();
  let ownPresses = 0;
  const pressedAt = [];
  // 对手在第 3 步按了一次，在第 20 步又按了一次
  for (let step = 0; step <= 40; step += 1) {
    const rivalPresses = step >= 20 ? 2 : step >= 3 ? 1 : 0;
    const round = { ...field({ players: [{ x: 200, y: 300, presses: ownPresses }, { x: 900, y: 300, presses: rivalPresses }] }), elapsedSeconds: step / 30 };
    const decision = wait(round, 0, memory, createRandom(1), TUNING);
    memory = decision.memory;
    if (!decision.act) continue;
    pressedAt.push(step);
    ownPresses += 1;
  }
  assert.equal(pressedAt.length, 2);
  for (const [position, rivalStep] of [3, 20].entries()) assert.ok(pressedAt[position] - rivalStep >= 6 && pressedAt[position] - rivalStep <= 7);
});

test('Stay behind presses only while more than 2 points behind, and plays Act in the last cycle', () => {
  // 玩家 1 拿着袜子站在挂袜子的位置上，Act 在这里会按键
  const atSpot = decide(field({ isDay: true, players: [{ socks: 3 }, {}] }));
  const view = ({ rivalScore, ownYard = [], rivalYard = [], cycle = 0 }) => ({
    ...field({ isDay: true, players: [{ x: atSpot.goal.x, y: atSpot.goal.y, socks: 3 }, { score: rivalScore }], yards: [ownYard, rivalYard] }),
    cycle,
  });
  const presses = (state) => stayBehind(view(state), 0, atSpot.memory, createRandom(1), TUNING).act;
  assert.equal(presses({ rivalScore: 0 }), false);
  assert.equal(presses({ rivalScore: 2 }), false);
  assert.equal(presses({ rivalScore: 3 }), true);
  // 院子里挂着的一只 3 分的袜子也算分数，对手的与自己的都一样
  assert.equal(presses({ rivalScore: 0, rivalYard: [{ id: 1, x: 1200, y: 650 }] }), true);
  assert.equal(presses({ rivalScore: 3, ownYard: [{ id: 1, x: 100, y: 650 }] }), false);
  assert.equal(presses({ rivalScore: 0, cycle: TUNING.cycles - 1 }), true);
});

test('the clock habit wants one press at every 1.2 s, and holds it until the press happens', () => {
  let memory = createMemory();
  let ownPresses = 0;
  const wanted = [];
  // 场上没有任何 Act 会按键的理由。第一次定时按键晚两步才按下
  for (let step = 0; step <= 150; step += 1) {
    const round = { ...field({ players: [{ x: 200, y: 300, presses: ownPresses }, { x: 1200, y: 650 }] }), elapsedSeconds: step / 30 };
    const decision = actOnClock(round, 0, memory, createRandom(1), TUNING);
    memory = decision.memory;
    if (!decision.act) continue;
    wanted.push(step);
    if (step !== 36 && step !== 37) ownPresses += 1;
  }
  assert.deepEqual(wanted, [36, 37, 38, 72, 108, 144]);
});

test('a round of two bots repeats with the same seed, and Act beats a player who never presses', () => {
  assert.deepEqual(playRound([act, act], 5).round, playRound([act, act], 5).round);
  for (const seed of [1, 2, 3]) {
    const { players } = playRound([act, neverPress], seed).round;
    assert.ok(players[0].score > 0);
    assert.equal(players[1].score, 0);
  }
});
