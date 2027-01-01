// 检查 index.html：从文件地址打开，三种宽度，浅色与深色，再打印成 Letter 与 A4。任何一项不符合就以错误结束。
// 用法：NODE_PATH=/opt/node-tools/node_modules node picture/check.mjs > picture/check.txt
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const require = createRequire('/opt/node-tools/node_modules/');
const { chromium } = require('playwright');

const FOLDER = dirname(fileURLToPath(import.meta.url));
const PAGE_URL = pathToFileURL(join(FOLDER, 'index.html')).href;
const WIDTHS = [360, 844, 1280];
const SCHEMES = ['light', 'dark'];
const PAPERS = ['Letter', 'A4'];
// 纸的宽度减去两边各 8 毫米，单位是 CSS 像素
const PRINTED_WIDTHS = { Letter: 755, A4: 733 };
const LOWEST_TEXT_PIXELS = 14;
const LOWEST_CONTRAST = 4.5;
const LOWEST_MARK_CONTRAST = 3;
const HIGHEST_PAGES = 2;

// 在页面里运行：读出每一段看得见的文字的大小、对比度与位置
function readPage() {
  const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const toRgb = (color) => {
    canvas.clearRect(0, 0, 1, 1);
    canvas.fillStyle = color;
    canvas.fillRect(0, 0, 1, 1);
    return [...canvas.getImageData(0, 0, 1, 1).data];
  };
  const luminance = (rgb) => {
    const [red, green, blue] = rgb.map((value) => (value / 255 <= 0.04045 ? value / 255 / 12.92 : ((value / 255 + 0.055) / 1.055) ** 2.4));
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  };
  const contrast = (first, second) => {
    const [high, low] = [luminance(first.slice(0, 3)), luminance(second.slice(0, 3))].sort((a, b) => b - a);
    return (high + 0.05) / (low + 0.05);
  };
  const groundOf = (element) => {
    for (let current = element; current; current = current.parentElement) {
      const color = toRgb(getComputedStyle(current).backgroundColor);
      if (color[3] === 255) return color;
    }
    throw new Error(`No opaque ground behind ${element.tagName}`);
  };

  const texts = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const element = node.parentElement;
    if (node.data.trim() === '' || element.closest('.sr') || element.closest('symbol')) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    const boxes = [...range.getClientRects()];
    if (boxes.length === 0) continue;
    const style = getComputedStyle(element);
    texts.push({
      text: node.data.trim().slice(0, 50),
      pixels: parseFloat(style.fontSize),
      contrast: contrast(toRgb(style.color), groundOf(element)),
      boxes: boxes.map(({ left, top, right, bottom }) => ({ left, top, right, bottom })),
    });
  }
  const marks = [...document.querySelectorAll('.mark')].map((mark) => contrast(toRgb(getComputedStyle(mark).backgroundColor), groundOf(mark.parentElement)));
  // 两段不同的文字的框相交超过 2 像素就算一次重叠
  const overlaps = [];
  texts.forEach((first, index) => {
    for (const second of texts.slice(index + 1)) {
      const isOver = first.boxes.some((a) => second.boxes.some((b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 4));
      if (isOver) overlaps.push(`${first.text} / ${second.text}`);
    }
  });
  const visible = document.documentElement.clientWidth;
  return {
    visible,
    scroll: document.documentElement.scrollWidth,
    height: document.documentElement.scrollHeight,
    outside: texts.filter(({ boxes }) => boxes.some(({ left, right }) => left < 0 || right > visible + 0.5)).map(({ text }) => text),
    smallest: texts.reduce((low, text) => (text.pixels < low.pixels ? text : low)),
    weakest: texts.reduce((low, text) => (text.contrast < low.contrast ? text : low)),
    weakestMark: Math.min(...marks),
    overlaps,
  };
}

const browser = await chromium.launch();
const misses = [];
const expect = (isRight, sentence) => {
  if (!isRight) misses.push(sentence);
};

async function openPage(options) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  const errors = [];
  const requests = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
  page.on('request', (request) => request.url() !== PAGE_URL && requests.push(request.url()));
  await page.goto(PAGE_URL, { waitUntil: 'load' });
  return { context, page, errors, requests };
}

