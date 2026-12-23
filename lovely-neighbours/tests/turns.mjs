// scripts/capture-play.mjs 的 --player：两个 bot 用真实的按键玩这一局，画面里有晾袜子、拿走袜子与抓住小偷。
// 用法：node scripts/capture-play.mjs play lovely-neighbours <submission-folder> --player lovely-neighbours/tests/turns.mjs
import { createBots, PLAYER_KEYS } from './game.mjs';
import { createKeyHolder, directionKeys } from './play.mjs';

const TURN_MILLISECONDS = 30;
const SEED = 1;

// 从 page 到 { bots, hold }：按住的键与 bot 的 memory 从一次 takeTurn 留到下一次
const playersOfPage = new WeakMap();

// 一次决定：读取这一刻的 round，按住每个玩家需要的方向键，需要时按一次动作键。
// 最后一个黎明之后放开全部按键
export default async function takeTurn(page, mode) {
  if (!playersOfPage.has(page)) playersOfPage.set(page, { bots: createBots(SEED), hold: createKeyHolder(page) });
  const { bots, hold } = playersOfPage.get(page);
  const round = await page.evaluate(() => window.game.scene.getScene('play').state);
  const keysOfPlayers = PLAYER_KEYS[mode];
  const decisions = round.finished ? [] : bots.map((bot, index) => bot(round, index));
  await hold(new Set(decisions.flatMap((decision, index) => directionKeys(keysOfPlayers[index], decision))));
  for (const [index, { act }] of decisions.entries()) if (act) await page.keyboard.press(keysOfPlayers[index].act);
  await page.waitForTimeout(TURN_MILLISECONDS);
}
