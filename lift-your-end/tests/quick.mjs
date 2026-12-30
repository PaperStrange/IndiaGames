// 快速检查（先运行 npm run build）：从 file:// 地址打开 dist/index.html，两个 bot 用真实的按键玩完一局，时间由检查一步一步推进。
// 通过说明：标题画面上的人跟着按键走动，一局能够开始、暂停、继续、结束并重新开始，
// 同样的 seed 与按键在浏览器与 Node 里得到同样的最后状态，途中没有任何错误。
// 用法：node tests/quick.mjs [seed ...]，没有写 seed 时用 1。
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { seedAfter, SITTING_ROUNDS } from '../src/sitting.js';
import { readPractice, readResult, readRound, scriptRound, STREET_PLANS } from './game.mjs';
import { openStepped, watch } from './page.mjs';
import {
  assertBuildIsCurrent,
  builtFileUrl,
  CHECKED_KEYS,
  createKeyHolder,
  isSceneActive,
  playScript,
  RESULT_HOLD_STEPS,
  startNextRound,
  startRound,
  stepToResult,
  waitForClock,
} from './play.mjs';

assertBuildIsCurrent('dist');
const startedAt = performance.now();
const seeds = process.argv.length > 2 ? process.argv.slice(2).map(Number) : [1];
const LONG_ENOUGH_TO_PAUSE_STEPS = 12;

async function checkPractice(page, step) {
  const hold = createKeyHolder(page);
  const before = await readPractice(page);
  await hold(new Set([CHECKED_KEYS[0].up, CHECKED_KEYS[1].down]));
  await step(12);
  const after = await readPractice(page);
  await hold(new Set());
  assert.ok(after.workers[0].y < before.workers[0].y && after.workers[1].y > before.workers[1].y, 'on the title each figure follows the keys of its player');
}

async function checkRound(browser, seed) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await watch(page, `seed ${seed}`);
  const stepper = await openStepped(page, builtFileUrl('dist', { lang: 'en', seed }));
  const { step, waitForScene } = stepper;
  await checkPractice(page, step);
  await startRound(page, stepper);
  await waitForClock(stepper);

  // 在第一段足够长的按键里暂停一次：时钟静止，按住的键在继续之后仍然有效
  let hasPaused = false;
  const pauseOnce = async (fromStep, stepCount) => {
    if (hasPaused || fromStep < 120 || stepCount < LONG_ENOUGH_TO_PAUSE_STEPS) return;
    hasPaused = true;
    await page.keyboard.press('KeyP');
    await waitForScene('pause');
    const { round } = await readRound(page);
    await step(60);
    assert.equal((await readRound(page)).round.secondsLeft, round.secondsLeft, 'the round clock stands still while paused');
    await page.keyboard.press('KeyP');
    await waitForScene('play');
  };

  const script = scriptRound({ seed });
  const played = await playScript(page, stepper, script);
  assert.deepEqual(played, JSON.parse(JSON.stringify(script.round)), 'the same seed and keys end in the same state in Node and in the browser');
  await stepToResult(stepper, 'the played round');
  const result = await readResult(page);
  assert.equal(result.won, script.round.won);
  assert.equal(result.tally.lifts, script.events.filter(({ type }) => type === 'lift').length);
  assert.deepEqual(script.events.filter(({ type }) => type === 'pulled' || type === 'laneOpens').map(({ type, player }) => [type, player]), [['pulled', 0], ['pulled', 1], ['laneOpens', undefined]], 'each player is pulled once before the lane opens');

  // 结算画面停留之后，一次新的按下开始下一局，它在次序里的下一条街上
  let nextSeed = seed;
  for (const [index, roundName] of SITTING_ROUNDS.slice(1).entries()) {
    await step(RESULT_HOLD_STEPS);
    assert.ok(await isSceneActive(page, 'over'), 'the result screen stays until a new press');
    await startNextRound(page, stepper);
    await waitForClock(stepper);
    nextSeed = seedAfter(nextSeed);
    const { panesGiven } = await readRound(page);
    const next = scriptRound({ roundName, seed: nextSeed, panesGiven, plan: STREET_PLANS[roundName] });
    const nextPlayed = await playScript(page, stepper, next, pauseOnce);
    assert.ok(hasPaused, 'the second round was paused');
    assert.deepEqual(nextPlayed, JSON.parse(JSON.stringify(next.round)), `${roundName} follows its own seed, and the pause changes nothing`);
    await stepToResult(stepper, roundName);
    const { sitting } = await readResult(page);
    assert.equal(sitting.roundNumber, index + 2);
    assert.equal(sitting.streetWins + sitting.pairWins, index + 2);
  }
  await page.close();
  return result;
}

const browser = await chromium.launch();
try {
  for (const seed of seeds) {
    const { won, delivered, panesNeeded, elapsedSeconds, tally } = await checkRound(browser, seed);
    console.log(`ok   seed ${seed}: from the title over every street, the first ${won ? 'won' : 'lost'} with ${delivered} of ${panesNeeded} panes after ${elapsedSeconds.toFixed(1)} s, ${tally.lifts} lifts, together ${(100 * tally.togetherShare).toFixed(0)}%, ${tally.smashes.length} smashed`);
  }
  console.log(`quick check passed in ${((performance.now() - startedAt) / 1000).toFixed(1)} s after the build`);
} finally {
  await browser.close();
}
