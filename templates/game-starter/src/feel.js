import { addText, PALETTE, showChoice, SIZES } from './art.js';
import { EVENTS } from './events.js';
import { prefersReducedMotion } from './motion.js';
import { playSound } from './sounds.js';
import { bySize } from './text-size.js';

// 事件的画面。每种 effect 都有两个样子：平时的样子，以及玩家要求减少动态效果时静止的样子
// 经过 HUD 的文字从 HUD 的下面经过，时间与分数始终看得见
const EFFECT_DEPTH = 9;
const STILL_BURST_MILLISECONDS = 350;
// 粒子是这么多个的时候，代替它们的静止图形是原来的大小；图形的面积随粒子数增加
const STILL_BURST_COUNT = 8;
const WAVE_MILLISECONDS = 600;
const WAVE_SCALES = { first: 0.1, last: 1, still: 0.4 };
const WORDS_MILLISECONDS = 600;
const WORDS_TRAVEL = 48;
const WORDS_TEXT_SIZES = { usual: SIZES.smallestText.usual, large: 56 };

// 一件事发生了：播放它的声音，显示它的全部画面。id 是 src/events.js 里 EVENTS 的一项。
// scene.isSilent 为 true 的 scene 只有画面，标题画面后面的演示是这样的 scene。
// details 是这一次的情况，每种声音与 effect 从里面读取自己需要的部分：
//   x, y      发生的位置，world 像素
//   words     显示片刻的文字，例如 "+10"
//   figure    得到 words 的那个图形，一个 sprite 或 image，words 出现在它的上方或者下方
//   notice    显示 words 的一个 text，它有自己的位置
//   player    这件事属于哪个玩家，编号从 0 开始
//   combo     玩家现在的 combo
//   mark      玩家身上的标记，一个 image
//   buttons   { 选项: 按钮 }，chosen 是选中的选项
//   data      交给下一个 scene 的数据
export function happen(scene, id, details = {}) {
  const { sound, effects } = EVENTS[id];
  if (!scene.isSilent) playSound(sound, details);
  for (const [name, settings] of Object.entries(effects)) EFFECTS[name](scene, settings, details);
}

// burst 使用的粒子。显示 burst 的 scene 在 create 里执行 this.sparks = addSparks(this)
export function addSparks(scene) {
  return scene.add.particles(0, 0, 'spark', {
    speed: { min: 80, max: 360 },
    lifespan: 350,
    scale: { start: 1, end: 0 },
    emitting: false,
  });
}

// 撞击的三种强度，从轻到重：
//   count    散开的粒子数
//   shake    画面震动的毫秒数，以及震动的幅度，它是画面宽度与高度的比例
//   hasWave  一个圆环从那里散开到场地上，坐在后面的观众也看得见它
// decisive 只属于决定胜负的动作与一局的结束，所以它一出现，看的人就知道这一刻重要。单元测试检查这一点
export const IMPACTS = {
  light: { count: 16, shake: { milliseconds: 120, strength: 0.006 }, hasWave: false },
  strong: { count: 24, shake: { milliseconds: 200, strength: 0.01 }, hasWave: false },
  decisive: { count: 48, shake: { milliseconds: 400, strength: 0.018 }, hasWave: true },
};

// 正在进行的震动更强的时候，它继续；否则新的震动代替它
function shakeCamera(camera, { milliseconds, strength }) {
  const { isRunning, intensity } = camera.shakeEffect;
  if (!isRunning || intensity.x <= strength) camera.shake(milliseconds, strength, true);
}

// 圆环变大并逐渐淡出；减少动态效果时，它在原地停留片刻
function showWave(scene, { x, y }) {
  const isStill = prefersReducedMotion();
  const wave = scene.add.image(x, y, 'wave').setScale(isStill ? WAVE_SCALES.still : WAVE_SCALES.first);
  if (isStill) {
    scene.time.delayedCall(WAVE_MILLISECONDS, () => wave.destroy());
    return;
  }
  scene.tweens.add({
    targets: wave,
    scale: { value: WAVE_SCALES.last, ease: 'Cubic.Out' },
    alpha: { value: 0, ease: 'Cubic.In' },
    duration: WAVE_MILLISECONDS,
    onComplete: () => wave.destroy(),
  });
}

