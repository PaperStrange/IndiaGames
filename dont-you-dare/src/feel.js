import { addText, fitHeight, fitWidth, setTextRole, showChoice } from './art.js';
import { EVENTS } from './events.js';
import { prefersReducedMotion } from './motion.js';
import { playSound } from './sounds.js';

// 事件的画面。每种 effect 都有两个样子：平时的样子，以及玩家要求减少动态效果时静止的样子
// 经过 HUD 的文字从 HUD 的下面经过，时间与分数始终看得见
const EFFECT_DEPTH = 9;
// 事件的文字与画面的左右边缘之间的距离
const EDGE_MARGIN = 16;
// 有 wordsSize 的文字，它的底板在字的左右多出来的宽度
const EVENT_PADDING_X = 8;
// 玩家身上的标记出现的时候是原来的这么多倍
const LARGEST_MARK_SCALE = 1.2;
const STILL_BURST_MILLISECONDS = 350;
// 粒子是这么多个的时候，代替它们的静止图形是原来的大小；粒子越多，图形越大
const STILL_BURST_COUNT = 8;

// 一件事发生了：播放它的声音，显示它的全部画面。id 是 src/events.js 里 EVENTS 的一项。
// details 是这一次的情况，每种声音与 effect 从里面读取自己需要的部分：
//   x, y      发生的位置，world 像素
//   words     显示片刻的文字，例如 "+3"
//   wordsX, wordsBottom  words 开始时底板的中央与下边缘，world 像素
//   wordsSize            可以没有：{ width, height }，底板最宽多少、正好多高，world 像素
//   wordsTop             可以没有：底板的上边缘最高到哪里，world 像素
//   figure    跳起来的图形，一个 image
//   sign      此刻要看的一个 text：摇晃的瓷器下面的惊叹号、标题画面上准备好了的玩家的名字、暂停画面上怎样继续的一行
//   shelf     架子的板，一个 graphics
//   notice    显示 words 的一个 text，它有自己的位置
//   player    这件事属于哪个玩家，编号从 0 开始
//   role      这件事属于 'cat' 还是 'butler'
//   kind      瓷器的种类，见 src/figures.js 的 CHINA_KINDS
//   strength  1、2 或 3，猫离胜利越近越大
//   mark      玩家身上的标记，一个 image
//   buttons   { 选项: 按钮 }，chosen 是选中的选项
//   data      交给下一个 scene 的数据
export function happen(scene, id, details = {}) {
  const { sound, effects } = EVENTS[id];
  playSound(sound, details);
  for (const [name, settings] of Object.entries(effects)) EFFECTS[name](scene, settings, details);
}

// burst 使用的粒子。显示 burst 的 scene 在 create 里执行 this.sparks = addSparks(this)
export function addSparks(scene) {
  return scene.add.particles(0, 0, 'spark', {
    // 只向上面的半边散开
    angle: { min: 195, max: 345 },
    speed: { min: 80, max: 360 },
    lifespan: 350,
    scale: { start: 1, end: 0 },
    emitting: false,
  });
}

// 减少动态效果时这种 effect 没有画面，所以使用它的事件同时有别的 effect。单元测试检查这一点
// nudge 与 pop 也只有移动。使用它们的 'push'、'fall' 与 'rock' 由瓷器自己的位置、颜色与惊叹号显示，减少动态效果时也看得到
export const MOTION_ONLY_EFFECTS = ['shake'];

