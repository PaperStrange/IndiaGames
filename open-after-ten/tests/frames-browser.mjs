// 在每秒帧数不同的屏幕上玩同样的一局（先运行 npm run build）：同一个 seed，bot 在同样的时刻按下同样的键。
// 通过说明：一局的每一刻都与每秒 60 帧时相同，也就是与其他检查推进的一局相同，所以屏幕的快慢不改变玩法。
// 它证明不了一台机器画得够快，也证明不了一块屏幕上的动作看起来流畅。
import assert from 'node:assert/strict';
import { isDeepStrictEqual } from 'node:util';
import { chromium } from 'playwright';
import { STEPS_PER_SECOND } from '../src/steps.js';
import { readResult, readRound } from './game.mjs';
import { openTitle, takeOverFrames, watch } from './page.mjs';
import { assertBuildIsCurrent, builtFileUrl, CHECKED_KEYS, CHECKED_MODE, isSceneActive, playToEnd } from './play.mjs';

assertBuildIsCurrent('dist');
const startedAt = performance.now();
// 第一个是比较的标准
const SCREENS = [60, 15, 30, 75, 120];
// bot 每 4 步决定一次操作：在每一块屏幕上，4 步的时间都是整数的帧
const STEPS_PER_DECISION = 4;

// 返回这一局的每一刻与它的结果，每一项是 { elapsedSeconds, ... }，形状见 game.mjs 的 describeRound
async function playOnScreen(browser, framesPerSecond) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await watch(page, `${framesPerSecond} frames a second`);
  await openTitle(page, builtFileUrl('dist', { lang: 'en', seed: 1 }));
  const step = await takeOverFrames(page, framesPerSecond);
  for (const { act } of CHECKED_KEYS) await page.keyboard.press(act);
  await step(STEPS_PER_DECISION);
  assert.ok(await isSceneActive(page, 'play'), `${framesPerSecond} frames a second: the round starts`);
  const moments = [];
  const stepAndKeep = async (count) => {
    await step(count);
    const round = await readRound(page);
    if (round === null) return;
    // 刀的位置由 tween 移动，tween 跟随实际时间，规则从不读取它
    const { x, y, ...knife } = round.knife;
    moments.push({ ...round, knife });
  };
  await playToEnd(page, stepAndKeep, { stepsPerDecision: STEPS_PER_DECISION });
  const result = await readResult(page);
  await page.close();
  return { moments, result };
}

// 两个时刻里不同的部分，写成 [路径, 标准的值, 另一块屏幕的值]
function diff(standard, other, path = '') {
  if (isDeepStrictEqual(standard, other)) return [];
  if (standard === null || other === null || typeof standard !== 'object') return [[path, standard, other]];
  return Object.keys({ ...standard, ...other }).flatMap((key) => diff(standard[key], other[key], `${path}.${key}`));
}

const browser = await chromium.launch();
try {
  const [standard, ...others] = await Promise.all(SCREENS.map((framesPerSecond) => playOnScreen(browser, framesPerSecond)));
  for (const [index, { moments, result }] of others.entries()) {
    const framesPerSecond = SCREENS[index + 1];
    const differsAt = standard.moments.findIndex((moment, position) => !isDeepStrictEqual(moment, moments[position]));
    const secondsAt = ((Math.max(0, differsAt) + 1) * STEPS_PER_DECISION) / STEPS_PER_SECOND;
    if (differsAt !== -1) console.log(diff(standard.moments[differsAt], moments[differsAt]));
    assert.equal(differsAt, -1, `at ${framesPerSecond} frames a second the round is another one than at ${SCREENS[0]}, ${secondsAt.toFixed(2)} seconds after its start`);
    assert.deepEqual(result, standard.result, `at ${framesPerSecond} frames a second the round ends as at ${SCREENS[0]}`);
  }
  const { income, servedWays, lostCount, reason } = standard.result;
  assert.ok(servedWays.length > 0, 'the compared round serves neighbours');
  console.log(
    `ok   seed 1 with ${CHECKED_MODE} is the same round at ${SCREENS.toSorted((first, second) => first - second).join(', ')} frames a second: ${standard.moments.length} moments compared, ${income} coins earned, ${servedWays.length} served, ${lostCount} left in the dark (${reason})`,
  );
  console.log(`\nframe checks passed in ${((performance.now() - startedAt) / 1000).toFixed(1)} seconds`);
} finally {
  await browser.close();
}
