// 第一个画面在 Mac 笔记本的窗口大小里的样子：六个文件与四个公开游戏。
// 窗口的大小、每个大小低 120 像素的一种、device scale 1 与 2、浏览器的缩放 90%、100%、110%、125%。
// 缩放 Z 用 CSS 像素的 viewport 除以 Z、device scale 乘以 Z 来代替，这与浏览器的缩放给页面的数值相同。
// 每一种都读出：每一行看得见的文字的位置，与它重叠的别的文字，画在它上面的别的元素，伸出窗口的部分；canvas 的位置与放大的倍数。
import { spawn } from 'node:child_process';
import { chromium, FRAMES, GAMES, save, urlOf } from './lib.mjs';

const SIZES = [[1280, 800], [1440, 900], [1512, 982], [1728, 1117], [1366, 768]].flatMap(([width, height]) => [[width, height], [width, height - 120]]);
const SCALES = [1, 2];
const ZOOMS = [1, 0.9, 1.1, 1.25];
const PUBLIC = {
  'small-hours': 'development/small-hours/0.4.0/',
  'keepers-frame': 'development/keepers-frame/0.4.0/',
  'thirteenth-bell': 'development/thirteenth-bell/0.5.0/',
  'thirteenth-bell-contrast': 'development/thirteenth-bell/0.5.0/?mode=contrast',
  'toms-notebook': 'development/toms-notebook/0.3.1/',
};

const server = spawn('python3', ['-u', '-m', 'http.server', '0', '--bind', '127.0.0.1', '--directory', '/home/user/IndiaGames'], { stdio: ['ignore', 'pipe', 'ignore'] });
console.log(`server process ${server.pid}`);
process.on('exit', () => server.kill());
const port = await new Promise((resolve) => server.stdout.on('data', (data) => {
  const found = /port (\d+)/.exec(String(data));
  if (found !== null) resolve(found[1]);
}));

