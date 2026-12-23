// Pitch B：手慢的人、第一次拿袜子的时间、追得更远的 Act。用法：node try-laundry.mjs <seeds>
import { compare } from './common.mjs';
import { playRound, RULE } from './laundry.mjs';

const seeds = Number(process.argv[2]);
const chaser = { catchWithin: 400 };
const plans = {
  chaser,
  chaserWait: 'wait',
  chaserBehind: { ...chaser, lastCycles: 1, margin: 0 },
  chaserLevel8: { ...chaser, lastCycles: 1, margin: 8 },
  chaserFar: { ...chaser, row: 3 },
  chaserLate: { ...chaser, robFrom: 6 },
};
for (const pressChance of [0.6, 0.15]) {
  RULE.pressChance = pressChance;
  for (const [name, plan] of Object.entries(plans)) {
    const result = compare(playRound, plan, chaser, seeds);
    console.log(`press chance ${pressChance} ${name} vs chaser: ${((100 * result.rowWins) / seeds).toFixed(1)} : ${((100 * result.columnWins) / seeds).toFixed(1)} | ${result.rowScore.toFixed(0)} : ${result.columnScore.toFixed(0)} | taken ${result.rowStats.taken.toFixed(1)}, caught ${result.rowStats.caught.toFixed(1)}`);
  }
  let early = 0;
  for (let seed = 1; seed <= seeds; seed += 1) {
    const first = playRound([{}, {}], seed).stats[0].firstTakeOfEither;
    if (first > 0 && first <= 15) early += 1;
  }
  console.log(`press chance ${pressChance}: first snatch by second 15 in ${((100 * early) / seeds).toFixed(1)}% of rounds of two who act`);
}
