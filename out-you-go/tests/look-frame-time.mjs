// 量出 Torn Sampler 比 plain 多用的时间（先运行 npm run build）：两个 look 各让 seed 1 的 bot 玩同样的一局，每一步都画出画面。
// 界限：画出一步的平均时间最多比 plain 多 2 毫秒，启动最多比 plain 多 1 秒。
// 时间来自这台机器上的 headless Chromium，它说明不了投影用的电脑与手机。
// 用法：node tests/look-frame-time.mjs
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { openTitle, takeOverTime, watch } from './page.mjs';
import { assertBuildIsCurrent, builtFileUrl, CHECKED_MODE, playToEnd, startRound } from './play.mjs';

const STEP_LIMIT_MILLISECONDS = 2;
const BOOT_LIMIT_MILLISECONDS = 1000;

assertBuildIsCurrent('dist');

async function measure(browser, look) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await watch(page, look);
  const openedAt = performance.now();
  await openTitle(page, builtFileUrl('dist', { look, lang: 'en', seed: 1 }));
  const bootMilliseconds = performance.now() - openedAt;
  const stepper = await takeOverTime(page, 1);
  await startRound(page, stepper);
  // gl.finish 等 GPU 画完，时间里才有画图的部分
  await page.evaluate(() => {
    const stepGame = window.stepGame;
    const { gl } = window.game.renderer;
    window.frameTimes = { steps: 0, milliseconds: 0 };
    window.stepGame = () => {
      const startedAt = performance.now();
      stepGame();
      gl.finish();
      window.frameTimes.milliseconds += performance.now() - startedAt;
      window.frameTimes.steps += 1;
    };
  });
  await playToEnd(page, stepper.step, { mode: CHECKED_MODE, seed: 1 });
  const { steps, milliseconds } = await page.evaluate(() => window.frameTimes);
  await page.close();
  return { steps, stepMilliseconds: milliseconds / steps, bootMilliseconds };
}

const browser = await chromium.launch();
try {
  const results = {};
  for (const look of ['plain', 'torn-sampler']) {
    results[look] = await measure(browser, look);
    const { steps, stepMilliseconds, bootMilliseconds } = results[look];
    console.log(`${look}: ${steps} drawn steps, ${stepMilliseconds.toFixed(2)} ms a step, boot ${bootMilliseconds.toFixed(0)} ms`);
  }
  const { plain, 'torn-sampler': sampler } = results;
  const stepMore = sampler.stepMilliseconds - plain.stepMilliseconds;
  const bootMore = sampler.bootMilliseconds - plain.bootMilliseconds;
  assert.ok(stepMore <= STEP_LIMIT_MILLISECONDS, `torn-sampler takes ${stepMore.toFixed(2)} ms more a step than plain, limit ${STEP_LIMIT_MILLISECONDS}`);
  assert.ok(bootMore < BOOT_LIMIT_MILLISECONDS, `torn-sampler boots ${bootMore.toFixed(0)} ms slower than plain, limit ${BOOT_LIMIT_MILLISECONDS}`);
  console.log(`ok   torn-sampler against plain: ${stepMore.toFixed(2)} ms a step, ${bootMore.toFixed(0)} ms at the boot`);
} finally {
  await browser.close();
}
