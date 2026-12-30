// 卡车街的两组数值并排：node lift-your-end/model/truck-street.mjs [每格局数] [JSON 数值]
// before 是 0.1.0 的数值，after 是 0.2.1 的数值。两组都来自 truck-values.mjs，所以 src/tuning.js 改动前后，这条命令得到同样的表格。
// 第二个参数是另一组数值，用 mergeValues 放进 after，例如 '{"vehicles":{"truck":{"speed":380}}}'
import { availableParallelism } from 'node:os';
import { isMainThread, parentPort, Worker } from 'node:worker_threads';
import { mergeValues, ROUNDS } from '../src/tuning.js';
import { playMany } from './play.js';
import { AFTER, BEFORE } from './truck-values.mjs';

const SEED = 20261229;
const PAIRS = ['practised', 'strangers', 'clumsyStrangers'];
const PLANS = ['choose', 'underWatch', 'under', 'sideways', 'withPartner'];
// 一个人带着整局走，另一个人不帮忙
const SOLO_PLANS = ['dragIdleFile', 'dragIdleSide', 'dragIdleDash', 'dragHolderFile', 'leadFollowerFile', 'leadFollowerSide', 'leadFollowerDash', 'leadRandomFile', 'leadRandomSide'];

function readCells(rounds, changes) {
  const versions = { before: BEFORE, after: mergeValues(AFTER, changes) };
  const rows = [
    ...PLANS.flatMap((plan) => PAIRS.map((people) => ({ plan, people, secondVersion: [], panesGiven: 0 }))),
    ...['chooseNoLift', 'underHoldAlways'].flatMap((plan) => ['practised', 'strangers'].map((people) => ({ plan, people, secondVersion: [], panesGiven: 0 }))),
    ...SOLO_PLANS.map((plan) => ({ plan, people: 'practised', secondVersion: [], panesGiven: 0 })),
    ...['strangers', 'clumsyStrangers'].map((people) => ({ plan: 'choose', people, secondVersion: [], panesGiven: 1 })),
    ...['onePaneMore', 'heavierGlass'].flatMap((name) => ['practised', 'strangers'].map((people) => ({ plan: 'choose', people, secondVersion: [name], panesGiven: 0 }))),
  ];
  return rows.flatMap((row) => Object.values(versions).map((values) => ({ ...row, values, rounds })));
}

function playCell({ values, ...cell }) {
  ROUNDS.truckStreet = values;
  return playMany({ ...cell, roundName: 'truckStreet', seed: SEED });
}

function printTable(cells, totals, rounds, changes) {
  const share = (total) => `${((100 * total.wins) / total.rounds).toFixed(1)}%`;
  const mean = (total, count) => ((count ?? 0) / total.rounds).toFixed(2);
  console.log(`Command: \`node lift-your-end/model/truck-street.mjs ${rounds}\`, seed ${SEED}, ${rounds} rounds a row. Trial values on top: ${JSON.stringify(changes)}.\n`);
  console.log('| Plan | Pair | Won, 0.1.0 | Won, 0.2.1 | Panes delivered, 0.1.0 | Panes delivered, 0.2.1 | Panes smashed, 0.1.0 | Panes smashed, 0.2.1 | Truck met the glass, 0.1.0 | Truck met the glass, 0.2.1 |');
  console.log('|---|---|---|---|---|---|---|---|---|---|');
  for (let index = 0; index < cells.length; index += 2) {
    const [before, after] = [totals[index], totals[index + 1]];
    const { plan, secondVersion, panesGiven } = cells[index];
    const row = [[plan, ...secondVersion, ...(panesGiven > 0 ? [`${panesGiven} pane given`] : [])].join(', '),cells[index].people, share(before), share(after)];
    for (const read of [(total) => total.delivered, (total) => total.smashed, (total) => total.causes.tall]) row.push(mean(before, read(before)), mean(after, read(after)));
    console.log(`| ${row.join(' | ')} |`);
  }
}

if (isMainThread) {
  const rounds = Number(process.argv[2] ?? 600);
  const changes = JSON.parse(process.argv[3] ?? '{}');
  const cells = readCells(rounds, changes);
  const totals = [];
  let nextCell = 0;
  let done = 0;
  for (let count = 0; count < Math.min(availableParallelism(), cells.length); count += 1) {
    const worker = new Worker(new URL(import.meta.url));
    const giveCell = () => {
      worker.postMessage(nextCell < cells.length ? { index: nextCell, cell: cells[nextCell] } : null);
      nextCell += 1;
    };
    worker.on('message', ({ index, total }) => {
      totals[index] = total;
      done += 1;
      giveCell();
      if (done === cells.length) printTable(cells, totals, rounds, changes);
    });
    giveCell();
  }
} else {
  parentPort.on('message', (job) => {
    if (job === null) parentPort.close();
    else parentPort.postMessage({ index: job.index, total: playCell(job.cell) });
  });
}
