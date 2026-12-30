// 写出 week-model.mjs 的完整表格，由人启动：node tests/measure-week.mjs [天数] [星期数] [build 或者 SECOND_VERSION 里的 id]
import { DAYS } from '../src/days.js';
import { SECOND_VERSION, TUNING } from '../src/tuning.js';
import { averageFull, averageWay, averageWeek, bestBlind, WEEK_PLANS } from './week-model.mjs';

const dayCount = Number(process.argv[2] ?? 300);
const weekCount = Number(process.argv[3] ?? 200);
const HAND_IDS = ['practised', 'newcomer'];
const percent = (share) => `${Math.round(share * 100)}%`;
const whole = (number) => number.toFixed(0);

function printDays(tuning) {
  console.log(`| Day, ${dayCount} days a cell | Practised, quick / full | Roofs a day | Newcomer, quick / full | Roofs a day | Best plan with closed eyes | Keepsake found on a full day, practised / newcomer |`);
  console.log('|---|---|---|---|---|---|---|');
  DAYS.forEach(({ id }, index) => {
    const results = HAND_IDS.map((hand) => ({ quick: averageWay(index + 1, hand, 'quick', dayCount, tuning), full: averageFull(index + 1, hand, dayCount, tuning) }));
    const cells = results.flatMap(({ quick, full }) => [`${whole(quick.earned)} / ${whole(full.earned)}`, `${quick.roofCount.toFixed(1)} / ${full.roofCount.toFixed(1)}`]);
    const blind = bestBlind(index + 1, dayCount, tuning);
    const { beatSeconds, target, looksOnce } = blind.plan;
    const found = results.map(({ full }) => percent(full.keepsakeShare)).join(' / ');
    console.log(`| ${index + 1} ${id} | ${cells.join(' | ')} | ${whole(blind.earned)} (beat ${beatSeconds}, ${target} bricks${looksOnce ? ', one look' : ''}) | ${found} |`);
  });
}

function printWeeks(tuning) {
  console.log(`\n| The week, ${weekCount} weeks a cell | Practised, house (weeks finished, keepsakes) | Newcomer |\n|---|---|---|`);
  for (const plan of Object.keys(WEEK_PLANS)) {
    const cells = HAND_IDS.map((hand) => {
      const { house, wholeShare, keepsakeCount } = averageWeek({ plan, hand }, weekCount, tuning);
      return `${whole(house)} (${percent(wholeShare)}, ${keepsakeCount.toFixed(1)})`;
    });
    console.log(`| ${plan} | ${cells.join(' | ')} |`);
  }
}

// 换掉 path 指向的一个数，其余的不变
function changeTuning(tuning, [name, ...rest], value) {
  return { ...tuning, [name]: rest.length === 0 ? value : changeTuning(tuning[name], rest, value) };
}

// 一次写出一个版本，所以几个版本能够同时计算
const versionId = process.argv[4] ?? 'build';
if (versionId === 'build') {
  console.log('## The build\n');
  printDays(TUNING);
  printWeeks(TUNING);
} else {
  const { id, path, value } = SECOND_VERSION.find((version) => version.id === versionId);
  console.log(`## Second version: ${id}, ${path.join('.')} = ${JSON.stringify(value)}\n`);
  const tuning = changeTuning(TUNING, path, value);
  printDays(tuning);
  printWeeks(tuning);
}
