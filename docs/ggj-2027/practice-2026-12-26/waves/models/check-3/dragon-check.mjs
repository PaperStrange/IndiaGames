// 用法：node dragon-check.mjs [name=value ...]，例如 beat=0.5 width=0.125 level=1 cap=3 pays=1,3,5
const RULES = {
  roundSeconds: 75,
  beat: 0.6,
  width: 0.13,
  handover: 1.5,
  pays: [1, 3, 5, 7],
  cap: 99, // 一次最多几段噪声，之后自动交出去
  level: 0, // 1 = 从第二段起，三拍里最多有一拍线是平的，按键保持不动
  error: 1, // 人的误差倍数：1 = 设计者的假设
  bias: 0, // 平均提前（负数）或推后的秒数，来自人的习惯和设备的延迟
  rounds: 2000,
};
for (const pair of process.argv.slice(2)) {
  const [name, value] = pair.split('=');
  if (!(name in RULES)) throw new Error(`unknown rule ${name}`);
  RULES[name] = name === 'pays' ? value.split(',').map(Number) : Number(value);
}
const SPREAD = [0.075, 0.085, 0.095, 0.105];
const MISREAD = [0.05, 0.07, 0.09, 0.11];
const PLAYERS = 4;
const BEATS = 3;

// 随机数由位置决定：同一局、同一座位、同一次、同一段、同一拍，对每个计划都相同
function chance(...keys) {
  let hash = 2166136261;
  for (const key of keys) {
    hash = Math.imul(hash ^ (key + 1), 16777619);
    hash = Math.imul(hash ^ (hash >>> 15), 0x2c1b3c6d);
    hash ^= hash >>> 12;
  }
  hash = Math.imul(hash ^ (hash >>> 16), 0x45d9f3b);
  return ((hash ^ (hash >>> 16)) >>> 0) / 4294967296;
}
const at = (list, index) => list[Math.min(index, list.length - 1)];
const payOf = (noise) => at(RULES.pays, noise);

// 哪一拍是平的；-1 = 三拍都转
function levelBeat(seed, seat, turn, noise) {
  if (!RULES.level || noise === 0) return -1;
  return Math.floor(chance(seed, seat, turn, noise, 90) * 4) - 1;
}
function normal(seed, seat, turn, noise, beat) {
  const radius = Math.sqrt(-2 * Math.log(1 - chance(seed, seat, turn, noise, beat, 1)));
  return radius * Math.cos(2 * Math.PI * chance(seed, seat, turn, noise, beat, 2));
}
function misses(seed, seat, turn, noise, beat, reads) {
  const flat = levelBeat(seed, seat, turn, noise) === beat;
  if (!reads && flat) return true; // 只按节拍按键的人在平的一拍也按
  const late = !flat && Math.abs(RULES.bias + normal(seed, seat, turn, noise, beat) * at(SPREAD, noise) * RULES.error) > RULES.width;
  const wrong = reads && chance(seed, seat, turn, noise, beat, 3) < at(MISREAD, noise) * RULES.error;
  return late || wrong;
}

// 每段噪声成功的概率，供看得远的计划使用
const passShare = [0, 1, 2, 3].map((noise) => {
  let passed = 0;
  for (let seed = 1; seed <= 20000; seed += 1) {
    if (![0, 1, 2].some((beat) => misses(seed, 9, 0, noise, beat, true))) passed += 1;
  }
  return passed / 20000;
});
function bestValue(noise, pocket) {
  if (noise >= Math.min(RULES.cap, 40)) return pocket;
  return Math.max(pocket, at(passShare, noise) * bestValue(noise + 1, pocket + payOf(noise)));
}
const worthKeeping = (noise, pocket) => bestValue(noise, pocket) > pocket;

const chaseOrKeep = (keep, lastSeconds) => ({ now, noise, pocket, score, rivals }) =>
  now >= RULES.roundSeconds - lastSeconds ? score + pocket <= Math.max(...rivals) : noise < keep;
