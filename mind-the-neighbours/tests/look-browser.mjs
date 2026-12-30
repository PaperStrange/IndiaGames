// 量出 look 能不能看清（先运行 npm run build）：在 look-measures.mjs 的 listScreens 列出的每一个画面与每种语言里读出每一段文字的对比度，
// 用第一种语言再读出墙、房子、工人、箭头、锤子、缺口、纪念物与新房子对它们盖住的颜色的对比度。
// 通过说明：读到的每一项都在 look-measures.mjs 的 FLOORS 以内。它证明不了 look 好看，也代替不了人在投影前面看。
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { LOCALES } from '../src/locales.js';
import { GAME_LOOK_ID } from '../src/looks/index.js';
import { FLOORS, listScreens, measureFigure, measureText, openScreen, reachMoment } from './look-measures.mjs';
import { openStepped, watch } from './page.mjs';
import { assertBuildIsCurrent, builtFileUrl } from './play.mjs';

assertBuildIsCurrent('dist');
const startedAt = performance.now();
const PAGES_PER_LOCALE = 2;
// 文字的外框四周也读这么多像素，底色在里面
const REACH = 8;

// 页面里读取像素的函数，canvas 的一个像素是一个 world 像素：
//   readBoxes(boxes)     画出此刻的画面，不让游戏的时间前进，返回每个 box 里的像素
//   readTexts(sceneKey)  每一段看得见的文字：{ words, shown, recoloured }，recoloured 是只有这段文字换成另一种颜色的画面
//   readFigures(sceneKey) 每一个图形：{ name, shown, hidden }，hidden 是没有这个图形的画面
const installPixelReader = (page) =>
  page.addInitScript((reach) => {
    window.readBoxes = (boxes) => {
      const { game } = window;
      game.step(game.loop.time, 0);
      const { gl } = game.renderer;
      return boxes.map(({ left, top, width, height }) => {
        const upward = new Uint8Array(width * height * 4);
        // WebGL 从最下面的一行开始数
        gl.readPixels(left, game.canvas.height - top - height, width, height, gl.RGBA, gl.UNSIGNED_BYTE, upward);
        const data = new Uint8Array(upward.length);
        for (let row = 0; row < height; row += 1) data.set(upward.subarray(row * width * 4, (row + 1) * width * 4), (height - 1 - row) * width * 4);
        return { width, height, data };
      });
    };
    const clipBox = (left, top, right, bottom) => {
      const { width, height } = window.game.canvas;
      const [fromX, fromY] = [Math.max(0, Math.floor(left)), Math.max(0, Math.floor(top))];
      return { left: fromX, top: fromY, width: Math.min(width, Math.ceil(right)) - fromX, height: Math.min(height, Math.ceil(bottom)) - fromY };
    };
    const farthest = (ink) => `#${[1, 3, 5].map((at) => (Number.parseInt(ink.slice(at, at + 2), 16) < 128 ? 'ff' : '00')).join('')}`;
    window.readTexts = (sceneKey) => {
      const { list } = window.game.scene.getScene(sceneKey).children;
      const all = list.flatMap((object) => (object.type === 'Container' && object.visible ? object.list : [object]));
      const nested = all.flatMap((object) => (object.type === 'Container' && object.visible ? object.list : [object]));
      const shownTexts = nested.filter((object) => object.type === 'Text' && object.visible && object.alpha === 1 && object.text.trim() !== '');
      // 发生一件事的时候说的话从别的文字上面经过，片刻之后离开，所以被它盖住的文字在这一刻不量
      const passing = sceneKey === 'play' ? [...window.describeEffects().effects.map(({ object }) => object), window.game.scene.getScene('play').sayText].filter(({ visible }) => visible) : [];
      const meet = (one, other) => one.left < other.right && other.left < one.right && one.top < other.bottom && other.top < one.bottom;
      const texts = shownTexts.filter((text) => passing.includes(text) || !passing.some((words) => meet(words.getBounds(), text.getBounds())));
      const boxes = texts.map((text) => {
        const { left, top, right, bottom } = text.getBounds();
        return clipBox(left - reach, top - reach, right + reach, bottom + reach);
      });
      const inks = texts.map(({ style }) => style.color);
      const shown = window.readBoxes(boxes);
      const recoloured = texts.map((text, index) => {
        text.setColor(farthest(inks[index]));
        const [read] = window.readBoxes([boxes[index]]);
        text.setColor(inks[index]);
        return read;
      });
      return texts.map((text, index) => ({ words: text.text.replaceAll('\n', ' / '), shown: shown[index], recoloured: recoloured[index] }));
    };
    window.readFigures = (sceneKey) => {
      const scene = window.game.scene.getScene(sceneKey);
      const foot = (x, y, halfWidth, height) => clipBox(x - halfWidth, y - height, x + halfWidth, y + 20);
      const figures = [];
      const add = (name, object, box) => object.visible && figures.push({ name, object, box });
      if (sceneKey === 'play') {
        const plot = scene.plots.find(({ container }) => container.visible);
        const { x, y } = plot.container;
        add('wall', plot.wall, foot(x, y, 260, 440));
        add('rubble', plot.rubble, foot(x, y, 420, 240));
        add('limits', plot.limits, foot(x, y, 300, 470));
        plot.houses.forEach((house, index) => add(index === 0 ? 'house of the cat' : 'house of Tobit', house, foot(x + (index === 0 ? -272 : 272), y, 90, 270)));
        add('worker', scene.worker, foot(scene.worker.x, scene.worker.y, 90, 130));
        scene.arrows.forEach((arrow, index) => add(`arrow ${index}`, arrow, foot(arrow.x, arrow.y + 40, 45, 85)));
        add('hammer', scene.hammer, foot(scene.hammer.x, scene.hammer.y + 110, 125, 175));
        add('slots', scene.slots, foot(scene.slots.x, scene.slots.y + 50, 130, 130));
      }
      if (sceneKey === 'over') {
        add('new house', scene.newHouse, foot(scene.newHouse.x, scene.newHouse.y, 150, 390));
        scene.keepsakeFigures.forEach((figure, index) => add(`keepsake ${index + 1}`, figure, foot(figure.x, figure.y + 30, 34, 62)));
      }
      const shown = window.readBoxes(figures.map(({ box }) => box));
      return figures.map(({ name, object, box }, index) => {
        object.setAlpha(0);
        const [hidden] = window.readBoxes([box]);
        object.setAlpha(1);
        return { name, shown: shown[index], hidden };
      });
    };
  }, REACH);

