// bot 用真实的按键玩许多局（先运行 npm run build），时间由检查推进。
// 通过说明：不论玩家做什么，一局都在它的时间里结束。
// 两个玩家时，它还为每一局写出两个玩家之间的第一件事发生的秒数、领先者最后一次改变的秒数与原因，
// 以及最后 LAST_SECONDS 秒里领先者改变过的局数。这些数字没有下限：它们说明规则让 bot 做到了什么，一局是否紧张由人来说。
// 用法：node tests/rounds-browser.mjs [seed ...]，没有写 seed 时用 1。每一组 bot 用每个 seed 玩一局。
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { TUNING } from '../src/tuning.js';
import { isActBetweenPlayers, nameGain, OTHER_PAIRS, PLAYING_PAIRS, readResult, ROUND_BOTS } from './game.mjs';
import { openStepped, watch } from './page.mjs';
import { builtFileUrl, CHECKED_KEYS, CHECKED_MODE, isSceneActive, playUntil, startRound } from './play.mjs';
import { findFirstAct, findLeadChanges } from './round-measures.mjs';

const LAST_SECONDS = 10;
// 一局的时间用完之后，结算画面在这段时间里出现
const CLOSING_SECONDS = 2;

const seeds = process.argv.length > 2 ? process.argv.slice(2) : ['1'];
const seconds = (value) => `${value.toFixed(1)} s`;

// 只有一个玩家时，一组 bot 里只有第一个有用，所以不同的组合会变成同一个
const chooseBots = (pairs) => [...new Set(pairs.map((names) => names.slice(0, CHECKED_KEYS.length).join(' and ')))];

// 玩一局，返回这一局的全部时刻、它的 result 与从开始到结算画面出现的秒数
async function playRound(context, botNames, seed) {
  const page = await context.newPage();
  await watch(page, `${botNames}, seed ${seed}`);
  const stepper = await openStepped(page, builtFileUrl('dist', { lang: 'en', seed }));
  await startRound(page, stepper);
  const moments = [];
  const { steps } = await playUntil(page, stepper.step, {
    label: `${botNames}, seed ${seed}: the round ends`,
    isDone: () => isSceneActive(page, 'over'),
    seconds: TUNING.roundSeconds + CLOSING_SECONDS,
    bots: botNames.split(' and ').map((name) => ROUND_BOTS[name]),
    observe: (round) => moments.push(round),
  });
  const { reason } = await readResult(page);
  await page.close();
  return { moments, reason, length: steps / 60 };
}

const browser = await chromium.launch();
try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const lengths = [];
  const early = [];
  const play = async (botNames, seed) => {
    const round = await playRound(context, botNames, seed);
    lengths.push(round.length);
    if (round.reason !== 'timeUp') early.push(`${botNames} with seed ${seed} after ${seconds(round.length)}`);
    return round;
  };

  const measured = [];
  for (const botNames of chooseBots(PLAYING_PAIRS)) {
    for (const seed of seeds) {
      const { moments, reason, length } = await play(botNames, seed);
      if (CHECKED_KEYS.length < 2) continue;
      const firstAct = findFirstAct(moments, isActBetweenPlayers);
      const last = findLeadChanges(moments).at(-1);
      const actWords = firstAct === null ? 'no act between the players' : `first act between the players after ${seconds(firstAct)}`;
      const leadWords =
        last === undefined ? 'no change of the lead' : `last change of the lead with ${seconds(last.secondsLeft)} left through ${nameGain(last.before, last.now, last.leader)}`;
      const scores = moments.at(-1).players.map(({ score }) => score).join(' to ');
      measured.push({ firstAct, isLate: last !== undefined && last.secondsLeft <= LAST_SECONDS });
      console.log(`     ${botNames}, seed ${seed}: ${actWords}, ${leadWords}, ${scores} (${reason}, ${seconds(length)})`);
    }
  }
  for (const botNames of chooseBots(OTHER_PAIRS)) for (const seed of seeds) await play(botNames, seed);

  assert.ok(Math.max(...lengths) <= TUNING.roundSeconds + CLOSING_SECONDS);
  console.log(`ok   ${lengths.length} rounds with ${CHECKED_MODE} end within their ${TUNING.roundSeconds} s, the longest shows its result after ${seconds(Math.max(...lengths))}`);
  if (early.length > 0) console.log(`     ${early.length} of them end before the clock because no player is left: ${early.join('; ')}`);
  if (measured.length > 0) {
    const countOf = (condition) => `${measured.filter(condition).length} of ${measured.length} rounds of two playing bots`;
    console.log(`     an act between the players happens in ${countOf(({ firstAct }) => firstAct !== null)}`);
    console.log(`     the lead changes in the last ${LAST_SECONDS} s in ${countOf(({ isLate }) => isLate)}`);
  }
  console.log('\nround checks passed: no page errors, console errors or failed requests along the way');
} finally {
  await browser.close();
}
