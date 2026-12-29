// 用浏览器读出文字与人形的 bounding box
import { pathToFileURL } from 'node:url';
import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
await page.goto(pathToFileURL(new URL('picture-1.svg', import.meta.url).pathname).href);
const result = await page.evaluate(() => {
  const box = (node) => {
    const r = node.getBoundingClientRect();
    return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
  };
  const overlap = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
  const texts = [...document.querySelectorAll('text')].map((node) => ({ name: node.textContent, ...box(node) }));
  const outside = texts.filter((t) => t.left < 0 || t.top < 0 || t.right > 1280 || t.bottom > 720).map((t) => t.name);
  const collisions = texts.flatMap((a, i) => texts.slice(i + 1).filter((b) => overlap(a, b)).map((b) => [a.name, b.name]));
  const figures = [...document.querySelectorAll('svg > g')]
    .filter((g) => /^The (red|blue) player/.test(g.querySelector('title').textContent))
    .map((g) => box(g));
  const smallestText = Math.min(...[...document.querySelectorAll('text')].map((n) => Number(n.getAttribute('font-size'))));
  return { textCount: texts.length, outside, collisions, smallestText, figures };
});
console.log(JSON.stringify(result));
await browser.close();
