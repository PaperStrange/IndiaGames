import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BUTLER_PLANS, CAT_PLANS, COMPETENT, createComputer, createSeatComputer } from '../src/bots.js';
import { createRoundState, step } from '../src/rules.js';
import { STEPS_PER_SECOND } from '../src/steps.js';
import { TUNING } from '../src/tuning.js';

// 40 局的误差约是 ±15%，所以界限很宽。准确的数值在 model/TABLES.md
const ROUNDS_A_CELL = 40;

// 两个 computer 玩一局，返回最后的 round。create(role, seed) 返回这个角色的 computer
function playRound(create, seed) {
  const cat = create('cat', seed * 31 + 7);
  const butler = create('butler', seed * 57 + 11);
  let round = createRoundState(TUNING, seed);
  while (round.winner === null) round = step(round, { cat: cat(round), butler: butler(round) }, 1 / STEPS_PER_SECOND, TUNING).round;
  return round;
}

// 猫用 catPlan、管家用 butlerPlan 的时候，猫赢了百分之几
function catShare(catPlan, butlerPlan) {
  const plans = { cat: CAT_PLANS[catPlan], butler: BUTLER_PLANS[butlerPlan] };
  const seeds = Array.from({ length: ROUNDS_A_CELL }, (unused, index) => index * 7919 + 1);
  const isCat = (seed) => playRound((role, own) => createComputer(role, plans[role], COMPETENT, TUNING, own), seed).winner === 'cat';
  return (100 * seeds.filter(isCat).length) / ROUNDS_A_CELL;
}

test('a computer waits while the name of the round shows', () => {
  for (const role of ['cat', 'butler']) assert.deepEqual(createSeatComputer(role, TUNING, 1)(createRoundState(TUNING, 1)), { x: 0, y: 0, act: false });
});

test('each seat of the computer plays: the cat breaks china and the butler saves some', () => {
  const round = playRound((role, seed) => createSeatComputer(role, TUNING, seed), 5);
  assert.ok(round.broken > 0 && round.saved > 0, `${round.broken} broken, ${round.saved} saved`);
});

test('the same seed gives the same round', () => {
  const play = () => playRound((role, seed) => createSeatComputer(role, TUNING, seed), 9);
  assert.deepEqual(play(), play());
});

test('the best plans of both roles meet near even, and one key alone wins nothing for the cat', () => {
  const share = catShare('rockAll', 'shadowAndTidy');
  assert.ok(share >= 30 && share <= 70, `the cat wins ${share}%`);
  assert.ok(catShare('strikeFar', 'shadowAndTidy') <= 50);
  assert.ok(catShare('strikeFar', 'tidyUp') >= 50);
  assert.equal(catShare('oneKey', 'tidyUp'), 0);
});
