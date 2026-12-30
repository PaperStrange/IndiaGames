// 用真实的按键玩游戏，由各个浏览器检查共同使用。
import assert from 'node:assert/strict';
import { readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resources } from '../src/locales.js';
import { OFFERED_MODES } from '../src/modes.js';
import { TUNING } from '../src/tuning.js';
import { createBot, END_REASONS, LESSON_CONTROLS, LONGEST_ROUND_SECONDS, PLAYER_KEYS, readRound } from './game.mjs';

export const CHECKED_MODE = OFFERED_MODES[0];
export const CHECKED_KEYS = PLAYER_KEYS[CHECKED_MODE];

// bot 每 3 步（50 毫秒的游戏时间）决定一次操作。只需要走过每一种画面的检查传入更大的 stepsPerDecision
const STEPS_PER_DECISION = 3;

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

// 玩家读到的一项教学（LESSONS 的一项）的文字，写着玩家自己的控件。input 是 'keys'、'touch' 或 'pad'
export function lessonWords({ textKey, control }, lang, input, playerCount, index) {
  const texts = resources[lang].translation;
  const controls = input === 'keys' ? LESSON_CONTROLS.keys[playerCount][index] : LESSON_CONTROLS[input];
  return fillText(texts[textKey], { control: texts[controls[control]] });
}

export const isSceneActive = (page, key) => page.evaluate((sceneKey) => window.game.scene.isActive(sceneKey), key);

// 按下 C，换成下一个 look。Phaser 在 keydown 事件里执行按键的动作，返回这个事件从第一个 listener 到最后一个 listener 的毫秒数
export async function pressLookKey(page) {
  await page.evaluate(() => {
    let startedAt;
    window.addEventListener('keydown', () => (startedAt = performance.now()), { capture: true, once: true });
    window.addEventListener('keydown', () => (window.keyMilliseconds = performance.now() - startedAt), { once: true });
  });
  await page.keyboard.press('KeyC');
  return page.evaluate(() => window.keyMilliseconds);
}

// 标题画面：玩家按下动作键，一局开始
export async function startRound(page, { waitForScene }, mode = CHECKED_MODE) {
  await page.keyboard.press(PLAYER_KEYS[mode][0].act);
  await waitForScene('play');
}

// 下面的三个函数依次走过各个画面，每到一个画面执行一次 visit(sceneKey, screen)，screen 是这个画面的名称。stepper 是 takeOverTime 的返回值

// 从标题画面开始：每个 mode 的标题画面
export async function visitTitles(page, visit) {
  for (const mode of OFFERED_MODES) await visit('title', `title screen, ${mode}`);
}

// 从标题画面开始：mode 的一局的开始、暂停画面、结算画面，以及出现了提示的结算画面。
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
  await visit('over', `result screen with the prompt, ${mode}`);
}

// 从出现了提示的结算画面开始：一局能够有的每一种结束的结算画面
export async function visitEndings(page, stepper, mode, visit) {
  for (const reason of END_REASONS) {
    await startNextRound(page, stepper, mode);
    await page.evaluate((endReason) => window.endRound(endReason), reason);
    await stepToResult(stepper, `a round with the end "${reason}"`);
    await visit('over', `result screen after the end "${reason}", ${mode}`);
    await stepper.step(RESULT_HOLD_STEPS);
  }
}

// 出现了提示的结算画面：玩家按下动作键，下一局开始
export async function startNextRound(page, { waitForScene }, mode) {
  await page.keyboard.press(PLAYER_KEYS[mode][0].act);
  await waitForScene('play');
}

// 一步一步前进，直到这一局的结算画面出现，没有人操作。label 是错误信息里这一局的名称
export const stepToResult = ({ stepUntil }, label = 'a round without input') =>
  stepUntil(`${label}: the result screen shows`, LONGEST_ROUND_SECONDS, () => window.game.scene.isActive('over'));

// bot 的决定要按的方向键
export function directionKeys(keys, { x, y }) {
  const codes = [];
  if (x !== 0) codes.push(x > 0 ? keys.right : keys.left);
  if (y !== 0) codes.push(y > 0 ? keys.down : keys.up);
  return codes;
}

// 用键盘做出 bot 的一个决定，每个键按一次
async function performWithKeys(page, keys, decision) {
  for (const code of directionKeys(keys, decision)) await page.keyboard.press(code);
  if (decision.act) await page.keyboard.press(keys.act);
}

// mode 的一局正在进行：玩家由 bot 操作，直到这一局结束。返回按动作键的次数。
// perform(decision, round) 做出一个决定，没有写的时候使用键盘
export async function playToEnd(page, step, options = {}) {
  const {
    mode = CHECKED_MODE,
    stepsPerDecision = STEPS_PER_DECISION,
    bot = createBot(),
    perform = (decision) => performWithKeys(page, PLAYER_KEYS[mode][0], decision),
  } = options;
  let actCount = 0;
  let roundSteps = 0;
  while (!(await isSceneActive(page, 'over'))) {
    assert.ok(roundSteps <= LONGEST_ROUND_SECONDS * 60, `the result screen shows within ${LONGEST_ROUND_SECONDS} seconds of the game`);
    const round = await readRound(page);
    const decision = bot(round);
    await perform(decision, round);
    if (decision.act) actCount += 1;
    await step(stepsPerDecision);
    roundSteps += stepsPerDecision;
  }
  return actCount;
}