const TURN_SECONDS = 5;
// keep(state) 返回 true = 留下；noise 是已经完成的段数
const PLANS = {
  act: { keep: chaseOrKeep(2, 12) },
  far: {
    keep: ({ now, noise, pocket, score, rivals }) => {
      const left = RULES.roundSeconds - now;
      if (left > TURN_SECONDS * PLAYERS) return worthKeeping(noise, pocket);
      // 这是我的最后一次：把后面的人还能拿到的星算进去；已经稳赢就留着，不让别人再拿
      const target = Math.max(...rivals.map((score_, order) => score_ + (left > order * TURN_SECONDS + 3 ? 2 : 0)));
      return score > target || score + pocket <= target;
    },
  },
  wait: { silent: true, keep: () => false },
  behind: { keep: ({ now, ...state }) => (now >= RULES.roundSeconds - 20 ? chaseOrKeep(2, 20)({ now, ...state }) : false) },
  one: { keep: () => false },
  three: { keep: ({ noise }) => noise < 3 },
  whole: { keep: ({ noise }) => noise < Math.min(RULES.cap, RULES.pays.length) },
  never: { keep: () => true },
  beat: { blind: true, keep: chaseOrKeep(2, 12) },
};

function playRound(names, seed, options = {}) {
  const muteFrom = RULES.roundSeconds - 10;
  const scores = [0, 0, 0, 0];
  const turns = [0, 0, 0, 0];
  const lastHeld = [0, 0, 0, 0];
  const sneezes = [];
  let atTen = null;
  let now = 0;
  let holder = seed % PLAYERS;
  let longestWait = 0;
  let longestTurn = 0;
  const mark = (time, pocket) => {
    if (atTen === null && time >= muteFrom) {
      atTen = [...scores];
      atTen[holder] += pocket;
    }
  };
  while (now < RULES.roundSeconds) {
    const plan = PLANS[names[holder]];
    const started = now;
    longestWait = Math.max(longestWait, started - lastHeld[holder]);
    const muted = (time) => options.muted?.includes(holder) && time >= muteFrom;
    let pocket = 0;
    let burned = false;
    for (let noise = 0; !burned; noise += 1) {
      for (let beat = 0; beat < BEATS && !burned; beat += 1) {
        now += RULES.beat;
        mark(now, pocket);
        if (now >= RULES.roundSeconds) break;
        const flat = levelBeat(seed, holder, turns[holder], noise) === beat;
        const idle = plan.silent || muted(now);
        if (idle ? !flat : misses(seed, holder, turns[holder], noise, beat, !plan.blind)) burned = true;
      }
      if (now >= RULES.roundSeconds) break;
      if (burned) {
        sneezes.push(now);
        pocket = 0;
        break;
      }
      pocket += payOf(noise);
      now += RULES.beat;
      mark(now, pocket);
      if (now >= RULES.roundSeconds) break;
      const rivals = [1, 2, 3].map((step) => scores[(holder + step) % PLAYERS]);
      if (noise + 1 >= RULES.cap || muted(now) || !plan.keep({ now, noise: noise + 1, pocket, score: scores[holder], rivals })) break;
    }
    scores[holder] += pocket;
    longestTurn = Math.max(longestTurn, Math.min(now, RULES.roundSeconds) - started);
    lastHeld[holder] = now;
    turns[holder] += 1;
    now += RULES.handover;
    mark(now, 0);
    holder = (holder + 1) % PLAYERS;
  }
  for (const held of lastHeld) longestWait = Math.max(longestWait, RULES.roundSeconds - held);
  // 天亮由时钟决定：超过 roundSeconds 的拍子和交接不再发生
  return { scores, atTen, sneezes, turns, longestWait, longestTurn, endSeconds: Math.min(now, RULES.roundSeconds) };
}

const winnerOf = (scores) => {
  const best = Math.max(...scores);
  return scores.filter((score) => score === best).length === 1 ? scores.indexOf(best) : -1;
};
const share = (count, total) => `${((100 * count) / total).toFixed(1)}`;
const middle = (list, part = 0.5) => [...list].sort((a, b) => a - b)[Math.floor(list.length * part)];

