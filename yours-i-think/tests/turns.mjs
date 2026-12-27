// 动图录制时代替两个玩家操作的模块：scripts/capture-play.mjs clip <game-folder> <build-folder> <clip.mp4> --player <这个文件>。
// 录制的脚本已经开始了一局，它反复调用 takeTurn，直到录制结束。每一次调用是一次决定，两个玩家都用真实的按键。
// 有影子的玩家追上对手并甩尾巴，对手留在附近，所以影子在十秒里来回跳
import { playChase } from '../src/bots.js';
import { PLAYER_KEYS } from './game.mjs';
import { createKeyHolder, directionKeys } from './play.mjs';

const DECISION_MILLISECONDS = 50;
// 影子换人之后，这么久才再甩一次尾巴，看录像的人来得及看见影子在谁身上
const SHOW_SECONDS = 1.2;

const keyHolders = new WeakMap();

export default async function takeTurn(page, mode) {
  if (!keyHolders.has(page)) keyHolders.set(page, createKeyHolder(page));
  const hold = keyHolders.get(page);
  const round = await page.evaluate(() => (window.game.scene.isActive('play') ? window.game.scene.getScene('play').state : null));
  if (round === null || round.finished) {
    await hold(new Set());
    await page.waitForTimeout(DECISION_MILLISECONDS);
    return;
  }

  const lastSwingAtSeconds = Math.max(...round.players.map(({ swungAtSeconds }) => swungAtSeconds ?? -Infinity));
  const wanted = new Set();
  for (const [index, keys] of PLAYER_KEYS[mode].entries()) {
    const decision = playChase(round, index);
    for (const code of directionKeys(keys, decision)) wanted.add(code);
    if (decision.act && round.elapsedSeconds - lastSwingAtSeconds >= SHOW_SECONDS) await page.keyboard.press(keys.act);
  }
  await hold(wanted);
  await page.waitForTimeout(DECISION_MILLISECONDS);
}
