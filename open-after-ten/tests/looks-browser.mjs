// 几个 look 能不能一眼分开（先运行 npm run build）：减少动态效果，在每个 look 里打开标题画面，缩小到三分之一，比较每两个 look（LOOK.md 的 L3）。
// 通过说明：每两个 look 的平均色差不小于 SMALLEST_COLOR_DIFFERENCE。色差是 CIELAB 里的距离，取全部像素的平均。它证明不了一个 look 好看。
// 用法：node tests/looks-browser.mjs
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { LOOKS } from '../src/looks/index.js';
import { labOf } from './light-measures.mjs';
import { openStepped, watch } from './page.mjs';
import { assertBuildIsCurrent, builtFileUrl } from './play.mjs';

const SMALLEST_COLOR_DIFFERENCE = 30;
const SMALL_SIZE = { width: 427, height: 240 };

assertBuildIsCurrent('dist');

// 缩小的标题画面，每个像素是一个 CIELAB 颜色
async function readTitle(browser, look) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await watch(page, look);
  const stepper = await openStepped(page, builtFileUrl('dist', { look, lang: 'en', seed: 1 }), 1);
  await stepper.step(2);
  const data = await page.evaluate(({ width, height }) => {
    const { game } = window;
    game.step(game.loop.time, 0);
    const small = document.createElement('canvas');
    Object.assign(small, { width, height });
    const drawing = small.getContext('2d');
    drawing.drawImage(game.canvas, 0, 0, width, height);
    return [...drawing.getImageData(0, 0, width, height).data];
  }, SMALL_SIZE);
  await context.close();
  return Array.from({ length: data.length / 4 }, (unused, index) => labOf(...data.slice(index * 4, index * 4 + 3)));
}

const browser = await chromium.launch();
try {
  const titles = [];
  for (const { id } of LOOKS) titles.push({ id, colors: await readTitle(browser, id) });
  titles.forEach((first, index) => {
    for (const second of titles.slice(index + 1)) {
      const distances = first.colors.map((color, pixel) => Math.hypot(...color.map((value, channel) => value - second.colors[pixel][channel])));
      const mean = distances.reduce((sum, distance) => sum + distance, 0) / distances.length;
      assert.ok(mean >= SMALLEST_COLOR_DIFFERENCE, `${first.id} and ${second.id} differ by ${mean.toFixed(1)} on the title, the limit is ${SMALLEST_COLOR_DIFFERENCE} or more`);
      console.log(`ok   ${first.id} and ${second.id}: the mean color difference on the title is ${mean.toFixed(1)}, ${SMALLEST_COLOR_DIFFERENCE} or more`);
    }
  });
} finally {
  await browser.close();
}
