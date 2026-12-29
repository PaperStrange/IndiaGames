// 纯规则函数：只做计算，不依赖 Phaser，可以直接在 Node 里测试。
// 一局的状态是一个对象（round），改变状态的函数都返回新的 round，传入的 round 保持不变。
// 每个函数返回 { round, happenings }。happenings 按顺序列出刚刚发生的事，每一项的 id 是 src/events.js 里 EVENTS 的一项。
import { WAYS } from './neighbours.js';

// round 的形状：
//   secondsLeft, elapsedSeconds, finished
//   seats       每个位置上的邻居，空着的位置是 null。邻居是 { person, part, way, cutsLeft, lightSecondsLeft, lightSeconds }
//   place       刀现在停在哪一个位置
//   glowSeconds 果子放上刀下面的案板之后经过的时间，案板上没有果子的时候是 0
//   stuckSecondsLeft, restSecondsLeft  刀还要卡住、还要休息多久
//   nextArrivalSeconds                 下一个邻居还有多久到
//   coins, servedWays, lostCount       挣到的钱，得到果子的邻居买了什么（按顺序），光熄灭之后离开的人数
export function createRoundState(tuning) {
  return {
    secondsLeft: tuning.roundSeconds,
    elapsedSeconds: 0,
    finished: false,
    seats: tuning.seats.x.map(() => null),
    place: 0,
    glowSeconds: 0,
    stuckSecondsLeft: 0,
    restSecondsLeft: 0,
    nextArrivalSeconds: tuning.arrival.firstSeconds,
    arrivedCount: 0,
    coins: tuning.startCoins,
    cleanCuts: 0,
    dullCuts: 0,
    servedWays: [],
    lostCount: 0,
  };
}

const replaceAt = (list, position, value) => list.map((current, index) => (index === position ? value : current));

// 站在刀前面的邻居，没有人的时候是 null
export const facedNeighbour = (round) => round.seats[round.place];

// 离光从刀下面经过的时刻还有多少秒，最近的一次刚刚过去时是负数。第一次经过在 passSeconds
export function secondsToPass({ glowSeconds }, { knife: { passSeconds } }) {
  const passNumber = Math.max(1, Math.round(glowSeconds / passSeconds));
  return passNumber * passSeconds - glowSeconds;
}

export const isGlowUnderKnife = (round, tuning) => Math.abs(secondsToPass(round, tuning)) <= tuning.knife.cleanSeconds;

// 刀能够落下：前面有邻居，刀没有卡住，也不在休息
export const canCut = (round) =>
  !round.finished && facedNeighbour(round) !== null && round.stuckSecondsLeft === 0 && round.restSecondsLeft === 0;

export const lightShare = ({ lightSecondsLeft, lightSeconds }) => lightSecondsLeft / lightSeconds;

// 身上还亮着的方块数。光没有熄灭的时候至少有一块
export const litBlocks = (neighbour, { light: { blocks } }) => Math.ceil(lightShare(neighbour) * blocks);

export function createNeighbour({ person, part, way }, tuning) {
  const { cuts, lightSeconds } = tuning.ways[way];
  return { person, part, way, cuts, cutsLeft: cuts, lightSeconds, lightSecondsLeft: lightSeconds };
}

// 时间前进 seconds 秒。nextPerson(arrivedCount) 给出下一个邻居：{ person, part, way }
export function advanceRound(round, seconds, tuning, nextPerson) {
  const happenings = [];
  let { coins, lostCount, arrivedCount, nextArrivalSeconds } = round;
  const elapsedSeconds = round.elapsedSeconds + seconds;

  const seats = round.seats.map((neighbour, seat) => {
    if (neighbour === null) return null;
    const lightSecondsLeft = Math.max(0, neighbour.lightSecondsLeft - seconds);
    if (lightSecondsLeft > 0) return { ...neighbour, lightSecondsLeft };
    lostCount += 1;
    coins = Math.max(0, coins - tuning.light.lostCoins);
    happenings.push({ id: 'lightOut', seat, neighbour, coins: -tuning.light.lostCoins });
    return null;
  });

  // 有空位的时候，到下一个邻居来的时间才往前走
  const freeSeat = seats.indexOf(null);
  if (freeSeat !== -1) nextArrivalSeconds -= seconds;
  if (freeSeat !== -1 && nextArrivalSeconds <= 0) {
    seats[freeSeat] = createNeighbour(nextPerson(arrivedCount), tuning);
    arrivedCount += 1;
    nextArrivalSeconds = tuning.arrival.nextSeconds;
    happenings.push({ id: 'arrive', seat: freeSeat, neighbour: seats[freeSeat] });
  }

  const staysOnBoard = round.seats[round.place] !== null && seats[round.place] !== null;
  return {
    happenings,
    round: {
      ...round,
      elapsedSeconds,
      secondsLeft: Math.max(0, round.secondsLeft - seconds),
      seats,
      glowSeconds: staysOnBoard ? round.glowSeconds + seconds : 0,
      stuckSecondsLeft: Math.max(0, round.stuckSecondsLeft - seconds),
      restSecondsLeft: Math.max(0, round.restSecondsLeft - seconds),
      nextArrivalSeconds,
      arrivedCount,
      coins,
      lostCount,
    },
  };
}

// 按一次刀。结果是 cut（clean cut）、dull（刀卡住）或 refused（现在没有作用）；最后一刀之后还有 sale
export function pressKnife(round, tuning) {
  const seat = round.place;
  if (!canCut(round)) return { round, happenings: [{ id: 'refused', seat }] };
  const neighbour = facedNeighbour(round);
  if (!isGlowUnderKnife(round, tuning)) {
    return {
      round: { ...round, dullCuts: round.dullCuts + 1, stuckSecondsLeft: tuning.knife.stuckSeconds },
      happenings: [{ id: 'dull', seat, neighbour }],
    };
  }
  const cutsLeft = neighbour.cutsLeft - 1;
  const after = { ...round, cleanCuts: round.cleanCuts + 1, restSecondsLeft: tuning.knife.restSeconds };
  const cut = { id: 'cut', seat, neighbour, way: neighbour.way, cutNumber: neighbour.cuts - cutsLeft };
  if (cutsLeft > 0) return { round: { ...after, seats: replaceAt(round.seats, seat, { ...neighbour, cutsLeft }) }, happenings: [cut] };

  const thanks = lightShare(neighbour) > tuning.light.thanksLightShare ? tuning.light.thanksCoins : 0;
  const coins = tuning.ways[neighbour.way].pay + thanks;
  return {
    round: {
      ...after,
      seats: replaceAt(round.seats, seat, null),
      glowSeconds: 0,
      coins: round.coins + coins,
      servedWays: [...round.servedWays, neighbour.way],
    },
    happenings: [cut, { id: 'sale', seat, neighbour, coins, thanks }],
  };
}

// 一局还在进行时返回 null
export const roundEndReason = ({ secondsLeft }) => (secondsLeft === 0 ? 'timeUp' : null);

export const roundResult = ({ coins, servedWays, lostCount }, reason) => ({
  reason,
  coins,
  served: servedWays.length,
  wild: servedWays.filter((way) => way === WAYS[0]).length,
  lost: lostCount,
});
