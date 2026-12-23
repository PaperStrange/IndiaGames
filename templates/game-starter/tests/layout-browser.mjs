// 读出每个画面的布局（先运行 npm run build）：在每个 look、每种语言与每个提供的 mode 里打开每一个画面，bot 玩完一局，
// 途中每 0.2 秒读一次，所以只显示片刻的通知也在里面。然后读出一局的每一种结束的结算画面，以及用键盘、手指与 gamepad 开始的一局的全部教学。
// 通过说明：停着的文字与图标都在画面里，互相不重叠，倾斜的文字按它自己的四个角计算。
// 用法：node tests/layout-browser.mjs [look 的 id ...]，没有写 id 时检查 src/looks/index.js 里的每一个 look。
// 全部 look 的全部问题一起打印出来，有问题的时候以错误结束。
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { LESSONS } from '../src/lessons.js';
import { LOCALES } from '../src/locales.js';
import { LOOKS } from '../src/looks/index.js';
import { MODE_PLAYER_COUNTS, OFFERED_MODES } from '../src/modes.js';
import { PLAYER_TEXTURES, SIGN_TEXTURES } from './game.mjs';
import { overlapDepth } from './look-measures.mjs';
import { openStepped, watch } from './page.mjs';
import { builtFileUrl, chooseMode, playToEnd, startNextRound, visitEndings, visitRound, visitTitles } from './play.mjs';

const startedAt = performance.now();
const VIEWPORT = { width: 1280, height: 720 };
// 比这个更透明的文字是游戏有意变暗的内容，例如出局的玩家那一侧，不要求看得清
const SMALLEST_ALPHA = 0.5;
// 不到一个像素的重叠是取整的误差
const SMALLEST_OVERLAP_PIXELS = 1;
// 一局进行的时候，bot 每隔这么多步决定一次操作，每次决定之后读一次布局：显示 0.2 秒以上的文字都会读到
const STEPS_PER_READING = 12;

const lookIds = process.argv.length > 2 ? process.argv.slice(2) : LOOKS.map(({ id }) => id);
const signTextures = [...SIGN_TEXTURES, ...PLAYER_TEXTURES.map(({ usual }) => usual)];

// 让游戏前进 steps 步，然后读出一个 scene 里停着的全部文字与图标，返回 { width, height, items }：width 与 height 是 world 的尺寸。
// 每一项是 { name, corners }，corners 是按顺序排列的四个角，倾斜的文字的角也倾斜。前进之后这个 scene 已经结束时返回 null。
// 场地上的图形与得分这样的文字从别的文字下面经过，所以不在里面
const stepAndReadLayout = (page, sceneKey, steps) =>
  page.evaluate(
    ([key, stepCount, textures, smallestAlpha]) => {
      for (let index = 0; index < stepCount; index += 1) window.stepGame();
      const { canvas, scene: scenes } = window.game;
      if (!scenes.isActive(key)) return null;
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
          corners: [object.getTopLeft(), object.getTopRight(), object.getBottomRight(), object.getBottomLeft()].map(({ x, y }) => ({ x, y })),
        }));
      return { width: canvas.width, height: canvas.height, items };
    },
    [sceneKey, steps, signTextures, SMALLEST_ALPHA],
  );

