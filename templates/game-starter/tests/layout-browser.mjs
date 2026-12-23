// 读出每个画面的布局（先运行 npm run build）：在每种语言与每种文字尺寸里打开每一个画面，读出全部文字与图标的位置与字号。
// 文字尺寸是 large 时，在一台 1024×768 的投影机与一台 1920×1080 的大屏幕上各读一次，再用手指与 gamepad 开始一局，
// 读出写着它们的名称的教学。
// 通过说明：文字与图标都在画面里，互相不重叠；large 的每一段文字都不小于 room-texts.mjs 的 SMALLEST_LARGE_TEXTS，教学在画面的上半部分。
// 它证明不了房间后面的人读得到，那由一个人站在房间后面说出他读到的内容。对比度由 look-browser.mjs 量。
// 用法：node tests/layout-browser.mjs [look 的 id ...]，没有写 id 时检查游戏使用的 look。
// 全部问题一起打印出来，有问题的时候以错误结束。
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { LESSONS } from '../src/lessons.js';
import { LOCALES } from '../src/locales.js';
import { GAME_LOOK_ID } from '../src/looks/index.js';
import { TEXT_SIZES } from '../src/text-size.js';
import { TUNING } from '../src/tuning.js';
import { COLLECTING_BOT, PLAYER_TEXTURES, readRound, SIGN_TEXTURES } from './game.mjs';
import { overlapDepth } from './look-measures.mjs';
import { openStepped, watch } from './page.mjs';
import { builtFileUrl, CHECKED_KEYS, chooseCheckedMode, playToEnd, playUntil, visitScreens } from './play.mjs';
import { isLesson, SMALLEST_LARGE_TEXTS, smallestSizeOf } from './room-texts.mjs';

const VIEWPORTS = {
  usual: [{ width: 1280, height: 720 }],
  large: [
    { width: 1024, height: 768 },
    { width: 1920, height: 1080 },
  ],
};
// 比这个更透明的文字是游戏有意变暗的内容，例如出局的玩家那一侧，不要求观众读到
const SMALLEST_ALPHA = 0.5;
// 不到一个像素的重叠是取整的误差
const SMALLEST_OVERLAP = 1;
// 一局进行的时候，每隔这么多步读一次
const STEPS_BETWEEN_MOMENTS = 90;
// 每个玩家在这么多秒的游戏时间里做到第一项教学
const FIRST_LESSON_SECONDS = 10;

const lookIds = process.argv.length > 2 ? process.argv.slice(2) : [GAME_LOOK_ID];
const signTextures = [...SIGN_TEXTURES, ...PLAYER_TEXTURES.map(({ usual }) => usual)];
const describeViewport = ({ width, height }) => `${width}x${height}`;

// 一个 scene 里停着的全部文字与图标，返回 { width, height, isInWindow, scale, items }：width 与 height 是 world 的尺寸，
// isInWindow 是整个画面都在窗口里，scale 是一个 world 像素显示为多少 CSS 像素。每一项是 { name, fontPixels, corners }：
// 图标的 fontPixels 是 null；corners 是按顺序排列的四个角，倾斜的文字的角也倾斜。
// 场地上的图形与得分这样的文字从别的文字下面经过，所以不在里面
const readLayout = (page, sceneKey) =>
  page.evaluate(
    ([key, textures, smallestAlpha]) => {
      const { canvas, scene: scenes } = window.game;
      const { players, marks, others } = key === 'play' ? window.listFigures() : { players: [], marks: [], others: [] };
      const passing = key === 'play' ? window.describeEffects().effects.map(({ object }) => object) : [];
      const moving = new Set([...players, ...marks.map(({ object }) => object), ...others, ...passing]);
      const isText = ({ type }) => type === 'Text';
      const isStill = (object) =>
        object.visible &&
        object.alpha >= smallestAlpha &&
        !moving.has(object) &&
        (isText(object) ? object.text.trim() !== '' : object.type === 'Image' && textures.includes(object.texture.key));
      const items = scenes
        .getScene(key)
        .children.list.filter(isStill)
        .map((object) => ({
          name: isText(object) ? object.text.replaceAll('\n', ' / ') : object.texture.key,
          fontPixels: isText(object) ? Number.parseFloat(object.style.fontSize) * object.scaleY : null,
          corners: [object.getTopLeft(), object.getTopRight(), object.getBottomRight(), object.getBottomLeft()].map(({ x, y }) => ({ x, y })),
        }));
      const { left, top, right, bottom, width } = canvas.getBoundingClientRect();
      const isInWindow = left >= 0 && top >= 0 && right <= window.innerWidth && bottom <= window.innerHeight;
      return { width: canvas.width, height: canvas.height, isInWindow, scale: width / canvas.width, items };
    },
    [sceneKey, signTextures, SMALLEST_ALPHA],
  );

// 一个画面的全部问题，每个问题是一句话
function findProblems({ width, height, isInWindow, items }, size, lang) {
  const problems = isInWindow ? [] : ['the picture reaches past the window'];
  for (const [index, { name, fontPixels, corners }] of items.entries()) {
    const past = Math.max(...corners.flatMap(({ x, y }) => [-x, -y, x - width, y - height]));
    if (past >= SMALLEST_OVERLAP) problems.push(`"${name}" reaches ${Math.ceil(past)} px past the edge of the screen`);
    for (const other of items.slice(index + 1)) {
      const depth = overlapDepth(corners, other.corners);
      if (depth >= SMALLEST_OVERLAP) problems.push(`"${name}" and "${other.name}" overlap by ${Math.ceil(depth)} px`);
    }
    if (size !== 'large' || fontPixels === null) continue;
    const smallest = smallestSizeOf(name, lang);
    if (fontPixels < smallest) problems.push(`"${name}" is ${fontPixels} px, and a large screen needs ${smallest}`);
    const lowest = Math.max(...corners.map(({ y }) => y));
    if (isLesson(name, lang) && lowest > height / 2) problems.push(`"${name}" stands at ${Math.round(lowest)}, below the top half of the screen`);
  }
  return problems;
}

