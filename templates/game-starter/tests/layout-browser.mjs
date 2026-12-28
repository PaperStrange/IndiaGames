// 读出每个画面的布局（先运行 npm run build）：在每个 look、每种语言、每种文字尺寸与每个提供的 mode 里打开每一个画面，bot 玩完一局，
// 途中每 0.2 秒读一次，所以只显示片刻的通知也在里面。然后读出一局的每一种结束的结算画面、全部玩家连续得分时的 HUD，
// 以及用键盘、手指与 gamepad 开始的一局的全部教学，后两种各在暂停画面的后面再读一次。
// 最后在一个名称很长的 build 里读出标题画面与结算画面，这样改写名称的人知道画面容得下多长的名称。
// 通过说明：停着的文字与图标都在画面里，互相不重叠，倾斜的文字按它自己的四个角计算；每一段文字在横屏手机上都不小于 FLOORS.textCssPixels；
// 文字尺寸是 large 时，每一段文字都不小于 room-texts.mjs 的 SMALLEST_LARGE_TEXTS，教学在画面的上半部分。
// 它证明不了房间后面的人读得到，那由一个人站在房间后面说出他读到的内容。对比度由 look-browser.mjs 量。
// 用法：node tests/layout-browser.mjs [look 的 id ...]，没有写 id 时检查 src/looks/index.js 里的每一个 look。
// 全部 look 的全部问题一起打印出来，有问题的时候以错误结束。
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { build } from 'vite';
import { LESSONS } from '../src/lessons.js';
import { LOCALES } from '../src/locales.js';
import { LOOKS } from '../src/looks/index.js';
import { MODE_PLAYER_COUNTS, OFFERED_MODES } from '../src/modes.js';
import { TEXT_SIZES } from '../src/text-size.js';
import { END_REASONS, GOALS_FOR_EVERY_HUD_TEXT, PLAYER_TEXTURES, SIGN_TEXTURES } from './game.mjs';
import { FLOORS, overlapDepth, PHONE_VIEWPORT } from './look-measures.mjs';
import { checkOnPages, openStepped, watch } from './page.mjs';
import {
  assertBuildIsCurrent,
  builtFileUrl,
  chooseMode,
  playToEnd,
  startAnotherRound,
  startRound,
  stepToResult,
  visitEndings,
  visitRound,
  visitTitles,
} from './play.mjs';
import { isLesson, SMALLEST_LARGE_TEXTS, smallestSizeOf } from './room-texts.mjs';

assertBuildIsCurrent('dist');
const startedAt = performance.now();
// 每种文字尺寸的窗口：large 有一台投影机与一台大屏幕。文字的位置与字号是 world 像素，与窗口的大小无关，
// 所以全部画面在第一种窗口里读，其余的窗口只读标题画面，检查整个画面都在窗口里
const VIEWPORTS = {
  usual: [{ width: 1280, height: 720 }],
  large: [
    { width: 1024, height: 768 },
    { width: 1920, height: 1080 },
  ],
};
const describeViewport = ({ width, height }) => `${width}x${height}`;
const PHONE_NAME = describeViewport(PHONE_VIEWPORT);
// 每种语言里一个很长的游戏名称，以及写着这些名称的 build 所在的文件夹
const LONG_NAMES = { en: 'THE LANTERN KEEPERS OF HOLLOW BAY', ja: '月あかりの入り江と小さな灯台守たち', 'zh-Hans': '月光海湾与小小灯塔守护人的漫长一夜' };
const LONG_NAMES_FOLDER = '.scratch/long-names';
// 比这个更透明的文字是游戏有意变暗的内容，例如出局的玩家那一侧，不要求看得清
const SMALLEST_ALPHA = 0.5;
// 不到一个像素的重叠是取整的误差
const SMALLEST_OVERLAP_PIXELS = 1;
// 一局进行的时候，bot 每隔这么多步决定一次操作，每次决定之后读一次布局：显示 0.2 秒以上的文字都会读到
const STEPS_PER_READING = 12;

const lookIds = process.argv.length > 2 ? process.argv.slice(2) : LOOKS.map(({ id }) => id);
const signTextures = [...SIGN_TEXTURES, ...PLAYER_TEXTURES.map(({ usual }) => usual)];

