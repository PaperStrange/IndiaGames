// 让每两个计划（src/bots.js 的 PLANS）用游戏自己的规则对局，打印每一种局的表：npm run balance
// 用法：node tests/balance.mjs [每一格的局数] [名称 ...]。名称是 ROUNDS 或 SECOND_VERSIONS 的一项，没有写的时候打印全部。
// 每一格是「这一行赢 : 这一列赢」，单位是百分之几，剩下的是平局。每隔一局两个人交换座位。
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { PLANS } from '../src/bots.js';
import { ROUNDS, SECOND_VERSIONS, tuneRound } from '../src/tuning.js';
import { playDuel } from './duel.mjs';

const DEFAULT_ROUNDS = 600;
const EARLY_SECONDS = 10;
const names = Object.keys(PLANS);
const tuningOf = (setting) => (setting in ROUNDS ? tuneRound(setting) : tuneRound('plain', setting));

// first 对 second 玩 rounds 局。返回的数值都是每一局的平均，胜负与 early 是百分比
function measure({ setting, first, second, rounds }) {
  const tuning = tuningOf(setting);
  const plans = [PLANS[first], PLANS[second]];
  const sums = { won: 0, lost: 0, catches: 0, turns: 0, early: 0 };
  for (let round = 0; round < rounds; round += 1) {
    const isSwapped = round % 2 === 1;
    const { result, log } = playDuel(isSwapped ? plans.toReversed() : plans, tuning, round * 7919 + 1);
    if (result.leader !== null) sums[(result.leader === 0) === isSwapped ? 'lost' : 'won'] += 100;
    for (const { catches, turns } of result.players) {
      sums.catches += catches;
      sums.turns += turns;
    }
    if (log.some(({ atSeconds }) => atSeconds <= EARLY_SECONDS)) sums.early += 100;
  }
  return Object.fromEntries(Object.entries(sums).map(([key, sum]) => [key, sum / rounds]));
}

function runWorkers(cells) {
  const threadCount = Math.min(availableParallelism(), cells.length);
  return Promise.all(
    Array.from({ length: threadCount }, (unused, thread) => {
      const own = cells.filter((cell, position) => position % threadCount === thread);
      return new Promise((resolve, reject) => {
        const worker = new Worker(fileURLToPath(import.meta.url), { workerData: own });
        worker.on('error', reject);
        worker.on('message', (measures) => resolve(own.map((cell, position) => ({ ...cell, ...measures[position] }))));
      });
    }),
  ).then((parts) => parts.flat());
}

const show = (won, lost) => `${won.toFixed(0)} : ${lost.toFixed(0)}`;

function printTable(setting, cells) {
  const findCell = (row, column) => {
    const cell = cells.find(({ first, second }) => first === row && second === column);
    if (cell !== undefined) return cell;
    const { won, lost, ...rest } = cells.find(({ first, second }) => first === column && second === row);
    return { ...rest, won: lost, lost: won };
  };
  console.log(`\n### ${setting}\n`);
  console.log(`| Row won : column won | ${names.join(' | ')} | Its best answer |`);
  console.log(`|---|${names.map(() => '---').join('|')}|---|`);
  for (const row of names) {
    const rowCells = names.map((column) => (row === column ? null : { column, ...findCell(row, column) }));
    const { column, won, lost } = rowCells.filter(Boolean).reduce((worst, cell) => (cell.won - cell.lost < worst.won - worst.lost ? cell : worst));
    const answer = lost > won ? `${column}, leads by ${(lost - won).toFixed(0)}` : 'none';
    console.log(`| ${row} | ${rowCells.map((cell) => (cell === null ? 'same' : show(cell.won, cell.lost))).join(' | ')} | ${answer} |`);
  }
  console.log('');
  console.log('| Pair | Catches in a round | Changes of animal in a round | Rounds with a catch or a change by second 10 |');
  console.log('|---|---|---|---|');
  for (const { first, second, catches, turns, early } of cells) {
    if ([first, second].every((name) => PAIRS_TO_DESCRIBE.has(name))) {
      console.log(`| ${first}, ${second} | ${catches.toFixed(1)} | ${turns.toFixed(1)} | ${early.toFixed(0)}% |`);
    }
  }
}

const PAIRS_TO_DESCRIBE = new Set(['turnAndHunt', 'runAndEat', 'makePeace']);

if (isMainThread) {
  const [roundsText, ...chosen] = process.argv.slice(2);
  const rounds = roundsText === undefined ? DEFAULT_ROUNDS : Number(roundsText);
  if (!Number.isInteger(rounds) || rounds <= 0) throw new Error(`"${roundsText}" is no number of rounds`);
  const settings = chosen.length > 0 ? chosen : [...Object.keys(ROUNDS), ...Object.keys(SECOND_VERSIONS)];
  // 一个计划对自己的那一格只在说明一局的样子时有用，它的胜负总是各一半
  const pairs = names.flatMap((first, row) => names.slice(row).map((second) => ({ first, second })));
  const cells = await runWorkers(settings.flatMap((setting) => pairs.map((pair) => ({ setting, rounds, ...pair }))));
  console.log(`${rounds} rounds a cell`);
  for (const setting of settings) printTable(setting, cells.filter((cell) => cell.setting === setting));
} else {
  parentPort.postMessage(workerData.map(measure));
}
