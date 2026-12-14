// 浏览器测试共用的部分：从 window.game 读出一局的局面，再用真实的键盘事件操纵 player。
// bot 的两种 policy 只差一条：'always-borrow' 在 shade 靠近时借速度，'never-borrow' 从不借。
import assert from 'node:assert/strict';
import { TUNING } from '../src/tuning.js';

export const POLICIES = ['always-borrow', 'never-borrow'];

const TICK_MILLISECONDS = 50;
// 没在出借的 shade 进入这个距离，'always-borrow' 就借速度
const BORROW_RANGE = 170;
// 比这个距离更远的 shade 不影响 bot 选方向
const THREAT_RANGE = 220;
// bot 为每个方向预估这么久以后的局面
const LOOKAHEAD_SECONDS = 0.35;
// 危险程度的权重远大于到 mote 的距离：先躲 shade，同样安全时才比较哪边离 mote 近
const DANGER_WEIGHT = 10000;

const DIAGONAL = Math.SQRT1_2;
const MOVES = [
  { keys: [], x: 0, y: 0 },
  { keys: ['ArrowRight'], x: 1, y: 0 },
  { keys: ['ArrowRight', 'ArrowDown'], x: DIAGONAL, y: DIAGONAL },
  { keys: ['ArrowDown'], x: 0, y: 1 },
  { keys: ['ArrowLeft', 'ArrowDown'], x: -DIAGONAL, y: DIAGONAL },
  { keys: ['ArrowLeft'], x: -1, y: 0 },
  { keys: ['ArrowLeft', 'ArrowUp'], x: -DIAGONAL, y: -DIAGONAL },
  { keys: ['ArrowUp'], x: 0, y: -1 },
  { keys: ['ArrowRight', 'ArrowUp'], x: DIAGONAL, y: -DIAGONAL },
];

export const distance = (first, second) => Math.hypot(first.x - second.x, first.y - second.y);

export const nearest = (origin, objects) =>
  objects
    .map((object) => ({ ...object, distance: distance(origin, object) }))
    .sort((first, second) => first.distance - second.distance)[0];

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

// 点 point 到线段 start–end 的最短距离
function distanceToSegment(point, start, end) {
  const lengthSquared = (end.x - start.x) ** 2 + (end.y - start.y) ** 2;
  if (lengthSquared === 0) return distance(point, start);
  const along = ((point.x - start.x) * (end.x - start.x) + (point.y - start.y) * (end.y - start.y)) / lengthSquared;
  const fraction = clamp(along, 0, 1);
  return distance(point, { x: start.x + (end.x - start.x) * fraction, y: start.y + (end.y - start.y) * fraction });
}

// play scene 不在运行时返回 null（一局结束与读取之间存在先后顺序）。
// wallMilliseconds 与 state.elapsedSeconds 在同一帧里读出，用来核对游戏时钟与真实时间是否一致。
export const readRound = (page) =>
  page.evaluate(() => {
    if (!window.game.scene.isActive('play')) return null;
    const scene = window.game.scene.getScene('play');
    const position = (object) => ({ x: object.x, y: object.y });
    return {
      state: { ...scene.state },
      wallMilliseconds: performance.now(),
      frame: window.game.loop.frame,
      player: {
        ...position(scene.player),
        speed: scene.player.body.velocity.length(),
        maxSpeed: scene.player.body.maxSpeed,
      },
      motes: scene.motes.getChildren().map(position),
      shades: scene.shades.getChildren().map((shade) => ({
        ...position(shade),
        speed: shade.body.velocity.length(),
        lending: shade === scene.lender,
        loansGiven: shade.getData('loansGiven'),
        marks: shade
          .getData('marks')
          .filter((mark) => mark.visible)
          .map(position),
      })),
      tetherVisible: scene.tether.visible,
      loanRingVisible: scene.loanRing.visible,
    };
  });

// 朝 target 走需要按住的方向键
export function keysToward(from, target) {
  const keys = new Set();
  if (target.x > from.x + 8) keys.add('ArrowRight');
  if (target.x < from.x - 8) keys.add('ArrowLeft');
  if (target.y > from.y + 8) keys.add('ArrowDown');
  if (target.y < from.y - 8) keys.add('ArrowUp');
  return keys;
}

// 返回一个函数：让 page 上按住的方向键变成 wanted 这一组
export function keyHolder(page) {
  const held = new Set();
  return async (wanted) => {
    for (const key of [...held]) {
      if (!wanted.has(key)) {
        await page.keyboard.up(key);
        held.delete(key);
      }
    }
    for (const key of wanted) {
      if (!held.has(key)) {
        await page.keyboard.down(key);
        held.add(key);
      }
    }
  };
}

// 一个方向的评分，越小越好：走完这一段以后离没在出借的 shade 有多近，途中离目标 mote 有多近
function rateMove(move, round, threats, mote) {
  const { player } = round;
  const reach = player.maxSpeed * LOOKAHEAD_SECONDS;
  const margin = TUNING.player.radius;
  const end = {
    x: clamp(player.x + move.x * reach, margin, TUNING.view.width - margin),
    y: clamp(player.y + move.y * reach, margin, TUNING.view.height - margin),
  };
  const middle = { x: (player.x + end.x) / 2, y: (player.y + end.y) / 2 };
  let danger = 0;
  for (const threat of threats) {
    // shade 在这段时间里也在朝 player 追
    const closing = threat.speed * LOOKAHEAD_SECONDS;
    for (const [point, share] of [[middle, 0.5], [end, 1]]) {
      const gap = Math.max(0, distance(threat, point) - closing * share);
      danger += Math.max(0, 1 - gap / THREAT_RANGE) ** 2;
    }
  }
  return danger * DANGER_WEIGHT + distanceToSegment(mote, player, end);
}

// bot 在一个 tick 里的决定：按住哪些方向键，要不要按 Space 借速度
export function decide(round, policy) {
  const threats = round.shades.filter((shade) => !shade.lending);
  const mote = nearest(round.player, round.motes);
  const ratedMoves = MOVES.map((move) => ({ move, rating: rateMove(move, round, threats, mote) }));
  const best = ratedMoves.sort((first, second) => first.rating - second.rating)[0].move;
  const threat = nearest(round.player, threats);
  const borrow =
    policy === 'always-borrow' &&
    round.state.loanSecondsLeft === 0 &&
    threat !== undefined &&
    threat.distance < BORROW_RANGE;
  return { keys: new Set(best.keys), borrow };
}

// 让 bot 用真实的键盘事件打完当前这一局。inspect 在每个 tick 拿到读出的局面。
// 返回这一局里第一次与最后一次读到的局面。
export async function playRound(page, policy, inspect = () => {}) {
  const hold = keyHolder(page);
  const deadline = Date.now() + (TUNING.roundSeconds + 20) * 1000;
  let first = null;
  let last = null;
  for (;;) {
    const round = await readRound(page);
    if (round === null || round.state.finished) break;
    assert.ok(Date.now() < deadline, 'the round ends within its time limit');
    inspect(round);
    first ??= round;
    last = round;
    const { keys, borrow } = decide(round, policy);
    await hold(keys);
    if (borrow) await page.keyboard.press('Space');
    await page.waitForTimeout(TICK_MILLISECONDS);
  }
  await hold(new Set());
  return { first, last };
}
