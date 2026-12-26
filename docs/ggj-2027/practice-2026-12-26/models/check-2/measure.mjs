// 用法：node measure.mjs '{规则的值}' '{手的值}'，一次测完 check-2 的整张清单
import { HAND, RULE, playRound } from "./rule.mjs";

Object.assign(RULE, JSON.parse(process.argv[2] ?? "{}"));
Object.assign(HAND, JSON.parse(process.argv[3] ?? "{}"));
console.log(JSON.stringify({ RULE, HAND }));
const ROUNDS = 200;
const percent = (count, whole = ROUNDS) => ((100 * count) / whole).toFixed(1);
const mean = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;

function runCell(row, column, rounds = ROUNDS) {
  const cell = { row: 0, column: 0, draw: 0, results: [], label: `${row.name} / ${column.name}` };
  for (let round = 0; round < rounds; round += 1) {
    const isSwapped = round % 2 === 1;
    const result = playRound(isSwapped ? [column, row] : [row, column], round + 1);
    if (result.winner === null) cell.draw += 1;
    else if ((result.winner === 1) === isSwapped) cell.row += 1;
    else cell.column += 1;
    cell.results.push(result);
  }
  return cell;
}
const allCells = [];
function show(row, column, note = "") {
  const cell = runCell(row, column);
  allCells.push(cell);
  console.log(`${cell.label}: ${percent(cell.row)} to ${percent(cell.column)}, draw ${percent(cell.draw)} ${note}`);
  return cell;
}
const strongest = (cells) => cells.reduce((best, cell) => (cell.row - cell.column > best.row - best.column ? cell : best));

console.log("== Act: four candidates, and the odd plans of G-36");
const candidates = [{ name: "edge-hunt", press: "edge", steer: "hunt" },
  ...["hunt", "careful", "center"].flatMap((steer) => [{ name: `look-${steer}`, press: "look", steer }, { name: `sure-${steer}`, press: "look", steer, isSure: true }])];
const odd = [
  { name: "dive-look", press: "look", steer: "dive" }, { name: "dive-sure", press: "look", steer: "dive", isSure: true },
  ...[2, 3].map((savedDucks) => ({ name: `save-${savedDucks}-look`, press: "look", steer: "hunt", savedDucks })),
];
// 第三个参数给出 Act 的名字时，跳过寻找 Act 的部分
const givenAct = process.argv[4];
let act = [...candidates, ...odd].find((plan) => plan.name === (givenAct ?? "edge-hunt"));
for (let pass = 0; pass < (givenAct ? 0 : 4); pass += 1) {
  const best = [...candidates, ...odd].filter((plan) => plan !== act).map((plan) => ({ plan, cell: show(plan, act) }))
    .reduce((top, next) => (next.cell.row - next.cell.column > top.cell.row - top.cell.column ? next : top));
  if (best.cell.row - best.cell.column < 0.15 * ROUNDS) break;
  act = best.plan;
  console.log(`-- Act is now ${act.name}`);
}
console.log(`== The Act of the tables: ${act.name}`);
const actAct = show(act, act);

console.log("== Wait");
const waits = [];
for (const steer of ["hunt", "center", "careful"]) for (const press of ["never", "answer"]) waits.push({ name: `wait-${press}-${steer}`, press, steer });
const waitCells = waits.map((plan) => ({ plan, cell: show(plan, act) }));
const wait = waitCells.reduce((top, next) => (next.cell.row > top.cell.row || (next.cell.row === top.cell.row && next.cell.column < top.cell.column) ? next : top)).plan;
console.log(`-- Wait is ${wait.name}`);
const behind = { ...act, name: "stay-behind", isBehind: true };
const undo = { name: "undo", press: "answer", steer: act.steer === "dive" ? "hunt" : act.steer, isQuick: true };

console.log("== Table for Q5");
for (const [row, column] of [[act, wait], [act, behind], [wait, wait], [wait, behind], [behind, act], [behind, wait], [behind, behind]]) show(row, column);

