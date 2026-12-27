// 录短片时代替两个玩家按键的 module（见 scripts/capture-play.mjs 的 --player）：两个 "Act" bot 用真实的按键玩，
// 短片里有撕开的洞、被扔出去的玩家与换了颜色的草坪。用法：
//   node scripts/capture-play.mjs clip get-off-my-lawn get-off-my-lawn/dist <clip.mp4> --from 6 --seconds 10 --player get-off-my-lawn/tests/clip-turns.mjs
import { createBots, PLAYER_KEYS, READER_SCRIPT, readRound } from './game.mjs';
import { createKeyHolder, directionKeys } from './play.mjs';

const TURN_MILLISECONDS = 30;

let bots;
let hold;

export default async function takeTurn(page, mode) {
  if (hold === undefined) {
    await page.evaluate(READER_SCRIPT);
    bots = createBots();
    hold = createKeyHolder(page);
  }
  const round = await readRound(page);
  if (round === null) return;
  const decisions = bots.map((bot, index) => bot(round, index));
  await hold(new Set(decisions.flatMap((decision, index) => directionKeys(PLAYER_KEYS[mode][index], decision))));
  for (const [index, { act }] of decisions.entries()) {
    if (act) await page.keyboard.press(PLAYER_KEYS[mode][index].act);
  }
  await page.waitForTimeout(TURN_MILLISECONDS);
}
