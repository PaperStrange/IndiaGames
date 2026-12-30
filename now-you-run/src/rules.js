// 纯规则函数：只做计算，不依赖 Phaser，可以直接在 Node 里测试。
// 整个场地都在一局的状态（round）里，移动与碰撞也在这里计算：scene 只画出 round，bot 与人使用同样的 inputs。
// round 里的 randomSeed 是全部随机的来源，所以同样的 round 与同样的 inputs 总是得到同样的下一个 round。
import { MODE_PLAYER_COUNTS } from './modes.js';

// 每个动物抓的是谁：mouse 抓 elephant，cat 抓 mouse，elephant 抓 cat
export const PREY = { mouse: 'elephant', cat: 'mouse', elephant: 'cat' };
export const ANIMALS = Object.keys(PREY);
// 抓这个动物的是谁
export const HUNTER_OF = Object.fromEntries(Object.entries(PREY).map(([hunter, prey]) => [prey, hunter]));

const PLAYER_INDEXES = [0, 1];

// mulberry32 走一步：改变 round.randomSeed，返回 0 到 1 之间的小数（不含 1）
function takeRandom(round) {
  round.randomSeed = (round.randomSeed + 0x6d2b79f5) >>> 0;
  const seed = round.randomSeed;
  let mixed = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
  return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
}

const distanceBetween = (from, to) => Math.hypot(to.x - from.x, to.y - from.y);
const clamp = (value, lowest, highest) => Math.min(highest, Math.max(lowest, value));

// 正在追的玩家编号；两个玩家是同样的动物时谁也不追谁，返回 null
export function hunterIndex({ players: [one, two] }) {
  if (PREY[one.animal] === two.animal) return 0;
  if (PREY[two.animal] === one.animal) return 1;
  return null;
}

// 现在按下 pounce 有作用：玩家可以移动，自己的冷却也已经过去
export function canPounce(round, index) {
  return isMoving(round) && round.players[index].restSecondsLeft === 0;
}

// 时钟在走，两个玩家可以移动
export function isMoving(round) {
  return round.endReason === null && round.introSecondsLeft === 0 && round.pauseSecondsLeft === 0;
}

// 踩上这个动物的 pad，被追的玩家就反过来追；谁也不追谁的时候，先踩上去的玩家成为追的一方
export const turningAnimal = (round) => HUNTER_OF[round.players[hunterIndex(round) ?? 0].animal];

function createPlayer(index, tuning) {
  return {
    ...tuning.player.starts[index],
    velocityX: 0,
    velocityY: 0,
    // facing 是长度为 1 的方向，pounce 没有按住方向键的时候沿着它
    facing: { x: index === 0 ? 1 : -1, y: 0 },
    animal: ANIMALS[0],
    score: 0,
    catches: 0,
    cheeses: 0,
    // turns 是踩到 pad 而换了动物的次数
    turns: 0,
    pounces: 0,
    pounceSecondsLeft: 0,
    restSecondsLeft: 0,
  };
}

// 玩家 hunter 成为追的一方，三对动物里由随机选出一对
function startHunt(round, hunter) {
  const animal = ANIMALS[Math.floor(takeRandom(round) * ANIMALS.length)];
  round.players[hunter].animal = animal;
  round.players[1 - hunter].animal = PREY[animal];
}

// cheese 出现的位置离每个 pad 与每个玩家都有一段距离。场地比这些圆大得多，所以很快就能找到
function placeCheese(round, cheese, tuning) {
  const { left, right, top, bottom } = tuning.field;
  const { padDistance, playerDistance } = tuning.cheese;
  const isClear = () =>
    tuning.pads.every((pad) => distanceBetween(cheese, pad) >= padDistance) &&
    round.players.every((player) => distanceBetween(cheese, player) >= playerDistance) &&
    round.cheeses.every((other) => other === cheese || other.restSecondsLeft > 0 || distanceBetween(cheese, other) >= playerDistance);
  do {
    cheese.x = left + takeRandom(round) * (right - left);
    cheese.y = top + takeRandom(round) * (bottom - top);
  } while (!isClear());
}

