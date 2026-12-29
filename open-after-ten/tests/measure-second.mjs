// 量出 SECOND_VERSION 的每一个数换过之后的一个星期，由人启动：node tests/measure-second.mjs [夜数] [星期数]
import { NIGHTS } from '../src/nights.js';
import { SECOND_VERSION, TUNING } from '../src/tuning.js';
import { averageIncome, averageWeek, PLANS } from './week-model.mjs';

const nightCount = Number(process.argv[2] ?? 100);
const weekCount = Number(process.argv[3] ?? 60);
const HAND_IDS = ['practised', 'newcomer'];
const [BEST_PLAN, ...OTHER_PLANS] = Object.keys(PLANS);

console.log('| Number changed | Hand | Best plan, coins (open) | Best other plan | Nights 2 to 6 with the sign of the news 15% ahead |\n|---|---|---|---|---|');
for (const { id, change } of [{ id: 'none', change: () => {} }, ...SECOND_VERSION]) {
  const tuning = structuredClone(TUNING);
  change(tuning);
  for (const hand of HAND_IDS) {
    const { coins, openShare } = averageWeek({ plan: BEST_PLAN, hand, tuning }, weekCount);
    const others = OTHER_PLANS.map((plan) => ({ plan, coins: averageWeek({ plan, hand, tuning }, weekCount).coins }));
    const second = others.reduce((best, other) => (other.coins > best.coins ? other : best));
    const clearNights = NIGHTS.slice(1, 6).filter(({ id: nightId, better }) => {
      const [lead, rest] = [better, better === 'wild' ? 'sealed' : 'wild'].map((sign) => averageIncome({ hand, nightId, sign, tuning }, nightCount));
      return lead >= rest * 1.15;
    });
    console.log(`| ${id} | ${hand} | ${coins.toFixed(0)} (${Math.round(openShare * 100)}%) | ${second.plan}: ${second.coins.toFixed(0)} | ${clearNights.length} of 5 |`);
  }
}
