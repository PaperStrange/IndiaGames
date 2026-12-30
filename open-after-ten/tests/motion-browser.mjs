// 没有人按键的时候标题画面怎样动（先运行 npm run build）：游戏走一秒，每 STEPS_PER_READING 步读一次画面，数出至少改变过一次的像素。
// 通过说明：平时一秒里有像素改变，最多占画面的 LARGEST_MOVING_SHARE；玩家要求减少动态效果时，两秒里没有一个像素改变。
// 时间由检查推进，所以由 Phaser 的 tween 做出的改变不在读数里（LOOK.md 的 "The clock"）。
// 用法：node tests/motion-browser.mjs [look 的 id ...]，没有写 id 时检查每一个 look
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { LOOKS } from '../src/looks/index.js';
import { STEPS_PER_SECOND } from '../src/steps.js';
import { openStepped, watch } from './page.mjs';
import { assertBuildIsCurrent, builtFileUrl } from './play.mjs';

const STEPS_PER_READING = 4;
const LARGEST_MOVING_SHARE = 0.25;
// 一个 channel 的差距到这么多，这个像素才算改变
const SMALLEST_CHANGE = 8;

assertBuildIsCurrent('dist');
const lookIds = process.argv.length > 2 ? process.argv.slice(2) : LOOKS.map(({ id }) => id);

// 从此刻起走 stepCount 步，返回与第一个画面不同过的像素的比例
const readMovingShare = (page, stepCount) =>
  page.evaluate(
    ([steps, stepsPerReading, smallestChange]) => {
      const { canvas, renderer } = window.game;
      const { gl } = renderer;
      const read = () => {
        const data = new Uint8Array(canvas.width * canvas.height * 4);
        gl.readPixels(0, 0, canvas.width, canvas.height, gl.RGBA, gl.UNSIGNED_BYTE, data);
        return data;
      };
      window.stepGame();
      const first = read();
      const hasMoved = new Uint8Array(canvas.width * canvas.height);
      for (let step = 1; step <= steps; step += 1) {
        window.stepGame();
        if (step % stepsPerReading !== 0) continue;
        const now = read();
        for (let at = 0; at < now.length; at += 1) if (Math.abs(now[at] - first[at]) >= smallestChange) hasMoved[at >> 2] = 1;
      }
      return hasMoved.reduce((sum, moved) => sum + moved, 0) / hasMoved.length;
    },
    [stepCount, STEPS_PER_READING, SMALLEST_CHANGE],
  );

const browser = await chromium.launch();
try {
  for (const look of lookIds) {
    const shares = {};
    for (const reducedMotion of ['no-preference', 'reduce']) {
      const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion });
      const page = await context.newPage();
      await watch(page, `${look}, ${reducedMotion}`);
      const stepper = await openStepped(page, builtFileUrl('dist', { look, lang: 'en', seed: 1 }), 1);
      await stepper.step(2);
      shares[reducedMotion] = await readMovingShare(page, (reducedMotion === 'reduce' ? 2 : 1) * STEPS_PER_SECOND);
      await context.close();
    }
    const { 'no-preference': usual, reduce: still } = shares;
    assert.ok(usual > 0 && usual <= LARGEST_MOVING_SHARE, `${look}: ${(usual * 100).toFixed(1)}% of the title moves in a second, expected more than 0% and at most ${LARGEST_MOVING_SHARE * 100}%`);
    assert.equal(still, 0, `${look}: ${(still * 100).toFixed(1)}% of the title moves with reduced motion`);
    console.log(`ok   look ${look}: ${(usual * 100).toFixed(1)}% of the title moves in a second, and nothing moves with reduced motion`);
  }
} finally {
  await browser.close();
}
