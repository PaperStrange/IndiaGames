// 纯规则函数：只做计算，不依赖 Phaser，可以直接在 Node 里测试。
// 一局的状态是一个对象（round），改变状态的函数都返回新的 round，传入的 round 保持不变。
//
// round：
//   mode, finished
//   secondsLeft, elapsedSeconds, openingSecondsLeft
//   reverseIndex   此刻倒着开的那辆车的编号。前进与倒车只有这一个来源，所以每一刻恰好有一辆车倒着开，另一辆前进
//   glow           { players, secondsLeft }：拉杆亮着的剩余时间，以及刚才拉动它的玩家的编号（同一步里两个人都拉时有两个）
//   duck           { x, y, waitSecondsLeft }：岛上的鸭子，waitSecondsLeft 是 0 时可以拿走
//   players        按玩家编号排列，见 createPlayerState
//
// 坐标以岛的中心为原点，x 向右，y 向下。heading 是车头的方向，0 朝右，数值变大时车头向司机的右边转。
import { MODE_PLAYER_COUNTS } from './modes.js';

// 规则总是一步一步前进，每一步是 1/60 秒的游戏时间
export const STEP_SECONDS = 1 / 60;

const TAU = Math.PI * 2;
const STARTS = [
  { side: -1, heading: -Math.PI / 2 },
  { side: 1, heading: Math.PI / 2 },
];

const createPlayerState = ({ side, heading }, tuning) => ({
  x: side * tuning.car.startDistance,
  y: 0,
  heading,
  // 这一步的转向：-1 是左，1 是右
  steer: 0,
  turnedRadians: 0,
  ducks: tuning.duck.atStart,
  ducksTaken: 0,
  points: 0,
  pulls: 0,
  restSecondsLeft: 0,
  // 大于 0 时车在水里
  waterSecondsLeft: 0,
});

// random 返回 0 到 1 之间的数，0 包括在内
function placeDuck(random, waitSecondsLeft, tuning) {
  const { nearest, farthest } = tuning.duck;
  const angle = random() * TAU;
  const distance = tuning.island.radius * (nearest + (farthest - nearest) * random());
  return { x: Math.cos(angle) * distance, y: Math.sin(angle) * distance, waitSecondsLeft };
}

// mode 是 MODE_PLAYER_COUNTS 里的 id；players 按玩家编号排列，第 0 项是玩家 1
export function createRoundState(mode, random, tuning) {
  const playerCount = MODE_PLAYER_COUNTS[mode];
  if (playerCount === undefined) throw new Error(`Unknown mode "${mode}"`);
  return {
    mode,
    finished: false,
    secondsLeft: tuning.roundSeconds,
    elapsedSeconds: 0,
    openingSecondsLeft: tuning.opening.waitSeconds,
    reverseIndex: 1,
    glow: { players: [], secondsLeft: 0 },
    duck: placeDuck(random, 0, tuning),
    players: STARTS.slice(0, playerCount).map((start) => createPlayerState(start, tuning)),
  };
}

export const isInWater = (player) => player.waterSecondsLeft > 0;

// 车沿车头的方向前进是 1，沿相反的方向倒着开是 -1
export const gearOf = (round, index) => (round.reverseIndex === index ? -1 : 1);

// 倒计时走一步。剩下不到半步的时候算作 0，所以累积的浮点误差不会让它多走一步
function countDown(secondsLeft) {
  const next = secondsLeft - STEP_SECONDS;
  return next < STEP_SECONDS / 2 ? 0 : next;
}

// 玩家 index 现在按下动作键的结果：'pull' 拉动拉杆，'quack' 车顶没有鸭子，'refused' 这个键还没有作用
export function pressOutcome(round, index) {
  const player = round.players[index];
  if (player.ducks === 0) return 'quack';
  return round.openingSecondsLeft > 0 || player.restSecondsLeft > 0 ? 'refused' : 'pull';
}

export const canPull = (round, index) => !round.finished && pressOutcome(round, index) === 'pull';

// 车按 steer 与 gear 开 seconds 秒之后的位置与方向，bot 也用它预测
export function drive({ x, y, heading }, steer, gear, seconds, tuning) {
  const nextHeading = heading + steer * tuning.car.turnRadiansPerSecond * seconds;
  const distance = gear * tuning.car.speed * seconds;
  return { x: x + Math.cos(nextHeading) * distance, y: y + Math.sin(nextHeading) * distance, heading: nextHeading };
}

export const isOffIsland = ({ x, y }, tuning) => Math.hypot(x, y) > tuning.island.radius;

const withPlayers = (round, change) => ({ ...round, players: round.players.map(change) });

// 同一步里的按下都从这一步开始时的状态判断，所以两个人都拉动时各付一只鸭子，车的方向换了两次，与原来相同
function applyPresses(round, inputs, happenings, tuning) {
  const outcomes = inputs.map(({ pressed }, index) => (pressed ? pressOutcome(round, index) : null));
  outcomes.forEach((outcome, player) => {
    if (outcome !== null) happenings.push({ id: outcome, player });
  });
  const pullers = outcomes.flatMap((outcome, index) => (outcome === 'pull' ? [index] : []));
  if (pullers.length === 0) return round;
  const pulled = withPlayers(round, (player, index) =>
    pullers.includes(index) ? { ...player, ducks: player.ducks - 1, pulls: player.pulls + 1, restSecondsLeft: tuning.lever.restSeconds } : player,
  );
  return {
    ...pulled,
    reverseIndex: pullers.length === 1 ? 1 - round.reverseIndex : round.reverseIndex,
    glow: { players: pullers, secondsLeft: tuning.lever.glowSeconds },
  };
}

