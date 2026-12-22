// 用真实的按键玩游戏，由三个浏览器检查 quick.mjs、browser.mjs 与 session-browser.mjs 共同使用。
import assert from 'node:assert/strict';
import { OFFERED_MODES } from '../src/modes.js';
import { TUNING } from '../src/tuning.js';
import { BOTS, PLAYER_KEYS, readRound } from './game.mjs';

export const [CHECKED_MODE] = OFFERED_MODES;
export const CHECKED_KEYS = PLAYER_KEYS[CHECKED_MODE];

// bot 每 3 步（50 毫秒的游戏时间）决定一次操作
const STEPS_PER_DECISION = 3;
// 从一局开始到结算画面出现，最多经过这么多秒：一局的时间，加上结束之后停顿的时间
const END_PAUSE_SECONDS = 2;
export const LONGEST_ROUND_SECONDS = TUNING.roundSeconds + END_PAUSE_SECONDS;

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

// 标题画面：每个玩家按下自己的动作键，全部按下之后一局才开始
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

// 每个玩家由 bots 里自己的 bot 操作，直到这一局结束。返回每个玩家按动作键的次数
export async function playToEnd(page, step, bots = BOTS) {
  const acts = CHECKED_KEYS.map(() => 0);
  let roundSteps = 0;
  while (!(await isSceneActive(page, 'over'))) {
    assert.ok(roundSteps <= LONGEST_ROUND_SECONDS * 60, 'the round ends within its time');
    const round = await readRound(page);
    for (const [index, keys] of CHECKED_KEYS.entries()) {
      if (!bots[index](round, index).act) continue;
      await page.keyboard.press(keys.act);
      acts[index] += 1;
    }
    await step(STEPS_PER_DECISION);
    roundSteps += STEPS_PER_DECISION;
  }
  return acts;
}
