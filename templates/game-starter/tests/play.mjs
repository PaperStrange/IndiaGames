// 用真实的按键玩游戏，由各个浏览器检查共同使用。
import assert from 'node:assert/strict';
import { readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resources } from '../src/locales.js';
import { MODE_PLAYER_COUNTS, OFFERED_MODES } from '../src/modes.js';
import { TUNING } from '../src/tuning.js';
import { ACT_COOLDOWN_SECONDS, BOTS, END_REASONS, LESSON_CONTROLS, LONGEST_ROUND_SECONDS, OPENING_SECONDS, PLAYER_KEYS, readRound } from './game.mjs';

// 只检查一个 mode 的检查使用它：提供两个玩家的 mode 时是这个 mode，否则是提供的那一个
export const CHECKED_MODE = OFFERED_MODES.toSorted((first, second) => MODE_PLAYER_COUNTS[second] - MODE_PLAYER_COUNTS[first])[0];
export const CHECKED_KEYS = PLAYER_KEYS[CHECKED_MODE];

// bot 每 3 步（50 毫秒的游戏时间）决定一次操作。只需要走过每一种画面的检查传入更大的 stepsPerDecision
const STEPS_PER_DECISION = 3;

// 一个 build 由这些文件与文件夹建立
export const SOURCE_PATHS = ['index.html', 'package.json', 'vite.config.js', 'engine/phaser.esm.min.js', 'public', 'src'];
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

// 玩家 index 读到的一项教学（LESSONS 的一项）的文字，写着这个玩家自己的控件。input 是 'keys' 或 'touch'
export function lessonWords({ textKey, control }, lang, input, playerCount, index) {
  const texts = resources[lang].translation;
  const controls = input === 'touch' ? LESSON_CONTROLS.touch : LESSON_CONTROLS.keys[playerCount][index];
  return fillText(texts[textKey], { control: texts[controls[control]] });
}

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

// 标题画面：选择 mode。只提供一种 mode 时没有选择
export async function chooseMode(page, mode) {
  if (OFFERED_MODES.length > 1) await page.keyboard.press(`Digit${OFFERED_MODES.indexOf(mode) + 1}`);
}

// 标题画面：选择 mode，每个玩家按下自己的动作键，全部按下之后一局才开始
export async function startRound(page, { step, waitForScene }, mode = CHECKED_MODE) {
  await chooseMode(page, mode);
  for (const [index, keys] of PLAYER_KEYS[mode].entries()) {
    if (index > 0) {
      await step(30);
      assert.ok(await isSceneActive(page, 'title'), `the title screen stays until player ${index + 1} presses`);
    }
    await page.keyboard.press(keys.act);
  }
  await waitForScene('play');
}

// 下面的三个函数依次走过各个画面，每到一个画面执行一次 visit(sceneKey, screen)，screen 是这个画面的名称。stepper 是 takeOverTime 的返回值

// 从标题画面开始：每个 mode 的标题画面，以及玩家 1 已经准备好的标题画面
export async function visitTitles(page, visit) {
  for (const mode of OFFERED_MODES) {
    await chooseMode(page, mode);
    await visit('title', `title screen, ${mode}`);
    if (MODE_PLAYER_COUNTS[mode] === 1) continue;
    await page.keyboard.press(PLAYER_KEYS[mode][0].act);
    await visit('title', `title screen, ${mode}, player 1 ready`);
  }
}

// 从标题画面开始：mode 的一局的开始、暂停画面、结算画面，以及停留时间过去之后的结算画面。
// playRound() 在暂停之后执行，它结束的时候结算画面已经出现
const RESULT_HOLD_STEPS = Math.ceil((TUNING.input.resultHoldSeconds + 0.1) * 60);
export async function visitRound(page, stepper, mode, visit, playRound) {
  const { step, waitForScene } = stepper;
  await startRound(page, stepper, mode);
  await step(6);
  await visit('play', `start of a round, ${mode}`);
  await page.keyboard.press('KeyP');
  await waitForScene('pause');
  await visit('pause', `pause screen, ${mode}`);
  await page.keyboard.press('KeyP');
  await waitForScene('play');
  await playRound();
  await visit('over', `result screen, ${mode}`);
  await step(RESULT_HOLD_STEPS);
  await visit('over', `result screen after the hold, ${mode}`);
}

