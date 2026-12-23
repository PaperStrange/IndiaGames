// 躲在射程以外推墙的打法，对抗在边界附近推墙的打法。用法：node floor-deep.mjs <seeds> <row> <column,column> [name=value ...]
import { compare } from './common.mjs';
import { playRound, RULE } from './floor.mjs';

const seeds = Number(process.argv[2]);
for (const setting of process.argv.slice(5)) {
  const [name, value] = setting.split('=');
  RULE[name] = JSON.parse(value);
}
const near = { planner: 10, walkCost: 1 };
const far = { planner: 10, walkCost: 1, exposure: 20 };
const dart = { planner: 10, walkCost: 1, exposure: 20, dart: 0.2 };
const plans = {
  act: {},
  near,
  far,
  dart,
  nearWait: { ...near, answerOnly: true },
  farWait: { ...far, answerOnly: true },
  dartWait: { ...dart, answerOnly: true },
  nearBehind: { ...near, last: 15, margin: 0 },
  farBehind: { ...far, last: 15, margin: 0 },
  dartBehind: { ...dart, last: 15, margin: 0 },
  nearBehind30: { ...near, last: 30, margin: 0 },
  dartBehind30: { ...dart, last: 30, margin: 0 },
  never: { ...far, popsOnly: true, last: 0.01, margin: -1000 },
  mash: 'mash',
  still: { still: true, neverAim: true },
  mashPlanned: { ...near, rhythm: 0.1 },
  rhythm15: { ...near, rhythm: 1.5 },
  popsOnly: { ...near, popsOnly: true },
  nearBehind5: { ...near, last: 5, margin: 0 },
  nearLevel40: { ...near, last: 15, margin: 40 },
};
const rowName = process.argv[3];
for (const columnName of process.argv[4].split(',')) {
  const result = compare(playRound, plans[rowName], plans[columnName], seeds);
  console.log(`${process.argv.slice(5).join(' ')} ${rowName} vs ${columnName}: ${((100 * result.rowWins) / seeds).toFixed(1)} : ${((100 * result.columnWins) / seeds).toFixed(1)} | ${result.rowScore.toFixed(0)} : ${result.columnScore.toFixed(0)} | presses ${result.rowStats.presses.toFixed(1)}, pops ${result.rowStats.squashes.toFixed(1)}, no target ${result.rowStats.noTargetSeconds.toFixed(1)}, first pop ${result.rowStats.firstSquash.toFixed(1)}`);
}
