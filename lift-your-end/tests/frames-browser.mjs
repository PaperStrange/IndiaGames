// 在每秒帧数不同的屏幕上玩同样的一局（先运行 npm run build）：同一个 seed，在同样的时刻按下同样的键。
// 通过说明：一局的每一刻都与每秒 60 帧时相同，也就是与其他检查推进的一局相同，所以屏幕的快慢不改变玩法。
// 它证明不了一台机器画得够快，也证明不了一块屏幕上的动作看起来流畅。
import assert from 'node:assert/strict';
import { isDeepStrictEqual } from 'node:util';
import { chromium } from 'playwright';
import { STEPS_PER_SECOND } from '../src/steps.js';
import { TUNING } from '../src/tuning.js';
import { LONGEST_ROUND_SECONDS, readResult, readRound, scriptRound } from './game.mjs';
import { openTitle, takeOverFrames, watch } from './page.mjs';
import { assertBuildIsCurrent, builtFileUrl, CHECKED_KEYS, createKeyHolder, isSceneActive } from './play.mjs';

assertBuildIsCurrent('dist');
const startedAt = performance.now();
// 第一个是比较的标准
const SCREENS = [60, 15, 30, 75, 120];
// 每 4 步改变一次按键：在每一块屏幕上，4 步的时间都是整数的帧
const STEPS_PER_PART = 4;
const SEED = 1;

const script = scriptRound({ seed: SEED });
// 一局开始之后第 step 步按住的键
const codesAt = (step) => script.changes.findLast(({ fromStep }) => fromStep <= step)?.codes ?? new Set();

// 返回这一局的每一刻与它的结果，每一项的形状见 game.mjs 的 describeRound
async function playOnScreen(browser, framesPerSecond) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await watch(page, `${framesPerSecond} frames a second`);
  await openTitle(page, builtFileUrl('dist', { lang: 'en', seed: SEED }));
  const step = await takeOverFrames(page, framesPerSecond);
  for (const { act } of CHECKED_KEYS) await page.keyboard.press(act);
  await step(STEPS_PER_PART);
  assert.ok(await isSceneActive(page, 'play'), `${framesPerSecond} frames a second: the round starts`);
  const hold = createKeyHolder(page);
  const moments = [];
  const latestPart = ((TUNING.intro.seconds + LONGEST_ROUND_SECONDS) * STEPS_PER_SECOND) / STEPS_PER_PART;
  while (!(await isSceneActive(page, 'over'))) {
    const moment = await readRound(page);
    moments.push(moment);
    assert.ok(moments.length <= latestPart, `${framesPerSecond} frames a second: the round ends`);
    const stepsPlayed = Math.round(moment.round.elapsedSeconds * STEPS_PER_SECOND);
    await hold(moment.introSecondsLeft > 0 ? new Set() : codesAt(stepsPlayed));
    await step(STEPS_PER_PART);
  }
  const result = await readResult(page);
  await page.close();
  return { moments, result };
}

const browser = await chromium.launch();
try {
  const [standard, ...others] = await Promise.all(SCREENS.map((framesPerSecond) => playOnScreen(browser, framesPerSecond)));
  const { tally, reason, delivered, panesNeeded } = standard.result;
  assert.ok(tally.lifts > 0 && delivered + tally.smashes.length > 0, 'the keys play the round');
  for (const [index, { moments, result }] of others.entries()) {
    const framesPerSecond = SCREENS[index + 1];
    const differsAt = standard.moments.findIndex((moment, position) => !isDeepStrictEqual(moment, moments[position]));
    const secondsAt = ((Math.max(0, differsAt) + 1) * STEPS_PER_PART) / STEPS_PER_SECOND;
    assert.equal(differsAt, -1, `at ${framesPerSecond} frames a second the round is another one than at ${SCREENS[0]}, ${secondsAt.toFixed(2)} seconds after its start`);
    assert.deepEqual(result, standard.result, `at ${framesPerSecond} frames a second the round ends as at ${SCREENS[0]}`);
  }
  console.log(
    `ok   seed ${SEED} is the same round at ${SCREENS.toSorted((first, second) => first - second).join(', ')} frames a second: ${standard.moments.length} moments compared, ${delivered} of ${panesNeeded} panes, ${tally.smashes.length} smashed, ${tally.lifts} lifts (${reason})`,
  );
  console.log(`\nframe checks passed in ${((performance.now() - startedAt) / 1000).toFixed(1)} seconds`);
} finally {
  await browser.close();
}
