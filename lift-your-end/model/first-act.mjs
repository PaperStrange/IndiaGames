// 第一辆车从玻璃下面开过的时间：node lift-your-end/model/first-act.mjs [局数]
import { playRound } from './play.js';

const SEED = 20261229;
const rounds = Number(process.argv[2] ?? 600);
for (const people of ['practised', 'strangers', 'clumsyStrangers']) {
  const seconds = [];
  for (let roundNumber = 0; roundNumber < rounds; roundNumber += 1) {
    let first = Infinity;
    playRound({
      roundName: 'plainStreet',
      plan: 'under',
      people,
      seed: SEED + roundNumber * 7919,
      roundNumber,
      watch(before, after, events) {
        if (events.some((event) => event.type === 'passedUnder')) first = Math.min(first, after.elapsedSeconds);
      },
    });
    seconds.push(first);
  }
  seconds.sort((first, second) => first - second);
  const at = (share) => seconds[Math.floor(share * (rounds - 1))].toFixed(1);
  console.log(`| ${people} | ${at(0.1)} | ${at(0.5)} | ${at(0.9)} |`);
}
