// Pitch C 的节奏按键：只按固定间隔按键，走法和 Act 相同。用法：node try-clap.mjs <seeds> [name=value ...]
import { compare } from './common.mjs';
import { playRound, RULE } from './clap.mjs';

const seeds = Number(process.argv[2]);
for (const setting of process.argv.slice(3)) {
  const [name, value] = setting.split('=');
  RULE[name] = JSON.parse(value);
}
const show = (rowName, row, columnName, column) => {
  const result = compare(playRound, row, column, seeds);
  console.log(`${process.argv.slice(3).join(' ')} ${rowName} vs ${columnName}: ${((100 * result.rowWins) / seeds).toFixed(1)} : ${((100 * result.columnWins) / seeds).toFixed(1)} | ${result.rowScore.toFixed(0)} : ${result.columnScore.toFixed(0)} | presses ${result.rowStats.presses.toFixed(1)}, slaps ${result.rowStats.slaps.toFixed(1)}, flies ${result.rowStats.flies.toFixed(1)}`);
};
const careful = { fear: 12, minNow: 3 };
for (const rhythm of [0.5, 0.6, 0.7, 0.8, 0.9, 1.0]) {
  show(`rhythm ${rhythm}`, { rhythm }, 'act', {});
  show(`rhythm ${rhythm}, fear 12`, { rhythm, fear: 12 }, 'careful', careful);
}
show('careful', careful, 'act', {});
show('careful', careful, 'careful', careful);
show('careful answers', { ...careful, last: 0.01, margin: -1000 }, 'careful', careful);
show('careful behind 15', { ...careful, last: 15, margin: 0 }, 'careful', careful);
