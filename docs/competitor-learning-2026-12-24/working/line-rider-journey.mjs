// 用法: node line-rider-journey.mjs <输出 JSON>
// 在 linerider.com 的编辑器里用真实的鼠标和键盘事件画线、播放、再画线。
// 每一步只记录页面以文字报告的内容（可见文字、按钮的 trigger 属性），不截图。
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';

const require = createRequire(import.meta.url);
const { chromium } = require('/opt/node-tools/node_modules/playwright');

const [outputPath] = process.argv.slice(2);
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const page = await context.newPage();
const pageErrors = [];
page.on('pageerror', (error) => pageErrors.push(String(error)));

const steps = [];
const startedAtMs = Date.now();

async function record(stepName) {
  const snapshot = await page.evaluate(() => {
    const controls = [];
    for (const element of document.querySelectorAll('button[trigger], button[modifier], button[name]')) {
      controls.push({
        trigger: element.getAttribute('trigger'),
        modifier: element.getAttribute('modifier'),
        name: element.getAttribute('name'),
        disabled: element.disabled,
      });
    }
    return { visibleText: document.body.innerText, controls };
  });
  steps.push({ stepName, secondsSinceStart: Math.round((Date.now() - startedAtMs) / 100) / 10, ...snapshot });
}

async function drawStroke(points) {
  await page.mouse.move(points[0][0], points[0][1]);
  await page.mouse.down();
  for (const [x, y] of points.slice(1)) {
    await page.mouse.move(x, y, { steps: 8 });
    await page.waitForTimeout(30);
  }
  await page.mouse.up();
}

async function trigger(triggerName) {
  // 播放时页面收起全部按钮；指针移动后它们才回来。
  await page.mouse.move(700, 440, { steps: 5 });
  await page.mouse.move(660, 430, { steps: 5 });
  await page.waitForTimeout(700);
  await record(`controls after a pointer move, before ${triggerName}`);
  await page.locator(`button[trigger="triggers.${triggerName}"]`).click();
  await page.mouse.move(640, 420);
}

page.setDefaultTimeout(8000);
// 某一步找不到按钮时，已记录的步骤仍然写入文件，错误照常抛出。
process.on('exit', () => {
  writeFileSync(outputPath, JSON.stringify({ steps, pageErrors }, null, 2));
});

await page.goto('https://www.linerider.com/', { waitUntil: 'load', timeout: 60000 });
await page.waitForTimeout(5000);
await record('landing');

await page.getByRole('button', { name: 'Close' }).click();
await page.getByRole('button', { name: 'Play', exact: true }).click();
await page.waitForTimeout(5000);
await record('editor opened');

// 第一条线：从左上到右下，照 Quick Start 的第一句。
await trigger('pencilTool');
await drawStroke([[460, 240], [560, 300], [680, 380], [800, 470], [900, 540]]);
await record('first line drawn');

await trigger('play');
await page.waitForTimeout(3000);
await record('first playback, after 3 s');
await page.waitForTimeout(3000);
await record('first playback, after 6 s');

await trigger('stop');
await page.waitForTimeout(800);
await record('stopped');

// 第二条线：在第一条线的末端接一段向上的弧。
await trigger('pencilTool');
await drawStroke([[900, 540], [960, 570], [1020, 575], [1080, 550], [1120, 500]]);
await record('second line drawn');

await trigger('play');
await page.waitForTimeout(6000);
await record('second playback, after 6 s');
await trigger('stop');
await page.waitForTimeout(800);

// 擦掉第二条线的一部分，再用键盘撤销。
await trigger('eraserTool');
await drawStroke([[1000, 560], [1040, 590]]);
await record('part of the second line erased');
await page.keyboard.press('Control+z');
await page.waitForTimeout(800);
await record('after Control+Z');

// 标记（flag）和慢动作：页面对它们说了什么。
await trigger('play');
await page.waitForTimeout(2000);
await trigger('flag');
await page.waitForTimeout(800);
await record('flag pressed during the third playback');
await trigger('toggleSlowMotion');
await page.waitForTimeout(800);
await record('slow motion toggled');
await trigger('toggleOnionSkin');
await page.waitForTimeout(800);
await record('onion skin toggled');
await trigger('stop');
await page.waitForTimeout(800);
await record('stopped after the flag');

await browser.close();
console.log(`steps=${steps.length} errors=${pageErrors.length}`);
