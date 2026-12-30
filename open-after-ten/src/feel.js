import { addText, SIZES } from './art.js';
import { EVENTS } from './events.js';
import { prefersReducedMotion } from './motion.js';
import { playSound } from './sounds.js';

// 事件的画面。每种 effect 都有两个样子：平时的样子，以及玩家要求减少动态效果时静止的样子
// 经过 HUD 的文字从 HUD 的下面经过，时间与钱始终看得见
const EFFECT_DEPTH = 9;
const STILL_BURST_MILLISECONDS = 350;
// 粒子是这么多个的时候，代替它们的静止图形是原来的大小；粒子越多，图形越大
const STILL_BURST_COUNT = 8;
const WORDS_MILLISECONDS = 800;
const WORDS_TRAVEL = 48;
const CHOP_TRAVEL = 74;
const LEAVE_TRAVEL = 60;

// 一件事发生了：播放它的声音，显示它的全部画面。id 是 src/events.js 里 EVENTS 的一项。
// details 是这一次的情况，每种声音与 effect 从里面读取自己需要的部分：
//   x, y       发生的位置，world 像素
//   words      显示片刻的文字，例如 "+10"
//   figure     得到 words 的那个图形，words 出现在它的上方或者下方
//   notice     显示 words 的一个 text，它有自己的位置
//   way        果子的种类，cutNumber 是这一件果子的第几刀
//   knife      刀的图形，它自己的 homeX 与 homeY 是平时的位置
//   target     放大片刻的图形或者文字
//   neighbour  一个邻居的图形，一个 container
//   mark       刀上面的标记，一个 image
//   beam       探照灯的光柱，一个 image，x 是刀的位置
//   data       交给下一个 scene 的数据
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
    gravityY: 900,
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

  // 文字从 figure 的上边缘开始，向上移动并逐渐淡出；上方的空间不够它移动时，它从 figure 的下边缘开始，向下移动。
  // 减少动态效果时它保持静止，到时间后消失
  words(scene, { role, size }, { words, figure }) {
    const text = addText(scene, 0, 0, words, size, role).setOrigin(0.5).setDepth(EFFECT_DEPTH).setName(`${role} words`);
    const { width, height } = text.getBounds();
    const { centerX, top, bottom } = figure.getBounds();
    const x = Math.min(Math.max(centerX, width / 2), scene.cameras.main.width - width / 2);
    const isAbove = top >= height + WORDS_TRAVEL + SIZES.touchTarget;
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

  // 刀上面的标记显示片刻，出现时从大变小；减少动态效果时，它保持原来的大小
  mark(scene, { milliseconds }, { x, y, mark }) {
    mark.setPosition(x, y).setVisible(true);
    mark.getData('hideTimer')?.remove();
    mark.setData('hideTimer', scene.time.delayedCall(milliseconds, () => mark.setVisible(false)));
    if (prefersReducedMotion()) return;
    scene.tweens.killTweensOf(mark);
    scene.tweens.add({ targets: mark, scale: { from: 1.4, to: 1 }, duration: 120 });
  },

  // 刀落下，再回到平时的高度；减少动态效果时，刀换成落下时的 texture，由 play scene 负责
  chop(scene, { milliseconds }, { knife }) {
    if (prefersReducedMotion()) return;
    const homeY = knife.getData('homeY');
    scene.tweens.killTweensOf(knife);
    knife.setPosition(knife.getData('homeX'), homeY + CHOP_TRAVEL);
    scene.tweens.add({ targets: knife, y: homeY, delay: milliseconds, duration: 160, ease: 'Quad.easeOut' });
  },

  // 一个图形或者一段文字放大，再回到原来的大小；减少动态效果时，是它中间的一个静止图形
  pop(scene, { milliseconds }, { target }) {
    if (prefersReducedMotion()) {
      const { centerX, centerY } = target.getBounds();
      const stillBurst = scene.add.image(centerX, centerY, 'burst').setDepth(EFFECT_DEPTH);
      scene.time.delayedCall(STILL_BURST_MILLISECONDS, () => stillBurst.destroy());
      return;
    }
    const scale = target.getData('homeScale') ?? target.scale;
    target.setData('homeScale', scale);
    scene.tweens.killTweensOf(target);
    scene.tweens.add({ targets: target, scale: { from: scale * 1.25, to: scale }, duration: milliseconds, ease: 'Quad.easeOut' });
  },

  // 刀走到新的位置；减少动态效果时直接出现在那里
  swing(scene, { milliseconds }, { knife, x }) {
    scene.tweens.killTweensOf(knife);
    knife.setY(knife.getData('homeY'));
    if (prefersReducedMotion()) {
      knife.setX(x);
      return;
    }
    scene.tweens.add({ targets: knife, x, duration: milliseconds, ease: 'Quad.easeOut' });
  },

  // 邻居从柜台后面升起；减少动态效果时直接站在那里
  comeIn(scene, { milliseconds }, { neighbour }) {
    if (prefersReducedMotion()) return;
    const y = neighbour.y;
    neighbour.setY(y + LEAVE_TRAVEL).setAlpha(0);
    scene.tweens.add({ targets: neighbour, y, alpha: 1, duration: milliseconds, ease: 'Quad.easeOut' });
  },

  // 得到光的邻居举起亮着的部分，然后离开
  leaveLit(scene, { milliseconds }, { neighbour }) {
    leave(scene, neighbour, milliseconds, -LEAVE_TRAVEL / 2);
  },

  // 没有等到光的邻居慢慢沉下去
  leaveDark(scene, { milliseconds }, { neighbour }) {
    leave(scene, neighbour, milliseconds, LEAVE_TRAVEL);
  },

  // 探照灯的光柱从右向左扫过柜台；减少动态效果时，光柱在刀的位置上停留同样的时间
  sweep(scene, { milliseconds }, { beam, x }) {
    scene.tweens.killTweensOf(beam);
    beam.setVisible(true);
    if (prefersReducedMotion()) {
      beam.setX(x);
      scene.time.delayedCall(milliseconds, () => beam.setVisible(false));
      return;
    }
    beam.setX(scene.cameras.main.width);
    // 从右边走到刀的位置，停留片刻，再走到左边
    scene.tweens.chain({
      targets: beam,
      tweens: [
        { x, duration: milliseconds * 0.35, hold: milliseconds * 0.3 },
        { x: 0, duration: milliseconds * 0.35 },
      ],
      onComplete: () => beam.setVisible(false),
    });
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

// 减少动态效果时，离开的邻居在原地停留同样的时间，然后消失
function leave(scene, neighbour, milliseconds, travel) {
  scene.tweens.killTweensOf(neighbour);
  if (prefersReducedMotion()) {
    scene.time.delayedCall(milliseconds, () => neighbour.destroy());
    return;
  }
  neighbour.setAlpha(1);
  scene.tweens.add({ targets: neighbour, y: neighbour.y + travel, alpha: 0, duration: milliseconds, ease: 'Quad.easeIn', onComplete: () => neighbour.destroy() });
}
