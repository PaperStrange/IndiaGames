import { addText, PIECE_TEXTURES, showChoice, SIZES } from './art.js';
import { EVENTS } from './events.js';
import { prefersReducedMotion } from './motion.js';
import { playSound } from './sounds.js';

// 事件的画面。每种 effect 都有两个样子：平时的样子，以及玩家要求减少动态效果时静止的样子
// 经过 HUD 的文字从 HUD 的下面经过，时间与分数始终看得见
const EFFECT_DEPTH = 9;
const STILL_BURST_MILLISECONDS = 350;
// 粒子是这么多个的时候，代替它们的静止图形是原来的大小；粒子越多，图形越大
const STILL_BURST_COUNT = 8;
const WORDS_MILLISECONDS = 600;
const WORDS_TRAVEL = 48;
// 飞行的碎片从对手四周这么远的一圈出发，一块接一块。静止的一行在两个茶壶的上方
const FLIGHT_SPREAD = 60;
const FLIGHT_GAP_MILLISECONDS = 25;
const STILL_FLIGHT_MILLISECONDS = 600;
const STILL_FLIGHT_HEIGHT = 80;

// 一件事发生了：播放它的声音，显示它的全部画面。id 是 src/events.js 里 EVENTS 的一项。
// details 是这一次的情况，每种声音与 effect 从里面读取自己需要的部分：
//   x, y      发生的位置，world 像素
//   words     显示片刻的文字，例如 "+8"
//   figure    得到 words 的那个图形，一个 sprite 或 image，words 出现在它的上方或者下方
//   notice    显示 words 的一个 text，它有自己的位置
//   player    这件事属于哪个玩家，编号从 0 开始
//   drops     玩家现在有几滴蜜
//   progress  盖子响着的时间已经过去了多大一部分，0 到 1
//   mark      玩家身上的标记，一个 image
//   sign      玩家四周的图形，一个 image
//   from      碎片出发的位置，origins 是每一块碎片原来的主人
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

  // 文字的底板从 figure 的上边缘开始，向上移动并逐渐淡出；上方的空间不够它移动时，它从 figure 的下边缘开始，向下移动。
  // 所以图形露在外面，文字也一直在画面里。减少动态效果时它保持静止，到时间后消失
  words(scene, { role }, { words, figure }) {
    const text = addText(scene, 0, 0, words, SIZES.smallestText, role).setOrigin(0.5).setDepth(EFFECT_DEPTH);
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

  // 茶壶四周的图形从这时起一直显示，scene 在这个状态结束时把它藏起来。每一次发生时它从大变小；减少动态效果时，它保持原来的大小
  sign(scene, settings, { sign }) {
    sign.setVisible(true);
    if (prefersReducedMotion()) return;
    scene.tweens.killTweensOf(sign);
    scene.tweens.add({ targets: sign, scale: { from: 1.15, to: 1 }, duration: 110 });
  },

  // 碎片离开对手，飞到 figure 身上；减少动态效果时，它们在两个茶壶之间排成一行，停留片刻。
  // origins 的每一项是一块碎片原来的主人，from 是对手被撞到的位置
  flight(scene, { milliseconds }, { from, figure, origins }) {
    const isStill = prefersReducedMotion();
    origins.forEach((origin, index) => {
      const share = (index + 1) / (origins.length + 1);
      if (isStill) {
        const piece = scene.add.image(from.x + (figure.x - from.x) * share, from.y + (figure.y - from.y) * share - STILL_FLIGHT_HEIGHT, PIECE_TEXTURES[origin]);
        scene.time.delayedCall(STILL_FLIGHT_MILLISECONDS, () => piece.destroy());
        return;
      }
      const angle = share * Math.PI * 2;
      const piece = scene.add.image(from.x + Math.cos(angle) * FLIGHT_SPREAD, from.y + Math.sin(angle) * FLIGHT_SPREAD, PIECE_TEXTURES[origin]);
      scene.tweens.add({
        targets: piece,
        x: figure.x,
        y: figure.y,
        angle: 360,
        delay: index * FLIGHT_GAP_MILLISECONDS,
        duration: milliseconds,
        ease: 'Back.easeIn',
        onComplete: () => piece.destroy(),
      });
    });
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
