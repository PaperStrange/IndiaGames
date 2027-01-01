// 量出在画面里看到的新的问题：网页里一个元素盖住另一个元素的部分、字的大小，与六个文件开局时盖住人的文字。
// 用法：node last-look-measure.mjs
import { spawn } from 'node:child_process';
import { chromium, FRAMES, openGame, readMasks, save, takeOverTime } from './lib.mjs';
import { DRIVERS } from './drivers.mjs';

const BRIAR = 'file:///home/user/IndiaGames/.scratch/table/briar/play/briar-and-barter-0.1.0-f563311e.html';
const LAPTOP = { viewport: { width: 1440, height: 780 }, deviceScaleFactor: 2, locale: 'en-US' };
const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'en-US' };
const server = spawn('python3', ['-u', '-m', 'http.server', '0', '--bind', '127.0.0.1', '--directory', '/home/user/IndiaGames'], { stdio: ['ignore', 'pipe', 'ignore'] });
process.on('exit', () => server.kill());
const port = await new Promise((resolve) => server.stdout.on('data', (data) => {
  const found = /port (\d+)/.exec(String(data));
  if (found !== null) resolve(found[1]);
}));
const urlOfPage = (path) => `http://127.0.0.1:${port}/development/${path}`;

// 每一行看得见的文字：字、大小、位置、元素的名称，以及最上面的元素是不是它自己
function readLines() {
  const isVisible = (element) => element.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const lines = [];
  while (walker.nextNode()) {
    const element = walker.currentNode.parentElement;
    const words = walker.currentNode.textContent.trim().replaceAll(/\s+/g, ' ');
    if (words === '' || ['SCRIPT', 'STYLE', 'NOSCRIPT', 'OPTION'].includes(element.tagName) || !isVisible(element)) continue;
    const range = document.createRange();
    range.selectNodeContents(walker.currentNode);
    const box = range.getBoundingClientRect();
    if (box.width <= 2 || box.height <= 2 || box.top >= innerHeight || box.bottom <= 0) continue;
    const style = getComputedStyle(element);
    lines.push({ words: words.slice(0, 60), count: words.split(' ').length, size: parseFloat(style.fontSize), color: style.color, name: `${element.tagName.toLowerCase()}.${element.className}`, box: [box.left, box.top, box.right, box.bottom].map(Math.round) });
  }
  const things = [...document.querySelectorAll('button, select, canvas, img, svg')].filter(isVisible).map((element) => {
    const { left, top, right, bottom } = element.getBoundingClientRect();
    return { name: `${element.tagName.toLowerCase()}#${element.id}.${typeof element.className === 'string' ? element.className : 'svg'}`, words: (element.innerText ?? '').slice(0, 40), box: [left, top, right, bottom].map(Math.round) };
  }).filter(({ box }) => box[1] < innerHeight && box[3] > 0);
  return { lines, things };
}

const browser = await chromium.launch();
const report = {};
const PAGES = [
  ['briar', BRIAR, LAPTOP, []],
  ['small-hours', urlOfPage('small-hours/0.4.0/'), LAPTOP, []],
  ['keepers-frame-scene', urlOfPage('keepers-frame/0.4.0/'), LAPTOP, ['A Place for the Promise', 'Step closer']],
  ['keepers-frame-scene', urlOfPage('keepers-frame/0.4.0/'), PHONE, ['A Place for the Promise', 'Step closer']],
  ['thirteenth-bell-map', urlOfPage('thirteenth-bell/0.5.0/'), LAPTOP, ['Begin Original run']],
  ['thirteenth-bell-contrast', urlOfPage('thirteenth-bell/0.5.0/?mode=contrast'), PHONE, []],
  ['thirteenth-bell-contrast-map', urlOfPage('thirteenth-bell/0.5.0/?mode=contrast'), PHONE, ['Begin Contrast run']],
];
for (const [name, url, options, taps] of PAGES) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(1500);
  for (const tap of taps) {
    await page.getByText(tap, { exact: false }).last().click();
    await page.waitForTimeout(1500);
  }
  const { width, height } = options.viewport;
  if (name.endsWith('-map')) {
    const map = page.getByText('Underbell').last();
    await map.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
  }
  await page.screenshot({ path: `${FRAMES}/look-page-${name}-2x-${width}x${height}.png` });
  report[`${name} ${width}x${height}`] = await page.evaluate(readLines);
  await context.close();
}

const describe = ({ name, text, texture }) => text ?? texture ?? name;
for (const [game, start, seconds] of [['dare', DRIVERS.dare.start, [0.4, 2, 4]], ['lift', DRIVERS['lift-strangers'].start, [0.4, 2]], ['run', DRIVERS.run.start, [0.4, 2]], ['run-title', [], [0.4]], ['neighbours', ['Space'], [0.4]]]) {
  const { context, page } = await openGame(browser, game.replace('-title', ''), { parameters: { lang: 'en', seed: '5' } });
  const { step } = await takeOverTime(page);
  await step(30);
  for (const code of start) {
    await page.keyboard.press(code);
    await step(12);
  }
  let passed = 0;
  for (const second of seconds) {
    await step(Math.round(second * 60) - passed);
    passed = Math.round(second * 60);
    const { objects } = await readMasks(page);
    const byIndex = new Map(objects.map((object) => [object.index, object]));
    report[`${game} second ${second}`] = objects.filter(({ isBackground }) => !isBackground).map((item) => ({
      name: describe(item), part: item.name, box: item.box, area: item.area,
      covered: Object.entries(item.coveredBy).filter(([, pixels]) => pixels / item.area >= 0.05).map(([index, pixels]) => `${describe(byIndex.get(Number(index)))} ${Math.round((pixels / item.area) * 100)}%`),
    }));
  }
  await context.close();
}
save('last-look-measure', report);
await browser.close();
server.kill();