// 减少动态效果时这种 effect 没有画面，所以使用它的事件同时有别的 effect。单元测试检查这一点
export const MOTION_ONLY_EFFECTS = ['flash'];

export const EFFECTS = {
  // 粒子从事件的位置散开；减少动态效果时，是一个在原地停留片刻的静止图形
  burst(scene, { count }, { x, y }) {
    if (prefersReducedMotion()) {
      const stillBurst = scene.add.image(x, y, 'burst').setScale(Math.sqrt(count / STILL_BURST_COUNT));
      scene.time.delayedCall(STILL_BURST_MILLISECONDS, () => stillBurst.destroy());
      return;
    }
    scene.sparks.explode(count, x, y);
  },

  // 一次撞击，strength 是 IMPACTS 的一项。减少动态效果时画面不震动
  impact(scene, { strength }, { x, y }) {
    const { count, shake, hasWave } = IMPACTS[strength];
    EFFECTS.burst(scene, { count }, { x, y });
    if (hasWave) showWave(scene, { x, y });
    if (!prefersReducedMotion()) shakeCamera(scene.cameras.main, shake);
  },

  // 文字的底板从 figure 的上边缘开始，向上移动并逐渐淡出；上方的空间不够它移动时，它从 figure 的下边缘开始，向下移动。
  // 所以图形露在外面，文字也一直在画面里。减少动态效果时它保持静止，到时间后消失
  words(scene, { role }, { words, figure }) {
    const text = addText(scene, 0, 0, words, bySize(WORDS_TEXT_SIZES), role).setOrigin(0.5).setDepth(EFFECT_DEPTH);
    const { width, height } = text.getBounds();
    const { centerX, top, bottom } = figure.getBounds();
    const rightmostX = scene.cameras.main.width - width / 2;
    const x = Math.min(Math.max(centerX, width / 2), rightmostX);
    const isAbove = top >= height + WORDS_TRAVEL;
    text.setPosition(x, isAbove ? top - height / 2 : bottom + height / 2);
    if (prefersReducedMotion()) {
      scene.time.delayedCall(WORDS_MILLISECONDS, () => text.destroy());
      return;
    }
    const endY = text.y + (isAbove ? -WORDS_TRAVEL : WORDS_TRAVEL);
    scene.tweens.add({ targets: text, y: endY, alpha: 0, duration: WORDS_MILLISECONDS, onComplete: () => text.destroy() });
  },

  flash(scene, { milliseconds }) {
    if (prefersReducedMotion()) return;
    const color = PALETTE.flash;
    scene.cameras.main.flash(milliseconds, (color >> 16) & 0xff, (color >> 8) & 0xff, color & 0xff);
  },

  // 玩家身上的标记显示片刻，出现时从大变小；减少动态效果时，它保持原来的大小
  mark(scene, { milliseconds }, { x, y, mark }) {
    mark.setPosition(x, y).setVisible(true);
    mark.getData('hideTimer')?.remove();
    mark.setData('hideTimer', scene.time.delayedCall(milliseconds, () => mark.setVisible(false)));
    if (prefersReducedMotion()) return;
    scene.tweens.killTweensOf(mark);
    scene.tweens.add({ targets: mark, scale: { from: 1.4, to: 1 }, duration: 120 });
  },

  // 一段文字在它自己的位置显示片刻，然后隐藏
  notice(scene, { milliseconds }, { notice, words }) {
    notice.setText(words).setVisible(true);
    notice.getData('hideTimer')?.remove();
    notice.setData('hideTimer', scene.time.delayedCall(milliseconds, () => notice.setVisible(false)));
  },

  // 选中的按钮换成选中的样子，其余的换成平时的样子
  fillChoice(scene, settings, { buttons, chosen }) {
    for (const [choice, button] of Object.entries(buttons)) showChoice(button, choice === chosen);
  },

  // 换到另一个画面，data 交给那个 scene
  openScene(scene, { key, delayMilliseconds }, { data }) {
    if (delayMilliseconds === 0) scene.scene.start(key, data);
    else scene.time.delayedCall(delayMilliseconds, () => scene.scene.start(key, data));
  },
};
