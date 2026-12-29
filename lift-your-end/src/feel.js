import { addText, showChoice, SIZES } from './art.js';
import { EVENTS } from './events.js';
import { prefersReducedMotion } from './motion.js';
import { playSound } from './sounds.js';

// 事件的画面。每种 effect 都有两个样子：平时的样子，以及玩家要求减少动态效果时静止的样子
// 经过 HUD 的文字从 HUD 的下面经过，时间与玻璃的数量始终看得见
const EFFECT_DEPTH = 50;
const STILL_BURST_MILLISECONDS = 350;
// 粒子是这么多个的时候，代替它们的静止图形是原来的大小；粒子越多，图形越大
const STILL_BURST_COUNT = 12;
const WORDS_TRAVEL = 30;
// 文字的上边缘不高过这里，HUD 在它的上面
const WORDS_TOP = 72;
const WORDS_NAME = 'passing-words';
const areOverlapping = (one, two) => one.left < two.right && two.left < one.right && one.top < two.bottom + WORDS_TRAVEL && two.top < one.bottom + WORDS_TRAVEL;

// 一件事发生了：播放它的声音，显示它的全部画面。id 是 src/events.js 里 EVENTS 的一项。
// details 是这一次的情况，每种声音与 effect 从里面读取自己需要的部分：
//   places    [{ x, y }]，发生的位置，world 像素
//   words     显示片刻的文字，中心在 wordsPlace: { x, y }
//   notice    显示 words 的一个 text，它有自己的位置
//   player    这件事属于哪个玩家，编号从 0 开始；不属于一个人的时候是 null
//   strength, together, late   一次举起，见 rules.js 的 noteLifts
//   cause     玻璃打碎的原因：'worker'、'low'、'tall'、'slide'
//   mark      玩家身上的标记，一个 image，已经在它的位置上
//   buttons   { 选项: 按钮 }，chosen 是选中的选项
//   data      交给下一个 scene 的数据
export function happen(scene, id, details = {}) {
  const { sound, effects } = EVENTS[id];
  playSound(sound, details);
  for (const [name, settings] of Object.entries(effects)) EFFECTS[name](scene, settings, details);
}

// burst 使用的粒子。显示 burst 的 scene 在 create 里执行 this.sparks = addSparks(this)
export function addSparks(scene) {
  return scene.add
    .particles(0, 0, 'spark', { speed: { min: 80, max: 360 }, lifespan: 350, scale: { start: 1, end: 0 }, emitting: false })
    .setDepth(EFFECT_DEPTH);
}

// 减少动态效果时这种 effect 没有画面，所以使用它的事件同时有别的 effect。单元测试检查这一点
export const MOTION_ONLY_EFFECTS = ['shake'];

export const EFFECTS = {
  // 粒子从每个位置散开；减少动态效果时，是在原地停留片刻的静止图形
  burst(scene, { count }, { places }) {
    for (const { x, y } of places) {
      if (prefersReducedMotion()) {
        const stillBurst = scene.add.image(x, y, 'burst').setScale(count / STILL_BURST_COUNT).setDepth(EFFECT_DEPTH);
        scene.time.delayedCall(STILL_BURST_MILLISECONDS, () => stillBurst.destroy());
      } else scene.sparks.explode(count, x, y);
    }
  },

  // 文字向上移动一小段，整段都留在画面里、HUD 的下面。减少动态效果时它保持静止，到时间后消失
  words(scene, { role, milliseconds }, { words, wordsPlace }) {
    const text = addText(scene, 0, 0, words, SIZES.eventText, role).setOrigin(0.5).setDepth(EFFECT_DEPTH + 1);
    const { width, height } = text.getBounds();
    const rightmostX = scene.cameras.main.width - width / 2;
    const x = Math.min(Math.max(wordsPlace.x, width / 2), rightmostX);
    text.setPosition(x, Math.max(wordsPlace.y, WORDS_TOP + WORDS_TRAVEL + height / 2)).setAlign('center').setName(WORDS_NAME);
    // 新的文字代替它压住的较早的文字
    const area = text.getBounds();
    for (const earlier of scene.children.getAll('name', WORDS_NAME)) {
      if (earlier !== text && areOverlapping(area, earlier.getBounds())) earlier.destroy();
    }
    scene.time.delayedCall(milliseconds, () => text.destroy());
    if (!prefersReducedMotion()) scene.tweens.add({ targets: text, y: text.y - WORDS_TRAVEL, duration: milliseconds, ease: 'Cubic.easeOut' });
  },

  shake(scene, { milliseconds, strength }) {
    if (!prefersReducedMotion()) scene.cameras.main.shake(milliseconds, strength);
  },

  // 地面换成红色或绿色，路牌上出现它自己的图形。颜色只换一次，两种动态设置里相同
  signal(scene, { kind, milliseconds }, { places }) {
    const middleX = places.reduce((sum, { x }) => sum + x, 0) / places.length;
    scene.street.showSignal(kind, milliseconds / 1000, middleX);
  },

  // 玩家身上的标记显示片刻，出现时从大变小；减少动态效果时，它保持原来的大小
  mark(scene, { milliseconds }, { mark }) {
    mark.setVisible(true);
    mark.getData('hideTimer')?.remove();
    mark.setData('hideTimer', scene.time.delayedCall(milliseconds, () => mark.setVisible(false)));
    if (prefersReducedMotion()) return;
    scene.tweens.killTweensOf(mark);
    scene.tweens.add({ targets: mark, scale: { from: 1.2, to: 1 }, duration: 120 });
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
