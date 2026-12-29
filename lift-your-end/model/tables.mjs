// 打印机器人的表格：node lift-your-end/model/tables.mjs <plans|solo|second> [每格局数]
import { availableParallelism } from 'node:os';
import { isMainThread, parentPort, Worker } from 'node:worker_threads';
import { playMany } from './play.js';

const SEED = 20261229;
const PAIRS = ['practised', 'strangers', 'clumsyStrangers'];

// 客人在场时可以改动的三个数值，每个数值的第二个版本
export const SECOND_VERSIONS = {
  'targetPanes 3 → 4': { targetPanes: 4 },
  'traffic.car.longGapShare 0.15 → 0.5': { traffic: { car: { longGapShare: 0.5 } } },
  'worker.walkSpeed 270 → 310': { worker: { walkSpeed: 310 } },
};

const SOLO_PLANS = ['dragIdleFile', 'dragIdleSide', 'dragIdleDash', 'dragHolderFile', 'leadFollowerFile', 'leadFollowerSide', 'leadFollowerDash', 'leadRandomFile', 'leadRandomSide'];

function cellsFor(section, rounds) {
  const cell = (roundName, plan, people, secondVersion = {}, label = '') => ({ roundName, plan, people, rounds, seed: SEED, secondVersion, label });
  const across = (roundName, plans, peoples, ...rest) => plans.flatMap((plan) => peoples.map((people) => cell(roundName, plan, people, ...rest)));
  if (section === 'plans') {
    return [
      ...across('plainStreet', ['under', 'sideways', 'underHoldAlways'], PAIRS),
      ...across('plainStreet', ['dash', 'standStill'], ['practised']),
      ...across('rushHour', ['under', 'sideways'], PAIRS),
      ...across('truckStreet', ['under', 'sideways', 'choose', 'underWatch'], PAIRS),
      ...across('plainStreet', ['sidewaysNoLift'], ['practised', 'strangers']),
      ...across('truckStreet', ['sidewaysNoLift'], ['practised', 'strangers']),
    ];
  }
  if (section === 'solo') return [...across('plainStreet', SOLO_PLANS, ['practised']), ...across('truckStreet', ['dragIdleFile', 'leadFollowerSide', 'leadFollowerDash'], ['practised'])];
  if (section === 'second') return Object.entries(SECOND_VERSIONS).flatMap(([label, change]) => across('plainStreet', ['under', 'sideways'], ['practised', 'strangers'], change, label));
  throw new Error(`Unknown section "${section}"`);
}

function printRow(cell, total) {
  const percent = (count) => `${((100 * count) / total.rounds).toFixed(1)}%`;
  const mean = (sum) => (sum / total.rounds).toFixed(2);
  const causes = ['worker', 'low', 'tall', 'slide'].map((cause) => mean(total.causes[cause] ?? 0));
  const winSeconds = total.wins > 0 ? (total.winSeconds / total.wins).toFixed(1) : 'none';
  const together = total.lifts > 0 ? `${((200 * total.together) / total.lifts).toFixed(0)}%` : 'none';
  const cells = [cell.label === '' ? cell.roundName : cell.label, cell.plan, cell.people, percent(total.wins), mean(total.delivered), mean(total.smashed), ...causes, winSeconds, percent(total.resultBySecondTen), percent(total.actBySecondTen), together, total.longestIdleSeconds.toFixed(2)];
  console.log(`| ${cells.join(' | ')} |`);
}

function printSection(section, rounds) {
  const cells = cellsFor(section, rounds);
  const totals = [];
  let nextCell = 0;
  const workers = Array.from({ length: Math.min(availableParallelism(), cells.length) }, () => new Worker(new URL(import.meta.url)));
  const giveCell = (worker) => {
    if (nextCell >= cells.length) {
      worker.postMessage(null);
      return;
    }
    worker.postMessage({ index: nextCell, cell: cells[nextCell] });
    nextCell += 1;
  };
  let done = 0;
  for (const worker of workers) {
    worker.on('message', ({ index, total }) => {
      totals[index] = total;
      done += 1;
      giveCell(worker);
      if (done < cells.length) return;
      console.log(`Command: \`node lift-your-end/model/tables.mjs ${section} ${rounds}\`, seed ${SEED}, ${rounds} rounds a row.\n`);
      console.log('| Round or change | Plan | Pair | Won | Panes delivered | Panes smashed | of it: worker hit | of it: pane low | of it: truck too tall | of it: slid off | Second of the win | Delivered or smashed by second 10 | Same, or a car has passed under | Lifts within 0.25 s | Longest time without influence (s) |');
      console.log('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
      cells.forEach((cell, position) => printRow(cell, totals[position]));
    });
    giveCell(worker);
  }
}

if (isMainThread) {
  printSection(process.argv[2], Number(process.argv[3] ?? 600));
} else {
  parentPort.on('message', (job) => {
    if (job === null) parentPort.close();
    else parentPort.postMessage({ index: job.index, total: playMany(job.cell) });
  });
}