const wholeOf = ({ width, height }) => ({ x: 0, y: 0, width, height });

// 一种语言的一部分画面，返回 { texts, figures }：texts 每一项是 { place, words, contrast }，figures 从图形的名称到最低的对比度
async function measureScreens(browser, lang, screens, withFigures) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await watch(page, `look ${lang}`);
  await installPixelReader(page);
  const stepper = await openStepped(page, builtFileUrl('dist', { lang, seed: 1 }), Infinity);
  const texts = [];
  const figures = new Map();
  for (const screen of screens) {
    await openScreen(page, stepper, screen);
    for (const moment of screen.moments) {
      await reachMoment(page, stepper, moment);
      await page.keyboard.press('Equal');
      const place = `${screen.name}, ${moment.name}, ${lang}`;
      const found = await page.evaluate((key) => window.readTexts(key), screen.sceneKey);
      assert.ok(found.length > 0, `${place}: the screen has texts`);
      for (const { words, shown, recoloured } of found) texts.push({ place, words, contrast: measureText(shown, recoloured, wholeOf(shown)) });
      if (!withFigures) continue;
      for (const { name, shown, hidden } of await page.evaluate((key) => window.readFigures(key), screen.sceneKey)) {
        const contrast = measureFigure(shown, hidden, wholeOf(shown));
        // 清空了的图形（没有倒下的墙没有碎块）在画面上什么也没有改变
        if (contrast !== 1) figures.set(name, Math.min(figures.get(name) ?? Infinity, contrast));
      }
    }
  }
  await context.close();
  return { texts, figures };
}

const EXPECTED_FIGURES = ['wall', 'rubble', 'limits', 'house of the cat', 'house of Tobit', 'worker', 'arrow 0', 'arrow 1', 'hammer', 'slots', 'new house', ...[1, 2, 3, 4, 5, 6, 7].map((number) => `keepsake ${number}`)];

const browser = await chromium.launch();
try {
  const allScreens = listScreens();
  const parts = Array.from({ length: PAGES_PER_LOCALE }, (unused, part) => allScreens.filter((screen, index) => index % PAGES_PER_LOCALE === part));
  const measured = await Promise.all(LOCALES.flatMap((lang) => parts.map((screens) => measureScreens(browser, lang, screens, lang === LOCALES[0]))));
  const problems = [];
  const texts = measured.flatMap((part) => part.texts);
  for (const { place, words, contrast } of texts) {
    if (contrast === null) problems.push(`"${words}" does not show (${place})`);
    else if (contrast < FLOORS.textContrast) problems.push(`"${words}" has ${contrast.toFixed(2)} to 1 against its ground, below ${FLOORS.textContrast} (${place})`);
  }
  const figures = new Map();
  for (const part of measured) for (const [name, contrast] of part.figures) figures.set(name, Math.min(figures.get(name) ?? Infinity, contrast));
  assert.deepEqual([...figures.keys()].sort(), EXPECTED_FIGURES.toSorted(), 'every figure is measured');
  for (const [name, contrast] of figures) if (contrast < FLOORS.figureContrast) problems.push(`the figure "${name}" has ${contrast.toFixed(2)} to 1 against what it covers, below ${FLOORS.figureContrast}`);
  for (const problem of problems) console.log(`FAIL ${problem}`);
  assert.equal(problems.length, 0, `${problems.length} measures of the look lie outside their limits`);
  console.log(`ok   look ${GAME_LOOK_ID}: ${texts.length} texts read in ${LOCALES.join(', ')}, the lowest contrast is ${Math.min(...texts.map(({ contrast }) => contrast)).toFixed(2)} to 1`);
  console.log(`ok   look ${GAME_LOOK_ID}: lowest contrast to 1 of each figure: ${[...figures].map(([name, contrast]) => `${name} ${contrast.toFixed(1)}`).join(', ')}`);
  console.log(`\nlook checks passed in ${((performance.now() - startedAt) / 1000).toFixed(1)} seconds`);
} finally {
  await browser.close();
}
