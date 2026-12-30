// 读出每个画面的布局（先运行 npm run build）：在每种语言里打开 look-measures.mjs 的 listScreens 列出的每一个画面，
// 再由 bot 用真实的按键玩完第三天，途中每 0.2 秒读一次。
// 通过说明：文字与图标都在画面里，互相不重叠，HUD 与新闻不遮住倾斜的墙与两边的房子能够到达的区域；每一段文字在横屏手机上都不小于
// FLOORS.textCssPixels，可以点按的每一个区域在那里的宽与高都不小于 FLOORS.touchCssPixels。
// 全部问题一起打印出来，有问题的时候以错误结束。
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { LOCALES } from '../src/locales.js';
import { TUNING } from '../src/tuning.js';
import { FLOORS, listScreens, morningOf, openScreen, overlapDepth, PHONE_VIEWPORT, reachMoment } from './look-measures.mjs';
import { openStepped, watch } from './page.mjs';
import { assertBuildIsCurrent, builtFileUrl, playToEnd } from './play.mjs';

assertBuildIsCurrent('dist');
const startedAt = performance.now();
const PHONE_NAME = `${PHONE_VIEWPORT.width}x${PHONE_VIEWPORT.height}`;
// 不到一个像素的重叠是取整的误差
const SMALLEST_OVERLAP_PIXELS = 1;
const STEPS_PER_READING = 12;
// 每种语言的画面分给这么多个页面，它们同时前进
const PAGES_PER_LOCALE = 2;

// 一局进行的时候要看得见的两个区域，world 像素：墙在两条界限之间能够到达的梯形的外框，与两边的房子（第五天的新屋顶最高）
const boxOf = (left, top, right, bottom) => [{ x: left, y: top }, { x: right, y: top }, { x: right, y: bottom }, { x: left, y: bottom }];
const WATCHED = {
  'the way of the wall': boxOf(420, 180, 860, 580),
  'the house of the cat': boxOf(287, 330, 450, 580),
  'the house of Tobit': boxOf(830, 330, 993, 580),
};

// 一个 scene 里停着的文字、图标与可以点按的区域，形状见 findProblems
const readLayout = (page, sceneKey) =>
  page.evaluate((key) => {
    const { scene: scenes } = window.game;
    if (!scenes.isActive(key)) return null;
    const scene = scenes.getScene(key);
    const passing = key === 'play' ? [...window.describeEffects().effects.map(({ object }) => object), scene.sayText] : [];
    const items = [];
    const touchAreas = [];
    for (const object of scene.children.list) {
      if (!object.visible) continue;
      if (object.input !== null) {
        const { width, height } = object.input.hitArea;
        touchAreas.push({ name: object.name || object.text || object.texture.key, width: width * object.scaleX, height: height * object.scaleY });
      }
      const isText = object.type === 'Text' && object.text.trim() !== '';
      if (!isText && object.type !== 'Image') continue;
      if (object === scene.refusalMark || object.texture.key === 'burst') continue;
      const corners = ['getTopLeft', 'getTopRight', 'getBottomRight', 'getBottomLeft'].map((corner) => {
        const { x, y } = object[corner](undefined, true);
        return { x, y };
      });
      items.push({ name: isText ? object.text.replaceAll('\n', ' / ') : object.texture.key, isPassing: passing.includes(object), corners, fontSize: isText ? parseFloat(object.style.fontSize) : null });
    }
    return { items, touchAreas };
  }, sceneKey);

// 一个画面的全部问题，写成一句一句的话。经过的文字（得到的砖、小心）只检查尺寸与画面的边缘
function findProblems({ items, touchAreas }, isPlay) {
  const { width, height } = TUNING.view;
  const phoneScale = Math.min(PHONE_VIEWPORT.width / width, PHONE_VIEWPORT.height / height);
  const problems = [];
  for (const { name, fontSize } of items.filter((item) => item.fontSize !== null)) {
    if (fontSize * phoneScale < FLOORS.textCssPixels) problems.push(`"${name}" is ${(fontSize * phoneScale).toFixed(1)} CSS px on a phone of ${PHONE_NAME}`);
  }
  for (const area of touchAreas) {
    const cssPixels = Math.min(area.width, area.height) * phoneScale;
    if (cssPixels < FLOORS.touchCssPixels) problems.push(`the touch area of "${area.name}" is ${cssPixels.toFixed(1)} CSS px on a phone of ${PHONE_NAME}`);
  }
  const standing = items.filter(({ isPassing }) => !isPassing);
  for (const { name, corners } of items) {
    const past = Math.max(...corners.flatMap(({ x, y }) => [-x, -y, x - width, y - height]));
    if (past >= SMALLEST_OVERLAP_PIXELS) problems.push(`"${name}" reaches ${Math.ceil(past)} px past the edge of the screen`);
  }
  standing.forEach(({ name, corners }, index) => {
    for (const other of standing.slice(index + 1)) {
      const depth = overlapDepth(corners, other.corners);
      if (depth >= SMALLEST_OVERLAP_PIXELS) problems.push(`"${name}" and "${other.name}" overlap by ${Math.ceil(depth)} px`);
    }
    if (!isPlay) return;
    for (const [area, box] of Object.entries(WATCHED)) {
      const depth = overlapDepth(corners, box);
      if (depth >= SMALLEST_OVERLAP_PIXELS) problems.push(`"${name}" covers ${area} by ${Math.ceil(depth)} px`);
    }
  });
  return problems;
}

