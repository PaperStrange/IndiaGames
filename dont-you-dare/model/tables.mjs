// 让每一个猫的计划与每一个管家的计划用游戏自己的规则对局，打印每一种设置的表：npm run balance
// 用法：node model/tables.mjs [每一格的局数] [设置 ...]。设置是 ROUNDS 或 SECOND_VERSIONS 的一项，
// 也可以是一段 JSON，写着在第一局的数值上改变的数值，例如 '{"goalBroken":9}'。没有写的时候打印 ROUNDS 与 SECOND_VERSIONS 的全部。
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { BEGINNER, BEGINNER_BUTLER, BEGINNER_CAT, BUTLER_PLANS, CAT_PLANS, COMPETENT, createComputer } from '../src/bots.js';
import { createRoundState, isTouchable, step } from '../src/rules.js';
import { STEPS_PER_SECOND } from '../src/steps.js';
import { applyChanges, ROUNDS, SECOND_VERSIONS, tuneRound, TUNING } from '../src/tuning.js';

const DEFAULT_ROUNDS = 400;
const EARLY_SECONDS = 10;
const LATE_SECONDS = 10;
// 猫最多还差这么多件的时候，一局还没有定
const OPEN_BREAKS = 3;
const CATS = { ...CAT_PLANS, beginner: BEGINNER_CAT };
const BUTLERS = { ...BUTLER_PLANS, beginner: BEGINNER_BUTLER };
// 认真的计划：新手与只按一个键的人不在里面
const isSerious = (plan) => plan !== 'beginner' && plan !== 'oneKey';
const MAIN_CATS = Object.keys(CATS).filter(isSerious);
const MAIN_BUTLERS = Object.keys(BUTLERS).filter(isSerious);
const skillOf = (plan) => (plan === 'beginner' ? BEGINNER : COMPETENT);

function tuningOf(setting) {
  if (setting.startsWith('{')) return applyChanges(TUNING, JSON.parse(setting));
  return setting in ROUNDS ? tuneRound(setting) : tuneRound('plain', setting);
}

// 名字的时间里什么也没有发生，所以从时钟开始走的那一刻算起
function playRound(tuning, cat, butler, seed) {
  const cats = createComputer('cat', CATS[cat], skillOf(cat), tuning, seed * 31 + 7);
  const butlers = createComputer('butler', BUTLERS[butler], skillOf(butler), tuning, seed * 57 + 11);
  let round = { ...createRoundState(tuning, seed), introSecondsLeft: 0 };
  let firstSeconds = Infinity;
  // 还剩 LATE_SECONDS 时碎了几件，一局已经结束时是 null
  let lateBroken = null;
  let steps = 0;
  let fullSteps = 0;
  while (round.winner === null) {
    round = step(round, { cat: cats(round), butler: butlers(round) }, 1 / STEPS_PER_SECOND, tuning).round;
    steps += 1;
    if (round.china.filter(isTouchable).length >= 3) fullSteps += 1;
    if (firstSeconds === Infinity && round.broken + round.saved > 0) firstSeconds = tuning.roundSeconds - round.secondsLeft;
    if (lateBroken === null && round.winner === null && round.secondsLeft <= LATE_SECONDS) lateBroken = round.broken;
  }
  return { round, firstSeconds, lateBroken, fullShare: fullSteps / steps };
}

