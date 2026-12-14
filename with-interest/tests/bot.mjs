// 浏览器测试共用的部分：从 window.game 读出一局的局面，再用真实的键盘事件操纵 player。
// bot 的两种 policy 只差一条：'always-borrow' 在 shade 靠近时借速度，'never-borrow' 从不借。
import assert from 'node:assert/strict';
import { playerAcceleration, playerMaxSpeed, shadeSpeed } from '../src/rules.js';
import { TUNING } from '../src/tuning.js';

export const POLICIES = ['always-borrow', 'never-borrow'];

const TICK_MILLISECONDS = 50;
// 没在出借的 shade 进入这个距离，'always-borrow' 就借速度
const BORROW_RANGE = 170;

// bot 选方向的办法：对每个方向，按游戏的运动规则往后推演 HORIZON_SECONDS，给推演出的这一段打分，走分数最低的方向。
const HORIZON_SECONDS = 1.2;
const STEP_SECONDS = 0.05;
// 圆心距离小于这两个值，就是碰到 shade、收集到 mote
const TOUCH_DISTANCE = TUNING.player.radius + TUNING.shade.radius;
const PICKUP_DISTANCE = TUNING.player.radius + TUNING.mote.radius;
// 打分的各项都折算成“离目标 mote 的像素数”。
// HIT_COST：推演中被 shade 碰到，碰到得越早分数越高。
// CROWDING_COST：一个 shade 在整段推演里都贴着 player；两者的空隙达到 COMFORT_GAP 就不计。
// WALL_COST：推演的终点贴着 world 的边缘；离开边缘 WALL_COMFORT 就不计。
// MOTE_REWARD：推演中每收集到一个 mote 减去的分数。
// MOTE_CROWD_COST：选目标 mote 时，一个 shade 正好停在这个 mote 上算作多远的路；相距 MOTE_CROWD_RANGE 就不计。
const HIT_COST = 1e6;
const CROWDING_COST = 1500;
const COMFORT_GAP = 100;
const WALL_COST = 300;
const WALL_COMFORT = 90;
const MOTE_REWARD = 400;
const MOTE_CROWD_COST = 400;
const MOTE_CROWD_RANGE = 200;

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
        velocity: position(scene.player.body.velocity),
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

// 在页面里统计每条 life 是被哪一类 shade 夺走的：头顶带记号的（借出过 loan），还是从没借出过的。
// 游戏每一帧先做碰撞检查，再执行 scene 的 update，最后发出 postupdate。lives 在某一帧少了一条，
// 夺走它的就是此刻离 player 最近、碰撞检查时没在出借的 shade；这一帧里刚到期的 lender 在检查时还在出借。
export const countLivesTaken = (page) =>
  page.evaluate(() => {
    const scene = window.game.scene.getScene('play');
    const livesTaken = { byMarkedShades: 0, byUnmarkedShades: 0 };
    let lives = scene.state.lives;
    let lenderLastFrame = scene.lender;
    scene.events.on('postupdate', () => {
      const lenderAtCollision = scene.lender ?? lenderLastFrame;
      lenderLastFrame = scene.lender;
      if (scene.state.lives === lives) return;
      lives = scene.state.lives;
      const distanceToPlayer = (shade) => Math.hypot(shade.x - scene.player.x, shade.y - scene.player.y);
      const [biter] = scene.shades
        .getChildren()
        .filter((shade) => shade !== lenderAtCollision)
        .sort((first, second) => distanceToPlayer(first) - distanceToPlayer(second));
      livesTaken[biter.getData('loansGiven') > 0 ? 'byMarkedShades' : 'byUnmarkedShades'] += 1;
    });
    window.livesTaken = livesTaken;
  });

export const readLivesTaken = (page) => page.evaluate(() => window.livesTaken);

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

// 一个轴上的速度走一步：按着这个轴的方向键就加速，没按就按 damping 减速（与游戏里 Arcade physics 的规则相同）
const stepAxisVelocity = (velocity, direction, acceleration) =>
  direction === 0 ? velocity * TUNING.player.damping ** STEP_SECONDS : velocity + direction * acceleration * STEP_SECONDS;

