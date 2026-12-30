// 自动操作的玩家，不依赖 Phaser：看到一夜的状态（round 与 rules，形状见 rules.js 与 nights.js），返回这一刻的操作。
// 返回的操作是 { x, y, act }：x 是 -1 或 1 时按一次左或右，y 是 -1 或 1 时按一次上或下，act 为 true 时按一次刀。
import { canCut, facedNeighbour, isAsking, isGlowUnderKnife, isKnifeFree, pieceUnderKnife, readySource, SHELF } from './rules.js';

const REST = { x: 0, y: 0, act: false };

// 两种手。lookSeconds 是转到一个人面前之后，看清楚他要什么用掉的时间；missShare 是切得太早的比例。两个数都是猜测
export const HANDS = {
  practised: { lookSeconds: 0.5, missShare: 0.03 },
  newcomer: { lookSeconds: 2, missShare: 0.2 },
};

// 等着的人的次序：快要失去感谢的钱的人在前面，然后是光最少的人
function urgency(neighbour, { light }) {
  const thanksSeconds = neighbour.lightSecondsLeft - light.thanksLightShare * neighbour.lightSeconds;
  return thanksSeconds > 0 ? thanksSeconds : 100 + neighbour.lightSecondsLeft;
}

// 接下来要服务的 place。第一个人来之前留在原来的地方；之后没有人等着的时候去架子前面切招牌上的果子，架子满了就留在原来的地方
function chooseTarget(round, rules, isHidingWild) {
  if (round.arrivedCount === 0) return round.place;
  const waiting = round.seats.flatMap((neighbour, seat) => {
    if (neighbour === null || (isHidingWild && neighbour.way === 'wild')) return [];
    return [{ seat, urgency: urgency(neighbour, rules) }];
  });
  if (waiting.length > 0) return waiting.reduce((best, next) => (next.urgency < best.urgency ? next : best)).seat;
  return isHidingWild || round.shelf.length < rules.shelfPlaces ? SHELF : round.place;
}

// 玩家此刻知道探照灯就要来了：听得见 Osric 的铃的时候等铃响，没有铃的时候从 CHECK! 开始就要小心
const isLightNear = ({ meter }, { bellSeconds }) => meter.lightSecondsLeft !== null && (bellSeconds === 0 || meter.hasRung);

// 创建一个玩家。random 只属于这个玩家。
//   answers        { 故事: 回答 }，两次都这样回答
//   dodgesCheck    探照灯要来的时候，是否离开 wild。被抓住不用付钱的一夜，以及箱子里还有果子的时候，不用离开
export function createPlayer(hand, random, { answers = { hand: 'sealed', meter: 'serve' }, dodgesCheck = true } = {}) {
  let lastPlace = null;
  let lastPerson = null;
  let readyAt = 0;
  let missesThisPass = false;
  let wasUnderKnife = false;
  return (round, rules) => {
    const neighbour = facedNeighbour(round);
    // 换了位置，或者换了人，就要重新看一次
    if (round.place !== lastPlace || (neighbour?.person ?? null) !== lastPerson) {
      if (neighbour !== null) readyAt = round.elapsedSeconds + hand.lookSeconds;
      lastPlace = round.place;
      lastPerson = neighbour?.person ?? null;
    }
    const isHidingWild = dodgesCheck && isLightNear(round, rules) && rules.meter.fineCoins > 0 && round.boxLeft === 0;
    const piece = pieceUnderKnife(round);
    const isBusy =
      (neighbour !== null && !(isHidingWild && neighbour.way === 'wild')) || (round.place === SHELF && piece !== null && piece.cutsLeft < piece.cuts && !isHidingWild);
    if (!isBusy) {
      const target = chooseTarget(round, rules, isHidingWild);
      if (target !== round.place) return { ...REST, x: Math.sign(target - round.place) };
    }
    if (round.elapsedSeconds < readyAt) return REST;
    if (isAsking(neighbour)) {
      const choice = neighbour.visit.answers.indexOf(answers[neighbour.visit.story]);
      return { ...REST, y: choice === 0 ? -1 : 1 };
    }
    if (isHidingWild && piece?.way === 'wild') return REST;
    if (readySource(round) !== null) return { ...REST, act: isKnifeFree(round) };

    const isUnderKnife = isGlowUnderKnife(round, rules);
    if (!isUnderKnife && wasUnderKnife) missesThisPass = random() < hand.missShare;
    wasUnderKnife = isUnderKnife;
    // 切得太早的一刀落在光经过之前 0.3 秒左右
    if (missesThisPass && canCut(round) && round.glowSeconds % rules.knife.passSeconds > rules.knife.passSeconds - 0.35) {
      missesThisPass = false;
      return { ...REST, act: true };
    }
    return { ...REST, act: canCut(round) && isUnderKnife };
  };
}

// 什么也不做的玩家
export const createIdlePlayer = () => () => REST;

// 不看光，一直按刀的玩家
export const createMashingPlayer = () => (round, rules) => {
  if (facedNeighbour(round) === null) {
    const target = chooseTarget(round, rules, false);
    if (target !== round.place) return { ...REST, x: Math.sign(target - round.place) };
  }
  if (isAsking(facedNeighbour(round))) return { ...REST, y: -1 };
  return { ...REST, act: canCut(round) };
};
