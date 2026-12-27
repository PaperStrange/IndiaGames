// 录短片时代替两个玩家按键的 module（见 scripts/capture-play.mjs 的 --player）。从第 3 秒起的 10 秒里依次出现：
// 取蜜，玩家 1 的盖子响，发光，一次带走八块碎片的 bump。用法：
//   node scripts/capture-play.mjs clip half-of-your-teapot half-of-your-teapot/dist <clip.mp4> --from 3 --seconds 10 --player half-of-your-teapot/tests/clip-turns.mjs
import { createBots, COLLECTING_BOT, PLAYER_KEYS, READER_SCRIPT, readRound } from './game.mjs';
import { createKeyHolder, directionKeys } from './play.mjs';

const TURN_MILLISECONDS = 30;
// 在这之前两个玩家都停在两滴蜜，第三滴蜜与盖子的声音因此出现在短片里
const THIRD_DROP_FROM_SECONDS = 3.5;
const REST = { x: 0, y: 0, act: false };

let bots;
let hold;

// 开始时两个玩家取蜜。之后玩家 1 按 "Act" 玩，玩家 2 继续取蜜；第一次三滴蜜的 bump 撞到之后，两个玩家都按 "Act" 玩
function decide(round, index) {
  const isWaiting = round.elapsedSeconds < THIRD_DROP_FROM_SECONDS;
  if (isWaiting) return round.players[index].drops < 2 ? COLLECTING_BOT(round, index) : REST;
  const isTaught = round.players.some(({ bigBumps }) => bigBumps > 0);
  return isTaught || index === 0 ? bots[index](round, index) : COLLECTING_BOT(round, index);
}

export default async function takeTurn(page, mode) {
  if (hold === undefined) {
    await page.evaluate(READER_SCRIPT);
    bots = createBots();
    hold = createKeyHolder(page);
  }
  const round = await readRound(page);
  if (round === null) return;
  const decisions = PLAYER_KEYS[mode].map((keys, index) => decide(round, index));
  await hold(new Set(decisions.flatMap((decision, index) => directionKeys(PLAYER_KEYS[mode][index], decision))));
  for (const [index, { act }] of decisions.entries()) {
    if (act) await page.keyboard.press(PLAYER_KEYS[mode][index].act);
  }
  await page.waitForTimeout(TURN_MILLISECONDS);
}
