// 两个可疑的标题：Small Hours 左上角的名称与它旁边的小字；The Thirteenth Bell 的开始面板后面还看得见多少页面的字。
// 每一个都用像素确认：把上面的字藏起来再拍一次，数两次都有笔画的像素；面板后面的标题隐藏之后，数改变了的像素与它的对比度。
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { chromium, FRAMES } from './lib.mjs';

const { PNG } = createRequire('/home/user/IndiaGames/.scratch/table/qr/library/')('pngjs');
const server = spawn('python3', ['-u', '-m', 'http.server', '0', '--bind', '127.0.0.1', '--directory', '/home/user/IndiaGames'], { stdio: ['ignore', 'pipe', 'ignore'] });
process.on('exit', () => server.kill());
const port = await new Promise((resolve) => server.stdout.on('data', (data) => {
  const found = /port (\d+)/.exec(String(data));
  if (found !== null) resolve(found[1]);
}));
const browser = await chromium.launch();
const shotOf = async (page) => PNG.sync.read(await page.screenshot({ animations: 'disabled' }));
const changed = (one, other) => {
  const mask = new Uint8Array(one.width * one.height);
  let largest = 0;
  for (let at = 0; at < mask.length; at += 1) {
    const gap = Math.max(...[0, 1, 2].map((channel) => Math.abs(one.data[at * 4 + channel] - other.data[at * 4 + channel])));
    largest = Math.max(largest, gap);
    if (gap > 24) mask[at] = 1;
  }
  return { mask, count: mask.reduce((sum, value) => sum + value, 0), largest };
};

for (const [width, height, isPhone] of [[1440, 900, false], [1280, 680, false], [1728, 1117, false], [390, 844, true]]) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: isPhone, hasTouch: isPhone, locale: 'en-US', reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(`http://127.0.0.1:${port}/development/small-hours/0.4.0/`, { waitUntil: 'load' });
  await page.waitForTimeout(1500);
  const boxes = await page.evaluate(() => {
    const boxOf = (node) => {
      const range = document.createRange();
      range.selectNodeContents(node);
      const { left, top, right, bottom } = range.getBoundingClientRect();
      return [left, top, right, bottom].map(Math.round);
    };
    const wordmark = document.querySelector('.wordmark');
    const edition = document.querySelector('.edition');
    const textNode = [...wordmark.childNodes].find((node) => node.nodeType === 3 && node.textContent.trim() !== '');
    return { html: wordmark.outerHTML.slice(0, 300), wordmark: boxOf(textNode ?? wordmark), edition: boxOf(edition), color: getComputedStyle(edition).color, size: getComputedStyle(edition).fontSize };
  });
  const both = await shotOf(page);
  await page.addStyleTag({ content: '.edition { color: transparent !important; }' });
  const withoutEdition = await shotOf(page);
  await page.addStyleTag({ content: '.wordmark { color: transparent !important; }' });
  const withoutBoth = await shotOf(page);
  const edition = changed(both, withoutEdition);
  const wordmark = changed(withoutEdition, withoutBoth);
  let shared = 0;
  edition.mask.forEach((value, at) => { if (value === 1 && wordmark.mask[at] === 1) shared += 1; });
  console.log(`small-hours ${width}x${height}:`, JSON.stringify(boxes), `strokes: edition ${edition.count}, wordmark ${wordmark.count}, shared ${shared}`);
  await context.close();
}

for (const query of ['', '?mode=contrast']) for (const [width, height, isPhone] of [[1440, 900, false], [1280, 680, false], [390, 844, true]]) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: isPhone, hasTouch: isPhone, locale: 'en-US', reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(`http://127.0.0.1:${port}/development/thirteenth-bell/0.5.0/${query}`, { waitUntil: 'load' });
  await page.waitForTimeout(1500);
  const info = await page.evaluate(() => {
    const modal = document.querySelector('#startModal');
    const card = modal.firstElementChild;
    const body = modal.querySelector('.event-body');
    const style = (element) => element === null ? null : { background: getComputedStyle(element).backgroundColor, image: getComputedStyle(element).backgroundImage.slice(0, 80), filter: getComputedStyle(element).backdropFilter, box: Object.values(element.getBoundingClientRect().toJSON()).slice(0, 4).map(Math.round) };
    const title = document.querySelector('h1').getBoundingClientRect();
    return { modal: style(modal), card: style(card), body: style(body), h1: [title.left, title.top, title.right, title.bottom].map(Math.round), startTitle: Object.values(document.querySelector('#startTitle').getBoundingClientRect().toJSON()).slice(0, 4).map(Math.round) };
  });
  const before = await shotOf(page);
  await page.screenshot({ path: `${FRAMES}/thirteenth-bell-start-panel${query === '' ? '' : '-contrast'}-${width}x${height}.png` });
  await page.addStyleTag({ content: 'h1, h1 * { visibility: hidden !important; }' });
  const withoutTitle = await shotOf(page);
  await page.addStyleTag({ content: 'body > *:not(#startModal) { visibility: hidden !important; } #startModal, #startModal * { visibility: visible !important; }' });
  const onlyPanel = await shotOf(page);
  const title = changed(before, withoutTitle);
  const behind = changed(before, onlyPanel);
  console.log(`bell${query} ${width}x${height}:`, JSON.stringify(info), `the page title behind the panel changes ${title.count} px by at most ${title.largest} of 255; the whole page behind it ${behind.count} px by at most ${behind.largest}`);
  await context.close();
}
await browser.close();
