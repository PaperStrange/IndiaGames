// 打印全部的表。用法：node model/tables.mjs [每一格的局数] [设置的名称 ...]
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { BEGINNER, BEGINNER_BUTLER, BEGINNER_CAT, BUTLER_PLANS, CAT_PLANS, COMPETENT, createComputer } from './bots.mjs';
import { createRoundState, isTouchable, step, STEP_SECONDS, TUNING } from './rules.mjs';
import { SETTINGS } from './settings.mjs';

const EARLY_SECONDS = 10;
const LATE_SECONDS = 10;
const MAIN_CATS = ['strikeFar', 'rockAll', 'baitThenStrike'];
const MAIN_BUTLERS = ['followCat', 'tidyUp', 'holdMiddle'];
const CATS = { ...CAT_PLANS, beginner: BEGINNER_CAT };
const BUTLERS = { ...BUTLER_PLANS, beginner: BEGINNER_BUTLER };
const skillOf = (plan) => (plan === 'beginner' ? BEGINNER : COMPETENT);

// 返回一局的胜者、碎了几件、第一次碎或者救下的时刻、还剩 10 秒时碎了几件（一局已经结束时是 null）
function playRound(tuning, cat, butler, seed) {
  const cats = createComputer('cat', CATS[cat], skillOf(cat), tuning, seed * 31 + 7);
  const butlers = createComputer('butler', BUTLERS[butler], skillOf(butler), tuning, seed * 57 + 11);
  let round = createRoundState(tuning, seed);
  let firstSeconds = Infinity;
  let lateBroken = null;
  let steps = 0;
  let fullSteps = 0;
  while (round.winner === null) {
    round = step(round, { cat: cats(round), butler: butlers(round) }, STEP_SECONDS, tuning).round;
    steps += 1;
    if (round.china.filter(isTouchable).length >= 3) fullSteps += 1;
    if (firstSeconds === Infinity && round.broken + round.saved > 0) firstSeconds = round.elapsedSeconds;
    if (lateBroken === null && round.winner === null && round.elapsedSeconds >= tuning.roundSeconds - LATE_SECONDS) lateBroken = round.broken;
  }
  return { isCat: round.winner === 'cat', broken: round.broken, saved: round.saved, seconds: round.elapsedSeconds, firstSeconds, lateBroken, full: (100 * fullSteps) / steps };
}

