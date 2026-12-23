// 用真实的按键玩游戏，由各个浏览器检查共同使用。
import assert from 'node:assert/strict';
import { MODE_PLAYER_COUNTS, OFFERED_MODES } from '../src/modes.js';
import { TUNING } from '../src/tuning.js';
import { ACT_COOLDOWN_SECONDS, BOTS, LONGEST_ROUND_SECONDS, OPENING_SECONDS, PLAYER_KEYS, readRound } from './game.mjs';

// 提供两个玩家的 mode 时检查它，否则检查提供的那一个
export const CHECKED_MODE = OFFERED_MODES.toSorted((first, second) => MODE_PLAYER_COUNTS[second] - MODE_PLAYER_COUNTS[first])[0];
export const CHECKED_KEYS = PLAYER_KEYS[CHECKED_MODE];

// bot 每 3 步（50 毫秒的游戏时间）决定一次操作
const STEPS_PER_DECISION = 3;

// build 出来的 index.html 的 file:// 地址，与双击它时浏览器打开的地址相同。folder 是 'dist' 或 'dist-session'
export function builtFileUrl(folder, parameters) {
  const url = new URL(`../${folder}/index.html`, import.meta.url);
  url.search = new URLSearchParams(parameters).toString();
  return url.href;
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

// 标题画面：选择 CHECKED_MODE。只提供一种 mode 时没有选择
export async function chooseCheckedMode(page) {
  if (OFFERED_MODES.length > 1) await page.keyboard.press(`Digit${OFFERED_MODES.indexOf(CHECKED_MODE) + 1}`);
}

// 标题画面：选择 CHECKED_MODE，每个玩家按下自己的动作键，全部按下之后一局才开始
export async function startRound(page, { step, waitForScene }) {
  await chooseCheckedMode(page);
  for (const [index, keys] of CHECKED_KEYS.entries()) {
    if (index > 0) {
      await step(30);
      assert.ok(await isSceneActive(page, 'title'), `the title screen stays until player ${index + 1} presses`);
    }
    await page.keyboard.press(keys.act);
  }
  await waitForScene('play');
}

// 依次打开每一个画面，每到一个画面执行一次 visit(sceneKey, screen)，screen 是这个画面的名称：每个 mode 的标题画面、
// 玩家 1 已经准备好的标题画面、一局的开始、暂停画面、结算画面，以及出现了提示的结算画面。
// playRound() 在暂停之后执行，它结束的时候结算画面已经出现。stepper 是 takeOverTime 的返回值
const RESULT_HOLD_STEPS = Math.ceil((TUNING.input.resultHoldSeconds + 0.1) * 60);
export async function visitScreens(page, stepper, visit, playRound) {
  const { step, waitForScene } = stepper;
  for (const [index, mode] of OFFERED_MODES.entries()) {
    if (OFFERED_MODES.length > 1) await page.keyboard.press(`Digit${index + 1}`);
    await visit('title', `title screen, ${mode}`);
    if (MODE_PLAYER_COUNTS[mode] === 1) continue;
    await page.keyboard.press(PLAYER_KEYS[mode][0].act);
    await visit('title', `title screen, ${mode}, player 1 ready`);
  }
  await startRound(page, stepper);
  await step(6);
  await visit('play', 'start of a round');
  await page.keyboard.press('KeyP');
  await waitForScene('pause');
  await visit('pause', 'pause screen');
  await page.keyboard.press('KeyP');
  await waitForScene('play');
  await playRound();
  await visit('over', 'result screen');
  await step(RESULT_HOLD_STEPS);
  await visit('over', 'result screen with the prompt');
}

// 一步一步前进，直到每个玩家的动作键都有作用：一局刚刚开始的那段时间与每个玩家的冷却时间都已经过去。每个玩家都还在场上
const LONGEST_ACT_WAIT_SECONDS = Math.max(OPENING_SECONDS, ACT_COOLDOWN_SECONDS);
export const stepUntilAllCanAct = ({ stepUntil }) =>
  stepUntil('every player can act', Math.ceil(LONGEST_ACT_WAIT_SECONDS + 0.1), () => window.describeRound().players.every(({ canAct }) => canAct));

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

// 每个玩家由 bots 里自己的 bot 用按键操作，直到 isDone() 返回 true，最多 seconds 秒的游戏时间。
// 每次决定之前执行 observe(round)，round 是这一刻的 describeRound。
// 返回 { acts, steps }：每个玩家按动作键的次数，以及推进了多少步
export async function playUntil(page, step, { label, isDone, seconds, bots = BOTS, observe = () => {} }) {
  const hold = createKeyHolder(page);
  const acts = CHECKED_KEYS.map(() => 0);
  let steps = 0;
  while (!(await isDone())) {
    assert.ok(steps <= seconds * 60, `${label} within ${seconds} seconds of the game`);
    const round = await readRound(page);
    observe(round);
    const wanted = new Set();
    for (const [index, keys] of CHECKED_KEYS.entries()) {
      const decision = bots[index](round, index);
      for (const code of directionKeys(keys, decision)) wanted.add(code);
      if (decision.act) {
        await page.keyboard.press(keys.act);
        acts[index] += 1;
      }
    }
    await hold(wanted);
    await step(STEPS_PER_DECISION);
    steps += STEPS_PER_DECISION;
  }
  await hold(new Set());
  return { acts, steps };
}

// 直到这一局结束。返回每个玩家按动作键的次数
export async function playToEnd(page, step) {
  const isDone = () => isSceneActive(page, 'over');
  const { acts } = await playUntil(page, step, { label: 'the result screen shows', isDone, seconds: LONGEST_ROUND_SECONDS });
  return acts;
}