for (const width of WIDTHS) {
  for (const colorScheme of SCHEMES) {
    const { context, page, errors, requests } = await openPage({ viewport: { width, height: 800 }, colorScheme });
    const view = await page.evaluate(readPage);
    const name = `${width} ${colorScheme}`;
    await page.screenshot({ path: join(FOLDER, `page-${width}-${colorScheme}.png`), fullPage: true });
    console.log(
      `${name}: page errors ${errors.length}, other requests ${requests.length}, width of the page ${view.scroll} of ${view.visible}, height ${view.height}, smallest text ${view.smallest.pixels.toFixed(1)} px ("${view.smallest.text}"), lowest contrast of a text ${view.weakest.contrast.toFixed(2)} ("${view.weakest.text}"), of a mark on its ground ${view.weakestMark.toFixed(2)}, texts outside ${view.outside.length}, texts on texts ${view.overlaps.length}`,
    );
    expect(errors.length === 0, `${name}: ${errors.join('; ')}`);
    expect(requests.length === 0, `${name}: requests ${requests.join(', ')}`);
    expect(view.scroll <= view.visible, `${name}: scrolls sideways`);
    expect(view.smallest.pixels >= LOWEST_TEXT_PIXELS, `${name}: text of ${view.smallest.pixels} px`);
    expect(view.weakest.contrast >= LOWEST_CONTRAST, `${name}: contrast ${view.weakest.contrast}`);
    expect(view.weakestMark >= LOWEST_MARK_CONTRAST, `${name}: mark ${view.weakestMark}`);
    expect(view.outside.length === 0, `${name}: outside ${view.outside.join(', ')}`);
    expect(view.overlaps.length === 0, `${name}: overlaps ${view.overlaps.join(' | ')}`);
    await context.close();
  }
}

for (const format of PAPERS) {
  for (const colorScheme of SCHEMES) {
    const { context, page } = await openPage({ viewport: { width: 1280, height: 800 }, colorScheme });
    const path = join(FOLDER, `print-${format.toLowerCase()}-${colorScheme}.pdf`);
    await page.pdf({ path, format, printBackground: true, preferCSSPageSize: false });
    const pages = Number(execFileSync('pdfinfo', [path], { encoding: 'utf8' }).match(/^Pages:\s+(\d+)$/m)[1]);
    const headings = ['Who wanted what', 'The three we go on with', 'What people saw', 'The gate from now on', 'Nine decisions'];
    const places = Array.from({ length: pages }, (unused, index) => {
      const text = execFileSync('pdftotext', ['-f', String(index + 1), '-l', String(index + 1), path, '-'], { encoding: 'utf8' });
      return `page ${index + 1}: ${headings.filter((heading) => text.includes(heading)).join(', ')}`;
    });
    await page.setViewportSize({ width: PRINTED_WIDTHS[format], height: 1000 });
    await page.emulateMedia({ media: 'print', colorScheme });
    const view = await page.evaluate(readPage);
    console.log(`Print ${format}, ${colorScheme}: ${pages} pages (${places.join('; ')}), smallest text ${(view.smallest.pixels * 0.75).toFixed(1)} pt, lowest contrast ${view.weakest.contrast.toFixed(2)}, texts outside ${view.outside.length}, texts on texts ${view.overlaps.length}`);
    expect(pages <= HIGHEST_PAGES, `${format} ${colorScheme}: ${pages} pages`);
    expect(view.outside.length === 0, `${format} ${colorScheme}: outside ${view.outside.join(', ')}`);
    expect(view.overlaps.length === 0, `${format} ${colorScheme}: overlaps ${view.overlaps.join(' | ')}`);
    expect(view.weakest.contrast >= LOWEST_CONTRAST, `${format} ${colorScheme}: contrast ${view.weakest.contrast}`);
    await context.close();
  }
}
await browser.close();
console.log(misses.length === 0 ? 'Passed: no miss.' : `Missed: ${misses.length}\n${misses.join('\n')}`);
process.exitCode = misses.length === 0 ? 0 : 1;