// mode 是 MODE_PLAYER_COUNTS 里的 id；firstHunter 是一局开始时追的玩家编号，null 表示由随机决定。
// randomSeed 是一个整数。introSecondsLeft 大于 0 的时候一局还没有开始；pauseSecondsLeft 大于 0 的时候有人刚刚被抓到。
// endReason 在一局进行期间是 null，时间用完之后是 'timeUp'
export function createRoundState(mode, tuning, randomSeed, firstHunter = null) {
  if (MODE_PLAYER_COUNTS[mode] === undefined) throw new Error(`Unknown mode "${mode}"`);
  if (!Number.isInteger(randomSeed)) throw new Error(`randomSeed is ${randomSeed}, expected an integer`);
  const round = {
    mode,
    players: PLAYER_INDEXES.map((index) => createPlayer(index, tuning)),
    cheeses: [],
    introSecondsLeft: tuning.introSeconds,
    pauseSecondsLeft: 0,
    // 最近一次被抓到的玩家编号，还没有人被抓到时是 null
    caught: null,
    secondsLeft: tuning.roundSeconds,
    elapsedSeconds: 0,
    randomSeed: randomSeed >>> 0,
    endReason: null,
  };
  startHunt(round, firstHunter ?? Math.floor(takeRandom(round) * 2));
  for (let count = 0; count < tuning.cheese.count; count += 1) {
    const cheese = { x: 0, y: 0, restSecondsLeft: 0 };
    round.cheeses.push(cheese);
    placeCheese(round, cheese, tuning);
  }
  return round;
}

function copyRound(round) {
  return {
    ...round,
    players: round.players.map((player) => ({ ...player, facing: { ...player.facing } })),
    cheeses: round.cheeses.map((cheese) => ({ ...cheese })),
  };
}

// 玩家 index 此刻走路的速度：追的时候用 huntSpeed，别的时候用 speed，再加上他的动物被追的时候与追的时候各自的差值
export function walkSpeed(round, index, { player }) {
  const hunter = hunterIndex(round);
  const { animal } = round.players[index];
  if (hunter === index) return player.huntSpeed + player.huntChange[animal];
  return player.speed + (hunter === null ? 0 : player.fleeChange[animal]);
}

function movePlayer(round, index, { x, y }, seconds, tuning) {
  const player = round.players[index];
  const length = Math.hypot(x, y);
  const direction = length > 1 ? { x: x / length, y: y / length } : { x, y };
  if (player.pounceSecondsLeft > 0) {
    player.pounceSecondsLeft = Math.max(0, player.pounceSecondsLeft - seconds);
    player.velocityX = player.facing.x * tuning.pounce.speed;
    player.velocityY = player.facing.y * tuning.pounce.speed;
  } else {
    if (length > 0) player.facing = { x: x / length, y: y / length };
    const speed = walkSpeed(round, index, tuning);
    // 刚刚 pounce 完的玩家立刻回到走路的速度
    const current = Math.hypot(player.velocityX, player.velocityY);
    const scale = current > speed ? speed / current : 1;
    const changeX = direction.x * speed - player.velocityX * scale;
    const changeY = direction.y * speed - player.velocityY * scale;
    const change = Math.hypot(changeX, changeY);
    const share = change === 0 ? 0 : Math.min(1, (tuning.player.acceleration * seconds) / change);
    player.velocityX = player.velocityX * scale + changeX * share;
    player.velocityY = player.velocityY * scale + changeY * share;
  }
  const { left, right, top, bottom } = tuning.field;
  player.x = clamp(player.x + player.velocityX * seconds, left, right);
  player.y = clamp(player.y + player.velocityY * seconds, top, bottom);
}

function stopAtHome(round, tuning) {
  round.players.forEach((player, index) => {
    Object.assign(player, tuning.player.starts[index], { velocityX: 0, velocityY: 0, pounceSecondsLeft: 0, restSecondsLeft: 0 });
    player.facing = { x: index === 0 ? 1 : -1, y: 0 };
  });
}

