// 一个人在第一件要做的事之前读到多少字、点多少次：Briar & Barter（笔记本的窗口）与四个手机游戏（390 x 844，模拟的触摸）。
// 用法：node texts.mjs <game> ["要点的文字或者 css=选择器" ...]。每一次点按之前与之后都读出画面上的字，并拍下来。
import { spawn } from 'node:child_process';
import { chromium, FRAMES, save } from './lib.mjs';

const BRIAR = '/home/user/IndiaGames/.scratch/table/briar/play/briar-and-barter-0.1.0-f563311e.html';
const PATHS = {
  'small-hours': 'development/small-hours/0.4.0/',
  'keepers-frame': 'development/keepers-frame/0.4.0/',
  'thirteenth-bell': 'development/thirteenth-bell/0.5.0/',
  'thirteenth-bell-contrast': 'development/thirteenth-bell/0.5.0/?mode=contrast',
  'toms-notebook': 'development/toms-notebook/0.3.1/',
};
const [game, ...taps] = process.argv.slice(2);
const isBriar = game === 'briar';
const server = isBriar ? null : spawn('python3', ['-u', '-m', 'http.server', '0', '--bind', '127.0.0.1', '--directory', '/home/user/IndiaGames'], { stdio: ['ignore', 'pipe', 'ignore'] });
process.on('exit', () => server?.kill());
const port = isBriar ? null : await new Promise((resolve) => server.stdout.on('data', (data) => {
  const found = /port (\d+)/.exec(String(data));
  if (found !== null) resolve(found[1]);
}));

// 在页面里执行：一行一行看得见的字，分成窗口里的与要滚动才看得见的
function readWords() {
  const isVisible = (element) => element.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const inView = [];
  const below = [];
  while (walker.nextNode()) {
    const element = walker.currentNode.parentElement;
    const words = walker.currentNode.textContent.trim().replaceAll(/\s+/g, ' ');
    if (words === '' || ['SCRIPT', 'STYLE', 'NOSCRIPT', 'OPTION'].includes(element.tagName) || !isVisible(element)) continue;
    const range = document.createRange();
    range.selectNodeContents(walker.currentNode);
    const box = range.getBoundingClientRect();
    const own = element.getBoundingClientRect();
    if (box.width <= 2 || box.height <= 2 || own.width <= 2 || own.height <= 2) continue;
    (box.top < innerHeight && box.bottom > 0 && box.left < innerWidth && box.right > 0 ? inView : below).push(words);
  }
  const count = (list) => list.join(' ').split(/\s+/).filter((word) => /[A-Za-z0-9]/.test(word)).length;
  const buttons = [...document.querySelectorAll('button, a[href], input, select, textarea, [role=button], summary')].filter(isVisible).map((element) => {
    const { top, bottom } = element.getBoundingClientRect();
    return `${top >= 0 && bottom <= innerHeight ? 'in view' : top < innerHeight && bottom > 0 ? 'cut' : 'off'}: ${(element.innerText || element.getAttribute('aria-label') || element.id || element.tagName).trim().replaceAll(/\s+/g, ' ').slice(0, 70)}${element.disabled ? ' (disabled)' : ''}`;
  });
  return { wordsInView: count(inView), wordsOnPage: count(inView) + count(below), screens: Math.round((document.documentElement.scrollHeight / innerHeight) * 10) / 10, scrollY: Math.round(scrollY), inView, below, buttons };
}

const browser = await chromium.launch();
const context = await browser.newContext(isBriar ? { viewport: { width: 1440, height: 780 }, deviceScaleFactor: 1, locale: 'en-US' } : { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'en-US' });
const page = await context.newPage();
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
await page.goto(isBriar ? `file://${BRIAR}` : `http://127.0.0.1:${port}/${PATHS[game]}`, { waitUntil: 'load' });
await page.waitForTimeout(1500);
const screens = [];
const look = async (tap) => {
  const read = await page.evaluate(readWords);
  const frame = `${game}-words-${String(screens.length).padStart(2, '0')}-${isBriar ? '1440x780' : '390x844'}.png`;
  await page.screenshot({ path: `${FRAMES}/${frame}` });
  screens.push({ tap, frame, ...read });
  console.log(`\n== after ${tap}: ${read.wordsInView} words in view, ${read.wordsOnPage} on the page of ${read.screens} screens, scrolled ${read.scrollY}`);
  console.log(`   ${read.inView.join(' | ')}`);
  console.log(`   controls: ${read.buttons.join(' ; ')}`);
};
await look('opening');
for (const tap of taps) {
  const target = tap.startsWith('css=') ? page.locator(tap.slice(4)).first() : page.getByText(tap, { exact: false }).locator('visible=true').first();
  if (isBriar) await target.click();
  else await target.tap();
  await page.waitForTimeout(1200);
  await look(`"${tap}"`);
}
save(`texts-${game}`, { game, errors, screens });
console.log('errors', errors);
await browser.close();
server?.kill();
