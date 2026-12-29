// 用法，在仓库的根目录：node docs/ggj-2027/practice-6-2026-12-29/looks/capture-looks.mjs
// 写出 look-1.png、look-2.png、look-3.png 与 measures.txt；有一项不合格时以 1 退出。
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(new URL('../../../../out-you-go/package.json', import.meta.url))('playwright');

const LIMITS = { text: 4.5, figure: 3, outlineOverlap: 0.6, textCssPixels: 14 };
const PHONE = { width: 844, height: 390 };
const FORBIDDEN_WORDS = /\b(home|house|household|cabin|shelter|hut|lodge|cottage|dwelling|residence|roof)s?\b/i;
const pathOf = (name) => fileURLToPath(new URL(name, import.meta.url));

// 在页面里运行：读取画布的像素，返回这个 look 的测量值
function measureLook(index) {
  const look = LOOKS[index];
  const { width, height } = WORLD;
  const linear = (value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  const luminance = (r, g, b) => 0.2126 * linear(r / 255) + 0.7152 * linear(g / 255) + 0.0722 * linear(b / 255);
  const contrast = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  const pixelsOf = (draw) => {
    const canvas = new OffscreenCanvas(width, height);
    const context = canvas.getContext('2d', { willReadFrequently: true });
    draw(context);
    return context.getImageData(0, 0, width, height).data;
  };
  const luminanceAt = (data, position) => luminance(data[position * 4], data[position * 4 + 1], data[position * 4 + 2]);
  const isDifferent = (a, b, position) => [0, 1, 2].some((channel) => Math.abs(a[position * 4 + channel] - b[position * 4 + channel]) > 8);

  drawnTexts = [];
  const full = pixelsOf((context) => look.draw(context, MOMENT));
  const texts = [...drawnTexts];
  const withoutTexts = pixelsOf((context) => look.draw(context, MOMENT, ['texts']));

  const textMeasures = texts.map((text) => {
    const inkLuminance = luminance(...[1, 3, 5].map((start) => parseInt(text.ink.slice(start, start + 2), 16)));
    let lowest = Infinity;
    for (let y = Math.floor(text.y); y < text.y + text.height; y += 1) {
      for (let x = Math.floor(text.x); x < text.x + text.width; x += 1) lowest = Math.min(lowest, contrast(inkLuminance, luminanceAt(withoutTexts, y * width + x)));
    }
    return { ...text, contrast: lowest };
  });

  // 人的对比度：最清楚的 15% 的像素对周围 10 像素以内的背景的中位数，与 LOOK.md 的定义相同
  const figureMeasures = ['one', 'two', 'legs'].map((part) => {
    const without = pixelsOf((context) => look.draw(context, MOMENT, [part]));
    const mask = [];
    for (let position = 0; position < width * height; position += 1) if (isDifferent(full, without, position)) mask.push(position);
    const inMask = new Set(mask);
    const ring = new Set();
    for (const position of mask) {
      for (const step of [-10, 10, -10 * width, 10 * width]) if (!inMask.has(position + step)) ring.add(position + step);
    }
    const grounds = [...ring].map((position) => luminanceAt(without, position)).sort((a, b) => a - b);
    const ground = grounds[Math.floor(grounds.length / 2)];
    const contrasts = mask.map((position) => contrast(luminanceAt(full, position), ground)).sort((a, b) => b - a);
    const columns = mask.map((position) => position % width);
    const rows = mask.map((position) => Math.floor(position / width));
    const box = { x: columns.reduce((a, b) => Math.min(a, b)), y: rows[0] };
    box.width = columns.reduce((a, b) => Math.max(a, b)) - box.x;
    box.height = rows.at(-1) - box.y;
    return { part, contrast: contrasts[Math.floor(contrasts.length * 0.15)], box };
  });

  // 两个人站着的轮廓，中心对齐之后共有的面积除以合起来的面积
  const outlineOf = (part) => {
    const other = part === 'one' ? 'two' : 'one';
    const stand = { ...MOMENT, legs: null, [part]: { ...MOMENT[part], pose: 'stand', x: 200, y: 400 }, [other]: { ...MOMENT[other], pose: 'stand', x: 1000, y: 200 } };
    const shown = pixelsOf((context) => look.draw(context, stand));
    const without = pixelsOf((context) => look.draw(context, stand, [part]));
    const mask = [];
    for (let position = 0; position < width * height; position += 1) if (isDifferent(shown, without, position)) mask.push([position % width, Math.floor(position / width)]);
    const middle = (axis) => {
      const values = mask.map((point) => point[axis]);
      return Math.round((values.reduce((a, b) => Math.min(a, b)) + values.reduce((a, b) => Math.max(a, b))) / 2);
    };
    const [centreX, centreY] = [middle(0), middle(1)];
    return new Set(mask.map(([x, y]) => `${x - centreX},${y - centreY}`));
  };
  const [outlineOne, outlineTwo] = [outlineOf('one'), outlineOf('two')];
  const shared = [...outlineOne].filter((point) => outlineTwo.has(point)).length;

  const boxes = [
    ...texts.map(({ content, x, y, width: boxWidth, height: boxHeight }) => ({ label: content, x, y, width: boxWidth, height: boxHeight })),
    ...figureMeasures.map(({ part, box }) => ({ label: `figure ${part}`, ...box })),
  ];
  const overlaps = boxes.flatMap((a, position) =>
    boxes.slice(position + 1).filter((b) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height).map((b) => `${a.label} / ${b.label}`),
  );
  const outside = boxes.filter((box) => box.x < 0 || box.y < 0 || box.x + box.width > width || box.y + box.height > height).map(({ label }) => label);

  return { name: look.name, inkCount: Object.keys(look.inks).length, textMeasures, figureMeasures, outlineOverlap: shared / (outlineOne.size + outlineTwo.size - shared), overlaps, outside };
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
page.on('request', (request) => {
  if (!request.url().startsWith('file:')) errors.push(`network: ${request.url()}`);
});
await page.goto(new URL('index.html', import.meta.url).href);
const lookCount = await page.evaluate(() => LOOKS.length);

for (let number = 1; number <= lookCount; number += 1) await page.locator(`#look-${number}`).screenshot({ path: pathOf(`look-${number}.png`) });

await page.setViewportSize(PHONE);
const pageMeasures = await page.evaluate(() => ({
  canvasScale: document.querySelector('canvas').getBoundingClientRect().width / WORLD.width,
  sizes: [...document.querySelectorAll('h1, h2, p, button')].map((element) => parseFloat(getComputedStyle(element).fontSize)),
  button: document.querySelector('#toggle').getBoundingClientRect().height,
  overflow: document.documentElement.scrollWidth - innerWidth,
  words: [document.title, document.body.innerText, ...[...document.querySelectorAll('[aria-label]')].map((element) => element.ariaLabel), ...Object.values(WORDS)].join('\n'),
}));

const lines = [];
let failureCount = 0;
function check(label, value, passes) {
  if (!passes) failureCount += 1;
  lines.push(`${passes ? 'pass' : 'FAIL'}  ${label}: ${value}`);
}

for (let index = 0; index < lookCount; index += 1) {
  const result = await page.evaluate(measureLook, index);
  lines.push('', `Look ${index + 1}, ${result.name}`);
  check('inks, 5 at most', result.inkCount, result.inkCount <= 5);
  for (const { content, contrast, size } of result.textMeasures) {
    const cssPixels = size * pageMeasures.canvasScale;
    check(`text "${content}"`, `${contrast.toFixed(2)} to 1, ${cssPixels.toFixed(1)} CSS px`, contrast >= LIMITS.text && cssPixels >= LIMITS.textCssPixels);
  }
  for (const { part, contrast } of result.figureMeasures) check(`figure ${part}`, `${contrast.toFixed(2)} to 1`, contrast >= LIMITS.figure);
  check('shared outline of the two players, 0.6 at most', result.outlineOverlap.toFixed(2), result.outlineOverlap <= LIMITS.outlineOverlap);
  check('overlaps of texts and figures', result.overlaps.join('; ') || 'none', result.overlaps.length === 0);
  check('outside the picture', result.outside.join('; ') || 'none', result.outside.length === 0);
}

lines.push('', `The page at ${PHONE.width} x ${PHONE.height}`);
check('smallest text of the page', `${Math.min(...pageMeasures.sizes)} CSS px`, Math.min(...pageMeasures.sizes) >= LIMITS.textCssPixels);
check('height of the button', `${pageMeasures.button} CSS px`, pageMeasures.button >= 44);
check('sideways overflow', `${pageMeasures.overflow} px`, pageMeasures.overflow <= 0);
check('words that name the theme', pageMeasures.words.match(FORBIDDEN_WORDS)?.[0] ?? 'none', !FORBIDDEN_WORDS.test(pageMeasures.words));

// 动起来的时候，每个 look 画一帧的时间
await page.emulateMedia({ reducedMotion: 'no-preference' });
const frameMilliseconds = await page.evaluate(() => {
  const context = document.createElement('canvas').getContext('2d');
  context.canvas.width = WORLD.width;
  context.canvas.height = WORLD.height;
  return LOOKS.map((look) => {
    const start = performance.now();
    for (let frame = 0; frame < 264; frame += 1) look.draw(context, stateAt(frame / 60));
    return (performance.now() - start) / 264;
  });
});
lines.push(`info  mean time to issue one frame, looks 1 to ${lookCount}: ${frameMilliseconds.map((value) => value.toFixed(2)).join(', ')} ms`);
await page.locator('#toggle').click();
await page.waitForTimeout(500);
check('errors and requests to a network', errors.join('; ') || 'none', errors.length === 0);
await browser.close();

writeFileSync(pathOf('measures.txt'), `Agent measurement in headless Chromium, on the held moment.\n${lines.join('\n')}\n`);
console.log(lines.join('\n'));
if (failureCount > 0) process.exitCode = 1;