// 时间前进 seconds 秒。inputs[index] 是玩家 index 的 { x, y, act }：x 与 y 是移动的方向，长度不超过 1；act 表示这一步里按下了 pounce。
// 返回 { round, events }，传入的 round 保持不变。events 按顺序列出这一步里发生的事，每一项有 id、player、x 与 y：
//   'go'       名字的时间过去，时钟开始走。player 是追的玩家
//   'pounce'   玩家扑出去，animal 是他的动物
//   'refused'  这次按下没有作用
//   'turn'     玩家踩到 pad，换成 animal；hunter 是现在追的玩家编号或 null
//   'eat'      玩家吃到 cheese，gained 是得到的分数
//   'catch'    player 抓到了另一个玩家 victim，gained 是得到的分数
//   'home'     两个玩家回到自己的一侧，被抓的玩家现在是追的一方，player 是他的编号
//   'over'     时间用完
export function step(previous, inputs, seconds, tuning) {
  if (previous.endReason !== null) return { round: previous, events: [] };
  const round = copyRound(previous);
  const events = [];
  const report = (id, player, details = {}) => {
    const { x, y } = round.players[player];
    events.push({ id, player, x, y, ...details });
  };
  const wasMoving = isMoving(round);
  if (!wasMoving) inputs.forEach(({ act }, index) => act && report('refused', index));

  if (round.introSecondsLeft > 0) {
    round.introSecondsLeft = countDown(round.introSecondsLeft, seconds);
    if (round.introSecondsLeft === 0) report('go', hunterIndex(round));
    return { round, events };
  }

  round.elapsedSeconds += seconds;
  round.secondsLeft = countDown(round.secondsLeft, seconds);

  if (round.pauseSecondsLeft > 0) {
    const { homeSeconds } = tuning.catch;
    const isStill = round.pauseSecondsLeft > homeSeconds;
    round.pauseSecondsLeft = countDown(round.pauseSecondsLeft, seconds);
    if (isStill && round.pauseSecondsLeft <= homeSeconds) {
      stopAtHome(round, tuning);
      startHunt(round, round.caught);
      report('home', round.caught);
    }
  } else {
    playStep(round, inputs, seconds, tuning, report);
  }

  if (round.secondsLeft === 0) {
    round.endReason = 'timeUp';
    report('over', 0);
  }
  return { round, events };
}

// 小数相减的误差比一步小得多，剩下的时间不到这个值就是 0
const SMALLEST_SECONDS = 1e-9;
function countDown(secondsLeft, seconds) {
  const next = secondsLeft - seconds;
  return next > SMALLEST_SECONDS ? next : 0;
}

function playStep(round, inputs, seconds, tuning, report) {
  for (const cheese of round.cheeses) {
    if (cheese.restSecondsLeft === 0) continue;
    cheese.restSecondsLeft = countDown(cheese.restSecondsLeft, seconds);
    if (cheese.restSecondsLeft === 0) placeCheese(round, cheese, tuning);
  }

  for (const index of PLAYER_INDEXES) {
    const player = round.players[index];
    const input = inputs[index];
    const isResting = player.restSecondsLeft > 0;
    player.restSecondsLeft = countDown(player.restSecondsLeft, seconds);
    if (input.act && isResting) report('refused', index);
    if (input.act && !isResting) {
      const length = Math.hypot(input.x, input.y);
      if (length > 0) player.facing = { x: input.x / length, y: input.y / length };
      player.pounceSecondsLeft = tuning.pounce.seconds;
      player.restSecondsLeft = tuning.pounce.cooldownSeconds;
      player.pounces += 1;
      report('pounce', index, { animal: player.animal });
    }
    movePlayer(round, index, input, seconds, tuning);
  }

  for (const index of PLAYER_INDEXES) {
    const player = round.players[index];
    tuning.pads.forEach((pad) => {
      if (player.animal === pad.animal || distanceBetween(player, pad) > tuning.pad.radius) return;
      player.animal = pad.animal;
      player.turns += 1;
      report('turn', index, { animal: pad.animal, hunter: hunterIndex(round) });
    });
  }

  // 正在追的玩家不能吃。同一步里两个玩家都能吃到一块 cheese 时，它属于离它更近的玩家
  const hunter = hunterIndex(round);
  for (const cheese of round.cheeses) {
    if (cheese.restSecondsLeft > 0) continue;
    const distances = round.players.map((player, index) => (index === hunter ? Infinity : distanceBetween(player, cheese)));
    const index = distances[0] <= distances[1] ? 0 : 1;
    if (distances[index] > tuning.cheese.eatDistance) continue;
    const player = round.players[index];
    player.score += tuning.cheese.score;
    player.cheeses += 1;
    cheese.restSecondsLeft = tuning.cheese.returnSeconds;
    report('eat', index, { gained: tuning.cheese.score });
  }

  if (hunter === null || distanceBetween(...round.players) > tuning.catch.distance) return;
  const player = round.players[hunter];
  player.score += tuning.catch.score;
  player.catches += 1;
  round.caught = 1 - hunter;
  round.pauseSecondsLeft = tuning.catch.stillSeconds + tuning.catch.homeSeconds;
  report('catch', hunter, { gained: tuning.catch.score, victim: round.caught });
}

// 结算：每个玩家的成绩，以及得分最高的玩家编号（从 0 开始）；得分相同时 leader 为 null
export function roundResult(round) {
  const players = round.players.map(({ score, catches, cheeses, turns }) => ({ score, catches, cheeses, turns }));
  const [one, two] = players;
  const leader = one.score === two.score ? null : one.score > two.score ? 0 : 1;
  return { reason: round.endReason, mode: round.mode, players, leader };
}
