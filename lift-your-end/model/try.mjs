// 快速试数：node lift-your-end/model/try.mjs <局数> <none 或 SECOND_VERSION 的名字,名字> [局名,局名]
import { ROUND_ORDER } from '../src/tuning.js';
import { PLANS, playMany } from './play.js';

const rounds = Number(process.argv[2]);
const secondVersion = process.argv[3] === 'none' ? [] : process.argv[3].split(',');
const roundNames = process.argv[4] === undefined ? ROUND_ORDER : process.argv[4].split(',');
for (const roundName of roundNames) {
  for (const people of ['practised', 'strangers']) {
    for (const plan of Object.keys(PLANS)) {
      const total = playMany({ roundName, plan, people, rounds, seed: 20261229, secondVersion });
      const causes = Object.entries(total.causes).map(([cause, count]) => `${cause} ${(count / rounds).toFixed(1)}`).join(', ');
      console.log(`${roundName} ${people} ${plan}: win ${((100 * total.wins) / rounds).toFixed(0)}% panes ${(total.delivered / rounds).toFixed(1)} smashed ${(total.smashed / rounds).toFixed(1)} (${causes}) by10 ${((100 * total.resultBySecondTen) / rounds).toFixed(0)}%`);
    }
  }
}
