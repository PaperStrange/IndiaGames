// 自动操作的玩家，纯函数：看到场地，返回这一刻的操作，不依赖 Phaser。
// 标题画面后面的演示（src/scenes/demo-scene.js）与 tests/quick.mjs 用它们玩一局。
//
// field 是某一刻的场地：
//   { players: [{ x, y, isIn, canAct }], motes: [{ x, y }], shades: [{ x, y }] }
// players 按玩家编号排列；isIn 为 false 的玩家已经出局，canAct 表示他现在可以 dash。
// 返回的操作是 { x, y, act }：x 与 y 是 -1、0 或 1，表示按住的方向；act 为 true 时按一次动作键。

// shade 在这个距离以内时要对它作出反应
const SHADE_NEAR_WORLD_PIXELS = 170;
// 与目标的距离在一个轴上小于这个值时，不再按这个轴的方向键
const ARRIVED_WORLD_PIXELS = 8;

const REST = { x: 0, y: 0, act: false };

function nearest(origin, points) {
  let chosen = null;
  let chosenDistance = Infinity;
  for (const point of points) {
    const distance = Math.hypot(point.x - origin.x, point.y - origin.y);
    if (distance < chosenDistance) {
      chosen = point;
      chosenDistance = distance;
    }
  }
  return chosen === null ? null : { x: chosen.x, y: chosen.y, distance: chosenDistance };
}

const axisToward = (from, to) => (Math.abs(to - from) <= ARRIVED_WORLD_PIXELS ? 0 : Math.sign(to - from));

const moveToward = (player, goal) => ({ x: axisToward(player.x, goal.x), y: axisToward(player.y, goal.y), act: false });

function moveAway(player, danger) {
  const { x, y } = moveToward(player, danger);
  return { x: x === 0 ? 0 : -x, y: y === 0 ? 0 : -y, act: false };
}

// 靠近的 shade：可以 dash 时朝它 dash，冷却中就离开它。附近没有 shade 时返回 null
function answerNearShade(player, shade) {
  if (shade === null || shade.distance >= SHADE_NEAR_WORLD_PIXELS) return null;
  return player.canAct ? { ...moveToward(player, shade), act: true } : moveAway(player, shade);
}

// 收集者：走向最近的 mote，只对靠近的 shade 作出反应
export function collectMotes(field, index) {
  const player = field.players[index];
  if (!player.isIn) return REST;
  const answer = answerNearShade(player, nearest(player, field.shades));
  if (answer !== null) return answer;
  const mote = nearest(player, field.motes);
  return mote === null ? REST : moveToward(player, mote);
}

// 失败者：一直走向最近的 shade，从不 dash，直到出局。检查用它看一个玩家出局之后的样子
export function walkIntoShades(field, index) {
  const player = field.players[index];
  const shade = player.isIn ? nearest(player, field.shades) : null;
  return shade === null ? REST : moveToward(player, shade);
}

// 猎人：可以 dash 时走向最近的 shade 并撞碎它，场地上没有 shade 或者正在冷却时收集 mote
export function huntShades(field, index) {
  const player = field.players[index];
  if (!player.isIn) return REST;
  const shade = nearest(player, field.shades);
  const answer = answerNearShade(player, shade);
  if (answer !== null) return answer;
  return shade !== null && player.canAct ? moveToward(player, shade) : collectMotes(field, index);
}

// 标题画面后面的演示里每个玩家的 bot，按玩家编号排列。两个猎人走向同一个 shade，所以他们很快相遇
export const DEMO_BOTS = [huntShades, huntShades];