// 让游戏前进 steps 步，然后读出一个 scene，返回 { width, height, isInWindow, scale, items, texts }：
// width 与 height 是 world 的尺寸，isInWindow 是整个画面都在窗口里，scale 是一个 world 像素显示为多少 CSS 像素。
// 前进之后这个 scene 已经结束时返回 null。
//   items  停着的全部文字与图标，每一项是 { name, corners }，corners 是按顺序排列的四个角，倾斜的文字的角也倾斜。
//          场地上的图形与得分这样的文字从别的文字下面经过，所以不在里面。
//          暂停画面的后面看得见停着的那一局，所以读暂停画面时，那一局的 items 也在里面
//   texts  全部文字，得分这样的文字也在里面，每一项是 { name, fontSize }，fontSize 是字号（world 像素）
const stepAndReadLayout = (page, sceneKey, steps) =>
  page.evaluate(
    ([key, stepCount, textures, smallestAlpha]) => {
      for (let index = 0; index < stepCount; index += 1) window.stepGame();
      const { canvas, scene: scenes } = window.game;
      if (!scenes.isActive(key)) return null;
      const isRoundShown = key === 'play' || key === 'pause';
      const { players, marks, others } = isRoundShown ? window.listFigures() : { players: [], marks: [], others: [] };
      const passing = isRoundShown ? window.describeEffects().effects.map(({ object }) => object) : [];
      const moving = new Set([...players, ...marks.map(({ object }) => object), ...others, ...passing]);
      const isText = ({ type }) => type === 'Text';
      const isShown = (object) =>
        object.visible &&
        object.alpha >= smallestAlpha &&
        (isText(object) ? object.text.trim() !== '' : object.type === 'Image' && textures.includes(object.texture.key));
      const nameOf = (object) => (isText(object) ? object.text.replaceAll('\n', ' / ') : object.texture.key);
      const listShown = (shownKey) => scenes.getScene(shownKey).children.list.filter(isShown);
      const listItems = (shownKey) =>
        listShown(shownKey)
          .filter((object) => !moving.has(object))
          .map((object) => ({
            name: nameOf(object),
            corners: [object.getTopLeft(), object.getTopRight(), object.getBottomRight(), object.getBottomLeft()].map(({ x, y }) => ({ x, y })),
          }));
      const items = listItems(key);
      if (key === 'pause') {
        // 暂停画面的静音控件正好在那一局的静音控件上面，看得见的只有一个
        const seen = new Set(items.map((item) => JSON.stringify(item)));
        items.push(...listItems('play').filter((item) => !seen.has(JSON.stringify(item))));
      }
      const texts = listShown(key).filter(isText).map((object) => ({ name: nameOf(object), fontSize: parseFloat(object.style.fontSize) * object.scaleY }));
      const { left, top, right, bottom, width } = canvas.getBoundingClientRect();
      const isInWindow = left >= 0 && top >= 0 && right <= window.innerWidth && bottom <= window.innerHeight;
      return { width: canvas.width, height: canvas.height, isInWindow, scale: width / canvas.width, items, texts };
    },
    [sceneKey, steps, signTextures, SMALLEST_ALPHA],
  );