// 一个人用 row，另外三个人用 column；座位每局轮换。返回 row 的胜率、每个 column 座位的平均胜率、平局
function cell(row, column) {
  let mine = 0;
  let draws = 0;
  for (let seed = 1; seed <= RULES.rounds; seed += 1) {
    const seat = Math.floor(seed / PLAYERS) % PLAYERS;
    const names = [0, 1, 2, 3].map((index) => (index === seat ? row : column));
    const winner = winnerOf(playRound(names, seed).scores);
    if (winner === seat) mine += 1;
    if (winner < 0) draws += 1;
  }
  const others = (RULES.rounds - mine - draws) / 3;
  return `${share(mine, RULES.rounds)} (${share(others, RULES.rounds)} each, draw ${share(draws, RULES.rounds)})`;
}

console.log(JSON.stringify(RULES));
console.log('noise passes', passShare.map((value) => value.toFixed(3)).join(' '), 'expected stars of keep 1..4', [1, 2, 3, 4].map((keep) => {
  let chanceAll = 1;
  let pocket = 0;
  for (let noise = 0; noise < keep; noise += 1) { chanceAll *= at(passShare, noise); pocket += payOf(noise); }
  return (chanceAll * pocket).toFixed(2);
}).join(' '));
for (const row of Object.keys(PLANS)) {
  console.log(row.padEnd(7), ['act', 'far', 'wait', 'behind', 'one'].map((column) => `${column}: ${cell(row, column)}`).join(' | '));
}
let longestRound = 0;
let results = 0;
for (const row of Object.keys(PLANS)) {
  for (const column of Object.keys(PLANS)) {
    for (let seed = 1; seed <= 100; seed += 1) {
      const round = playRound([row, column, row, column], seed);
      longestRound = Math.max(longestRound, round.endSeconds);
      if (round.scores.every(Number.isFinite)) results += 1;
    }
  }
}
console.log(`E1: longest round ${longestRound.toFixed(1)} s, rounds with a winner or a draw ${results} of ${Object.keys(PLANS).length ** 2 * 100}`);
for (const name of ['act', 'far']) {
  const names = Array(PLAYERS).fill(name);
  const early = { small: 0, all: 0 };
  const firsts = [];
  const waits = [];
  const held = [];
  let count = 0;
  let turned = 0;
  let turnedByWinner = 0;
  let led = 0;
  let uneven = 0;
  const order = [0, 0, 0, 0];
  for (let seed = 1; seed <= RULES.rounds; seed += 1) {
    const round = playRound(names, seed);
    firsts.push(round.sneezes[0] ?? Infinity);
    count += round.sneezes.length;
    waits.push(round.longestWait);
    held.push(round.longestTurn);
    if (Math.max(...round.turns) > Math.min(...round.turns)) uneven += 1;
    if (round.sneezes[0] <= 15) { early.all += 1; if (seed <= 200) early.small += 1; }
    const winner = winnerOf(round.scores);
    if (winner >= 0) order[(winner - (seed % PLAYERS) + PLAYERS) % PLAYERS] += 1;
    if (seed > 1000) continue;
    const leader = winnerOf(round.atTen);
    if (leader < 0) continue;
    led += 1;
    if (winner === leader) continue;
    const rivals = [0, 1, 2, 3].filter((seat) => seat !== leader);
    if (winnerOf(playRound(names, seed, { muted: rivals }).scores) === leader) turned += 1;
    if (winner >= 0 && winnerOf(playRound(names, seed, { muted: [winner] }).scores) === leader) turnedByWinner += 1;
  }
  console.log(`${name} x4: N2 ${share(early.small, 200)}% of 200, ${share(early.all, RULES.rounds)}% of ${RULES.rounds}; median first ${middle(firsts).toFixed(1)}; sneezes ${(count / RULES.rounds).toFixed(1)}; E2 ${turned} of 1000 (three muted), ${turnedByWinner} (final winner muted), leader at ten in ${led}; longest wait median ${middle(waits).toFixed(1)}, 95% ${middle(waits, 0.95).toFixed(1)}, max ${Math.max(...waits).toFixed(1)}; longest turn 95% ${middle(held, 0.95).toFixed(1)}, max ${Math.max(...held).toFixed(1)}; wins by starting order ${order.map((wins) => share(wins, RULES.rounds)).join('/')}; unequal turns ${share(uneven, RULES.rounds)}%`);
}
