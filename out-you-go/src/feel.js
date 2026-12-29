import { addText, colorParts, showChoice, SIZES } from './art.js';
import { EVENTS } from './events.js';
import { prefersReducedMotion } from './motion.js';
import { playSound } from './sounds.js';

// 事件的画面。每种 effect 都有两个样子：平时的样子，以及玩家要求减少动态效果时静止的样子
// 经过 HUD 的文字从 HUD 的下面经过，时间与每个玩家的温暖的时间始终看得见
const EFFECT_DEPTH = 9;
const STILL_BURST_MILLISECONDS = 350;
// 粒子是这么多个的时候，代替它们的静止图形是原来的大小；粒子越多，图形越大
const STILL_BURST_COUNT = 8;
const WORDS_MILLISECONDS = 800;
const WORDS_TRAVEL = 48;
// 文字向上移动时停在这条线的下面，线的上面是 HUD
const WORDS_TOP = 130;
const TICK_SCALE = 1.25;

// 一件事发生了：播放它的声音，显示它的全部画面。id 是 src/events.js 里 EVENTS 的一项。
// details 是这一次的情况，每种声音与 effect 从里面读取自己需要的部分：
//   x, y      发生的位置，world 像素
//   words     显示片刻的文字，例如 "OUT!"
//   bounds    words 属于的那个图形或者那两个图形占据的 Phaser.Geom.Rectangle，words 出现在它的上方或者下方
//   signs     一件事有几段文字的时候代替 words 与 bounds：每一项是 { words, bounds, player, isBelow }，isBelow 为 true 时文字在图形的下面；
//             还可以有 role 与 parts，parts 是另用颜色的几段字，见 art.js 的 colorParts
//   role      src/look.js 的 TEXT_ROLES 的一项，代替 EVENTS 里 words 的 role
//   notice    显示 words 的一个 text，它有自己的位置
//   player    这件事属于哪个玩家，编号从 0 开始
//   stampPlace  { x, y }，标记显示的位置；省略时是 x 与 y
//   openings  每个开口上平时看不见的一圈边框
//   mark      玩家身上的标记，一个 image
//   clock     玩家身上的时钟，一个 text
//   buttons   { 选项: 按钮 }，chosen 是选中的选项
//   data      交给下一个 scene 的数据
export function happen(scene, id, details = {}) {
  const { sound, effects } = EVENTS[id];
  playSound(sound, details);
  for (const [name, settings] of Object.entries(effects)) EFFECTS[name](scene, settings, details);
}

// burst 使用的粒子。显示 burst 的 scene 在 create 里执行 this.chips = addChips(this)
export function addChips(scene) {
  return scene.add
    .particles(0, 0, 'chip', {
      speed: { min: 80, max: 360 },
      lifespan: 350,
      scale: { start: 1, end: 0 },
      emitting: false,
    })
    .setDepth(EFFECT_DEPTH);
}

// 每个 scene 里每个玩家正在显示的那段文字。新的文字出现时，同一个玩家的上一段文字消失，所以两段文字从不重叠
const signsByScene = new WeakMap();

// 玩家 index 此刻有没有一段片刻显示的文字
export const hasSign = (scene, player) => Boolean(signsByScene.get(scene)?.get(player)?.active);

// 在 bounds 的上方显示一段文字，上方的空间不够它移动或者 isBelow 为 true 时放在下方。返回 { text, isAbove }
export function addSign(scene, { words, bounds, isBelow = false }, role) {
  const text = addText(scene, 0, 0, words, SIZES.smallestText, role).setOrigin(0.5).setDepth(EFFECT_DEPTH);
  const { width, height } = text.getBounds();
  const { centerX, top, bottom } = bounds;
  const rightmostX = scene.cameras.main.width - width / 2;
  const x = Math.min(Math.max(centerX, width / 2), rightmostX);
  const isAbove = !isBelow && top - height - WORDS_TRAVEL >= WORDS_TOP;
  text.setPosition(x, isAbove ? top - height / 2 : bottom + height / 2);
  return { text, isAbove };
}

