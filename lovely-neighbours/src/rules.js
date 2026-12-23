// 纯规则函数：只做计算，不依赖 Phaser，可以直接在 Node 里测试。
// 一局的状态是一个对象（round），位置也在里面。改变状态的函数都返回新的 round，传入的 round 保持不变。
//
// round:
//   mode, cycle（从 0 开始）, isDay, phaseSecondsLeft, secondsLeft, elapsedSeconds, finished
//   cartSocks   推车里剩下的袜子
//   yards       yards[0] 是左边玩家 1 的院子，yards[1] 是右边玩家 2 的，每一项是一只挂着的袜子 { id, x, y }
//   nextSockId  下一只挂起来的袜子的 id
//   players     按玩家编号排列，形状见 createPlayerState
//
// 玩家做的事与时间带来的事都写成 event：{ type, player, x, y, ... }，scene 用它们播放声音与画面。
import { MODE_PLAYER_COUNTS } from './modes.js';

const distanceBetween = (from, to) => Math.hypot(from.x - to.x, from.y - to.y);
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const replaceAt = (list, index, value) => list.map((current, position) => (position === index ? value : current));

function createPlayerState(index, tuning) {
  return {
    ...tuning.starts[index],
    // 最后一次行走的方向，长度为 1
    facing: { x: index === 0 ? 1 : -1, y: 0 },
    socks: 0,
    // 在推车旁边等待下一只袜子的时间
    loadSeconds: 0,
    score: 0,
    lungeSecondsLeft: 0,
    lungeSpeed: 0,
    lungeDirection: { x: 0, y: 0 },
    secondsSinceLunge: tuning.lunge.fullAfterSeconds,
    presses: 0,
    received: 0,
    hung: 0,
    snatched: 0,
    caught: 0,
    lunges: 0,
  };
}

export function createRoundState(mode, tuning) {
  const playerCount = MODE_PLAYER_COUNTS[mode];
  if (playerCount === undefined) throw new Error(`Unknown mode "${mode}"`);
  return {
    mode,
    cycle: 0,
    isDay: true,
    phaseSecondsLeft: tuning.daySeconds,
    secondsLeft: tuning.roundSeconds,
    elapsedSeconds: 0,
    finished: false,
    cartSocks: tuning.cart.socksPerDay,
    yards: [[], []],
    nextSockId: 0,
    players: Array.from({ length: playerCount }, (unused, index) => createPlayerState(index, tuning)),
  };
}

// 这个位置在谁的院子里
export const yardAt = ({ x }, tuning) => (x < tuning.fence.x ? 0 : 1);

// 挂在这个位置的一只袜子每个黎明得到的分数
export function pointsAt({ x }, tuning) {
  const { width, highestPoints } = tuning.strips;
  return Math.min(highestPoints, 1 + Math.floor(Math.abs(x - tuning.fence.x) / width));
}

export const isWarning = (round, tuning) => round.phaseSecondsLeft <= tuning.warningSeconds;

export const walkSpeed = ({ socks }, tuning) => tuning.walk.speed - tuning.walk.slowPerSock * socks;

export const lungeLength = (secondsSinceLunge, { lunge }) => lunge.distance * Math.min(1, secondsSinceLunge / lunge.fullAfterSeconds);

// 玩家 index 现在按下动作键会发生什么：'catch'、'hang'、'snatch' 或 'lunge'，按这个顺序取第一个成立的
export function keyEffect(round, index, tuning) {
  const player = round.players[index];
  const rival = round.players[1 - index];
  const isHome = yardAt(player, tuning) === index;
  if (!round.isDay && isHome && yardAt(rival, tuning) === index && distanceBetween(player, rival) <= tuning.catch.reach) return 'catch';
  if (isHome && player.socks > 0 && round.yards[index].every((sock) => distanceBetween(sock, player) > tuning.hang.spacing)) return 'hang';
  if (!round.isDay && !isHome && player.socks < tuning.armsHold && nearestSock(round, index, tuning) !== null) return 'snatch';
  return 'lunge';
}