export const EFFECTS = {
  // 粒子从事件的位置散开；减少动态效果时，是一个在原地停留片刻的静止图形
  burst(scene, { count }, { x, y }) {
    if (prefersReducedMotion()) {
      const stillBurst = scene.add.image(x, y, 'burst').setScale(count / STILL_BURST_COUNT);
      scene.time.delayedCall(STILL_BURST_MILLISECONDS, () => stillBurst.destroy());
      return;
    }
    scene.sparks.explode(count, x, y);
  },

  // 文字的底板的下边缘从 wordsBottom 开始，向上移动 travel 并逐渐淡出。wordsBottom 由 scene 决定，
  // 所以文字从头到尾都不碰到任何一张脸。文字宽过 wordsSize 的时候字号变小，到了 wordsTop 就停下，
  // 所以它也不碰到旁边的文字。减少动态效果时它保持静止，到时间后消失
  words(scene, { role, size, milliseconds, travel }, { words, wordsX, wordsBottom, wordsSize, wordsTop = -Infinity }) {
    const text = addText(scene, 0, 0, words, size, role).setOrigin(0.5).setDepth(EFFECT_DEPTH);
    if (wordsSize !== undefined) fitHeight(fitWidth(text.setPadding(EVENT_PADDING_X, 0), size, wordsSize.width), wordsSize.height);
    const { width, height } = text.getBounds();
    const rise = Math.min(travel, wordsBottom - height - wordsTop);
    const closestToEdge = EDGE_MARGIN + width / 2;
    text.setPosition(Math.min(Math.max(wordsX, closestToEdge), scene.cameras.main.width - closestToEdge), wordsBottom - height / 2);
    if (prefersReducedMotion()) {
      scene.time.delayedCall(milliseconds, () => text.destroy());
      return;
    }
    scene.tweens.add({ targets: text, y: text.y - rise, duration: milliseconds });
    scene.tweens.add({ targets: text, alpha: 0, duration: milliseconds, ease: 'Cubic.easeIn', onComplete: () => text.destroy() });
  },

  // 架子上的图形 shelf 向下移动再回来。减少动态效果时它不动，瓷器自己换了位置与颜色
  nudge(scene, { pixels, milliseconds }, { shelf }) {
    if (prefersReducedMotion()) return;
    scene.tweens.killTweensOf(shelf);
    shelf.setY(0);
    scene.tweens.add({ targets: shelf, y: pixels, duration: milliseconds, yoyo: true });
  },

  // sign 出现时从 from 倍变到原来的大小；减少动态效果时，它一开始就是原来的大小
  pop(scene, { from, milliseconds }, { sign }) {
    if (prefersReducedMotion()) return;
    scene.tweens.killTweensOf(sign);
    scene.tweens.add({ targets: sign, scale: { from, to: 1 }, duration: milliseconds });
  },

  // sign 从文字的 role from 换成 to，片刻之后换回来
  light(scene, { from, to, milliseconds }, { sign }) {
    setTextRole(sign, to);
    sign.getData('lightTimer')?.remove();
    sign.setData('lightTimer', scene.time.delayedCall(milliseconds, () => setTextRole(sign, from)));
  },

  shake(scene, { milliseconds, strength }) {
    if (!prefersReducedMotion()) scene.cameras.main.shake(milliseconds, strength);
  },

  // 玩家身上的标记显示片刻，出现时从大变小；减少动态效果时，它保持原来的大小
  mark(scene, { milliseconds }, { x, y, mark }) {
    mark.setPosition(x, y).setVisible(true);
    mark.getData('hideTimer')?.remove();
    mark.setData('hideTimer', scene.time.delayedCall(milliseconds, () => mark.setVisible(false)));
    if (prefersReducedMotion()) return;
    scene.tweens.killTweensOf(mark);
    scene.tweens.add({ targets: mark, scale: { from: LARGEST_MARK_SCALE, to: 1 }, duration: 120 });
  },

  // figure 从 y 跳起再回来；减少动态效果时，它直接换到高处，片刻之后回来
  hop(scene, { height, milliseconds }, { y, figure }) {
    if (prefersReducedMotion()) {
      figure.setY(y - height);
      scene.time.delayedCall(2 * milliseconds, () => figure.setY(y));
      return;
    }
    scene.tweens.killTweensOf(figure);
    figure.setY(y);
    scene.tweens.add({ targets: figure, y: y - height, duration: milliseconds, yoyo: true });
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