// 一个画面的全部问题，每一项是 { pair, depth, words }：pair 相同的问题是同样两段内容的同一个问题，数字的变化不算作不同，
// depth 是重叠或者越过边缘的像素，words 是写出来的那一句话
function findProblems({ width, height, items }) {
  const problems = [];
  const add = (names, depth, words) => problems.push({ pair: names.join(' and ').replaceAll(/\d+/g, '0'), depth, words });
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

// 玩家 index 用手指或者 gamepad 开始一局。Playwright 没有 gamepad，按下它的按钮时游戏执行的是标题画面的 pressStart
const WAYS_TO_START = {
  finger: (page, index, playerCount) => page.touchscreen.tap((VIEWPORT.width * (index + 0.5)) / playerCount, VIEWPORT.height * 0.7),
  gamepad: (page, index) => page.evaluate((seat) => window.game.scene.getScene('title').pressStart(seat, 'pad'), index),
};

// 一个 look 与一种语言的全部布局，返回 { problems, layoutCount }。
// problems 是一个 Map，从画面的名称与 pair 到这个画面上重叠最多的那一刻的问题
async function checkLayouts(browser, look, lang) {
  const problems = new Map();
  let layoutCount = 0;

  const open = async () => {
    const context = await browser.newContext({ viewport: VIEWPORT, reducedMotion: 'reduce', hasTouch: true });
    const page = await context.newPage();
    await watch(page, `${look} ${lang}`);
    // 布局来自对象的位置，不来自像素，所以画面只画第一步
    const stepper = await openStepped(page, builtFileUrl('dist', { look, lang, seed: 1 }), Infinity);
    const keepProblems = (layout, screen) => {
      assert.ok(layout.items.length > 0, `${look} ${lang}, ${screen}: the screen has texts`);
      layoutCount += 1;
      for (const problem of findProblems(layout)) {
        const key = `${screen}: ${problem.pair}`;
        if (problem.depth > (problems.get(key)?.depth ?? 0)) problems.set(key, { ...problem, screen });
      }
    };
    return { context, page, stepper, keepProblems };
  };

  // 一局刚刚开始，一项接一项地读出全部教学：每个玩家做到了一项，他的那一行就换成下一项。way 是开始这一局的方式
  const readLessons = async (page, keepProblems, mode, way) => {
    for (const { id } of LESSONS) {
      keepProblems(await stepAndReadLayout(page, 'play', 0), `the lesson "${id}", started by ${way}, ${mode}`);
      await page.evaluate(([playerCount, lessonId]) => {
        for (let index = 0; index < playerCount; index += 1) window.learnLesson(index, lessonId);
      }, [MODE_PLAYER_COUNTS[mode], id]);
    }
  };

  // 打开 mode 的每一个画面，由键盘操作。标题画面在第一个 mode 里全部读出
  const readScreens = async (mode) => {
    const { context, page, stepper, keepProblems } = await open();
    // 音量的那一行也在里面：按下音量键之后它显示片刻
    const visit = async (sceneKey, screen) => {
      await page.keyboard.press('Equal');
      keepProblems(await stepAndReadLayout(page, sceneKey, 1), screen);
    };
    const stepAndKeep = async (count) => {
      const layout = await stepAndReadLayout(page, 'play', count);
      if (layout !== null) keepProblems(layout, `during a round, ${mode}`);
    };
    if (mode === OFFERED_MODES[0]) await visitTitles(page, visit);
    await visitRound(page, stepper, mode, visit, () => playToEnd(page, stepAndKeep, { mode, stepsPerDecision: STEPS_PER_READING }));
    await visitEndings(page, stepper, mode, visit);
    await startNextRound(page, stepper, mode);
    await readLessons(page, keepProblems, mode, 'keys');
    await context.close();
  };

  // 用 way 开始 mode 的一局，读出写着这种控件的名称的教学
  const readLessonsStartedBy = async (way, mode) => {
    const { context, page, stepper, keepProblems } = await open();
    await chooseMode(page, mode);
    const playerCount = MODE_PLAYER_COUNTS[mode];
    for (let index = 0; index < playerCount; index += 1) await WAYS_TO_START[way](page, index, playerCount);
    await stepper.waitForScene('play');
    await readLessons(page, keepProblems, mode, way);
    await context.close();
  };

  for (const mode of OFFERED_MODES) {
    await readScreens(mode);
    for (const way of Object.keys(WAYS_TO_START)) await readLessonsStartedBy(way, mode);
  }
  return { problems: [...problems.values()], layoutCount };
}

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
    console.log(`ok   look ${look}: in ${layoutCount} layouts every text and sign is inside the screen and apart from the others`);
  }
  const problemCount = checked.reduce((sum, { problems }) => sum + problems.length, 0);
  assert.equal(problemCount, 0, `${problemCount} problems in the layouts`);
  console.log(`\nlayout checks passed for ${lookIds.join(', ')} in ${((performance.now() - startedAt) / 1000).toFixed(1)} seconds`);
} finally {
  await browser.close();
}
