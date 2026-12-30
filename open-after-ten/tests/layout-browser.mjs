// 读出每个画面的布局（先运行 npm run build）：在每个 look 与每种语言里打开 look-measures.mjs 的 listScreens 列出的每一个画面，
// 再由 bot 用真实的按键玩完第一夜，途中每 0.2 秒读一次。
// 通过说明：文字、牌子与图标都在画面里，互相不重叠，也不盖住停着的图形；它们都在 effect 的前面，没有底板的文字不碰到 effect；每一段文字在横屏手机上都不小于 FLOORS.textCssPixels，
// 可以点按的每一个区域在那里的宽与高都不小于 FLOORS.touchCssPixels。
// 用法：node tests/layout-browser.mjs [look 的 id ...]，没有写 id 时检查 src/looks/index.js 里的每一个 look。
// 全部问题一起打印出来，有问题的时候以错误结束。
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { LOCALES } from '../src/locales.js';
import { LOOKS } from '../src/looks/index.js';
import { assertQuestion, FLOORS, listScreens, openScreen, overlapDepth, PHONE_VIEWPORT, reachMoment } from './look-measures.mjs';
import { openStepped, watch } from './page.mjs';
import { assertBuildIsCurrent, builtFileUrl, playToEnd, startRound } from './play.mjs';

assertBuildIsCurrent('dist');
const startedAt = performance.now();
const VIEWPORT = { width: 1280, height: 720 };
const PHONE_NAME = `${PHONE_VIEWPORT.width}x${PHONE_VIEWPORT.height}`;
// 不到一个像素的重叠是取整的误差
const SMALLEST_OVERLAP_PIXELS = 1;
// 一夜进行的时候，bot 每隔这么多步决定一次操作，每次决定之后读一次布局：显示 0.2 秒以上的文字都会读到
const STEPS_PER_READING = 12;
// 每种语言的画面分给这么多个页面，它们同时前进
const PAGES_PER_LOCALE = 3;

const lookIds = process.argv.length > 2 ? process.argv.slice(2) : LOOKS.map(({ id }) => id);

// 让游戏前进 steps 步，然后读出一个 scene，返回 { width, height, items, touchAreas }：width 与 height 是 world 的尺寸。
// 前进之后这个 scene 已经结束时返回 null。
//   items       停着的内容，每一项是 { name, kind, group, corners, fontSize }。kind 是 'text'、'plate'、'sign'、'figure' 或 'effect'；
//               group 是它所在的 container 的编号，同一块牌子的文字与图标有相同的 group，不在 container 里的是 null；
//               corners 是按顺序排列的四个角；只有文字有 fontSize（world 像素）
//   touchAreas  可以点按的区域，每一项是 { name, width, height }
// 刀、案板上的果子与箱子、光、探照灯与得分这样的文字从别的内容旁边经过，所以不在里面。
// src/effects-art.js 画出的图形的 kind 是 'effect'。layer 是一项在前后顺序里的位置 [depth, 加入 scene 的顺序]，
// 后面加入的在前面；hasPlate 表示文字自己有底板
const EFFECT_TEXTURES = ['rays-', 'shard-', 'coin', 'cracks', 'window-frame', 'beam-edge', 'moth-', 'head-at-home'];
const stepAndReadLayout = (page, sceneKey, steps) =>
  page.evaluate(
    ([key, stepCount, effectTextures]) => {
      for (let index = 0; index < stepCount; index += 1) window.stepGame();
      const { canvas, scene: scenes } = window.game;
      if (!scenes.isActive(key)) return null;
      const scene = scenes.getScene(key);
      const passing = key === 'play' ? window.describeEffects().effects.map(({ object }) => object) : [];
      const moving = new Set(key === 'play' ? [scene.knife, scene.glow, scene.refusalMark, ...scene.slices, scene.boxFront, scene.boxFrontLid, scene.spot, scene.beam, ...passing] : []);
      const kindOf = ({ type, texture, parentContainer }) => {
        if (type === 'Text') return 'text';
        if (type === 'Rectangle' && parentContainer !== null) return 'plate';
        if (type !== 'Image') return null;
        if (effectTextures.some((start) => texture.key.startsWith(start))) return 'effect';
        return texture.key.startsWith('sound-') ? 'sign' : 'figure';
      };
      const nameOf = (object, kind) => {
        if (kind === 'text') return object.text.replaceAll('\n', ' / ');
        return kind === 'plate' ? `the plate of ${object.parentContainer.list.find(({ type }) => type === 'Text').text}` : object.texture.key;
      };
      const items = [];
      const touchAreas = [];
      const read = (object, group, layer) => {
        if (!object.visible || moving.has(object)) return;
        if (object.input !== null) {
          const { width, height } = object.input.hitArea;
          touchAreas.push({ name: object.text ?? object.texture?.key ?? 'a plate', width: width * object.scaleX, height: height * object.scaleY });
        }
        if (object.type === 'Container') {
          object.list.forEach((child) => read(child, scene.children.list.indexOf(object), layer));
          return;
        }
        const kind = kindOf(object);
        if (kind === null || (kind === 'text' && object.text.trim() === '')) return;
        items.push({
          name: nameOf(object, kind),
          kind,
          group,
          layer,
          hasPlate: kind === 'text' && Boolean(object.style.backgroundColor),
          corners: ['getTopLeft', 'getTopRight', 'getBottomRight', 'getBottomLeft'].map((corner) => {
            const { x, y } = object[corner](undefined, true);
            return { x, y };
          }),
          fontSize: kind === 'text' ? parseFloat(object.style.fontSize) * object.scaleY : null,
        });
      };
      scene.children.list.forEach((object, order) => read(object, null, [object.depth, order]));
      return { width: canvas.width, height: canvas.height, items, touchAreas };
    },
    [sceneKey, steps, EFFECT_TEXTURES],
  );

