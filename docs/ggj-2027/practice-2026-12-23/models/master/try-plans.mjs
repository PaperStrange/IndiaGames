// 用设计者没有写的打法去对抗 Act。用法：node try-plans.mjs <floor|clap|laundry> <seeds>
import { compare } from './common.mjs';

const PLANS = {
  floor: {
    act: {},
    'deep, weight 2': { deep: 2 },
    'deep, weight 5': { deep: 5 },
    'deep, weight 5, any full shove': { deep: 5, neverAim: true },
    'deep, weight 20': { deep: 20 },
    'never moves, full shove': { still: true, neverAim: true },
    'pops only': { popsOnly: true },
    'camp at return spot': { camp: 25 },
    'pops ignored in steering': { popWeight: 0 },
    'pops weigh 60': { popWeight: 60 },
    'fear 0': { fear: 0 },
    'fear 3': { fear: 3 },
    'waits for 14 squares': { minCells: 14 },
    'waits for 18 squares': { minCells: 18 },
    'full shove at 1 square': { minCells: 1 },
    'rhythm 0.5 s': { rhythm: 0.5 },
    'rhythm 1.0 s': { rhythm: 1.0 },
    'rhythm 1.5 s': { rhythm: 1.5 },
    'behind, last 5': { last: 5, margin: 0 },
    'behind, last 10': { last: 10, margin: 0 },
    'behind, last 30': { last: 30, margin: 0 },
    'behind, last 45': { last: 45, margin: 0 },
    'level +40, last 15': { last: 15, margin: 40 },
    'level +40, last 30': { last: 30, margin: 40 },
    'behind -40, last 30': { last: 30, margin: -40 },
  },
  clap: {
    act: {},
    'waits for 3': { minNow: 3 },
    'waits for 6': { minNow: 6 },
    'waits for 10': { minNow: 10 },
    'aims with the full lane': { fullLane: true },
    'full lane, waits for 6': { fullLane: true, minNow: 6 },
    'full lane, waits for 10': { fullLane: true, minNow: 10 },
    'fear 0': { fear: 0 },
    'fear 12': { fear: 12 },
    'fear 12, waits for 6': { fear: 12, minNow: 6 },
    'hides 5': { hide: 5 },
    'hides 20': { hide: 20 },
    'never moves': { still: true },
    'never moves, waits for 6': { still: true, minNow: 6 },
    'rhythm 0.3 s': { rhythm: 0.3 },
    'rhythm 0.5 s': { rhythm: 0.5 },
    'rhythm 0.75 s': { rhythm: 0.75 },
    'rhythm 1.0 s': { rhythm: 1.0 },
    'rhythm 1.5 s': { rhythm: 1.5 },
    'behind, last 5': { last: 5, margin: 0 },
    'behind, last 30': { last: 30, margin: 0 },
    'behind, last 45': { last: 45, margin: 0 },
    'level +10, last 15': { last: 15, margin: 10 },
    'level +10, last 30': { last: 30, margin: 10 },
  },
  laundry: {
    act: {},
    'middle strip only': { row: 2 },
    'far strip only': { row: 3 },
    'robs from 9 s left': { robFrom: 9 },
    'robs from 6 s left': { robFrom: 6 },
    'robs from 4 s left': { robFrom: 4 },
    'carries 1': { armsWanted: 1 },
    'carries 2': { armsWanted: 2 },
    'never chases': { catchWithin: 0 },
    'chases within 120': { catchWithin: 120 },
    'chases within 400': { catchWithin: 400 },
    'guards the last 6 s': { guardAfter: 6 },
    'behind, last 1': { lastCycles: 1, margin: 0 },
    'behind, last 2': { lastCycles: 2, margin: 0 },
    'behind, last 3': { lastCycles: 3, margin: 0 },
    'level +8, last 2': { lastCycles: 2, margin: 8 },
  },
};

const [game, seeds] = [process.argv[2], Number(process.argv[3])];
const { playRound, RULE } = await import(`./${game}.mjs`);
for (const setting of process.argv.slice(4)) {
  const [name, value] = setting.split('=');
  RULE[name] = JSON.parse(value);
}
for (const [name, plan] of Object.entries(PLANS[game])) {
  const result = compare(playRound, plan, {}, seeds);
  const stats = Object.entries(result.rowStats).map(([key, value]) => `${key} ${value.toFixed(1)}`).join(', ');
  console.log(`${name}: ${((100 * result.rowWins) / seeds).toFixed(1)} : ${((100 * result.columnWins) / seeds).toFixed(1)} | ${result.rowScore.toFixed(0)} : ${result.columnScore.toFixed(0)} | ${stats}`);
}
