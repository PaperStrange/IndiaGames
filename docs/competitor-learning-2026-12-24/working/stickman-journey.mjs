// 用法: node stickman-journey.mjs <输出 JSON> <第二幅图起每幅图的笔画: line | scribble>
// 在 drawastickman.com 第一集里用真实的鼠标事件画图并按完成按钮。
// 每两秒记录主 SVG 里可见的 image 文件名（页面以文字报告的内容），不截图。
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';

const require = createRequire(import.meta.url);
const { chromium } = require('/opt/node-tools/node_modules/playwright');

const [outputPath, strokeKind] = process.argv.slice(2);
const TOTAL_SECONDS = 170;
// 背景和页头的图片在每一步都可见，不属于提示。
const BACKGROUND_FILE_PATTERN = /^(header|titlebar|letter|whiterect|whitesplat|loader)/;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const pageErrors = [];
page.on('pageerror', (error) => pageErrors.push(String(error)));

const timeline = [];
const actions = [];
const startedAtMs = Date.now();
const secondsNow = () => Math.round((Date.now() - startedAtMs) / 100) / 10;
process.on('exit', () => {
  writeFileSync(outputPath, JSON.stringify({ strokeKind, timeline, actions, pageErrors }, null, 2));
});

async function shownImages() {
  return page.evaluate(() => {
    const svg = [...document.querySelectorAll('svg')].sort(
      (a, b) => b.getBoundingClientRect().width - a.getBoundingClientRect().width,
    )[0];
    const shown = [];
    for (const image of svg.querySelectorAll('image')) {
      const rectangle = image.getBoundingClientRect();
      const style = getComputedStyle(image);
      const opacity = Number(image.getAttribute('opacity') ?? style.opacity);
      const insideView = rectangle.right > 150 && rectangle.left < 1130 && rectangle.bottom > 0 && rectangle.top < 680;
      if (style.display === 'none' || opacity <= 0.05 || rectangle.width === 0 || !insideView) continue;
      const href = image.getAttribute('href') || image.getAttributeNS('http://www.w3.org/1999/xlink', 'href') || '';
      shown.push({
        file: href.split('/').pop(),
        x: Math.round(rectangle.x + rectangle.width / 2),
        y: Math.round(rectangle.y + rectangle.height / 2),
        width: Math.round(rectangle.width),
        height: Math.round(rectangle.height),
      });
    }
    return { shown, pathCount: svg.querySelectorAll('path').length };
  });
}

async function drawStroke(points) {
  await page.mouse.move(points[0][0], points[0][1]);
  await page.mouse.down();
  for (const [x, y] of points.slice(1)) {
    await page.mouse.move(x, y, { steps: 6 });
    await page.waitForTimeout(25);
  }
  await page.mouse.up();
}

async function drawFigure(centerX, centerY) {
  await drawStroke([[centerX - 15, centerY - 70], [centerX + 15, centerY - 70], [centerX + 15, centerY - 45], [centerX - 15, centerY - 45], [centerX - 15, centerY - 70]]);
  await drawStroke([[centerX, centerY - 45], [centerX, centerY + 20]]);
  await drawStroke([[centerX - 35, centerY - 20], [centerX + 35, centerY - 20]]);
  await drawStroke([[centerX, centerY + 20], [centerX - 25, centerY + 70]]);
  await drawStroke([[centerX, centerY + 20], [centerX + 25, centerY + 70]]);
}

async function drawAnswer(centerX, centerY) {
  if (strokeKind === 'line') {
    await drawStroke([[centerX - 40, centerY], [centerX + 40, centerY]]);
    return;
  }
  await drawStroke([[centerX - 40, centerY - 30], [centerX + 30, centerY + 25], [centerX - 20, centerY + 30], [centerX + 40, centerY - 25], [centerX - 35, centerY + 5]]);
}

await page.goto('https://drawastickman.com/episode1', { waitUntil: 'load', timeout: 60000 });
await page.waitForTimeout(6000);

let drawingsMade = 0;
let pathCountAtLastDrawing = -1;
let samplesWithSamePrompt = 0;
while (secondsNow() < TOTAL_SECONDS) {
  const { shown, pathCount } = await shownImages();
  const promptFiles = shown.map((image) => image.file).filter((file) => !BACKGROUND_FILE_PATTERN.test(file));
  timeline.push({ seconds: secondsNow(), pathCount, files: [...new Set(promptFiles)] });

  const doneButton = shown.find((image) => image.file === 'donebutton.png');
  const drawArea = shown.find((image) => image.file === 'whiterect.png');
  // 完成按钮可见、并且上一幅图之后路径数已经变化（页面已经用掉上一幅图）时，画下一幅。
  if (drawArea && pathCount !== pathCountAtLastDrawing) {
    if (drawingsMade === 0) await drawFigure(drawArea.x, drawArea.y);
    else await drawAnswer(drawArea.x, drawArea.y);
    drawingsMade += 1;
    const afterDrawing = await shownImages();
    pathCountAtLastDrawing = afterDrawing.pathCount;
    const button = afterDrawing.shown.find((image) => image.file === 'donebutton.png') || doneButton;
    actions.push({
      seconds: secondsNow(),
      drawing: drawingsMade,
      promptFilesBefore: [...new Set(promptFiles)],
      doneButtonShown: Boolean(button),
    });
    if (button) await page.mouse.click(button.x, button.y);
    await page.mouse.move(640, 720);
    samplesWithSamePrompt = 0;
  }

  // 后面的提示没有白色画框。同一个提示连续三次可见后，在提示图片下方画一笔，看页面是否给出完成按钮。
  const waitingPrompt = shown.find((image) => /^(keyinmyhand|drawa)/.test(image.file));
  samplesWithSamePrompt = waitingPrompt && !drawArea ? samplesWithSamePrompt + 1 : 0;
  if (waitingPrompt && samplesWithSamePrompt === 3) {
    const targetX = waitingPrompt.x;
    const targetY = Math.min(waitingPrompt.y + waitingPrompt.height / 2 + 90, 640);
    await drawAnswer(targetX, targetY);
    drawingsMade += 1;
    const afterDrawing = await shownImages();
    const button = afterDrawing.shown.find((image) => image.file === 'donebutton.png');
    actions.push({
      seconds: secondsNow(),
      drawing: drawingsMade,
      prompt: waitingPrompt.file,
      drawnAt: [targetX, targetY],
      pathCountBefore: pathCount,
      pathCountAfter: afterDrawing.pathCount,
      doneButtonShown: Boolean(button),
    });
    if (button) await page.mouse.click(button.x, button.y);
    await page.mouse.move(640, 720);
  }
  await page.waitForTimeout(2000);
}

await browser.close();
console.log(`timeline=${timeline.length} drawings=${drawingsMade} errors=${pageErrors.length}`);