// 一段文字、一块牌子或者一个图标与一个 effect 重叠的时候，哪里不对；没有问题的时候返回 null。
// 有底板的文字、牌子与图标站在 effect 的前面；没有底板的文字不碰到 effect。同一块牌子上的文字也有底板
function effectProblem(item, effect) {
  const [[depth, order], [effectDepth, effectOrder]] = [item.layer, effect.layer];
  const isInFront = depth > effectDepth || (depth === effectDepth && order > effectOrder);
  if (!isInFront) return `"${effect.name}" lies in front of "${item.name}"`;
  const isPlated = item.kind !== 'text' || item.hasPlate || item.group !== null;
  return isPlated ? null : `"${effect.name}" touches "${item.name}", which has no plate`;
}

const isPicture = (kind) => kind === 'figure' || kind === 'effect';

// 一个画面的全部问题，每一项是 { pair, depth, words }：pair 相同的问题是同样两段内容的同一个问题，数字的变化不算作不同，
// depth 是重叠、越过边缘或者尺寸不足的像素，words 是写出来的那一句话
function findProblems({ width, height, items, touchAreas }) {
  const problems = [];
  const add = (names, depth, words) => problems.push({ pair: names.join(' and ').replaceAll(/\d+/g, '0'), depth, words });
  const phoneScale = Math.min(PHONE_VIEWPORT.width / width, PHONE_VIEWPORT.height / height);
  for (const { name, fontSize } of items.filter(({ kind }) => kind === 'text')) {
    const cssPixels = fontSize * phoneScale;
    const missing = FLOORS.textCssPixels - cssPixels;
    if (missing > 0) add([name, 'its size'], missing, `"${name}" is ${cssPixels.toFixed(1)} CSS px on a phone of ${PHONE_NAME}, below ${FLOORS.textCssPixels}`);
  }
  for (const { name, ...area } of touchAreas) {
    const cssPixels = Math.min(area.width, area.height) * phoneScale;
    const missing = FLOORS.touchCssPixels - cssPixels;
    if (missing > 0) add([name, 'its touch area'], missing, `the touch area of "${name}" is ${cssPixels.toFixed(1)} CSS px on a phone of ${PHONE_NAME}, below ${FLOORS.touchCssPixels}`);
  }
  for (const [index, item] of items.entries()) {
    const { name, kind, group, corners } = item;
    // 一个 effect 可以越过画面的边缘
    const past = kind === 'effect' ? 0 : Math.max(...corners.flatMap(({ x, y }) => [-x, -y, x - width, y - height]));
    if (past >= SMALLEST_OVERLAP_PIXELS) add([name, 'the edge'], past, `"${name}" at ${Math.round(corners[0].x)}, ${Math.round(corners[0].y)} reaches ${Math.ceil(past)} px past the edge of the screen`);
    for (const other of items.slice(index + 1)) {
      if (isPicture(kind) && isPicture(other.kind)) continue;
      if (group !== null && group === other.group) continue;
      const depth = overlapDepth(corners, other.corners);
      if (depth < SMALLEST_OVERLAP_PIXELS) continue;
      if (kind === 'effect' || other.kind === 'effect') {
        const words = kind === 'effect' ? effectProblem(other, item) : effectProblem(item, other);
        if (words !== null) add([name, other.name], depth, `${words}, over ${Math.ceil(depth)} px`);
      } else add([name, other.name], depth, `"${name}" and "${other.name}" overlap by ${Math.ceil(depth)} px`);
    }
  }
  return problems;
}

