// 短片里两个玩家的操作，scripts/capture-play.mjs 的 --player 指定这个 module，例如
//   node scripts/capture-play.mjs clip bless-you bless-you/dist <clip.mp4> --player bless-you/tests/turns.mjs
// takeTurn(page) 用两个玩家真实的键做一件事，然后返回；它被反复调用，直到短片或者一局结束。
// 前三次调用依次是：两人互相走近，红方吸满再打中黄方；黄方吸满，红方走开，黄方打空；两人回到各自的一侧。之后重新开始。
import { TUNING } from '../src/tuning.js';
import { createKeyHolder, directionKeys } from './play.mjs';
import { PLAYER_KEYS } from './game.mjs';

const [RED, YELLOW] = [0, 1];
const KEYS = PLAYER_KEYS.duo;
const READ_MILLISECONDS = 40;
const HIT_DISTANCE = TUNING.sneeze.longestReach * 0.6;
const SAFE_DISTANCE = TUNING.sneeze.longestReach * 1.2;
// 朝一个地方走，横向或者纵向的距离不到这么远时，不再按那个方向的键
const ARRIVE_DISTANCE = 20;
// 一件事最多用这么多秒，吸满之后忍得住的时间比它短
const LONGEST_SCENE_SECONDS = 8;

const HOME = [
  { x: TUNING.field.left + 220, y: TUNING.field.top + TUNING.field.height / 2 },
  { x: TUNING.field.left + TUNING.field.width - 220, y: TUNING.field.top + TUNING.field.height / 2 },
];

const stepToward = (from, to) => {
  const axis = (distance) => (Math.abs(distance) < ARRIVE_DISTANCE ? 0 : Math.sign(distance));
  return { x: axis(to.x - from.x), y: axis(to.y - from.y) };
};
const stepAway = (from, other) => {
  // 走到场地的边缘之后沿着墙离开
  const { left, top, width, height } = TUNING.field;
  const target = { x: from.x > other.x ? left + width : left, y: from.y > other.y ? top + height : top };
  return stepToward(from, target);
};
const distanceBetween = (one, other) => Math.hypot(one.x - other.x, one.y - other.y);
const isFull = ({ breathSeconds }) => breathSeconds !== null && breathSeconds >= TUNING.breath.fullSeconds;
const REST = { x: 0, y: 0 };

// 每件事是一个函数 (players, hasSneezed) => 每个玩家的 { x, y, act }，结束时返回 null。
// hasSneezed 表示这件事里 SNEEZERS 指定的玩家已经打出了喷嚏
const SCENES = [
  // 红方吸满之后走到黄方身边再放开
  ([red, yellow], hasSneezed) => {
    if (hasSneezed) return null;
    const isClose = distanceBetween(red, yellow) < HIT_DISTANCE;
    const letsGo = isFull(red) && isClose && yellow.safeSecondsLeft === 0;
    return [{ ...(isClose && isFull(red) ? REST : stepToward(red, yellow)), act: !letsGo }, { ...(isClose ? REST : stepToward(yellow, red)), act: false }];
  },
  // 黄方吸满之后，等红方走远了才放开
  ([red, yellow], hasSneezed) => {
    if (hasSneezed) return null;
    const isFar = distanceBetween(red, yellow) > SAFE_DISTANCE;
    return [{ ...stepAway(red, yellow), act: false }, { ...(isFar ? stepToward(yellow, red) : REST), act: !(isFull(yellow) && isFar) }];
  },
  ([red, yellow]) => {
    const steps = [stepToward(red, HOME[RED]), stepToward(yellow, HOME[YELLOW])];
    return steps.every(({ x, y }) => x === 0 && y === 0) ? null : steps.map((step) => ({ ...step, act: false }));
  },
];
const SNEEZERS = [RED, YELLOW, null];

// describeRound 只在检查的页面里有，这里从 play scene 读取同样的状态。一局已经结束时返回 null
const readPlayers = (page) =>
  page.evaluate(() => {
    if (!window.game.scene.isActive('play')) return null;
    const { players } = window.game.scene.getScene('play').state;
    return players.map(({ x, y, breathSeconds, safeSecondsLeft, sneezes }) => ({ x, y, breathSeconds, safeSecondsLeft, sneezes }));
  });

let sceneIndex = 0;

export default async function takeTurn(page) {
  const playScene = SCENES[sceneIndex];
  const sneezer = SNEEZERS[sceneIndex];
  sceneIndex = (sceneIndex + 1) % SCENES.length;
  const hold = createKeyHolder(page);
  const giveUpAt = Date.now() + LONGEST_SCENE_SECONDS * 1000;
  let sneezesBefore = null;
  while (Date.now() < giveUpAt) {
    const players = await readPlayers(page);
    if (players === null) break;
    sneezesBefore ??= players.map(({ sneezes }) => sneezes);
    const wanted = playScene(players, sneezer !== null && players[sneezer].sneezes > sneezesBefore[sneezer]);
    if (wanted === null) break;
    await hold(new Set(wanted.flatMap((step, index) => [...directionKeys(KEYS[index], step), ...(step.act ? [KEYS[index].act] : [])])));
    await page.waitForTimeout(READ_MILLISECONDS);
  }
  await hold(new Set());
}
