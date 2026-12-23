// Pitch C 的 Q5 表，加上节奏打法。用法：node table-clap.mjs <seeds> [name=value ...]
import { compare } from './common.mjs';
import { playRound, RULE } from './clap.mjs';

const seeds = Number(process.argv[2]);
for (const setting of process.argv.slice(3)) {
  const [name, value] = setting.split('=');
  RULE[name] = JSON.parse(value);
}
const plans = { act: {}, wait: 'wait', behind: 'behind', rhythm06: { rhythm: 0.6 }, rhythm08: { rhythm: 0.8 }, mash: 'mash' };
for (const [rowName, row] of Object.entries(plans)) {
  for (const columnName of ['act', 'wait', 'behind']) {
    const result = compare(playRound, row, plans[columnName], seeds);
    console.log(`${process.argv.slice(3).join(' ')} ${rowName} vs ${columnName}: ${((100 * result.rowWins) / seeds).toFixed(1)} : ${((100 * result.columnWins) / seeds).toFixed(1)} | ${result.rowScore.toFixed(0)} : ${result.columnScore.toFixed(0)} | presses ${result.rowStats.presses.toFixed(1)}, slaps ${result.rowStats.slaps.toFixed(1)}`);
  }
}