function measure({ setting, cat, butler, rounds }) {
  const tuning = { ...TUNING, ...SETTINGS[setting] };
  const sums = { won: 0, broken: 0, saved: 0, seconds: 0, early: 0, full: 0 };
  // late[n] 是还剩 10 秒时碎了 n 件的局：[局数, 其中 cat 赢的局数]
  const late = {};
  for (let index = 0; index < rounds; index += 1) {
    const result = playRound(tuning, cat, butler, index * 7919 + 1);
    sums.won += result.isCat ? 100 : 0;
    sums.broken += result.broken;
    sums.saved += result.saved;
    sums.seconds += result.seconds;
    sums.full += result.full;
    sums.early += result.firstSeconds <= EARLY_SECONDS ? 100 : 0;
    if (result.lateBroken !== null) {
      late[result.lateBroken] ??= [0, 0];
      late[result.lateBroken][0] += 1;
      late[result.lateBroken][1] += result.isCat ? 1 : 0;
    }
  }
  return { ...Object.fromEntries(Object.entries(sums).map(([key, sum]) => [key, sum / rounds])), late };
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

const mean = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;
const OPEN_BREAKS = 3;

function printSetting(setting, cells) {
  const find = (cat, butler) => cells.find((cell) => cell.cat === cat && cell.butler === butler);
  const won = (cat, butler) => find(cat, butler).won;
  const main = cells.filter(({ cat, butler }) => MAIN_CATS.includes(cat) && MAIN_BUTLERS.includes(butler));
  console.log(`\n## ${setting}\n\n${JSON.stringify(SETTINGS[setting])}\n`);
  console.log(`| Cat wins, % | ${Object.keys(BUTLERS).join(' | ')} | Mean over three butlers |`);
  console.log(`|---|${Object.keys(BUTLERS).map(() => '---').join('|')}|---|`);
  for (const cat of Object.keys(CATS)) {
    console.log(`| ${cat} | ${Object.keys(BUTLERS).map((butler) => won(cat, butler).toFixed(0)).join(' | ')} | ${mean(MAIN_BUTLERS.map((butler) => won(cat, butler))).toFixed(0)} |`);
  }
  console.log(`| Mean over three cats | ${Object.keys(BUTLERS).map((butler) => mean(MAIN_CATS.map((cat) => won(cat, butler))).toFixed(0)).join(' | ')} | ${mean(main.map((cell) => cell.won)).toFixed(1)} |\n`);
  const bestCat = MAIN_CATS.toSorted((a, b) => mean(MAIN_BUTLERS.map((c) => won(b, c))) - mean(MAIN_BUTLERS.map((c) => won(a, c))))[0];
  const bestButler = MAIN_BUTLERS.toSorted((a, b) => mean(MAIN_CATS.map((c) => won(c, a))) - mean(MAIN_CATS.map((c) => won(c, b))))[0];
  const catAnswer = MAIN_CATS.toSorted((a, b) => won(b, bestButler) - won(a, bestButler))[0];
  const butlerAnswer = MAIN_BUTLERS.toSorted((a, b) => won(bestCat, a) - won(bestCat, b))[0];
  console.log(`- Best cat: ${bestCat}; answer ${butlerAnswer}, the butler wins ${(100 - won(bestCat, butlerAnswer)).toFixed(1)}%.`);
  console.log(`- Best butler: ${bestButler}; answer ${catAnswer}, the cat wins ${won(catAnswer, bestButler).toFixed(1)}%.`);
  console.log(`- Two beginners: the cat wins ${won('beginner', 'beginner').toFixed(1)}%.`);
  console.log(`- A break or a save by second ${EARLY_SECONDS}: ${mean(main.map((cell) => cell.early)).toFixed(1)}%, lowest pair ${Math.min(...main.map((cell) => cell.early)).toFixed(1)}%; beginners ${find('beginner', 'beginner').early.toFixed(1)}%.`);
  // 「还没有定」：cat 还没有赢，而且最多还差 OPEN_BREAKS 件
  const goal = SETTINGS[setting].goalBroken ?? TUNING.goalBroken;
  const late = main.flatMap((cell) => Object.entries(cell.late).map(([broken, [rounds, wins]]) => ({ missing: goal - Number(broken), rounds, wins })));
  const total = main.length * main[0].rounds;
  const share = (list) => ((100 * list.reduce((sum, { rounds }) => sum + rounds, 0)) / total).toFixed(1);
  const open = late.filter(({ missing }) => missing <= OPEN_BREAKS);
  const openRounds = open.reduce((sum, { rounds }) => sum + rounds, 0);
  const openWins = open.reduce((sum, { wins }) => sum + wins, 0);
  console.log(`- ${LATE_SECONDS} seconds before the end: ${share(late)}% have no winner yet; ${share(open)}% are open (the cat is within ${OPEN_BREAKS} breaks of the goal), and from there the cat wins ${((100 * openWins) / openRounds).toFixed(0)}%.`);
  console.log(`- At least three things stand or rock on the shelf during ${mean(main.map((cell) => cell.full)).toFixed(1)}% of the time.`);
  console.log(`- Broken ${mean(main.map((cell) => cell.broken)).toFixed(1)}, saved ${mean(main.map((cell) => cell.saved)).toFixed(1)}, length ${mean(main.map((cell) => cell.seconds)).toFixed(0)} s; mean broken by pair: ${main.map(({ cat, butler, broken }) => `${cat}/${butler} ${broken.toFixed(1)}`).join(', ')}.`);
}

if (isMainThread) {
  const [roundsText = '400', ...chosen] = process.argv.slice(2);
  const rounds = Number(roundsText);
  if (!Number.isInteger(rounds) || rounds <= 0) throw new Error(`"${roundsText}" is no number of rounds`);
  const settings = chosen.length > 0 ? chosen : Object.keys(SETTINGS);
  const cells = await runWorkers(
    settings.flatMap((setting) => Object.keys(CATS).flatMap((cat) => Object.keys(BUTLERS).map((butler) => ({ setting, cat, butler, rounds })))),
  );
  console.log(`# Tables of the model\n\nMade by \`node model/tables.mjs ${roundsText}\`, ${rounds} rounds a cell. Each number is the share of rounds that the cat wins. All players are bots.`);
  for (const setting of settings) printSetting(setting, cells.filter((cell) => cell.setting === setting));
} else {
  parentPort.postMessage(workerData.map(measure));
}
