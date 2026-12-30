// 读出每个画面的布局（先运行 npm run build）：在每个 look 与每种语言里打开每一个画面，一局由真实的按键玩完，
// 途中每 0.2 秒读一次，每件事发生的那一步也读一次，所以只显示片刻的文字也在里面。
// 最后在一个名称很长的 build 里读出标题画面与结算画面，这样改写名称的人知道画面容得下多长的名称。
// 通过说明：停着的文字与图标都在画面里，互相不重叠，倾斜的文字按它自己的四个角计算；每一段文字在横屏手机上都不小于 FLOORS.textCssPixels；
// 街上发生的事的文字完整地在画面里，离开 HUD 与教学；一局里应该出现的每一段文字都出现过。
// 用法：node tests/layout-browser.mjs [look 的 id ...]，没有写 id 时检查 src/looks/index.js 里的每一个 look。
// 全部 look 的全部问题一起打印出来，有问题的时候以错误结束。
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { build } from 'vite';
import { CONTROL_LABEL_KEYS } from '../src/keys.js';
import { LESSONS } from '../src/lessons.js';
import { LOCALES, resources } from '../src/locales.js';
import { LOOKS } from '../src/looks/index.js';
import { SITTING_ROUNDS } from '../src/sitting.js';
import { SIGN_TEXTURES } from './game.mjs';
import { FLOORS, overlapDepth, PHONE_VIEWPORT } from './look-measures.mjs';
import { openStepped, watch } from './page.mjs';
import { assertBuildIsCurrent, builtFileUrl, createTours, fillText, startRound, stepToResult } from './play.mjs';

assertBuildIsCurrent('dist');
const startedAt = performance.now();
const VIEWPORT = { width: 1280, height: 720 };
const PHONE_NAME = `${PHONE_VIEWPORT.width}x${PHONE_VIEWPORT.height}`;
// 每种语言里一个很长的游戏名称，以及写着这些名称的 build 所在的文件夹
const LONG_NAMES = { en: 'THE LANTERN KEEPERS OF HOLLOW BAY', ja: '月あかりの入り江と小さな灯台守たち', 'zh-Hans': '月光海湾与小小灯塔守护人的漫长一夜' };
const LONG_NAMES_FOLDER = '.scratch/long-names';
// 比这个更透明的文字是游戏有意变暗的内容，不要求看得清
const SMALLEST_ALPHA = 0.5;
// 不到一个像素的重叠是取整的误差
const SMALLEST_OVERLAP_PIXELS = 1;
// 显示 0.2 秒以上的文字都会读到
const STEPS_PER_READING = 12;
// 停着的图标，加上指路的箭头：它也离开全部文字
const LAYOUT_TEXTURES = [...SIGN_TEXTURES, 'way-arrow'];

const lookIds = process.argv.length > 2 ? process.argv.slice(2) : LOOKS.map(({ id }) => id);

// 让游戏前进 steps 步，然后读出一个 scene，返回 { width, height, items, texts }：width 与 height 是 world 的尺寸。
// 前进之后这个 scene 已经结束时返回 null。
//   items  全部文字与图标，每一项是 { name, corners }，corners 是按顺序排列的四个角，倾斜的文字的角也倾斜。
//          人、车与玻璃从文字旁边与下面经过，所以不在里面
//   texts  全部文字，每一项是 { name, fontSize }，fontSize 是字号（world 像素）
const stepAndReadLayout = (page, sceneKey, steps) =>
  page.evaluate(
    ([key, stepCount, textures, smallestAlpha]) => {
      for (let index = 0; index < stepCount; index += 1) window.stepGame();
      const { canvas, scene: scenes } = window.game;
      if (!scenes.isActive(key)) return null;
      // 标题画面与一局里都有走动的两个人
      // 电脑担任的玩家 2 头顶的图标跟着他走动
      const { street } = scenes.getScene(key);
      const moving = new Set(street === undefined ? [] : [...street.figures, street.partnerSign]);
      const isText = ({ type }) => type === 'Text';
      const isShown = (object) =>
        object.visible &&
        object.alpha >= smallestAlpha &&
        !moving.has(object) &&
        (isText(object) ? object.text.trim() !== '' : object.type === 'Image' && textures.includes(object.texture.key));
      const nameOf = (object) => (isText(object) ? object.text.replaceAll('\n', ' / ') : object.texture.key);
      const shown = scenes.getScene(key).children.list.filter(isShown);
      const items = shown.map((object) => ({
        name: nameOf(object),
        corners: [object.getTopLeft(), object.getTopRight(), object.getBottomRight(), object.getBottomLeft()].map(({ x, y }) => ({ x, y })),
      }));
      const texts = shown.filter(isText).map((object) => ({ name: nameOf(object), fontSize: parseFloat(object.style.fontSize) * object.scaleY }));
      return { width: canvas.width, height: canvas.height, items, texts };
    },
    [sceneKey, steps, LAYOUT_TEXTURES, SMALLEST_ALPHA],
  );