// 对手院子里玩家 index 够得到的袜子里最近的一只
function nearestSock({ players, yards }, index, tuning) {
  let nearest = null;
  let nearestDistance = tuning.snatch.reach;
  for (const sock of yards[1 - index]) {
    const distance = distanceBetween(sock, players[index]);
    if (distance > nearestDistance || (nearest !== null && distance === nearestDistance)) continue;
    nearest = sock;
    nearestDistance = distance;
  }
  return nearest;
}

// 在 yard 里的一个位置挂上 count 只袜子
function hangSocks(round, yard, { x, y }, count) {
  const socks = Array.from({ length: count }, (unused, position) => ({ id: round.nextSockId + position, x, y }));
  return { ...round, nextSockId: round.nextSockId + count, yards: replaceAt(round.yards, yard, [...round.yards[yard], ...socks]) };
}

const changePlayer = (round, index, changes) => ({ ...round, players: replaceAt(round.players, index, { ...round.players[index], ...changes }) });

const PRESSES = {
  catch(round, index, tuning) {
    const player = round.players[index];
    const thief = round.players[1 - index];
    const kept = Math.min(tuning.armsHold - player.socks, thief.socks);
    const hung = hangSocks(round, index, thief, thief.socks - kept);
    const caught = changePlayer(hung, index, { socks: player.socks + kept, caught: player.caught + 1 });
    return {
      round: changePlayer(caught, 1 - index, { x: tuning.catch.sentHomeX[1 - index], socks: 0, lungeSecondsLeft: 0 }),
      event: { type: 'catch', player: index, x: thief.x, y: thief.y, socks: thief.socks },
    };
  },

  hang(round, index) {
    const { x, y, socks, hung } = round.players[index];
    return { round: changePlayer(hangSocks(round, index, { x, y }, 1), index, { socks: socks - 1, hung: hung + 1 }), event: { type: 'hang', player: index, x, y } };
  },

  snatch(round, index, tuning) {
    const { socks, snatched } = round.players[index];
    const taken = nearestSock(round, index, tuning);
    const yards = replaceAt(round.yards, 1 - index, round.yards[1 - index].filter((sock) => sock !== taken));
    return {
      round: changePlayer({ ...round, yards }, index, { socks: socks + 1, snatched: snatched + 1 }),
      event: { type: 'snatch', player: index, x: taken.x, y: taken.y },
    };
  },

  lunge(round, index, tuning, direction) {
    const { x, y, secondsSinceLunge, lunges } = round.players[index];
    return {
      round: changePlayer(round, index, {
        lungeSecondsLeft: tuning.lunge.seconds,
        lungeSpeed: lungeLength(secondsSinceLunge, tuning) / tuning.lunge.seconds,
        lungeDirection: direction,
        secondsSinceLunge: 0,
        lunges: lunges + 1,
      }),
      event: { type: 'lunge', player: index, x, y },
    };
  },
};

// 玩家 index 按下动作键。direction 是 lunge 的方向，长度为 1，省略时是他最后行走的方向
export function pressKey(round, index, tuning, direction = round.players[index].facing) {
  const pressed = changePlayer(round, index, { presses: round.players[index].presses + 1 });
  return PRESSES[keyEffect(round, index, tuning)](pressed, index, tuning, direction);
}

function movePlayer(player, index, isDay, seconds, move, tuning) {
  const { walkingArea, fence } = tuning;
  const lungeSeconds = Math.min(seconds, player.lungeSecondsLeft);
  const walkPixels = walkSpeed(player, tuning) * (seconds - lungeSeconds);
  const lungePixels = player.lungeSpeed * lungeSeconds;
  const left = isDay && index === 1 ? fence.x + fence.gap : walkingArea.left;
  const right = isDay && index === 0 ? fence.x - fence.gap : walkingArea.right;
  const moveLength = Math.hypot(move.x, move.y);
  return {
    ...player,
    x: clamp(player.x + player.lungeDirection.x * lungePixels + move.x * walkPixels, left, right),
    y: clamp(player.y + player.lungeDirection.y * lungePixels + move.y * walkPixels, walkingArea.top, walkingArea.bottom),
    facing: moveLength > 0 ? { x: move.x / moveLength, y: move.y / moveLength } : player.facing,
    lungeSecondsLeft: player.lungeSecondsLeft - lungeSeconds,
    secondsSinceLunge: player.secondsSinceLunge + seconds,
  };
}