// 用手指与 gamepad 开始一局。Playwright 没有 gamepad，按下它的按钮时执行的是 src/controls.js 的 pressPad
const startPoint = (index, { width, height }) => ({ x: (width * (index + 0.5)) / CHECKED_KEYS.length, y: height * 0.7 });
const WAYS_TO_START = {
  finger: (page, index) => {
    const { x, y } = startPoint(index, page.viewportSize());
    return page.touchscreen.tap(x, y);
  },
  gamepad: (page, index) => page.evaluate((pad) => window.game.scene.getScene('title').pressPad(pad, 0), index),
};

// 一个 look 的全部布局。problems 从每个问题到读到它的第一个画面，同一个问题在一局里会读到许多次
async function checkLook(browser, look) {
  const problems = new Map();
  const scales = new Map();
  let layoutCount = 0;

  const open = async (size, lang, viewport) => {
    const context = await browser.newContext({ viewport, reducedMotion: 'reduce', hasTouch: true });
    const page = await context.newPage();
    const place = `${size}, ${lang}, ${describeViewport(viewport)}`;
    await watch(page, `${look} ${place}`);
    const stepper = await openStepped(page, builtFileUrl('dist', { look, size, lang, seed: 1 }));
    const read = async (sceneKey, screen) => {
      const layout = await readLayout(page, sceneKey);
      assert.ok(layout.items.length > 0, `${screen}: the screen has texts`);
      layoutCount += 1;
      scales.set(describeViewport(viewport), layout.scale);
      for (const problem of findProblems(layout, size, lang)) {
        if (!problems.has(problem)) problems.set(problem, `${screen}, ${place}`);
      }
      return layout;
    };
    return { context, page, stepper, read };
  };

  // 打开每一个画面，由键盘操作
  const readScreens = async (size, lang, viewport) => {
    const { context, page, stepper, read } = await open(size, lang, viewport);
    // 音量的那一行也在里面：按下音量键之后它显示片刻
    const visit = async (sceneKey, screen) => {
      await page.keyboard.press('Equal');
      await stepper.step();
      await read(sceneKey, screen);
    };
    // 第一种语言里 bot 玩完这一局，得分与 combo 都有数字；别的语言里没有人操作
    const playRound = async () => {
      if (lang !== LOCALES[0]) {
        await stepper.stepUntil('the result screen shows', TUNING.roundSeconds + 1, () => window.game.scene.isActive('over'));
        return;
      }
      let stepsLeft = 0;
      await playToEnd(page, async (count) => {
        await stepper.step(count);
        stepsLeft -= count;
        if (stepsLeft > 0 || !(await page.evaluate(() => window.game.scene.isActive('play')))) return;
        stepsLeft = STEPS_BETWEEN_MOMENTS;
        await read('play', 'during a round');
      });
    };
    await visitScreens(page, stepper, visit, playRound);
    await context.close();
  };

  // 从 way 开始一局，读出第一项教学与第二项教学
  const readLessons = async (lang, viewport, way) => {
    const { context, page, stepper, read } = await open('large', lang, viewport);
    await chooseCheckedMode(page);
    for (const index of CHECKED_KEYS.keys()) await WAYS_TO_START[way](page, index);
    await stepper.waitForScene('play');
    const readLessonLines = async (screen) => {
      const { items } = await read('play', `${screen}, started by ${way}`);
      const lessons = items.filter(({ name }) => isLesson(name, lang));
      assert.equal(lessons.length, CHECKED_KEYS.length, `${screen}: every player has a lesson`);
      return lessons.map(({ name }) => name);
    };
    const first = await readLessonLines('the first lesson');
    await playUntil(page, stepper.step, {
      label: 'every player does the first lesson',
      isDone: async () => (await readRound(page)).players.every(({ learned }) => learned.includes(LESSONS[0].id)),
      seconds: FIRST_LESSON_SECONDS,
      bots: CHECKED_KEYS.map(() => COLLECTING_BOT),
    });
    const second = await readLessonLines('the second lesson');
    assert.ok(second.every((words, index) => words !== first[index]), 'every player sees the next lesson');
    await context.close();
  };

  for (const size of TEXT_SIZES) {
    for (const viewport of VIEWPORTS[size]) for (const lang of LOCALES) await readScreens(size, lang, viewport);
  }
  for (const lang of LOCALES) for (const way of Object.keys(WAYS_TO_START)) await readLessons(lang, VIEWPORTS.large[0], way);
  return { problems, layoutCount, scales };
}

const browser = await chromium.launch();
try {
  let problemCount = 0;
  for (const look of lookIds) {
    const { problems, layoutCount, scales } = await checkLook(browser, look);
    problemCount += problems.size;
    for (const [problem, screen] of problems) console.log(`FAIL look ${look}: ${problem} (${screen})`);
    if (problems.size > 0) continue;
    const { any, room } = SMALLEST_LARGE_TEXTS;
    const shown = [...scales].map(([viewport, scale]) => `${Math.round(room * scale)} at ${viewport}`).join(', ');
    console.log(
      `ok   look ${look}: in ${layoutCount} layouts every text and sign is inside the screen and apart from the others. In the size large every text has at least ${any} px, the lessons stand in the top half, and the other texts for the room have at least ${room} px, drawn as ${shown}`,
    );
  }
  assert.equal(problemCount, 0, `${problemCount} problems in the layouts`);
  console.log(`\nlayout checks passed for ${lookIds.join(', ')}`);
} finally {
  await browser.close();
}