// 在页面里执行
function readDom() {
  const viewport = { width: window.innerWidth, height: window.innerHeight };
  const isVisible = (element) => element.checkVisibility({ opacityProperty: true, visibilityProperty: true, contentVisibilityAuto: true });
  const describe = (element) => `${element.tagName.toLowerCase()}${element.id ? `#${element.id}` : ''}${typeof element.className === 'string' && element.className !== '' ? `.${element.className.trim().split(/\s+/).join('.')}` : ''}`;
  const lines = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const element = node.parentElement;
    if (node.textContent.trim() === '' || ['SCRIPT', 'STYLE', 'NOSCRIPT', 'OPTION'].includes(element.tagName) || !isVisible(element)) continue;
    // 只给屏幕阅读器的文字缩成一个像素
    const box = element.getBoundingClientRect();
    if (box.width <= 2 || box.height <= 2) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    for (const { left, top, right, bottom, width, height } of range.getClientRects()) {
      if (width < 2 || height < 2) continue;
      // 被祖先裁掉的一行不画出来
      let [clipLeft, clipTop, clipRight, clipBottom] = [-Infinity, -Infinity, Infinity, Infinity];
      for (let parent = element; parent !== null && parent !== document.body; parent = parent.parentElement) {
        const { overflowX, overflowY } = getComputedStyle(parent);
        const around = parent.getBoundingClientRect();
        if (overflowX !== 'visible') [clipLeft, clipRight] = [Math.max(clipLeft, around.left), Math.min(clipRight, around.right)];
        if (overflowY !== 'visible') [clipTop, clipBottom] = [Math.max(clipTop, around.top), Math.min(clipBottom, around.bottom)];
      }
      const cut = { x: Math.max(0, clipLeft - left, right - clipRight), y: Math.max(0, clipTop - top, bottom - clipBottom) };
      lines.push({ words: node.textContent.trim().replaceAll(/\s+/g, ' ').slice(0, 80), element, name: describe(element), left, top, right, bottom, cut, fontSize: parseFloat(getComputedStyle(element).fontSize) });
    }
  }
  const problems = [];
  const isInView = ({ left, top, right, bottom }) => right > 0 && bottom > 0 && left < viewport.width && top < viewport.height;
  const seen = lines.filter(isInView);
  seen.forEach((line, index) => {
    for (const other of seen.slice(index + 1)) {
      if (line.element === other.element) continue;
      const width = Math.min(line.right, other.right) - Math.max(line.left, other.left);
      const height = Math.min(line.bottom, other.bottom) - Math.max(line.top, other.top);
      // 一行的框比字高，所以只数字的中间一半真正相交的
      const middle = (one) => ({ top: one.top + (one.bottom - one.top) * 0.25, bottom: one.bottom - (one.bottom - one.top) * 0.25 });
      const core = Math.min(middle(line).bottom, middle(other).bottom) - Math.max(middle(line).top, middle(other).top);
      if (width > 3 && height > 3 && core > 1) problems.push({ kind: 'two texts', what: `"${line.words}" (${line.name}) and "${other.words}" (${other.name})`, pixels: Math.round(width * height) });
    }
    if (line.cut.x > 3 || line.cut.y > 3) problems.push({ kind: 'text cut by its box', what: `"${line.words}" (${line.name})`, pixels: Math.round(Math.max(line.cut.x, line.cut.y)) });
    const [x, y] = [[0.1, 0.5, 0.9], (line.top + line.bottom) / 2];
    for (const share of x) {
      const at = line.left + (line.right - line.left) * share;
      if (at < 0 || y < 0 || at >= viewport.width || y >= viewport.height) continue;
      const [top] = document.elementsFromPoint(at, y);
      if (top === undefined || top === line.element || line.element.contains(top) || top.contains(line.element)) continue;
      const { pointerEvents } = getComputedStyle(line.element);
      if (pointerEvents === 'none') continue;
      problems.push({ kind: 'text under another element', what: `"${line.words}" (${line.name}) under ${describe(top)}`, pixels: Math.round(line.right - line.left) });
      break;
    }
    if (line.left < -1 || line.right > viewport.width + 1) problems.push({ kind: 'text past the side of the window', what: `"${line.words}" (${line.name})`, pixels: Math.round(Math.max(-line.left, line.right - viewport.width)) });
    if (line.top < viewport.height - 2 && line.bottom > viewport.height + 2) problems.push({ kind: 'text cut by the bottom of the window', what: `"${line.words}" (${line.name})`, pixels: Math.round(line.bottom - viewport.height) });
  });
  const buttons = [...document.querySelectorAll('button, a[href], input, select, [role=button]')].filter(isVisible).map((element) => {
    const { top, bottom, left, right } = element.getBoundingClientRect();
    return { words: (element.innerText || element.getAttribute('aria-label') || describe(element)).trim().slice(0, 50), top: Math.round(top), bottom: Math.round(bottom), isWhole: top >= 0 && left >= 0 && bottom <= viewport.height && right <= viewport.width };
  });
  const canvas = document.querySelector('canvas');
  const box = canvas?.getBoundingClientRect();
  return {
    viewport,
    ratio: window.devicePixelRatio,
    scrollHeight: document.documentElement.scrollHeight,
    scrollWidth: document.documentElement.scrollWidth,
    words: seen.map(({ words }) => words),
    wordCount: seen.length,
    smallestText: Math.min(...seen.map(({ fontSize }) => fontSize)),
    problems,
    buttonsCut: buttons.filter(({ isWhole, top, bottom }) => !isWhole && top < viewport.height && bottom > 0),
    buttonsBelow: buttons.filter(({ top }) => top >= viewport.height).map(({ words }) => words),
    canvas: canvas === null ? null : { left: box.left, top: box.top, width: box.width, height: box.height, pixels: [canvas.width, canvas.height], enlarged: Math.round((box.width * window.devicePixelRatio * 100) / canvas.width) / 100 },
  };
}

