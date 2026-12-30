import { addText } from './art.js';
import { EVENTS } from './events.js';
import { prefersReducedMotion } from './motion.js';
import { playSound } from './sounds.js';
import { TUNING } from './tuning.js';

// 事件的画面。每种 effect 都有两个样子：平时的样子，以及玩家要求减少动态效果时静止的样子
// 经过 HUD 的文字从 HUD 的下面经过，时间与砖始终看得见
const EFFECT_DEPTH = 9;
const STILL_BURST_MILLISECONDS = 350;
// 粒子是这么多个的时候，代替它们的静止图形是原来的大小；粒子越多，图形越大
const STILL_BURST_COUNT = 12;
const WORDS_MILLISECONDS = 1100;
const WORDS_TRAVEL = 48;

// 一件事发生了：播放它的声音，显示它的全部画面。id 是 src/events.js 里 EVENTS 的一项。
// details 是这一次的情况，每种声音与 effect 从里面读取自己需要的部分：
//   x, y       发生的位置，world 像素
//   words      显示片刻的文字，例如 "+5"
//   notice     显示 words 的一个 text，它有自己的位置
//   target     放大片刻的图形或者文字
//   mark       没有作用的标记，一个 image
//   loose      松动的砖的数目，凿子的声音使用它
//   data       交给下一个 scene 的数据
export function happen(scene, id, details = {}) {
  const { sound, effects } = EVENTS[id];
  playSound(sound, details);
  for (const [name, settings] of Object.entries(effects)) EFFECTS[name](scene, settings, details);
}

// burst 使用的粒子。显示 burst 的 scene 在 create 里执行 this.sparks = addSparks(this)
export function addSparks(scene) {
  return scene.add.particles(0, 0, 'spark', {
    speed: { min: 80, max: 460 },
    angle: { min: 180, max: 360 },
    rotate: { min: 0, max: 360 },
    lifespan: 600,
    scale: { start: 1.3, end: 0.2 },
    gravityY: 1300,
    emitting: false,
  });
}

// 减少动态效果时这两种 effect 没有画面，所以使用它们的事件同时有别的 effect。单元测试检查这一点
export const MOTION_ONLY_EFFECTS = ['shake', 'flash'];

function showStillBurst(scene, x, y, scale) {
  const stillBurst = scene.add.image(x, y, 'burst').setScale(scale).setDepth(EFFECT_DEPTH);
  scene.time.delayedCall(STILL_BURST_MILLISECONDS, () => stillBurst.destroy());
}

export const EFFECTS = {
  // 碎屑从事件的位置散开；减少动态效果时，是一个在原地停留片刻的静止图形
  burst(scene, { count }, { x, y }) {
    if (prefersReducedMotion()) showStillBurst(scene, x, y, count / STILL_BURST_COUNT);
    else scene.sparks.explode(count, x, y);
  },

  // 文字从 x 与 y 的上方开始，向上移动并逐渐淡出，整段文字留在画面里。减少动态效果时它保持静止，到时间后消失
  words(scene, { role, size }, { words, wordsX, wordsY }) {
    const text = addText(scene, 0, 0, words, size, role).setOrigin(0.5).setDepth(EFFECT_DEPTH).setName(`${role} words`);
    const { width } = text.getBounds();
    text.setPosition(Math.min(Math.max(wordsX, width / 2), TUNING.view.width - width / 2), wordsY);
    if (prefersReducedMotion()) {
      scene.time.delayedCall(WORDS_MILLISECONDS, () => text.destroy());
      return;
    }
    scene.tweens.add({ targets: text, y: wordsY - WORDS_TRAVEL, duration: WORDS_MILLISECONDS, ease: 'Quad.easeOut' });
    scene.tweens.add({ targets: text, alpha: 0, delay: WORDS_MILLISECONDS * 0.6, duration: WORDS_MILLISECONDS * 0.4, onComplete: () => text.destroy() });
  },

  shake(scene, { milliseconds, strength }) {
    if (!prefersReducedMotion()) scene.cameras.main.shake(milliseconds, strength);
  },

  // 整个天空变成 flash 的颜色，然后变回来。scene.sky 是背景上面、全部图形下面的一块矩形
  flash(scene, { milliseconds }) {
    if (prefersReducedMotion()) return;
    scene.tweens.killTweensOf(scene.sky);
    scene.sky.setAlpha(1);
    scene.tweens.add({ targets: scene.sky, alpha: 0, delay: milliseconds / 2, duration: milliseconds / 2 });
  },

  // 没有作用的标记显示片刻，出现时从大变小；减少动态效果时，它保持原来的大小
  mark(scene, { milliseconds }, { x, y, mark }) {
    mark.setPosition(x, y).setVisible(true);
    mark.getData('hideTimer')?.remove();
    mark.setData('hideTimer', scene.time.delayedCall(milliseconds, () => mark.setVisible(false)));
    if (prefersReducedMotion()) return;
    scene.tweens.killTweensOf(mark);
    scene.tweens.add({ targets: mark, scale: { from: 1.4, to: 1 }, duration: 120 });
  },

  // 一段文字放大，再回到原来的大小；减少动态效果时没有这一步，数字自己的改变就是它的样子
  pop(scene, { milliseconds }, { target }) {
    if (prefersReducedMotion()) return;
    scene.tweens.killTweensOf(target);
    scene.tweens.add({ targets: target, scale: { from: 1.35, to: 1 }, duration: milliseconds, ease: 'Quad.easeOut' });
  },

  // 一段文字在它自己的位置显示片刻，然后隐藏
  notice(scene, { milliseconds }, { notice, words }) {
    notice.setText(words).setVisible(true);
    notice.getData('hideTimer')?.remove();
    notice.setData('hideTimer', scene.time.delayedCall(milliseconds, () => notice.setVisible(false)));
  },

  // 换到另一个画面，data 交给那个 scene
  openScene(scene, { key, delayMilliseconds }, { data }) {
    if (delayMilliseconds === 0) scene.scene.start(key, data);
    else scene.time.delayedCall(delayMilliseconds, () => scene.scene.start(key, data));
  },
};