// 推车旁边、手里还放得下的玩家，每 secondsPerSock 秒得到一只袜子
function loadFromCart(round, index, seconds, tuning, events) {
  const player = round.players[index];
  const { cart, armsHold } = tuning;
  if (!round.isDay || round.cartSocks === 0 || player.socks === armsHold || distanceBetween(player, cart) > cart.reach) {
    return player.loadSeconds === 0 ? round : changePlayer(round, index, { loadSeconds: 0 });
  }
  const loadSeconds = player.loadSeconds + seconds;
  const count = Math.min(Math.floor(loadSeconds / cart.secondsPerSock), armsHold - player.socks, round.cartSocks);
  for (let sock = 1; sock <= count; sock += 1) events.push({ type: 'receive', player: index, x: player.x, y: player.y, socks: player.socks + sock });
  return changePlayer({ ...round, cartSocks: round.cartSocks - count }, index, {
    loadSeconds: loadSeconds - count * cart.secondsPerSock,
    socks: player.socks + count,
    received: player.received + count,
  });
}

// 黎明：在对手院子里的玩家回到自己的院子，手里的袜子挂在他站着的地方；然后每只挂着的袜子得分
function countAtDawn(round, tuning, events) {
  let current = round;
  round.players.forEach((player, index) => {
    if (yardAt(player, tuning) === index) return;
    current = changePlayer(hangSocks(current, 1 - index, player, player.socks), index, { x: tuning.starts[index].x, socks: 0, lungeSecondsLeft: 0 });
  });
  current.yards.forEach((yard, index) => {
    const counted = yard.map((sock) => ({ type: 'count', player: index, x: sock.x, y: sock.y, points: pointsAt(sock, tuning) }));
    events.push(...counted);
    const points = counted.reduce((sum, sock) => sum + sock.points, 0);
    current = changePlayer(current, index, { score: current.players[index].score + points });
  });
  return current;
}

function endPhase(round, tuning, events) {
  if (round.isDay) {
    events.push({ type: 'dusk' });
    return { ...round, isDay: false, phaseSecondsLeft: tuning.nightSeconds };
  }
  events.push({ type: 'dawn' });
  const counted = countAtDawn(round, tuning, events);
  if (round.cycle === tuning.cycles - 1) return { ...counted, secondsLeft: 0, finished: true };
  return { ...counted, cycle: round.cycle + 1, isDay: true, phaseSecondsLeft: tuning.daySeconds, cartSocks: tuning.cart.socksPerDay };
}

// 时间前进 seconds 秒，在白天与夜晚的交界处分成两段计算。moves[index] 是玩家 index 的移动向量，长度不超过 1。
// 返回新的 round 与这段时间里的 events，按发生的顺序排列
export function advanceRound(round, seconds, moves, tuning) {
  const events = [];
  let current = round;
  let remaining = seconds;
  while (remaining > 0 && !current.finished) {
    const slice = Math.min(remaining, current.phaseSecondsLeft);
    current = {
      ...current,
      players: current.players.map((player, index) => movePlayer(player, index, current.isDay, slice, moves[index], tuning)),
      phaseSecondsLeft: current.phaseSecondsLeft - slice,
      elapsedSeconds: current.elapsedSeconds + slice,
      secondsLeft: Math.max(0, current.secondsLeft - slice),
    };
    for (const index of current.players.keys()) current = loadFromCart(current, index, slice, tuning, events);
    remaining -= slice;
    if (current.phaseSecondsLeft <= 0) current = endPhase(current, tuning, events);
  }
  return { round: current, events };
}

// 结算画面使用的成绩。leader 是得分更高的玩家的编号，得分相同时是 null
export function roundResult({ mode, players }) {
  const [first, second] = players.map((player) => player.score);
  return {
    mode,
    reason: 'timeUp',
    players: players.map(({ score, hung, snatched, caught }) => ({ score, hung, snatched, caught })),
    leader: first === second ? null : first > second ? 0 : 1,
  };
}

// 一次按下是不是 tap：时间短，而且几乎没有移动
export function isTap(milliseconds, travel, tuning) {
  return milliseconds <= tuning.input.tapMilliseconds && travel <= tuning.input.tapTravel;
}