// 一个画面的全部问题，每一项是 { pair, depth, words }：pair 相同的问题是同样两段内容的同一个问题，数字的变化不算作不同，
// depth 是重叠、越过边缘或者字号不足的像素，words 是写出来的那一句话
function findProblems({ width, height, isInWindow, items, texts }, size, lang) {
  const problems = [];
  const add = (names, depth, words) => problems.push({ pair: names.join(' and ').replaceAll(/\d+/g, '0'), depth, words });
  if (!isInWindow) add(['the picture', 'the window'], 1, 'the picture reaches past the window');
  const phoneScale = Math.min(PHONE_VIEWPORT.width / width, PHONE_VIEWPORT.height / height);
  for (const { name, fontSize } of texts) {
    const cssPixels = fontSize * phoneScale;
    const missing = FLOORS.textCssPixels - cssPixels;
    if (missing > 0) add([name, 'its size'], missing, `"${name}" is ${cssPixels.toFixed(1)} CSS px on a phone of ${PHONE_NAME}, below ${FLOORS.textCssPixels}`);
    if (size !== 'large') continue;
    // 很长的名称缩小到画面的宽度，所以它只要求达到 any
    const smallest = name === LONG_NAMES[lang] ? SMALLEST_LARGE_TEXTS.any : smallestSizeOf(name, lang);
    if (fontSize < smallest) add([name, 'its size for the room'], smallest - fontSize, `"${name}" is ${fontSize} px, and a large screen needs ${smallest}`);
  }
  for (const [index, { name, corners }] of items.entries()) {
    const past = Math.max(...corners.flatMap(({ x, y }) => [-x, -y, x - width, y - height]));
    if (past >= SMALLEST_OVERLAP_PIXELS) add([name, 'the edge'], past, `"${name}" reaches ${Math.ceil(past)} px past the edge of the screen`);
    for (const other of items.slice(index + 1)) {
      const depth = overlapDepth(corners, other.corners);
      if (depth >= SMALLEST_OVERLAP_PIXELS) add([name, other.name], depth, `"${name}" and "${other.name}" overlap by ${Math.ceil(depth)} px`);
    }
    const lowest = Math.max(...corners.map(({ y }) => y));
    if (size === 'large' && isLesson(name, lang) && lowest > height / 2) {
      add([name, 'the top half'], lowest - height / 2, `"${name}" stands at ${Math.round(lowest)}, below the top half of the screen`);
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

// 玩家 index 用手指或者 gamepad 开始一局。Playwright 没有 gamepad，按下它的按钮时执行的是 src/controls.js 的 pressPad
const WAYS_TO_START = {
  finger: (page, index, playerCount) => {
    const { width, height } = page.viewportSize();
    return page.touchscreen.tap((width * (index + 0.5)) / playerCount, height * 0.7);
  },
  gamepad: (page, index) => page.evaluate((pad) => window.game.scene.getScene('title').pressPad(pad, 0), index),
};

// 一个 look 在一种文字尺寸与一种语言里的全部布局，返回 { problems, layoutCount, scales }。
// problems 是一个 Map，从画面的名称与 pair 到这个画面上超出最多的那一刻的问题；scales 从窗口的名称到这种窗口的 scale
async function checkLayouts(browser, { look, size, lang }) {
  const problems = new Map();
  const scales = new Map();
  let layoutCount = 0;
  const [mainViewport, ...otherViewports] = VIEWPORTS[size];

  // 打开 folder 里的 build。返回的 keepProblems 记下一个画面的问题
  const open = async (folder) => {
    const context = await browser.newContext({ viewport: mainViewport, reducedMotion: 'reduce', hasTouch: true });
    const page = await context.newPage();
    await watch(page, `${look} ${size}, ${lang}, ${folder}`);
    // 布局来自对象的位置，与像素无关，所以画面只画第一步
    const stepper = await openStepped(page, builtFileUrl(folder, { look, size, lang, seed: 1 }), Infinity);
    const keepProblems = (layout, screen) => {
      const viewport = describeViewport(page.viewportSize());
      const place = `${size}, ${lang}, ${viewport}`;
      assert.ok(layout.items.length > 0, `${look} ${place}, ${screen}: the screen has texts`);
      layoutCount += 1;
      scales.set(viewport, layout.scale);
      for (const problem of findProblems(layout, size, lang)) {
        const key = `${screen}: ${problem.pair}`;
        if (problem.depth > (problems.get(key)?.depth ?? 0)) problems.set(key, { ...problem, screen: `${screen}, ${place}` });
      }
    };
    return { context, page, stepper, keepProblems };
  };

  // 打开一个页面比读完一局的教学更久，所以全部画面在一个页面里读：每一局从标题画面开始，读完之后回到标题画面
  const readScreens = async () => {
    const { context, page, stepper, keepProblems } = await open('dist');

    // 音量的那一行也在里面：按下音量键之后它显示片刻
    const visit = async (sceneKey, screen) => {
      await page.keyboard.press('Equal');
      keepProblems(await stepAndReadLayout(page, sceneKey, 1), screen);
    };

    const leaveRound = async () => {
      await page.keyboard.press('KeyP');
      await stepper.waitForScene('pause');
      await page.keyboard.press('KeyT');
      await stepper.waitForScene('title');
    };

    // 让一局前进 steps 步，读出它，再读出它后面跟着的暂停画面，然后继续这一局
    const readRoundAndPause = async (steps, screen) => {
      keepProblems(await stepAndReadLayout(page, 'play', steps), screen);
      await page.keyboard.press('KeyP');
      await stepper.waitForScene('pause');
      keepProblems(await stepAndReadLayout(page, 'pause', 0), `pause screen, ${screen}`);
      await page.keyboard.press('KeyP');
      await stepper.waitForScene('play');
    };

    // 一局刚刚开始，全部玩家一起连续得分，每次之后读一次，所以 HUD 里由连续得分决定的每一种文字都读到。读完之后回到标题画面
    const readGains = async (mode) => {
      for (let count = 0; count < GOALS_FOR_EVERY_HUD_TEXT; count += 1) {
        await page.evaluate((playerCount) => {
          for (let index = 0; index < playerCount; index += 1) window.gatherGoal(index);
        }, MODE_PLAYER_COUNTS[mode]);
        await readRoundAndPause(1, `gains in a row, ${mode}`);
      }
      await leaveRound();
    };

    // 一局刚刚开始，一项接一项地读出全部教学：每个玩家做到了一项，他的那一行就换成下一项。way 是开始这一局的方式。读完之后回到标题画面
    const readLessons = async (mode, way) => {
      for (const { id } of LESSONS) {
        await readRoundAndPause(0, `the lesson "${id}", started by ${way}, ${mode}`);
        await page.evaluate(([playerCount, lessonId]) => {
          for (let index = 0; index < playerCount; index += 1) window.learnLesson(index, lessonId);
        }, [MODE_PLAYER_COUNTS[mode], id]);
      }
      await leaveRound();
    };

    await visitTitles(page, visit);
    for (const mode of OFFERED_MODES) {
      const stepAndKeep = async (count) => {
        const layout = await stepAndReadLayout(page, 'play', count);
        if (layout !== null) keepProblems(layout, `during a round, ${mode}`);
      };
      await visitRound(page, stepper, mode, visit, () => playToEnd(page, stepAndKeep, { mode, stepsPerDecision: STEPS_PER_READING }));
      await visitEndings(page, stepper, mode, visit);
      await startAnotherRound(page, stepper, mode);
      await readGains(mode);
      await startRound(page, stepper, mode);
      await readLessons(mode, 'keys');
      // 用 way 开始的一局的教学写着这种控件的名称
      const playerCount = MODE_PLAYER_COUNTS[mode];
      for (const [way, press] of Object.entries(WAYS_TO_START)) {
        await chooseMode(page, mode);
        for (let index = 0; index < playerCount; index += 1) await press(page, index, playerCount);
        await stepper.waitForScene('play');
        await readLessons(mode, way);
      }
    }
    for (const viewport of otherViewports) {
      await page.setViewportSize(viewport);
      await visitTitles(page, visit);
    }
    await context.close();
  };

  // 名称很长的标题画面与结算画面，音量在最高的一级，那一行在这时最宽
  const readLongName = async () => {
    const { context, page, stepper, keepProblems } = await open(LONG_NAMES_FOLDER);
    const visit = async (sceneKey, screen) => {
      for (const code of ['Equal', 'Equal']) await page.keyboard.press(code);
      const layout = await stepAndReadLayout(page, sceneKey, 1);
      assert.ok(layout.items.some(({ name }) => name === LONG_NAMES[lang]), `${look} ${size}, ${lang}, ${screen}: the long name shows`);
      keepProblems(layout, `${screen} of a game with a long name`);
    };
    await visit('title', 'title screen');
    await startRound(page, stepper);
    await page.evaluate((reason) => window.endRound(reason), END_REASONS[0]);
    await stepToResult(stepper);
    await visit('over', 'result screen');
    await context.close();
  };

  await readScreens();
  await readLongName();
  return { problems: [...problems.values()], layoutCount, scales };
}

await buildLongNames();
const browser = await chromium.launch();
try {
  const places = lookIds.flatMap((look) => TEXT_SIZES.flatMap((size) => LOCALES.map((lang) => ({ look, size, lang }))));
  // 每个 look 的每种文字尺寸与每种语言有自己的页面
  const checked = await checkOnPages(places, async (place) => ({ ...place, ...(await checkLayouts(browser, place)) }));
  for (const look of lookIds) {
    const ofLook = checked.filter((entry) => entry.look === look);
    for (const { problems } of ofLook) for (const { words, screen } of problems) console.log(`FAIL look ${look}: ${words} (${screen})`);
    if (ofLook.some(({ problems }) => problems.length > 0)) continue;
    const layoutCount = ofLook.reduce((sum, entry) => sum + entry.layoutCount, 0);
    console.log(
      `ok   look ${look}: in ${layoutCount} layouts every text and sign is inside the screen and apart from the others, ` +
        `and every text has ${FLOORS.textCssPixels} CSS px or more on a phone of ${PHONE_NAME}, also with a long name of the game`,
    );
  }
  const problemCount = checked.reduce((sum, { problems }) => sum + problems.length, 0);
  assert.equal(problemCount, 0, `${problemCount} problems in the layouts`);
  const { any, room } = SMALLEST_LARGE_TEXTS;
  const { scales } = checked.find(({ size }) => size === 'large');
  const shown = [...scales].map(([viewport, scale]) => `${Math.round(room * scale)} at ${viewport}`).join(', ');
  console.log(`ok   in the size large every text has at least ${any} px, the lessons stand in the top half, and the other texts for the room, apart from a long name of the game, have at least ${room} px, drawn as ${shown}`);
  console.log(`\nlayout checks passed for ${lookIds.join(', ')} in ${((performance.now() - startedAt) / 1000).toFixed(1)} seconds`);
} finally {
  await browser.close();
}
