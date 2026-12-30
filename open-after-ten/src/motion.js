import { STEP_MILLISECONDS } from './steps.js';

// 玩家在系统设置里要求减少动态效果时返回 true。全部 scene 都通过这个函数读取这项设置。
export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// 提示文字慢慢变暗再变亮的 tween，标题画面与账本使用同一个。最暗的时候它在亮的木头上仍然有 4.5 比 1
export const PULSE = { alpha: 0.75, duration: 700, yoyo: true, repeat: -1 };

// 一个 scene 自己的时间：它的 update 经过的 delta 的总和。画面上的全部动作按它计算，所以检查推进一步，每个动作正好前进一步。
// 规则不读取它。一个动作是 run 的一次调用，它有一个 key，同一个 key 同时只有一个动作；key 可以是名称，也可以是会动的那个对象
class SceneClock {
  milliseconds = 0;
  #runs = new Map();

  get seconds() {
    return this.milliseconds / 1000;
  }

  // scene 的 update 在任何 return 之前调用一次
  advance(delta) {
    this.milliseconds += delta;
    for (const [key, run] of [...this.#runs]) {
      // 前面的一个动作可能刚刚换掉了它
      if (this.#runs.get(key) !== run) continue;
      const elapsed = this.milliseconds - run.startedAt;
      if (elapsed >= run.duration) this.stop(key);
      else run.show(elapsed);
    }
  }

  // 在 duration 毫秒里，每一步用经过的毫秒数执行 show，现在先执行一次 show(0)；到时间后执行一次 end。
  // 同一个 key 上还没有结束的动作在这一刻结束
  run(key, duration, show = () => {}, end = () => {}) {
    this.stop(key);
    this.#runs.set(key, { startedAt: this.milliseconds, duration, show, end });
    show(0);
  }

  // key 上的动作现在结束，它的 end 照样执行；没有这样的动作时什么也不做
  stop(key) {
    const run = this.#runs.get(key);
    if (run === undefined) return;
    this.#runs.delete(key);
    run.end();
  }

  // key 上的动作经过的毫秒数，没有这样的动作时是 null
  elapsed(key) {
    const run = this.#runs.get(key);
    return run === undefined ? null : this.milliseconds - run.startedAt;
  }
}

// scene 在 create 里执行 this.clock = createClock(this)。
// Phaser 的 TweenManager 平时读取 Date.now()；这里让它每一步也前进一步的时间，所以 tween 与 clock 走得一样快
export function createClock(scene) {
  scene.tweens.getDelta = () => STEP_MILLISECONDS;
  return new SceneClock();
}

// ---- 动作的形状，全部是经过的时间的函数 ----

// 0 到 1 之间的一个数，超出的部分留在两端
export const clampShare = (value) => Math.min(1, Math.max(0, value));

// 开始快，结束慢
export const easeOut = (share) => 1 - (1 - share) ** 2;
export const easeIn = (share) => share ** 2;

// 一个 period 的后半段是 true。大小两张 texture 按它轮流显示
export const isSecondHalf = (seconds, period) => seconds % period >= period / 2;

// 刀下面的光与店门的光每次变大 BREATH_GROWTH 像素，再回来；人的光变大 LIGHT_BREATH_GROWTH，
// 它小于 src/looks/negative.js 的 ALL_RINGS_GROWTH。亮着的方块越少，人的光呼吸得越快：8 块 1.6 秒，4 块 1.0 秒，2 块 0.5 秒
const BREATH_GROWTH = 8;
const LIGHT_BREATH_GROWTH = 14;
export const POOL_BREATH_SECONDS = 2;
const BREATH_SECONDS = [0.5, 0.5, 0.5, 0.75, 1, 1.15, 1.3, 1.45, 1.6];
export const breathGrowth = (seconds, period) => (isSecondHalf(seconds, period) ? BREATH_GROWTH : 0);
export const lightGrowth = (seconds, litCount) => (isSecondHalf(seconds, BREATH_SECONDS[litCount]) ? LIGHT_BREATH_GROWTH : 0);

// 光从中间打开与收起来的大小，分成 SHARE_STEPS 级，因为每一级是一张 texture。elapsed 是 null 时光已经全部打开
const SHARE_STEPS = 4;
export const openShare = (elapsed, duration) => (elapsed === null ? 1 : Math.ceil(clampShare(Math.max(elapsed, 1) / duration) * SHARE_STEPS) / SHARE_STEPS);
export const closeShare = (elapsed, duration) => Math.ceil((1 - clampShare(elapsed / duration)) * SHARE_STEPS) / SHARE_STEPS;

// 亮着的窗户轮流熄灭片刻：每 WINK_SECONDS 有 WINK_COUNT 扇，熄灭 WINK_DARK_SECONDS。inks 里 null 与没有写的是熄灭的窗
const WINK_SECONDS = 0.8;
const WINK_DARK_SECONDS = 0.2;
const WINK_COUNT = 3;
// steadyIndex 是这时一直亮着的一扇，null 是没有这样的窗
export function winkWindows(inks, seconds, steadyIndex = null) {
  if (seconds % WINK_SECONDS >= WINK_DARK_SECONDS) return inks;
  const lit = [...inks.keys()].filter((index) => (inks[index] ?? null) !== null && index !== steadyIndex);
  if (lit.length === 0) return inks;
  const first = Math.floor(seconds / WINK_SECONDS);
  // 至少一半亮着的窗一直亮着；只有一扇的时候，它自己熄灭片刻
  const count = Math.max(1, Math.min(WINK_COUNT, Math.floor(lit.length / 2)));
  const dark = Array.from({ length: count }, (unused, index) => lit[(first + Math.floor((index * lit.length) / count)) % lit.length]);
  return inks.map((ink, index) => (dark.includes(index) ? null : ink));
}

// 从 0 开始，count 次向右再向左，每边 distance，在 duration 里走完
export function shakeOffset(elapsed, duration, count, distance) {
  if (elapsed >= duration) return 0;
  return Math.floor((elapsed / duration) * count * 2) % 2 === 0 ? distance : -distance;
}