// 一个方向的评分，越小越好。按游戏的运动规则推演 HORIZON_SECONDS：player 朝 move 的方向跑，
// 没在出借的 shade 追着它走；正在出借的 shade 等 loan 到期才醒来，醒来时多一份 interest。
function rateMove(move, round, targetMote) {
  const { state } = round;
  const margin = TUNING.player.radius;
  const position = { x: round.player.x, y: round.player.y };
  const velocity = { ...round.player.velocity };
  const shades = round.shades.map((shade) => ({
    x: shade.x,
    y: shade.y,
    wakesAtSeconds: shade.lending ? state.loanSecondsLeft : 0,
    speed: shadeSpeed(shade.loansGiven + (shade.lending ? 1 : 0), TUNING),
  }));
  const motesLeft = new Set(round.motes);
  const steps = Math.round(HORIZON_SECONDS / STEP_SECONDS);
  let crowding = 0;
  let motesCollected = 0;

  for (let step = 1; step <= steps; step += 1) {
    const seconds = step * STEP_SECONDS;
    const onLoan = seconds <= state.loanSecondsLeft;
    const maxSpeed = playerMaxSpeed(onLoan, TUNING);
    velocity.x = stepAxisVelocity(velocity.x, move.x, playerAcceleration(onLoan, TUNING));
    velocity.y = stepAxisVelocity(velocity.y, move.y, playerAcceleration(onLoan, TUNING));
    const speed = Math.hypot(velocity.x, velocity.y);
    if (speed > maxSpeed) {
      velocity.x *= maxSpeed / speed;
      velocity.y *= maxSpeed / speed;
    }
    const free = { x: position.x + velocity.x * STEP_SECONDS, y: position.y + velocity.y * STEP_SECONDS };
    position.x = clamp(free.x, margin, TUNING.view.width - margin);
    position.y = clamp(free.y, margin, TUNING.view.height - margin);
    // world 的边缘挡住 player 时，朝着边缘的那个速度分量归零
    if (position.x !== free.x) velocity.x = 0;
    if (position.y !== free.y) velocity.y = 0;

    for (const shade of shades) {
      if (seconds <= shade.wakesAtSeconds) continue;
      const apart = distance(shade, position);
      const stride = Math.min(apart, shade.speed * STEP_SECONDS);
      if (apart > 0) {
        shade.x += ((position.x - shade.x) / apart) * stride;
        shade.y += ((position.y - shade.y) / apart) * stride;
      }
      const gap = apart - stride - TOUCH_DISTANCE;
      if (gap <= 0 && seconds > state.safeSecondsLeft) return HIT_COST * (2 - seconds / HORIZON_SECONDS);
      crowding += Math.max(0, 1 - gap / COMFORT_GAP) ** 2 / steps;
    }
    for (const mote of motesLeft) {
      if (distance(mote, position) < PICKUP_DISTANCE) {
        motesLeft.delete(mote);
        motesCollected += 1;
      }
    }
  }

  const wallGap = Math.min(
    position.x - margin,
    TUNING.view.width - margin - position.x,
    position.y - margin,
    TUNING.view.height - margin - position.y,
  );
  return (
    crowding * CROWDING_COST +
    Math.max(0, 1 - wallGap / WALL_COMFORT) ** 2 * WALL_COST -
    motesCollected * MOTE_REWARD +
    distance(position, targetMote)
  );
}

// 目标 mote：离 player 近，并且周围没有挤着没在出借的 shade
function chooseMote(round, threats) {
  const rated = round.motes.map((mote) => {
    let crowd = 0;
    for (const threat of threats) crowd += Math.max(0, 1 - distance(mote, threat) / MOTE_CROWD_RANGE) ** 2;
    return { mote, rating: distance(round.player, mote) + crowd * MOTE_CROWD_COST };
  });
  return rated.sort((first, second) => first.rating - second.rating)[0].mote;
}

// bot 在一个 tick 里的决定：按住哪些方向键，要不要按 Space 借速度
export function decide(round, policy) {
  const threats = round.shades.filter((shade) => !shade.lending);
  const targetMote = chooseMote(round, threats);
  const ratedMoves = MOVES.map((move) => ({ move, rating: rateMove(move, round, targetMote) }));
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
export async function playRound(page, policy, inspect = () => {}) {
  const hold = keyHolder(page);
  const deadline = Date.now() + (TUNING.roundSeconds + 20) * 1000;
  for (;;) {
    const round = await readRound(page);
    if (round === null || round.state.finished) break;
    assert.ok(Date.now() < deadline, 'the round ends within its time limit');
    inspect(round);
    const { keys, borrow } = decide(round, policy);
    await hold(keys);
    if (borrow) await page.keyboard.press('Space');
    await page.waitForTimeout(TICK_MILLISECONDS);
  }
  await hold(new Set());
}
