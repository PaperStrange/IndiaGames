// Pitch C：两个 Act 对局，最后 10 秒里领先的人是否改变。用法：node last-ten-clap.mjs <seeds>
import { playRound } from './clap.mjs';

const seeds = Number(process.argv[2]);
let changed = 0;
for (let seed = 1; seed <= seeds; seed += 1) {
  const { tenBefore, scores } = playRound([{}, {}], seed);
  if (Math.sign(tenBefore[0] - tenBefore[1]) * Math.sign(scores[0] - scores[1]) < 0) changed += 1;
}
console.log(`C as written: leader changes in the last 10 s in ${((100 * changed) / seeds).toFixed(1)}%`);