// 一个画面的全部问题，每一项是 { pair, depth, words }：pair 相同的问题是同样两段内容的同一个问题，数字的变化不算作不同，
// depth 是重叠、越过边缘或者字号不足的像素，words 是写出来的那一句话
function findProblems({ width, height, items, texts }) {
  const problems = [];
  const add = (names, depth, words) => problems.push({ pair: names.join(' and ').replaceAll(/\d+/g, '0'), depth, words });
  const phoneScale = Math.min(PHONE_VIEWPORT.width / width, PHONE_VIEWPORT.height / height);
  for (const { name, fontSize } of texts) {
    const cssPixels = fontSize * phoneScale;
    const missing = FLOORS.textCssPixels - cssPixels;
    if (missing > 0) add([name, 'its size'], missing, `"${name}" is ${cssPixels.toFixed(1)} CSS px on a phone of ${PHONE_NAME}, below ${FLOORS.textCssPixels}`);
  }
  for (const [index, { name, corners }] of items.entries()) {
    const past = Math.max(...corners.flatMap(({ x, y }) => [-x, -y, x - width, y - height]));
    if (past >= SMALLEST_OVERLAP_PIXELS) add([name, 'the edge'], past, `"${name}" reaches ${Math.ceil(past)} px past the edge of the screen`);
    for (const other of items.slice(index + 1)) {
      const depth = overlapDepth(corners, other.corners);
      if (depth >= SMALLEST_OVERLAP_PIXELS) add([name, other.name], depth, `"${name}" and "${other.name}" overlap by ${Math.ceil(depth)} px`);
    }
  }
  return problems;
}

// 建立一个 build，它与 dist/ 的区别只有游戏的名称。名称写在 src/locales.js 的末尾，与新游戏的作者改写 title 的结果相同
function buildLongNames() {
  const renames = Object.entries(LONG_NAMES).map(([lang, name]) => `resources['${lang}'].translation.title = ${JSON.stringify(name)};`);
  const longNames = {
    name: 'long-names',
    transform: (code, id) => (id.endsWith('/src/locales.js') ? { code: [code, ...renames].join('\n'), map: null } : null),
  };
  return build({ root: fileURLToPath(new URL('..', import.meta.url)), logLevel: 'warn', plugins: [longNames], build: { outDir: LONG_NAMES_FOLDER } });
}

// 一局进行的时候必须出现过的文字
function listExpectedWords(lang) {
  const { translation } = resources[lang];
  const lessons = CONTROL_LABEL_KEYS.flatMap((labels) => LESSONS.map(({ control, textKey }) => fillText(translation[textKey], { control: translation[labels[control]] })));
  const smashKeys = ['smashWorker', 'smashLow', 'smashSlide', ...(SITTING_ROUNDS.includes('truckStreet') ? ['smashTall'] : [])];
  const firstDelivered = [fillText(translation.deliveredCount, { delivered: 1, needed: 4 }), translation.nextPaneBack];
  const secondHalves = LESSONS.filter(({ second }) => second !== undefined).map(({ control, second }) => fillText(translation[second.textKey], { control: translation[CONTROL_LABEL_KEYS[0][control]] }));
  const closedLane = ['pullTaskTwo', 'pullTaskOne', 'newPulls', 'pulledWords', 'carsComing'].map((key) => translation[key]);
  return [...closedLane, ...lessons, ...secondHalves, ...smashKeys.map((key) => translation[key]), translation.armsTired, translation.smashArms, ...firstDelivered].map((words) => words.replaceAll('\n', ' / '));
}