// 一个 look 与一种语言的一部分画面，返回 { problems, layoutCount, questionCount, smallestText }。plays 为 true 时 bot 还玩完第一夜。
// questionCount 是其中 assertQuestion 读过的布局，
// problems 从 pair 到这个问题最严重的那一刻，screens 是出现它的画面的数量
async function checkLayouts(browser, { look, lang, screens, plays }) {
  const problems = new Map();
  let layoutCount = 0;
  let questionCount = 0;
  let smallestText = Infinity;
  const context = await browser.newContext({ viewport: VIEWPORT, reducedMotion: 'reduce', hasTouch: true });
  const page = await context.newPage();
  await watch(page, `${look} ${lang}`);
  // 布局来自对象的位置，不来自像素，所以画面只画第一步
  const stepper = await openStepped(page, builtFileUrl('dist', { look, lang, seed: 1 }), Infinity);

  const keepProblems = (layout, screen) => {
    assert.ok(layout?.items.length > 0, `${look} ${lang}, ${screen}: the screen has texts`);
    layoutCount += 1;
    smallestText = Math.min(smallestText, ...layout.items.flatMap(({ fontSize }) => fontSize ?? []));
    for (const problem of findProblems(layout)) {
      const kept = problems.get(problem.pair);
      const screenNames = (kept?.screenNames ?? new Set()).add(screen);
      problems.set(problem.pair, kept !== undefined && kept.depth >= problem.depth ? { ...kept, screenNames } : { ...problem, screen, screenNames });
    }
  };

  // 音量的那一行也在里面：按下音量键之后它显示片刻
  if (plays) {
    await startRound(page, stepper);
    await page.keyboard.press('Equal');
    await playToEnd(
      page,
      async (count) => {
        const layout = await stepAndReadLayout(page, 'play', count);
        if (layout !== null) keepProblems(layout, 'the first night, played');
      },
      { stepsPerDecision: STEPS_PER_READING },
    );
  }
  for (const screen of screens) {
    await openScreen(page, stepper, screen);
    for (const moment of screen.moments) {
      await reachMoment(page, moment);
      await page.keyboard.press('Equal');
      const layout = await stepAndReadLayout(page, screen.sceneKey, 1);
      if (moment.question !== undefined) {
        await assertQuestion(page, moment.question, lang, `${screen.name}, ${moment.name}, ${lang}`);
        questionCount += 1;
      }
      keepProblems(layout, `${screen.name}, ${moment.name}`);
    }
  }
  await context.close();
  return { problems: [...problems.values()], layoutCount, questionCount, smallestText };
}

const browser = await chromium.launch();
try {
  const allScreens = listScreens();
  const parts = Array.from({ length: PAGES_PER_LOCALE }, (unused, part) => allScreens.filter((screen, index) => index % PAGES_PER_LOCALE === part));
  const checked = [];
  // 一个 look 的页面同时打开，几个 look 一个接一个，因为每个页面都保存着全部 look 的 texture
  for (const look of lookIds) {
    const pages = LOCALES.flatMap((lang) => parts.map((screens, part) => ({ look, lang, screens, plays: part === 0 })));
    const ofLook = await Promise.all(pages.map(async (entry) => ({ ...entry, ...(await checkLayouts(browser, entry)) })));
    checked.push(...ofLook);
    for (const { lang, problems } of ofLook) {
      for (const { words, screen, screenNames } of problems) console.log(`FAIL look ${look}: ${words} (${screen}, ${lang}; ${screenNames.size} screens)`);
    }
    if (ofLook.some(({ problems }) => problems.length > 0)) continue;
    const layoutCount = ofLook.reduce((sum, entry) => sum + entry.layoutCount, 0);
    const smallestText = Math.min(...ofLook.map((entry) => entry.smallestText));
    console.log(
      `ok   look ${look}: in ${layoutCount} layouts every text, plate and sign is inside the screen, apart from the others and beside every still figure, ` +
        `every touch area has ${FLOORS.touchCssPixels} CSS px or more on a phone of ${PHONE_NAME}, and the smallest text is ${smallestText} world px`,
    );
  }
  const questionCount = checked.reduce((sum, entry) => sum + entry.questionCount, 0);
  assert.ok(questionCount > 0, 'some layouts show a question');
  console.log(`ok   in ${questionCount} layouts of a question or its answer the game showed the person, the words, the plates and the line of the speech that belong to it`);
  const problemCount = checked.reduce((sum, { problems }) => sum + problems.length, 0);
  assert.equal(problemCount, 0, `${problemCount} problems in the layouts`);
  console.log(`\nlayout checks passed for ${lookIds.join(', ')} in ${((performance.now() - startedAt) / 1000).toFixed(1)} seconds`);
} finally {
  await browser.close();
}
