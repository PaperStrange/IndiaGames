// 在每秒帧数不同的屏幕上看标题画面后面的演示，然后玩同样的一局（先运行 npm run build）：同一个 seed，bot 在同样的时刻按下同样的键。
// 通过说明：演示直到它的第一件事、一局直到它的结果，每一刻都与每秒 60 帧时相同，也就是与其他检查推进的相同，所以屏幕的快慢不改变玩法。
// 它证明不了一台机器画得够快，也证明不了一块屏幕上的动作看起来流畅。
import assert from 'node:assert/strict';
import { isDeepStrictEqual } from 'node:util';
import { chromium } from 'playwright';
import { STEPS_PER_SECOND } from '../src/steps.js';
import { TUNING } from '../src/tuning.js';
import { readResult, readRound } from './game.mjs';
import { checkOnPages, openTitle, takeOverFrames, watch } from './page.mjs';
import { assertBuildIsCurrent, builtFileUrl, CHECKED_KEYS, CHECKED_MODE, chooseMode, isSceneActive, playToEnd } from './play.mjs';

assertBuildIsCurrent('dist');
const startedAt = performance.now();
// 第一个是比较的标准
const SCREENS = [60, 15, 30, 75, 120];
// bot 每 4 步决定一次操作：在每一块屏幕上，4 步的时间都是整数的帧
const STEPS_PER_DECISION = 4;
// 从任何一刻开始，经过这么多秒的游戏时间，演示已经重新开始，并且走过了它的第一件事
const LONGEST_DEMO_WAIT_SECONDS = 2 * TUNING.demo.seconds;

// 演示从下一次开始到它的第一件事，返回每一步之后的样子，形状见 game.mjs 的 describeDemo。
// 标题画面打开时的那一次演示有一段在检查接管之前进行，所以从下一次开始读
async function readDemoToFirstAct(page, step, label) {
  await page.evaluate(() => {
    window.demoMoments = [];
    let previousSeconds = 0;
    const { events } = window.game;
    const keepMoment = () => {
      const demo = window.describeDemo();
      const isFirst = demo.elapsedSeconds < previousSeconds;
      previousSeconds = demo.elapsedSeconds;
      if (!isFirst && window.demoMoments.length === 0) return;
      window.demoMoments.push(demo);
      if (demo.firstAct) events.off('poststep', keepMoment);
    };
    events.on('poststep', keepMoment);
  });
  const readMoments = () => page.evaluate(() => (window.demoMoments.at(-1)?.firstAct ? window.demoMoments : null));
  for (let second = 0; second < LONGEST_DEMO_WAIT_SECONDS; second += 1) {
    await step(STEPS_PER_SECOND);
    const moments = await readMoments();
    if (moments !== null) return moments;
  }
  throw new Error(`${label}: the demo begins again and comes to its first act within ${LONGEST_DEMO_WAIT_SECONDS} seconds of the game`);
}

// 返回 { demoMoments, moments, result }：演示的每一步，一局的每一刻（形状见 game.mjs 的 describeRound）与这一局的结果
async function playOnScreen(browser, framesPerSecond) {
  const label = `${framesPerSecond} frames a second`;
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await watch(page, label);
  await openTitle(page, builtFileUrl('dist', { lang: 'en', seed: 1 }));
  const step = await takeOverFrames(page, framesPerSecond);
  const demoMoments = await readDemoToFirstAct(page, step, label);
  await chooseMode(page, CHECKED_MODE);
  for (const { act } of CHECKED_KEYS) await page.keyboard.press(act);
  await step(STEPS_PER_DECISION);
  assert.ok(await isSceneActive(page, 'play'), `${label}: the round starts`);
  const moments = [];
  const stepAndKeep = async (count) => {
    await step(count);
    const round = await readRound(page);
    if (round !== null) moments.push(round);
  };
  await playToEnd(page, stepAndKeep, { stepsPerDecision: STEPS_PER_DECISION });
  const result = await readResult(page);
  await page.close();
  return { demoMoments, moments, result };
}

// moments 的每一项都与 standard 里的相同。每两项之间经过 stepsBetween 步
function assertSameMoments(moments, standard, stepsBetween, label) {
  const differsAt = standard.findIndex((moment, position) => !isDeepStrictEqual(moment, moments[position]));
  const secondsAt = ((Math.max(0, differsAt) + 1) * stepsBetween) / STEPS_PER_SECOND;
  assert.equal(differsAt, -1, `${label} is another one than at ${SCREENS[0]}, ${secondsAt.toFixed(2)} seconds after its start`);
}

const browser = await chromium.launch();
try {
  const [standard, ...others] = await checkOnPages(SCREENS, (framesPerSecond) => playOnScreen(browser, framesPerSecond));
  for (const [index, { demoMoments, moments, result }] of others.entries()) {
    const screen = `at ${SCREENS[index + 1]} frames a second`;
    assertSameMoments(demoMoments, standard.demoMoments, 1, `${screen} the demo behind the title`);
    assertSameMoments(moments, standard.moments, STEPS_PER_DECISION, `${screen} the round`);
    assert.deepEqual(result, standard.result, `${screen} the round ends as at ${SCREENS[0]}`);
  }
  const screens = SCREENS.toSorted((first, second) => first - second).join(', ');
  const firstActSeconds = standard.demoMoments.at(-1).elapsedSeconds.toFixed(2);
  console.log(`ok   the demo behind the title is the same at ${screens} frames a second: ${standard.demoMoments.length} steps compared, up to its first act after ${firstActSeconds} s`);
  const scores = standard.result.players.map(({ score }) => score).join(' and ');
  console.log(`ok   seed 1 with ${CHECKED_MODE} is the same round at ${screens} frames a second: ${standard.moments.length} moments compared, scores ${scores} (${standard.result.reason})`);
  console.log(`\nframe checks passed in ${((performance.now() - startedAt) / 1000).toFixed(1)} seconds`);
} finally {
  await browser.close();
}