// 岛上的车开一步。水里的车等待；等待结束的那一步，它回到中心，下一步开始开
function moveCars(round, inputs, happenings, random, tuning) {
  return withPlayers(round, (player, index) => {
    if (isInWater(player)) {
      const waterSecondsLeft = countDown(player.waterSecondsLeft);
      if (waterSecondsLeft > 0) return { ...player, steer: 0, waterSecondsLeft };
      happenings.push({ id: 'back', player: index });
      const ducks = player.ducks === 0 ? tuning.duck.gift : player.ducks;
      return { ...player, steer: 0, waterSecondsLeft, x: 0, y: 0, heading: random() * TAU, ducks };
    }
    const { steer } = inputs[index];
    const pose = drive(player, steer, gearOf(round, index), STEP_SECONDS, tuning);
    return { ...player, ...pose, steer, turnedRadians: player.turnedRadians + Math.abs(pose.heading - player.heading) };
  });
}

// 离鸭子最近的车拿走它；两辆车一样近时由 random 决定。车顶已经满的车也拿走它
function takeDuck(round, happenings, random, tuning) {
  const { duck, players } = round;
  if (duck.waitSecondsLeft > 0) return round;
  const distances = players.map((player) => (isInWater(player) ? Infinity : Math.hypot(player.x - duck.x, player.y - duck.y)));
  const nearest = Math.min(...distances);
  if (nearest > tuning.duck.reach) return round;
  const takers = distances.flatMap((distance, index) => (distance === nearest ? [index] : []));
  const taker = takers.length === 1 ? takers[0] : takers[Math.floor(random() * takers.length)];
  happenings.push({ id: 'duck', player: taker, x: duck.x, y: duck.y });
  const taken = withPlayers(round, (player, index) =>
    index === taker ? { ...player, ducks: Math.min(tuning.duck.roofLimit, player.ducks + 1), ducksTaken: player.ducksTaken + 1 } : player,
  );
  return { ...taken, duck: placeDuck(random, tuning.duck.waitSeconds, tuning) };
}

// 岛上的两辆车靠得太近时，沿着它们之间的连线各退一半。正好在同一点上的两辆车没有连线，它们自己开走
function pushApart(round, tuning) {
  const [first, second] = round.players;
  if (isInWater(first) || isInWater(second)) return round;
  const [dx, dy] = [second.x - first.x, second.y - first.y];
  const distance = Math.hypot(dx, dy);
  if (distance === 0 || distance >= tuning.car.gap) return round;
  const share = (tuning.car.gap - distance) / 2 / distance;
  return withPlayers(round, (player, index) => {
    const side = index === 0 ? -1 : 1;
    return { ...player, x: player.x + side * dx * share, y: player.y + side * dy * share };
  });
}

// 离开岛的每辆车各自给另一个玩家一分，不论是谁拉动了拉杆
function splash(round, happenings, tuning) {
  const isSplashing = round.players.map((player) => !isInWater(player) && isOffIsland(player, tuning));
  isSplashing.forEach((splashes, player) => {
    if (splashes) happenings.push({ id: 'splash', player });
  });
  return withPlayers(round, (player, index) => ({
    ...player,
    waterSecondsLeft: isSplashing[index] ? tuning.car.waterSeconds : player.waterSecondsLeft,
    points: player.points + (isSplashing[1 - index] ? 1 : 0),
  }));
}

// 一局前进一步。inputs[index] 是 { steer, pressed }：steer 从 -1（左）到 1（右），pressed 表示这一步按下了动作键。
// 返回 { round, happenings }，happenings 是这一步发生的事，按发生的次序排列，每一项是 { id, player }，
// id 是 'pull'、'quack'、'refused'、'back'、'duck'（还有鸭子的 x 与 y）或 'splash'
export function advanceRound(round, inputs, random, tuning) {
  const happenings = [];
  const pressed = applyPresses(round, inputs, happenings, tuning);
  const moved = moveCars(pressed, inputs, happenings, random, tuning);
  const taken = takeDuck(moved, happenings, random, tuning);
  const splashed = splash(pushApart(taken, tuning), happenings, tuning);
  const next = withPlayers(splashed, (player) => ({ ...player, restSecondsLeft: countDown(player.restSecondsLeft) }));
  return {
    happenings,
    round: {
      ...next,
      secondsLeft: countDown(round.secondsLeft),
      elapsedSeconds: round.elapsedSeconds + STEP_SECONDS,
      openingSecondsLeft: countDown(round.openingSecondsLeft),
      glow: { ...next.glow, secondsLeft: countDown(next.glow.secondsLeft) },
      duck: { ...next.duck, waitSecondsLeft: countDown(next.duck.waitSecondsLeft) },
    },
  };
}

// 一局还在进行时返回 null，时间用完时是 'timeUp'
export const roundEndReason = (round) => (round.secondsLeft === 0 ? 'timeUp' : null);

const higher = ([first, second]) => (first > second ? 0 : 1);

// 结算：每个玩家的成绩、获胜的玩家编号，以及由什么决定：'points' 分数，'pulls' 分数相同时拉动拉杆的次数。平局时两项都是 null
export function roundResult(round, reason) {
  const players = round.players.map(({ points, pulls, ducksTaken }) => ({ points, pulls, ducks: ducksTaken }));
  const decidedBy = ['points', 'pulls'].find((name) => players[0][name] !== players[1][name]) ?? null;
  const winner = decidedBy === null ? null : higher(players.map((player) => player[decidedBy]));
  return { reason, mode: round.mode, players, winner, decidedBy };
}

// 一次点按是否算作 tap：按下时间短，并且手指几乎没有移动
export function isTap(durationMilliseconds, travel, tuning) {
  return durationMilliseconds <= tuning.input.tapMilliseconds && travel <= tuning.input.tapTravel;
}
