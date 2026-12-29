// 用真实的按键玩游戏，由各个浏览器检查共同使用。
import assert from 'node:assert/strict';
import { readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { STEPS_PER_SECOND } from '../src/steps.js';
import { TUNING } from '../src/tuning.js';
import { LONGEST_ROUND_SECONDS, PLAYER_KEYS, readRound } from './game.mjs';

export const CHECKED_MODE = 'duo';
export const CHECKED_KEYS = PLAYER_KEYS[CHECKED_MODE];

// 一个 build 由这些文件与文件夹建立
const SOURCE_PATHS = ['index.html', 'package.json', 'vite.config.js', 'engine/phaser.esm.min.js', 'public', 'src'];
const BUILD_COMMANDS = { dist: 'npm run build', 'dist-session': 'npm run build:session' };

// 读取 build 的每个检查在开始的时候调用。build 比它的源码旧的时候停下，因为检查会读到改动之前的游戏。
// 文件夹本身的时间也比较，所以删去一个文件也算作改动
export function assertBuildIsCurrent(folder) {
  const absolute = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));
  const changedAt = (path) => statSync(absolute(path)).mtimeMs;
  const listPaths = (path) =>
    statSync(absolute(path)).isDirectory() ? [path, ...readdirSync(absolute(path), { recursive: true }).map((name) => `${path}/${name}`)] : [path];
  const builtAt = changedAt(`${folder}/index.html`);
  const newer = SOURCE_PATHS.flatMap(listPaths).filter((path) => changedAt(path) > builtAt);
  assert.equal(newer.length, 0, `${folder}/ is older than ${newer.join(', ')}: run "${BUILD_COMMANDS[folder]}" first`);
}

// build 出来的 index.html 的 file:// 地址，与双击它时浏览器打开的地址相同。folder 是 'dist'、'dist-session' 或者一个检查自己建立的文件夹
export function builtFileUrl(folder, parameters) {
  const url = new URL(`../${folder}/index.html`, import.meta.url);
  url.search = new URLSearchParams(parameters).toString();
  return url.href;
}

// locales.js 里的一段文字，{{name}} 换成 values 里的值
export const fillText = (text, values) => text.replace(/\{\{(\w+)\}\}/g, (match, name) => String(values[name]));

// 返回的函数让按住的键正好等于 wanted
export function createKeyHolder(page) {
  const held = new Set();
  return async (wanted) => {
    for (const code of held.difference(wanted)) {
      await page.keyboard.up(code);
      held.delete(code);
    }
    for (const code of wanted.difference(held)) {
      await page.keyboard.down(code);
      held.add(code);
    }
  };
}

export const isSceneActive = (page, key) => page.evaluate((sceneKey) => window.game.scene.isActive(sceneKey), key);

// 标题画面：每个玩家按下自己的举起键，全部按下之后一局才开始
export async function startRound(page, { step, waitForScene }) {
  for (const [index, keys] of CHECKED_KEYS.entries()) {
    if (index > 0) {
      await step(30);
      assert.ok(await isSceneActive(page, 'title'), `the title screen stays until player ${index + 1} presses`);
    }
    await page.keyboard.press(keys.act);
  }
  await waitForScene('play');
}

// 一步一步前进，直到街名消失，时钟从下一步开始
export const waitForClock = ({ stepUntil }) =>
  stepUntil('the clock starts', TUNING.intro.seconds + 1, () => window.describeRound().introSecondsLeft <= 0);

export const RESULT_HOLD_STEPS = Math.ceil((TUNING.input.resultHoldSeconds + 0.1) * STEPS_PER_SECOND);

// 出现了提示的结算画面：一个玩家按下举起键，下一局开始
export async function startNextRound(page, { waitForScene }) {
  await page.keyboard.press(CHECKED_KEYS[0].act);
  await waitForScene('play');
}

// 一步一步前进，直到这一局的结算画面出现，没有人操作。label 是错误信息里这一局的名称
export const stepToResult = ({ stepUntil }, label = 'a round without input') =>
  stepUntil(`${label}: the result screen shows`, LONGEST_ROUND_SECONDS, () => window.game.scene.isActive('over'));

// 时钟还没有走的一局：按照 script（game.mjs 的 scriptRound 的返回值）用真实的按键玩到最后一步。
// 返回浏览器里这一局最后的状态，它与 script.round 相同。visit(fromStep, stepCount) 在每一次按键改变之后执行，
// stepCount 是这一组按键按住的步数；它可以让一局前进少于这么多步，返回之后一局接着进行
export async function playScript(page, { step }, script, visit = async () => {}) {
  const hold = createKeyHolder(page);
  for (const [index, { fromStep, codes }] of script.changes.entries()) {
    const untilStep = script.changes[index + 1]?.fromStep ?? script.stepCount;
    await hold(codes);
    await visit(fromStep, untilStep - fromStep);
    const { round } = await readRound(page);
    await step(untilStep - Math.round(round.elapsedSeconds * STEPS_PER_SECOND));
  }
  const { round } = await readRound(page);
  await hold(new Set());
  return round;
}
