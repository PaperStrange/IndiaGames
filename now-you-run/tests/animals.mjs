// 让计划用游戏自己的规则对局，打印每种动物被抓的次数与抓到的次数：npm run balance:animals
// 用法：node tests/animals.mjs [每一对计划的局数] [名称 ...]。名称是 ROUNDS 或 SECOND_VERSIONS 的一项，没有写的时候只打印 plain。
// 一次追赶从一对动物（追的与跑的）出现开始，到有人被抓到、有人换了动物或者时间用完为止。
import { PLANS } from '../src/bots.js';
import { ANIMALS, hunterIndex, isMoving, PREY } from '../src/rules.js';
import { ROUNDS, tuneRound } from '../src/tuning.js';
import { playDuel } from './duel.mjs';

const DEFAULT_ROUNDS = 600;
// 互相克制的三个计划，每两个之间（包括与自己）各玩同样的局数
const CIRCLE_PLANS = ['turnAndHunt', 'runAndEat', 'guardThePad'];
const tuningOf = (setting) => (setting in ROUNDS ? tuneRound(setting) : tuneRound('plain', setting));

const createCounts = () => Object.fromEntries(ANIMALS.map((animal) => [animal, { chases: 0, caught: 0, seconds: 0 }]));

// 按照被追的动物，数出一组计划的全部追赶。counts[prey] 是 { chases, caught, seconds }
export function countChases(tuning, roundsPerPair) {
  const counts = createCounts();
  CIRCLE_PLANS.forEach((first, row) => {
    for (const second of CIRCLE_PLANS.slice(row)) {
      for (let number = 0; number < roundsPerPair; number += 1) {
        const plans = number % 2 === 0 ? [PLANS[first], PLANS[second]] : [PLANS[second], PLANS[first]];
        // chase 是正在进行的一次追赶：追的玩家与被追的动物，没有的时候是 null
        let chase = null;
        playDuel(plans, tuning, number * 7919 + 1, null, ({ round, events, seconds }) => {
          const isCaught = events.some(({ id }) => id === 'catch');
          const hunter = hunterIndex(round);
          if (hunter === null || (!isMoving(round) && !isCaught)) {
            chase = null;
            return;
          }
          const prey = round.players[1 - hunter].animal;
          if (chase === null || chase.prey !== prey || chase.hunter !== hunter) {
            chase = { prey, hunter };
            counts[prey].chases += 1;
          }
          counts[prey].seconds += seconds;
          if (isCaught) counts[prey].caught += 1;
        });
      }
    }
  });
  return counts;
}

const HUNTER_OF_PREY = Object.fromEntries(Object.entries(PREY).map(([hunter, prey]) => [prey, hunter]));

function printCounts(setting, rounds) {
  const counts = countChases(tuningOf(setting), rounds);
  const share = ({ caught, chases }) => (100 * caught) / chases;
  console.log(`\n### ${setting}\n`);
  console.log('| Animal | Times hunted | Caught, of 100 times hunted | Catches, of 100 hunts of its own | Seconds of flight for one catch |');
  console.log('|---|---|---|---|---|');
  for (const animal of ANIMALS) {
    const own = counts[animal];
    console.log(`| ${animal} | ${own.chases} | ${share(own).toFixed(0)} | ${share(counts[PREY[animal]]).toFixed(0)} | ${(own.seconds / own.caught).toFixed(1)} |`);
  }
  const shares = ANIMALS.map((animal) => share(counts[animal]));
  const seconds = ANIMALS.map((animal) => counts[animal].seconds / counts[animal].caught);
  console.log(`\nWidest gap: ${(Math.max(...shares) - Math.min(...shares)).toFixed(0)} catches of 100, ${(Math.max(...seconds) / Math.min(...seconds)).toFixed(2)} times the seconds. The hunter of each: ${ANIMALS.map((animal) => `${animal} by ${HUNTER_OF_PREY[animal]}`).join(', ')}.`);
}

if (process.argv[1] === import.meta.filename) {
  const [roundsText, ...chosen] = process.argv.slice(2);
  const rounds = roundsText === undefined ? DEFAULT_ROUNDS : Number(roundsText);
  if (!Number.isInteger(rounds) || rounds <= 0) throw new Error(`"${roundsText}" is no number of rounds`);
  console.log(`${rounds} rounds for each of the six pairs of ${CIRCLE_PLANS.join(', ')}`);
  for (const setting of chosen.length > 0 ? chosen : ['plain']) printCounts(setting, rounds);
}