const browser = await chromium.launch();
const results = [];
const wanted = process.argv.slice(2);
const pages = [...Object.keys(GAMES).map((name) => ({ name, url: urlOf(name, { lang: 'en', seed: '1' }), isFile: true })), ...Object.entries(PUBLIC).map(([name, path]) => ({ name, url: `http://127.0.0.1:${port}/${path}`, isFile: false }))].filter(({ name }) => wanted.length === 0 || wanted.includes(name));
const jobs = pages.flatMap((entry) => SCALES.flatMap((scale) => ZOOMS.map((zoom) => ({ ...entry, scale, zoom }))));
const run = async ({ name, url, isFile, scale, zoom }) => {
  for (const [width, height] of SIZES) {
    const viewport = { width: Math.round(width / zoom), height: Math.round(height / zoom) };
    const context = await browser.newContext({ viewport, deviceScaleFactor: scale * zoom, locale: 'en-US' });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url, { waitUntil: 'load' });
    if (isFile) await page.waitForFunction(() => window.game?.scene.isActive('title'), null, { timeout: 60000 });
    await page.waitForTimeout(isFile ? 300 : 1200);
    const read = await page.evaluate(readDom);
    // 每个大小只在 100% 与 device scale 2 时留下一张
    if (zoom === 1 && scale === 2) await page.screenshot({ path: `${FRAMES}/${name}-first-screen-mac-${width}x${height}.png`, scale: 'css' });
    if (zoom === 1.25 && scale === 2 && width === 1280) await page.screenshot({ path: `${FRAMES}/${name}-first-screen-mac-zoom-125-${width}x${height}.png`, scale: 'css' });
    results.push({ name, width, height, scale, zoom, errors, ...read });
    await context.close();
  }
};
const queue = [...jobs];
await Promise.all(Array.from({ length: 3 }, async () => {
  while (queue.length > 0) await run(queue.shift());
}));
await browser.close();
server.kill();
save(`windows${wanted.length === 0 ? '' : `-${wanted.join('-')}`}`, results);
for (const { name } of pages) {
  const own = results.filter((entry) => entry.name === name);
  const byWhat = new Map();
  for (const { problems, width, height, zoom, scale } of own) for (const { kind, what, pixels } of problems) {
    const key = `${kind}: ${what}`;
    const entry = byWhat.get(key) ?? { count: 0, pixels: 0, where: [] };
    entry.count += 1;
    entry.pixels = Math.max(entry.pixels, pixels);
    entry.where.push(`${width}x${height} at ${zoom * 100}% scale ${scale}`);
    byWhat.set(key, entry);
  }
  const enlarged = own.flatMap(({ canvas }) => (canvas === null ? [] : [canvas.enlarged]));
  console.log(`== ${name}: ${own.length} windows, errors ${own.flatMap(({ errors }) => errors).length}, canvas enlarged ${enlarged.length === 0 ? 'none' : `${Math.min(...enlarged)} to ${Math.max(...enlarged)}`}, page longer than the window in ${own.filter(({ scrollHeight, viewport }) => scrollHeight > viewport.height + 1).length}, smallest text ${Math.min(...own.map(({ smallestText }) => smallestText))}`);
  for (const [key, { count, pixels, where }] of byWhat) console.log(`   ${count} windows, at most ${pixels} px: ${key} [${where.slice(0, 3).join('; ')}]`);
  const cut = new Map();
  for (const { buttonsCut, width, height, zoom } of own) for (const { words } of buttonsCut) cut.set(words, [...(cut.get(words) ?? []), `${width}x${height} at ${zoom * 100}%`]);
  for (const [words, where] of cut) console.log(`   button cut by the window in ${where.length}: "${words}" [${where.slice(0, 3).join('; ')}]`);
}
