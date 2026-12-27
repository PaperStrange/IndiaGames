import { addText, showChoice } from './art.js';
import { EVENTS } from './events.js';
import { SIGN_DEPTH } from './lawn.js';
import { prefersReducedMotion } from './motion.js';
import { playSound } from './sounds.js';

// 事件的画面。每种 effect 都有两个样子：平时的样子，以及玩家要求减少动态效果时静止的样子
// 片刻的文字在草坪与洞的标记上面，在两个园丁与 HUD 的下面，所以园丁、时间与分数始终看得见
const WORDS_DEPTH = SIGN_DEPTH + 0.5;
const STILL_BURST_MILLISECONDS = 350;
// 粒子是这么多个的时候，代替它们的静止图形是原来的大小；粒子越多，图形越大
const STILL_BURST_COUNT = 8;
const WORDS_MILLISECONDS = 600;
const WORDS_TRAVEL = 48;
const WORDS_SIZE = 32;

// 一件事发生了：播放它的声音，显示它的全部画面。id 是 src/events.js 里 EVENTS 的一项。
// details 是这一次的情况，每种声音与 effect 从里面读取自己需要的部分：
//   x, y      发生的位置，world 像素
//   words     显示片刻的文字，例如 "+8"
//   box       words 出现在它的上方或者下方：{ centerX, top, bottom }，例如一个图形的 getBounds()
//   notice    显示 words 的一个 text，它有自己的位置
//   player    声音属于哪个玩家，编号从 0 开始
//   mark      玩家身上的标记，一个 image
//   lawn      addLawn 的返回值，changedCells 是换了主人的格子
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
    speed: { min: 80, max: 360 },
    lifespan: 350,
    scale: { start: 1, end: 0 },
    emitting: false,
  });
}

// 减少动态效果时这种 effect 没有画面，所以使用它的事件同时有别的 effect。单元测试检查这一点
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

  // 文字的底板从 box 的上边缘开始，向上移动并逐渐淡出；上方的空间不够它移动时，它从 box 的下边缘开始，向下移动。
  // 所以 box 里的图形露在外面，文字也一直在画面里。减少动态效果时它保持静止，到时间后消失
  words(scene, { role }, { words, box }) {
    const text = addText(scene, 0, 0, words, WORDS_SIZE, role).setOrigin(0.5).setDepth(WORDS_DEPTH);
    const { width, height } = text.getBounds();
    const { centerX, top, bottom } = box;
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
    scene.tweens.add({ targets: mark, scale: { from: 1.4, to: 1 }, duration: 120 });
  },

  // 等号在洞的位置停留片刻，出现时从大变小；减少动态效果时，它保持原来的大小
  stamp(scene, { milliseconds }, { x, y }) {
    const stamp = scene.add.image(x, y, 'calm').setDepth(SIGN_DEPTH);
    scene.time.delayedCall(milliseconds, () => stamp.destroy());
    if (!prefersReducedMotion()) scene.tweens.add({ targets: stamp, scale: { from: 1.3, to: 1 }, duration: 120 });
  },

  // 换了主人的格子明亮片刻，减少动态效果时也是这样：格子的颜色只改变两次
  freshen(scene, settings, { lawn, changedCells }) {
    lawn.freshen(changedCells);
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