const secondsForDuck = RULE.roundSeconds / (mean(actAct.results.map((result) => result.stat.ducksTaken)) / 2);
console.log(`one duck on a roof takes ${secondsForDuck.toFixed(2)} s for one Act`);
const intervals = [["rest", RULE.restSeconds], ["opening", RULE.openingSeconds], ["splash", RULE.splashSeconds], ["glow, and duck rest", RULE.glowSeconds],
  ["one duck", secondsForDuck], ["whole roof", secondsForDuck * RULE.roofDucks]];
if (RULE.creakSeconds > 0) intervals.push(["creak", RULE.creakSeconds]);
if (RULE.emptyRefillSeconds > 0) intervals.push(["refill", RULE.emptyRefillSeconds]);
const clocks = [];
for (const [label, interval] of intervals) {
  const seconds = Number(interval.toFixed(2));
  const plans = [{ name: `clock-a-${seconds}`, press: "clock", interval: seconds, steer: act.steer }, { ...act, name: `clock-b-${seconds}`, beat: seconds }];
  const cells = plans.map((plan) => show(plan, act));
  const changed = cells[1].results.filter((result, round) => JSON.stringify(result) !== JSON.stringify(actAct.results[round])).length;
  const best = strongest(cells);
  const plan = plans[cells.indexOf(best)];
  clocks.push(plan);
  console.log(`-- ${label}, every ${seconds} s: ${plan.name}; b changes ${changed} of ${ROUNDS} rounds`);
  show(plan, wait);
  show(plan, behind);
}

console.log("== N2, Q6, modes");
const firsts = actAct.results.map((result) => result.moments[0] ?? Infinity).sort((a, b) => a - b);
console.log(`N2 within 15 s ${percent(firsts.filter((second) => second <= 15).length)}%, middle first ${firsts[ROUNDS / 2].toFixed(1)} s, ${mean(actAct.results.map((result) => result.moments.length)).toFixed(1)} a round`);
console.log(`scores ${mean(actAct.results.map((result) => Math.max(...result.score))).toFixed(1)} to ${mean(actAct.results.map((result) => Math.min(...result.score))).toFixed(1)}; own-fault splashes ${mean(actAct.results.map((result) => result.stat.selfSplashes)).toFixed(1)}, accidents ${mean(actAct.results.map((result) => result.stat.accidents)).toFixed(1)}`);
for (const mode of ["forward", "reverse", "water"]) console.log(`pulls ${mode}: ${mean(actAct.results.map((result) => result.modePulls[mode])).toFixed(1)}`);
const mash = { name: "mash", press: "clock", interval: 1 / 7.5, steer: "hunt" };
show(mash, act);
for (const cell of [actAct, runCell(mash, mash), runCell(mash, act)]) {
  const worst = cell.results.map((result) => Math.max(...result.idle));
  const longest = cell.results.map((result) => Math.max(...result.longestIdle));
  console.log(`Q6 ${cell.label}: worse player mean ${mean(worst).toFixed(1)} s (${percent(mean(worst), RULE.roundSeconds)}%), highest ${Math.max(...worst).toFixed(1)} s; longest single stretch mean ${mean(longest).toFixed(1)} s, highest ${Math.max(...longest).toFixed(1)} s`);
}

console.log("== E1");
const pool = [act, wait, behind, undo, ...clocks, { name: "nothing", press: "never", steer: "hunt" }];
for (let row = 0; row < pool.length; row += 1) for (let column = row; column < pool.length; column += 1) allCells.push(runCell(pool[row], pool[column], 100));
show(undo, act);
show(act, undo);
console.log(`longest round ${Math.max(...allCells.flatMap((cell) => cell.results.map((result) => result.endSecond))).toFixed(1)} s in ${allCells.length} cells`);

console.log("== E2");
let turned = 0;
let changed = 0;
let level = 0;
for (let seed = 1; seed <= 1000; seed += 1) {
  const full = playRound([act, act], seed);
  if (full.leaderBeforeEnd === null) { level += 1; continue; }
  if (full.winner === full.leaderBeforeEnd) continue;
  changed += 1;
  if (playRound([act, act], seed, { index: 1 - full.leaderBeforeEnd }).winner === full.leaderBeforeEnd) turned += 1;
}
console.log(`lead changed ${changed} of 1000, turned by a press ${turned}, level at ten seconds ${level}`);
