// 自动操作的玩家，纯函数：看到一局的状态（形状见 rules.js 的 createRoundState），返回这一刻的操作，不依赖 Phaser。
// 返回的操作是 { x, y, act }：x 与 y 是 -1、0 或 1，表示按住的方向；act 为 true 时按一次动作键。
import { canHear, canWhistle, countBelievers, isLampOn } from './rules.js';
import { TUNING } from './tuning.js';

// 没有面包可以拿的时候，在广场中央等待
const WAITING_PLACE = { x: 640, y: 360 };
// 与目标的距离在一个轴上小于这个值时，不再按这个轴的方向键
const ARRIVED_WORLD_PIXELS = 8;

// 灯亮了之后过多久按下。人每一次都有误差：每张照片依次使用 PRESS_ERRORS 里的一项，乘以 PRESS_SPREAD_SECONDS
const PRESS_SECONDS = 0.6;
const PRESS_SPREAD_SECONDS = 0.07;
const PRESS_ERRORS = [0.2, -1.1, 0.7, -0.4, 1.5, -0.7, 0, 1, -1.5, 0.4];

const axisToward = (from, to) => (Math.abs(to - from) <= ARRIVED_WORLD_PIXELS ? 0 : Math.sign(to - from));

// 玩家 index 现在吹哨之后，他与对手各有几只鸟
function forecast(round, index) {
  const rival = 1 - index;
  const believers = countBelievers(round.players[index], TUNING);
  const held = [0, 1].map((owner) => round.birds.filter((bird) => bird.owner === owner).length);
  const countHearing = (owner) => round.birds.filter((bird) => bird.owner === owner && canHear(round, bird)).length;
  const takenCount = Math.min(believers, countHearing(rival));
  const gatheredCount = Math.min(believers - takenCount, countHearing(null));
  return { believers, own: held[index], rival: held[rival], ownAfter: held[index] + takenCount + gatheredCount, rivalAfter: held[rival] - takenCount };
}

function wantsWhistle(round, index, smallestBelievers) {
  if (!canWhistle(round, index) || !isLampOn(round)) return false;
  const error = PRESS_ERRORS[(round.photoIndex + index * 3) % PRESS_ERRORS.length];
  const lampSeconds = round.elapsedSeconds - round.chance.photos[round.photoIndex].lampAt;
  if (lampSeconds < PRESS_SECONDS + PRESS_SPREAD_SECONDS * error) return false;

  const { believers, own, rival, ownAfter, rivalAfter } = forecast(round, index);
  if (believers < smallestBelievers) return false;
  // 为这张照片已经吹过，对手又取走了鸟：鸟一能听见就再吹一次
  if (round.players[index].lastWhistlePhotoIndex === round.photoIndex) return own < rival && ownAfter > rivalAfter;
  // 已经领先的时候，只在对手能够夺走这张照片时吹哨：他自己的鸟听不见之后就留在他的帽子上
  if (own > rival) {
    const threat = forecast(round, 1 - index);
    return threat.ownAfter >= threat.rivalAfter;
  }
  return ownAfter > rivalAfter;
}

// smallestBelievers 是至少有这么多只鸟相信的时候才吹哨
function followPlan(round, index, smallestBelievers) {
  const { x, y } = round.players[index];
  const goal = round.bread ?? WAITING_PLACE;
  return { x: axisToward(x, goal.x), y: axisToward(y, goal.y), act: wantsWhistle(round, index, smallestBelievers) };
}

// DESIGN.md 的 "Act"：至少 8 只鸟相信的时候就吹哨
export function playAct(round, index) {
  return followPlan(round, index, 8);
}

// 谨慎的计划：全部 12 只鸟都相信的时候才吹哨
export function playCareful(round, index) {
  return followPlan(round, index, TUNING.bird.count);
}
