// 六个文件的检查共同使用的部分：打开文件，推进时间，真实的按键，拍下画面，读出对象的重叠。
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const require = createRequire('/opt/node-tools/node_modules/');
export const { chromium } = require('playwright');

export const ROOT = '/home/user/IndiaGames/.scratch/step-back-2';
export const FRAMES = `${ROOT}/frames`;
export const DATA = `${ROOT}/data`;
mkdirSync(FRAMES, { recursive: true });
mkdirSync(DATA, { recursive: true });

const TABLE = '/home/user/IndiaGames/.scratch/table/files';
export const GAMES = {
  lift: { file: `${TABLE}/12-lift-your-end-3-8f5f9f11.html`, title: 'Lift Your End!' },
  dare: { file: `${TABLE}/15-dont-you-dare-a8c746c1.html`, title: "Don't You Dare!" },
  run: { file: `${TABLE}/13-now-you-run-2-c6e4a5e9.html`, title: 'Now YOU Run!' },
  potato: { file: `${TABLE}/5-same-potato-2-f8097c2.html`, title: 'Same Potato' },
  ten: { file: `${TABLE}/11-open-after-ten-4-359eb9a3.html`, title: 'Open After Ten' },
  neighbours: { file: `${TABLE}/14-mind-the-neighbours-7aec4f6.html`, title: 'Mind the Neighbours' },
};

export const urlOf = (game, parameters = {}) => {
  const url = new URL(`file://${GAMES[game].file}`);
  url.search = new URLSearchParams(parameters).toString();
  return url.href;
};

const probeSource = readFileSync(`${ROOT}/tools/probe.js`, 'utf8');

// 打开一个文件，返回 { context, page, problems }，problems 收集 console 与页面的错误
export async function openGame(browser, game, { viewport = { width: 1280, height: 720 }, scale = 1, parameters = {}, reducedMotion = 'no-preference', init = [] } = {}) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: scale, reducedMotion, locale: 'en-US' });
  const page = await context.newPage();
  const problems = [];
  page.on('pageerror', (error) => problems.push(`page error: ${error.message}`));
  page.on('console', (message) => ['error'].includes(message.type()) && problems.push(`console ${message.type()}: ${message.text()}`));
  page.on('requestfailed', (request) => problems.push(`request failed: ${request.url()}`));
  for (const source of init) await page.addInitScript(source);
  await page.addInitScript(probeSource);
  await page.goto(urlOf(game, parameters));
  await page.waitForFunction(() => window.game?.scene.isActive('title'), null, { timeout: 60000 });
  return { context, page, problems };
}

// 停下游戏自己的循环：每一步是 1/60 秒的游戏时间。画面只在拍照与读像素之前画出
export async function takeOverTime(page) {
  await page.evaluate(() => {
    const { game } = window;
    const milliseconds = 1000 / 60;
    let time = game.loop.time;
    game.loop.sleep();
    window.stepCount = 0;
    window.stepGame = (isDrawn = false) => {
      time += milliseconds;
      if (isDrawn) game.step(time, milliseconds);
      else game.headlessStep(time, milliseconds);
      window.stepCount += 1;
    };
  });
  const step = (count) =>
    page.evaluate((steps) => {
      for (let index = 0; index < steps; index += 1) window.stepGame();
    }, count);
  return { step };
}

// 拍下此刻的画面，名称说明游戏、时刻与窗口的大小。游戏的时间不前进
export async function shoot(page, name) {
  await page.evaluate(() => window.probe.renderNow());
  const { width, height } = page.viewportSize();
  const path = `${FRAMES}/${name}-${width}x${height}.png`;
  await page.screenshot({ path });
  return path.replace(`${FRAMES}/`, '');
}

export const readMasks = (page, options) => page.evaluate((given) => window.probe.readMasks(given), options ?? {});

// 两个人的按键：让按住的键正好等于 wanted
export function createKeyHolder(page) {
  const held = new Set();
  return async (wanted) => {
    for (const code of [...held]) if (!wanted.has(code)) {
      await page.keyboard.up(code);
      held.delete(code);
    }
    for (const code of wanted) if (!held.has(code)) {
      await page.keyboard.down(code);
      held.add(code);
    }
  };
}

const kindOf = ({ type, texture, text }) => (type === 'Text' ? 'text' : type);
const labelOf = ({ text, texture, name }) => (text !== null ? `"${text}"` : texture !== null ? `${name} <${texture}>` : name);

// readMasks 的结果里，文字与别的对象的全部重叠，以及伸出画面的文字。每一项写出双方与像素
export function listTextOverlaps({ objects, width, height }, { smallest = 30 } = {}) {
  const byIndex = new Map(objects.map((object) => [object.index, object]));
  const found = [];
  for (const item of objects) {
    if (item.isBackground) continue;
    for (const [index, pixels] of Object.entries(item.coveredBy)) {
      const above = byIndex.get(Number(index));
      if (pixels < smallest || (item.type !== 'Text' && above.type !== 'Text')) continue;
      found.push({ under: labelOf(item), above: labelOf(above), kinds: `${kindOf(item)} under ${kindOf(above)}`, pixels, shareOfUnder: Math.round((pixels / item.area) * 1000) / 1000, shareOfAbove: Math.round((pixels / above.area) * 1000) / 1000, scene: item.scene });
    }
    if (item.type === 'Text' && item.bounds !== null) {
      const [left, top, right, bottom] = item.bounds;
      const past = Math.max(-left, -top, right - width, bottom - height);
      if (past > 1) found.push({ under: labelOf(item), above: 'the edge of the picture', kinds: 'text past the edge', pixels: Math.round(past), shareOfUnder: null, shareOfAbove: null, scene: item.scene });
    }
  }
  return found;
}

export const save = (name, value) => writeFileSync(`${DATA}/${name}.json`, JSON.stringify(value, null, 1));
