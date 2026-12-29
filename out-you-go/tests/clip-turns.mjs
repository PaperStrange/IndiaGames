// 为画面的录制操作两个玩家：scripts/capture-play.mjs --player tests/clip-turns.mjs，在一局结束之前反复调用 takeTurn。
// 两个玩家用自己的键玩这个游戏的动词：走到火旁边，按住动作键直到脸变红，松开，把对方扔出墙外，被扔出去的玩家把自己从雪里挖出来。
// 决定由 src/bots.js 的 "Act" 作出，时间是实际的时间。
import { createBots, PLAYER_KEYS } from './game.mjs';
import { createKeyHolder, directionKeys } from './play.mjs';

const TURN_MILLISECONDS = 50;

// 正在进行的一局，形状见 src/rules.js 的 createRoundState；没有正在进行的一局时返回 null
const readState = (page) => page.evaluate(() => (window.game.scene.isActive('play') ? window.game.scene.getScene('play').state : null));

// 每个 page 的 bot 与按住的键。一局开始的时候换成新的 bot，因为 bot 只记得一局
const seats = new WeakMap();

export default async function takeTurn(page, mode) {
  const round = await readState(page);
  let seat = seats.get(page);
  if (seat === undefined || (round !== null && round.elapsedSeconds < seat.elapsedSeconds)) {
    seat = { bots: createBots(), hold: seat?.hold ?? createKeyHolder(page), elapsedSeconds: 0 };
    seats.set(page, seat);
  }
  const wanted = new Set();
  if (round !== null) {
    seat.elapsedSeconds = round.elapsedSeconds;
    for (const [index, keys] of PLAYER_KEYS[mode].entries()) {
      const decision = seat.bots[index](round, index);
      for (const code of directionKeys(keys, decision)) wanted.add(code);
      if (decision.act) wanted.add(keys.act);
    }
  }
  await seat.hold(wanted);
  await page.waitForTimeout(TURN_MILLISECONDS);
}