// 一格的数值，全部是每一局的平均，won、early、full 与 open 是百分比
function measure({ setting, cat, butler, rounds }) {
  const tuning = tuningOf(setting);
  const sums = { won: 0, broken: 0, saved: 0, early: 0, full: 0, open: 0, openWon: 0 };
  for (let index = 0; index < rounds; index += 1) {
    const { round, firstSeconds, lateBroken, fullShare } = playRound(tuning, cat, butler, index * 7919 + 1);
    sums.won += round.winner === 'cat' ? 100 : 0;
    sums.broken += round.broken;
    sums.saved += round.saved;
    sums.early += firstSeconds <= EARLY_SECONDS ? 100 : 0;
    sums.full += 100 * fullShare;
    const isOpen = lateBroken !== null && tuning.goalBroken - lateBroken <= OPEN_BREAKS * tuning.rush.breakValue;
    sums.open += isOpen ? 100 : 0;
    sums.openWon += isOpen && round.winner === 'cat' ? 100 : 0;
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

const mean = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;
const lowestBy = (list, value) => list.reduce((chosen, item) => (value(item) < value(chosen) ? item : chosen));

function printSetting(setting, cells) {
  const find = (cat, butler) => cells.find((cell) => cell.cat === cat && cell.butler === butler);
  const won = (cat, butler) => find(cat, butler).won;
  const main = cells.filter(({ cat, butler }) => MAIN_CATS.includes(cat) && MAIN_BUTLERS.includes(butler));
  const butlers = Object.keys(BUTLERS);
  const print = (words) => console.log(words);
  print(`\n## ${setting}\n`);
  print(`| Cat wins, % | ${butlers.join(' | ')} | Its best answer |`);
  print(`|---|${butlers.map(() => '---').join('|')}|---|`);
  for (const cat of Object.keys(CATS)) {
    const answer = lowestBy(MAIN_BUTLERS, (butler) => won(cat, butler));
    print(`| ${cat} | ${butlers.map((butler) => won(cat, butler).toFixed(0)).join(' | ')} | ${answer}: the butler wins ${(100 - won(cat, answer)).toFixed(1)}% |`);
  }
  const answers = butlers.map((butler) => {
    const answer = lowestBy(MAIN_CATS, (cat) => -won(cat, butler));
    return `${answer}: ${won(answer, butler).toFixed(1)}%`;
  });
  print(`| Its best answer | ${answers.join(' | ')} | |\n`);
  const beginners = find('beginner', 'beginner');
  print(`- All ${main.length} pairs of serious plans: the cat wins ${mean(main.map((cell) => cell.won)).toFixed(1)}%. Two beginners: ${beginners.won.toFixed(1)}%.`);
  print(`- A break or a save by second ${EARLY_SECONDS}: ${mean(main.map((cell) => cell.early)).toFixed(1)}%, beginners ${beginners.early.toFixed(1)}%.`);
  // 从还没有定的一局里，猫赢了百分之几
  const wonFromOpen = (list) => ((100 * mean(list.map((cell) => cell.openWon))) / mean(list.map((cell) => cell.open))).toFixed(0);
  const best = MAIN_CATS.flatMap((cat) => MAIN_BUTLERS.map((butler) => find(cat, butler))).filter(({ cat, butler }) => cat === 'rockAll' && butler === 'shadowAndTidy');
  print(
    `- ${LATE_SECONDS} seconds before the end the cat still needs one to ${OPEN_BREAKS} breaks: ${mean(main.map((cell) => cell.open)).toFixed(1)}% (from there she wins ${wonFromOpen(main)}%), ` +
      `the two best plans ${best[0].open.toFixed(1)}% (${wonFromOpen(best)}%), beginners ${beginners.open.toFixed(1)}% (${wonFromOpen([beginners])}%).`,
  );
  print(`- Three things or more stand or rock during ${mean(main.map((cell) => cell.full)).toFixed(1)}% of the time.`);
  print(`- Broken ${mean(main.map((cell) => cell.broken)).toFixed(1)}, saved ${mean(main.map((cell) => cell.saved)).toFixed(1)}; beginners ${beginners.broken.toFixed(1)} and ${beginners.saved.toFixed(1)}.`);
}

if (isMainThread) {
  const [roundsText, ...chosen] = process.argv.slice(2);
  const rounds = roundsText === undefined ? DEFAULT_ROUNDS : Number(roundsText);
  if (!Number.isInteger(rounds) || rounds <= 0) throw new Error(`"${roundsText}" is no number of rounds`);
  const settings = chosen.length > 0 ? chosen : [...Object.keys(ROUNDS), ...Object.keys(SECOND_VERSIONS)];
  const pairs = Object.keys(CATS).flatMap((cat) => Object.keys(BUTLERS).map((butler) => ({ cat, butler })));
  const cells = await runWorkers(settings.flatMap((setting) => pairs.map((pair) => ({ setting, rounds, ...pair }))));
  console.log(`# Tables of the model\n\nMade by \`node model/tables.mjs ${rounds}\` with the rules of the game, ${rounds} rounds a cell. Each number is the share of rounds that the cat wins. All players are bots.`);
  for (const setting of settings) printSetting(setting, cells.filter((cell) => cell.setting === setting));
} else {
  parentPort.postMessage(workerData.map(measure));
}