// 从停留时间过去之后的结算画面开始：一局能够有的每一种结束的结算画面
export async function visitEndings(page, stepper, mode, visit) {
  for (const reason of END_REASONS) {
    await startAnotherRound(page, stepper, mode);
    await page.evaluate((endReason) => window.endRound(endReason), reason);
    await stepToResult(stepper, `a round with the end "${reason}"`);
    await visit('over', `result screen after the end "${reason}", ${mode}`);
    await stepper.step(RESULT_HOLD_STEPS);
  }
}

// 从停留时间过去之后的结算画面开始 mode 的一局。它经过标题画面，因为只有 T 键在两种文字尺寸里都离开结算画面
export async function startAnotherRound(page, stepper, mode) {
  await page.keyboard.press('KeyT');
  await stepper.waitForScene('title');
  await startRound(page, stepper, mode);
}

// 一步一步前进，直到每个玩家的动作键都有作用：一局刚刚开始的那段时间与每个玩家的冷却时间都已经过去。每个玩家都还在场上
const LONGEST_ACT_WAIT_SECONDS = Math.ceil(Math.max(OPENING_SECONDS, ACT_COOLDOWN_SECONDS) + 0.1);
export const stepUntilAllCanAct = ({ stepUntil }) =>
  stepUntil('every player can act', LONGEST_ACT_WAIT_SECONDS, () => window.describeRound().players.every(({ canAct }) => canAct));

// 一步一步前进，直到玩家 playerIndex 的动作键有作用。他还在场上，另一个玩家可以已经出局
export const stepUntilCanAct = ({ stepUntil }, playerIndex) =>
  stepUntil(`player ${playerIndex + 1} can act`, LONGEST_ACT_WAIT_SECONDS, (index) => window.describeRound().players[index].canAct, playerIndex);

// 一步一步前进，直到这一局的结算画面出现，没有人操作。label 是错误信息里这一局的名称
export const stepToResult = ({ stepUntil }, label = 'a round without input') =>
  stepUntil(`${label}: the result screen shows`, LONGEST_ROUND_SECONDS, () => window.game.scene.isActive('over'));

// bot 的决定要按住的方向键
export function directionKeys(keys, { x, y }) {
  const codes = [];
  if (x !== 0) codes.push(x > 0 ? keys.right : keys.left);
  if (y !== 0) codes.push(y > 0 ? keys.down : keys.up);
  return codes;
}

// 与 playUntil 相同，直到这一局结束
export const playToEnd = (page, step, options) => playUntil(page, step, () => isSceneActive(page, 'over'), options);

// mode 的一局正在进行：每个玩家由 bots 里自己的 bot 用按键操作，直到 isReached() 成立，之后放开全部的键。
// 每次决定之前执行 observe(round)，round 是这一刻的 describeRound。
// 返回 { acts, steps }：每个玩家按动作键的次数，以及推进了多少步
export async function playUntil(page, step, isReached, options = {}) {
  const { mode = CHECKED_MODE, bots = BOTS, stepsPerDecision = STEPS_PER_DECISION, observe = () => {}, label = 'a round by bots' } = options;
  const hold = createKeyHolder(page);
  const playerKeys = PLAYER_KEYS[mode];
  const acts = playerKeys.map(() => 0);
  let steps = 0;
  while (!(await isReached())) {
    assert.ok(steps <= LONGEST_ROUND_SECONDS * 60, `${label}: the awaited moment comes within ${LONGEST_ROUND_SECONDS} seconds of the game`);
    const round = await readRound(page);
    observe(round);
    const wanted = new Set();
    for (const [index, keys] of playerKeys.entries()) {
      const decision = bots[index](round, index);
      for (const code of directionKeys(keys, decision)) wanted.add(code);
      if (decision.act) {
        await page.keyboard.press(keys.act);
        acts[index] += 1;
      }
    }
    await hold(wanted);
    await step(stepsPerDecision);
    steps += stepsPerDecision;
  }
  await hold(new Set());
  return { acts, steps };
}
