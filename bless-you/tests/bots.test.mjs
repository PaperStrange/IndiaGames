import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createBot, PLANS } from '../src/bots.js';
import { TUNING } from '../src/tuning.js';
import { playDuel } from './bot-duels.mjs';

const player = (changes = {}) => ({ x: 640, y: 385, facing: 0, breathSeconds: null, canAct: true, safeSecondsLeft: 0, ...changes });
const FULL = { breathSeconds: TUNING.breath.fullSeconds, canAct: false };

// 一个新的 bot 在 1 秒钟里一直看见同样的场地，返回它的全部决定
function decideForOneSecond(plan, own, rival) {
  const bot = createBot(plan, 7);
  return Array.from({ length: 61 }, (unused, step) => bot({ elapsedSeconds: step / 60, players: [own, rival] }, 0));
}
const decide = (plan, own, rival) => decideForOneSecond(plan, own, rival).at(-1);

test('every plan lets go of a full breath when the other one is in front, near and not protected', () => {
  for (const [name, plan] of Object.entries(PLANS)) {
    assert.deepEqual(decide(plan, player(FULL), player({ x: 840 })), { x: 1, y: 0, act: false }, name);
    assert.equal(decide(plan, player(FULL), player({ x: 840, safeSecondsLeft: 1 })).act, true, `${name}: protected`);
    assert.equal(decide(plan, player(FULL), player({ x: 940 })).act, true, `${name}: too far`);
    assert.equal(decide(plan, player({ ...FULL, facing: Math.PI }), player({ x: 840 })).act, true, `${name}: behind`);
  }
});

test('"walkIn" walks at the other one and breathes in at every chance', () => {
  assert.deepEqual(decide(PLANS.walkIn, player(), player({ x: 740 })), { x: 1, y: 0, act: true });
  assert.equal(decide(PLANS.walkIn, player({ canAct: false }), player({ x: 740 })).act, false);
});

test('"act" keeps away until its breath is full, and waits with a breath while the other one near it breathes in', () => {
  const near = decide(PLANS.act, player(), player({ x: 740 }));
  assert.equal(near.act, true);
  assert.ok(near.x <= 0, 'it moves away');
  assert.equal(decide(PLANS.act, player(), player({ x: 940, breathSeconds: 0.5, canAct: false })).act, false);
  assert.equal(decide(PLANS.act, player({ x: 200 }), player({ x: 940, breathSeconds: 0.5, canAct: false })).act, true);
});

test('"wait" answers each breath of the other one with one breath', () => {
  const hasActed = (rival) => decideForOneSecond(PLANS.wait, player(), rival).some(({ act }) => act);
  assert.equal(hasActed(player({ x: 1000 })), false);
  assert.equal(hasActed(player({ x: 1000, breathSeconds: 0.5, canAct: false })), true);
  assert.equal(decide(PLANS.wait, player(), player({ x: 1000, breathSeconds: 0.5, canAct: false })).act, false, 'one breath is answered once');
});

test('the same seeds give the same round, and two waiting players make a draw', () => {
  assert.deepEqual(playDuel(['act', 'walkIn'], 3), playDuel(['act', 'walkIn'], 3));
  const quiet = playDuel(['wait', 'wait'], 1);
  assert.equal(quiet.winner, null);
  assert.deepEqual(quiet.round.players.map(({ sneezes }) => sneezes), [0, 0]);
});
