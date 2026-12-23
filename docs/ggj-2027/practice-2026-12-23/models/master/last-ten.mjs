// 两个 Act 对局：最后 10 秒里领先的人是否改变，以及一局是否提前结束。用法：node last-ten.mjs <seeds>
import * as floor from './floor.mjs';
import * as laundry from './laundry.mjs';
import * as clap from './clap.mjs';

const seeds = Number(process.argv[2]);
const report = (name, playRound, plan, other = plan, key = 'tenBefore') => {
  let changed = 0;
  let early = 0;
  for (let seed = 1; seed <= seeds; seed += 1) {
    const result = playRound([plan, other], seed);
    if (result.endedEarly) early += 1;
    const before = result[key];
    if (before && Math.sign(before[0] - before[1]) * Math.sign(result.scores[0] - result.scores[1]) < 0) changed += 1;
  }
  console.log(`${name}: leader changes in the last 10 s in ${((100 * changed) / seeds).toFixed(1)}%, round ends early in ${((100 * early) / seeds).toFixed(1)}%`);
};
const near = { planner: 10, walkCost: 1 };
report('A as written, designer Act', floor.playRound, {});
Object.assign(floor.RULE, { farDepth: 1, noise: 3, returnByText: true });
report('A repaired, near', floor.playRound, near);
report('A repaired, near against a player who never presses', floor.playRound, near, 'never');
const chaser = { catchWithin: 400 };
report('B as written, socks on the line included', laundry.playRound, chaser);
laundry.RULE.hop.distance = 45;
report('B repaired, socks on the line included', laundry.playRound, chaser);
report('B repaired, counted points alone', laundry.playRound, chaser, chaser, 'countedTenBefore');
report('C as written', clap.playRound, {});