// 一个 look 与一种语言的全部布局，返回 { problems, layoutCount }。
// problems 从画面的名称与 pair 到这个画面上重叠最多的那一刻的问题
async function checkLayouts(browser, look, lang) {
  const problems = new Map();
  const seenWords = new Set();
  let layoutCount = 0;

  const open = async (seed, folder = 'dist') => {
    const context = await browser.newContext({ viewport: VIEWPORT, reducedMotion: 'reduce' });
    const page = await context.newPage();
    await watch(page, `${look} ${lang}`);
    // 布局来自对象的位置，不来自像素，所以画面只画第一步
    const stepper = await openStepped(page, builtFileUrl(folder, { look, lang, seed }), Infinity);
    const keepProblems = (layout, screen) => {
      assert.ok(layout.items.length > 0, `${look} ${lang}, ${screen}: the screen has texts`);
      layoutCount += 1;
      for (const { name } of layout.texts) seenWords.add(name);
      for (const problem of findProblems(layout)) {
        const key = `${screen}: ${problem.pair}`;
        if (problem.depth > (problems.get(key)?.depth ?? 0)) problems.set(key, { ...problem, screen });
      }
    };
    return { context, page, stepper, keepProblems };
  };

  for (const { name, seed, run } of createTours()) {
    const { context, page, stepper, keepProblems } = await open(seed);
    // 音量的那一行也在里面：按下音量键之后它显示片刻
    const visit = async (sceneKey, screen) => {
      await page.keyboard.press('Equal');
      keepProblems(await stepAndReadLayout(page, sceneKey, 1), screen);
    };
    // 音量的那一行消失之后，一局才开始读
    const readDuringRound = async (count) => {
      const layout = await stepAndReadLayout(page, 'play', count);
      keepProblems(layout, `during a round of the ${name} tour`);
    };
    await run(page, stepper, visit, ({ events }) => ({
      visit: async (fromStep, stepCount) => {
        for (let passed = STEPS_PER_READING; passed < stepCount; passed += STEPS_PER_READING) await readDuringRound(STEPS_PER_READING);
        await readDuringRound(0);
      },
      stops: events.map(({ step }) => step),
      atStop: () => readDuringRound(0),
    }));
    await context.close();
  }

  // 名称很长的标题画面与结算画面，音量在最高的一级，那一行在这时最宽
  const readLongName = async () => {
    const { context, page, stepper, keepProblems } = await open(1, LONG_NAMES_FOLDER);
    const visit = async (sceneKey, screen) => {
      for (const code of ['Equal', 'Equal']) await page.keyboard.press(code);
      const layout = await stepAndReadLayout(page, sceneKey, 1);
      assert.ok(layout.items.some(({ name }) => name === LONG_NAMES[lang]), `${look} ${lang}, ${screen}: the long name shows`);
      keepProblems(layout, `${screen} of a game with a long name`);
    };
    await visit('title', 'title screen');
    await startRound(page, stepper);
    await stepToResult(stepper);
    await visit('over', 'result screen');
    await context.close();
  };
  await readLongName();

  for (const words of listExpectedWords(lang)) assert.ok(seenWords.has(words), `${look} ${lang}: "${words}" showed during the rounds`);
  return { problems: [...problems.values()], layoutCount };
}

await buildLongNames();
const browser = await chromium.launch();
try {
  const places = lookIds.flatMap((look) => LOCALES.map((lang) => ({ look, lang })));
  // 每个 look 的每种语言有自己的页面，全部页面同时前进
  const checked = await Promise.all(places.map(async ({ look, lang }) => ({ look, lang, ...(await checkLayouts(browser, look, lang)) })));
  for (const look of lookIds) {
    const ofLook = checked.filter((entry) => entry.look === look);
    for (const { lang, problems } of ofLook) for (const { words, screen } of problems) console.log(`FAIL look ${look}: ${words} (${screen}, ${lang})`);
    if (ofLook.some(({ problems }) => problems.length > 0)) continue;
    const layoutCount = ofLook.reduce((sum, entry) => sum + entry.layoutCount, 0);
    console.log(
      `ok   look ${look}: in ${layoutCount} layouts every text and sign is inside the screen and apart from the others, ` +
        `and every text has ${FLOORS.textCssPixels} CSS px or more on a phone of ${PHONE_NAME}, also with a long name of the game`,
    );
  }
  const problemCount = checked.reduce((sum, { problems }) => sum + problems.length, 0);
  assert.equal(problemCount, 0, `${problemCount} problems in the layouts`);
  console.log(`\nlayout checks passed for ${lookIds.join(', ')} in ${((performance.now() - startedAt) / 1000).toFixed(1)} seconds`);
} finally {
  await browser.close();
}
