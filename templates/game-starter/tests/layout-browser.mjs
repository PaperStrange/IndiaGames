// 读出每个画面的布局（先运行 npm run build）：在每种语言与每种文字尺寸里打开每一个画面，读出全部文字与图标的位置与字号。
// 通过说明：文字与图标都在画面里，互相不重叠；文字尺寸是 large 时，观众要读的每一段文字都不小于 SMALLEST_BACK_ROW_TEXT。
// 它证明不了房间后面的人读得到，那由一个人站在房间后面说出他读到的内容。对比度由 look-browser.mjs 量。
// 用法：node tests/layout-browser.mjs [look 的 id ...]，没有写 id 时检查游戏使用的 look。
// 全部问题一起打印出来，有问题的时候以错误结束。
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { LOCALES, resources } from '../src/locales.js';
import { GAME_LOOK_ID } from '../src/looks/index.js';
import { TEXT_SIZES } from '../src/text-size.js';
import { TUNING } from '../src/tuning.js';
import { PLAYER_TEXTURES, SIGN_TEXTURES } from './game.mjs';
import { overlapDepth } from './look-measures.mjs';
import { openStepped, watch } from './page.mjs';
import { builtFileUrl, playToEnd, visitScreens } from './play.mjs';

// 房间后面的观众要读的文字的最小字号，单位是 world 像素，画面的高度是 720。它是团队自己的约定，没有外部来源
const SMALLEST_BACK_ROW_TEXT = 56;
// 文字尺寸是 large 时，只有坐在屏幕前面的人才需要的文字可以更小：选择、控件与教学，值是 locales.js 里的 key；
// 再加上版本号与暂停控件的图形。其余的每一段文字都是给观众读的
const NEAR_TEXT_KEYS = ['modeSolo', 'modeDuo', 'language', 'textSize', 'fullScreen', 'toTitle', 'volume', 'lessonGather', 'lessonSmash'];
const NEAR_WORDS = /^(v\d.*|II)$/;
// 比这个更透明的文字是游戏有意变暗的内容，例如出局的玩家那一侧，不要求观众读到
const SMALLEST_ALPHA = 0.5;
// 不到一个像素的重叠是取整的误差
const SMALLEST_OVERLAP = 1;
// 一局进行的时候，每隔这么多步读一次
const STEPS_BETWEEN_MOMENTS = 90;

const lookIds = process.argv.length > 2 ? process.argv.slice(2) : [GAME_LOOK_ID];
const signTextures = [...SIGN_TEXTURES, ...PLAYER_TEXTURES.map(({ usual }) => usual)];

// 一个 scene 里停着的全部文字与图标，返回 { width, height, items }，每一项是 { name, fontPixels, corners }：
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
      return { width: canvas.width, height: canvas.height, items };
    },
    [sceneKey, signTextures, SMALLEST_ALPHA],
  );

// words 是不是 locales.js 里 key 的文字，{{placeholder}} 的位置可以是任何内容
function isTextOf(words, lang, key) {
  const parts = resources[lang].translation[key].split(/\{\{\w+\}\}/);
  return words.startsWith(parts[0]) && words.endsWith(parts.at(-1));
}

const isNear = (words, lang) => NEAR_WORDS.test(words) || NEAR_TEXT_KEYS.some((key) => isTextOf(words, lang, key));

// 一个画面的全部问题，每个问题是一句话
function findProblems({ width, height, items }, size, lang) {
  const problems = [];
  for (const [index, { name, fontPixels, corners }] of items.entries()) {
    const past = Math.max(...corners.flatMap(({ x, y }) => [-x, -y, x - width, y - height]));
    if (past >= SMALLEST_OVERLAP) problems.push(`"${name}" reaches ${Math.ceil(past)} px past the edge of the screen`);
    for (const other of items.slice(index + 1)) {
      const depth = overlapDepth(corners, other.corners);
      if (depth >= SMALLEST_OVERLAP) problems.push(`"${name}" and "${other.name}" overlap by ${Math.ceil(depth)} px`);
    }
    if (size === 'large' && fontPixels !== null && fontPixels < SMALLEST_BACK_ROW_TEXT && !isNear(name, lang)) {
      problems.push(`"${name}" is ${fontPixels} px, and the back of a room needs ${SMALLEST_BACK_ROW_TEXT}`);
    }
  }
  return problems;
}

// 一个 look 的全部布局。problems 从每个问题到读到它的第一个画面，同一个问题在一局里会读到许多次
async function checkLook(browser, look) {
  const problems = new Map();
  let layoutCount = 0;
  for (const size of TEXT_SIZES) {
    for (const lang of LOCALES) {
      const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
      const page = await context.newPage();
      await watch(page, `${look} ${size} ${lang}`);
      const stepper = await openStepped(page, builtFileUrl('dist', { look, size, lang, seed: 1 }));
      const read = async (sceneKey, screen) => {
        const layout = await readLayout(page, sceneKey);
        assert.ok(layout.items.length > 0, `${screen}: the screen has texts`);
        layoutCount += 1;
        for (const problem of findProblems(layout, size, lang)) {
          if (!problems.has(problem)) problems.set(problem, `${screen}, ${size}, ${lang}`);
        }
      };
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
    }
  }
  return { problems, layoutCount };
}

const browser = await chromium.launch();
try {
  let problemCount = 0;
  for (const look of lookIds) {
    const { problems, layoutCount } = await checkLook(browser, look);
    problemCount += problems.size;
    for (const [problem, screen] of problems) console.log(`FAIL look ${look}: ${problem} (${screen})`);
    if (problems.size === 0) {
      console.log(
        `ok   look ${look}: in ${layoutCount} layouts every text and sign is inside the screen and apart from the others, and in the size large every text for the audience has at least ${SMALLEST_BACK_ROW_TEXT} px`,
      );
    }
  }
  assert.equal(problemCount, 0, `${problemCount} problems in the layouts`);
  console.log(`\nlayout checks passed for ${lookIds.join(', ')}`);
} finally {
  await browser.close();
}