// 一种语言的一部分画面。plays 为 true 时 bot 还玩完第三天。problems 的每一项是一个问题第一次出现时写出的那一句话
async function checkLayouts(browser, { lang, screens, plays }) {
  const problems = new Map();
  let layoutCount = 0;
  let smallestText = Infinity;
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce', hasTouch: true });
  const page = await context.newPage();
  await watch(page, `layout ${lang}`);
  // 布局来自对象的位置，不来自像素，所以画面只画第一步
  const stepper = await openStepped(page, builtFileUrl('dist', { lang, seed: 1 }), Infinity);
  const keepProblems = (layout, sceneKey, screen) => {
    assert.ok(layout.items.length > 0, `${lang}, ${screen}: the screen has texts`);
    layoutCount += 1;
    smallestText = Math.min(smallestText, ...layout.items.flatMap(({ fontSize }) => fontSize ?? []));
    for (const words of findProblems(layout, sceneKey === 'play')) {
      // 数字的变化不算作不同的问题
      const pair = words.replaceAll(/\d+/g, '0');
      if (!problems.has(pair)) problems.set(pair, `${words} (${screen})`);
    }
  };

  for (const screen of screens) {
    await openScreen(page, stepper, screen);
    for (const moment of screen.moments) {
      await reachMoment(page, stepper, moment);
      // 音量的那一行也在里面：按下音量键之后它显示片刻
      await page.keyboard.press('Equal');
      keepProblems(await readLayout(page, screen.sceneKey), screen.sceneKey, `${screen.name}, ${moment.name}`);
    }
  }
  if (plays) {
    await openScreen(page, stepper, { sceneKey: 'play', ledger: morningOf(3), learned: [], data: { mode: 'solo', inputs: ['keys'] } });
    const stepAndRead = async (count) => {
      await stepper.step(count);
      const layout = await readLayout(page, 'play');
      if (layout !== null) keepProblems(layout, 'play', 'day 3, played');
    };
    await playToEnd(page, stepAndRead, { stepsPerDecision: STEPS_PER_READING });
  }
  await context.close();
  return { lang, problems, layoutCount, smallestText };
}

const browser = await chromium.launch();
try {
  const allScreens = listScreens();
  const parts = Array.from({ length: PAGES_PER_LOCALE }, (unused, part) => allScreens.filter((screen, index) => index % PAGES_PER_LOCALE === part));
  const checked = await Promise.all(LOCALES.flatMap((lang) => parts.map((screens, part) => checkLayouts(browser, { lang, screens, plays: part === 0 }))));
  for (const { lang, problems } of checked) for (const words of problems.values()) console.log(`FAIL ${lang}: ${words}`);
  const problemCount = checked.reduce((sum, { problems }) => sum + problems.size, 0);
  assert.equal(problemCount, 0, `${problemCount} problems in the layouts`);
  const layoutCount = checked.reduce((sum, entry) => sum + entry.layoutCount, 0);
  const smallestText = Math.min(...checked.map((entry) => entry.smallestText));
  console.log(
    `ok   in ${layoutCount} layouts in ${LOCALES.join(', ')} every text and sign is inside the screen and apart from the others, no standing text covers the wall or a house, ` +
      `every touch area has ${FLOORS.touchCssPixels} CSS px or more on a phone of ${PHONE_NAME}, and the smallest text is ${smallestText} world px`,
  );
  console.log(`\nlayout checks passed in ${((performance.now() - startedAt) / 1000).toFixed(1)} seconds`);
} finally {
  await browser.close();
}