function showSign(scene, sign, role, milliseconds) {
  const signs = signsByScene.get(scene) ?? new Map();
  signsByScene.set(scene, signs);
  signs.get(sign.player)?.destroy();
  const { text, isAbove } = addSign(scene, sign, role);
  if (sign.parts !== undefined) colorParts(text, sign.parts);
  text.once('destroy', () => scene.tweens.killTweensOf(text));
  signs.set(sign.player, text);
  if (prefersReducedMotion()) {
    scene.time.delayedCall(milliseconds, () => text.destroy());
    return;
  }
  const endY = text.y + (isAbove ? -WORDS_TRAVEL : WORDS_TRAVEL);
  // 前半段时间里文字保持清楚
  scene.tweens.add({ targets: text, y: endY, duration: milliseconds });
  scene.tweens.add({ targets: text, alpha: 0, delay: milliseconds / 2, duration: milliseconds / 2, onComplete: () => text.destroy() });
}

// 减少动态效果时这种 effect 没有画面，所以使用它的事件同时有别的 effect。单元测试检查这一点
export const MOTION_ONLY_EFFECTS = ['shake'];

export const EFFECTS = {
  // 粒子从事件的位置散开；减少动态效果时，是一个在原地停留片刻的静止图形
  burst(scene, { count }, { x, y }) {
    if (prefersReducedMotion()) {
      const stillBurst = scene.add.image(x, y, 'burst').setScale(count / STILL_BURST_COUNT).setDepth(EFFECT_DEPTH);
      scene.time.delayedCall(STILL_BURST_MILLISECONDS, () => stillBurst.destroy());
      return;
    }
    scene.chips.explode(count, x, y);
  },

  // 文字的底板从 bounds 的上边缘开始，向上移动并逐渐淡出；上方的空间不够它移动时，它从 bounds 的下边缘开始，向下移动。
  // 所以图形露在外面，文字也一直在画面里。减少动态效果时它保持静止，到时间后消失
  words(scene, { role, milliseconds = WORDS_MILLISECONDS }, details) {
    for (const sign of details.signs ?? [details]) showSign(scene, sign, sign.role ?? details.role ?? role, milliseconds);
  },

  // 一个或几个标记叠在一起，在一个位置停留片刻。写了 rise 的标记在这段时间里向上移动这么多 world 像素；减少动态效果时不动
  stamp(scene, { textures, milliseconds, rise = 0 }, { x, y, stampPlace = { x, y } }) {
    const stamps = textures.map((texture) => scene.add.image(stampPlace.x, stampPlace.y, texture).setDepth(EFFECT_DEPTH));
    if (rise > 0 && !prefersReducedMotion()) scene.tweens.add({ targets: stamps, y: stampPlace.y - rise, duration: milliseconds });
    scene.time.delayedCall(milliseconds, () => stamps.forEach((stamp) => stamp.destroy()));
  },

  // 墙上的全部开口闪烁两次；减少动态效果时，它们在这段时间里一直保持显眼的样子
  blink(scene, { milliseconds }, { openings }) {
    if (prefersReducedMotion()) {
      openings.forEach((opening) => opening.setVisible(true));
      scene.time.delayedCall(milliseconds, () => openings.forEach((opening) => opening.setVisible(false)));
      return;
    }
    const quarter = milliseconds / 4;
    for (const step of [0, 1, 2, 3]) {
      scene.time.delayedCall(step * quarter, () => openings.forEach((opening) => opening.setVisible(step % 2 === 0)));
    }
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

  // 一段文字在它自己的位置显示片刻，然后隐藏
  notice(scene, { milliseconds }, { notice, words }) {
    notice.setText(words).setVisible(true);
    notice.getData('hideTimer')?.remove();
    notice.setData('hideTimer', scene.time.delayedCall(milliseconds, () => notice.setVisible(false)));
  },

  // 玩家身上的时钟走过一整秒时变大片刻，它没有移动，所以减少动态效果时也是这样
  tick(scene, { milliseconds }, { clock }) {
    clock.setScale(TICK_SCALE);
    clock.getData('tickTimer')?.remove();
    clock.setData('tickTimer', scene.time.delayedCall(milliseconds, () => clock.setScale(1)));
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
