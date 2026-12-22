import { PALETTE, showChoice } from './art.js';
import { EVENTS } from './events.js';
import { prefersReducedMotion } from './motion.js';
import { playSound } from './sounds.js';

// 事件的画面。每种 effect 都有两个样子：平时的样子，以及玩家要求减少动态效果时静止的样子
const EFFECT_DEPTH = 10;
const COIN_SPACING = 26;
const COIN_START_GAP_MILLISECONDS = 15;
const STILL_COINS_MILLISECONDS = 600;
const LOSS_POTATO_GAP = 28;
const LOSS_COIN_GAP = 12;
// 数学的减号 U+2212，它与加号一样宽
const MINUS = '\u2212';

// 一件事发生了：播放它的声音，显示它的全部画面。id 是 src/events.js 里 EVENTS 的一项。
// details 是这一次的情况，每种声音与 effect 从里面读取自己需要的部分：
//   x, y      发生的位置，world 像素
//   words     notice 显示的文字
//   notice    显示 words 的一个 text，它有自己的位置
//   player    这件事属于哪个玩家，编号从 0 开始
//   step      价格涨了几级，声音的高低跟随它
//   figure    potato 的 image，scale 是它现在应有的大小
//   hand      按键的玩家的手，toward 是它伸出去的方向：1 向右，-1 向左
//   paid      付出的 coin，from 与 to 是付款与收款的两个钱包的位置
//   giver     付款的钱包旁边的 text，receiver 是收款的钱包旁边的 text
//   loss      { coin, words, paid, x, toward }：划掉的 coin 的 image，数字的 text，拿着 potato 的玩家为它付出的 coin，
//             potato 朝向画面中间的边缘，以及从这个边缘离开 potato 的方向：1 向右，-1 向左
//   mark      玩家手上的标记，一个 image
//   buttons   { 选项: 按钮 }，chosen 是选中的选项
//   data      交给下一个 scene 的数据
export function happen(scene, id, details = {}) {
  const { sound, effects } = EVENTS[id];
  playSound(sound, details);
  for (const [name, settings] of Object.entries(effects)) EFFECTS[name](scene, settings, details);
}

// shreds 使用的碎片。显示 shreds 的 scene 在 create 里执行 this.shreds = addShreds(this)
export function addShreds(scene) {
  return scene.add
    .particles(0, 0, 'shred', {
      speed: { min: 200, max: 900 },
      rotate: { min: 0, max: 360 },
      lifespan: 700,
      scale: { start: 1.6, end: 0.2 },
      emitting: false,
    })
    .setDepth(EFFECT_DEPTH);
}

// object 从现在起显示 milliseconds 毫秒。它已经显示着的时候，时间重新开始计算
function showForAWhile(scene, object, milliseconds) {
  object.setVisible(true);
  object.getData('hideTimer')?.remove();
  object.setData('hideTimer', scene.time.delayedCall(milliseconds, () => object.setVisible(false)));
}

// 减少动态效果时这几种 effect 没有画面，所以使用它们的事件同时有别的 effect。单元测试检查这一点
export const MOTION_ONLY_EFFECTS = ['slap', 'shreds', 'shake', 'flash'];

export const EFFECTS = {
  // potato 换成另一个图形
  changeFigure(scene, { texture }, { figure }) {
    figure.setTexture(texture);
  },

  // potato 变成 scale 的大小，途中稍微超过它再回来；减少动态效果时直接换成这个大小
  swell(scene, { milliseconds }, { figure, scale }) {
    scene.tweens.killTweensOf(figure);
    if (prefersReducedMotion()) figure.setScale(scale);
    else scene.tweens.add({ targets: figure, scale, duration: milliseconds, ease: 'Back.easeOut' });
  },

  // 手伸出去再收回来。手原来的位置在它的 data 里：homeX
  slap(scene, { milliseconds, reach }, { hand, toward }) {
    if (prefersReducedMotion()) return;
    const homeX = hand.getData('homeX');
    scene.tweens.killTweensOf(hand);
    hand.setX(homeX);
    scene.tweens.add({ targets: hand, x: homeX + toward * reach, duration: milliseconds, yoyo: true });
  },

  // coin 从付款的钱包飞到收款的钱包，付得越多，coin 越多；减少动态效果时，它们在收款的钱包下面排成一行，静止地停留片刻
  coins(scene, { milliseconds, most, coinsEach }, { paid, from, to }) {
    const count = Math.min(most, Math.ceil(paid / coinsEach));
    for (let index = 0; index < count; index += 1) {
      const coin = scene.add.image(from.x, from.y, 'coin').setDepth(EFFECT_DEPTH);
      if (prefersReducedMotion()) {
        coin.setPosition(to.x + index * COIN_SPACING, to.y + 52);
        scene.time.delayedCall(STILL_COINS_MILLISECONDS, () => coin.destroy());
        continue;
      }
      scene.tweens.add({
        targets: coin,
        x: to.x,
        y: to.y,
        delay: index * COIN_START_GAP_MILLISECONDS,
        duration: milliseconds,
        ease: 'Quad.easeInOut',
        onComplete: () => coin.destroy(),
      });
    }
  },

  // 两个钱包旁边写出这一次成交移动的 coin，付款的一侧是减号，收款的一侧是加号。两种样子都是静止的
  amounts(scene, { milliseconds }, { paid, giver, receiver }) {
    giver.setText(`${MINUS}${paid}`);
    receiver.setText(`+${paid}`);
    for (const text of [giver, receiver]) showForAWhile(scene, text, milliseconds);
  },

  // 爆开的 potato 旁边：划掉的 coin，右边是失去的数目。没有付过钱的玩家看到 0。两种样子都是静止的
  showLoss(scene, settings, { loss: { coin, words, paid, x, toward } }) {
    words.setText(paid === 0 ? '0' : `${MINUS}${paid}`);
    const width = coin.displayWidth + LOSS_COIN_GAP + words.displayWidth;
    const left = toward === 1 ? x + LOSS_POTATO_GAP : x - LOSS_POTATO_GAP - width;
    coin.setX(left + coin.displayWidth / 2).setVisible(true);
    words.setX(left + coin.displayWidth + LOSS_COIN_GAP).setVisible(true);
  },

  hideLoss(scene, settings, { loss: { coin, words } }) {
    coin.setVisible(false);
    words.setVisible(false);
  },

  // 碎片从 potato 爆开的位置散开
  shreds(scene, { count }, { x, y }) {
    if (!prefersReducedMotion()) scene.shreds.explode(count, x, y);
  },

  shake(scene, { milliseconds, strength }) {
    if (!prefersReducedMotion()) scene.cameras.main.shake(milliseconds, strength);
  },

  flash(scene, { milliseconds }) {
    if (prefersReducedMotion()) return;
    const color = PALETTE.flash;
    scene.cameras.main.flash(milliseconds, (color >> 16) & 0xff, (color >> 8) & 0xff, color & 0xff);
  },

  // 玩家手上的标记显示片刻，出现时从大变小；减少动态效果时，它保持原来的大小
  mark(scene, { milliseconds }, { mark }) {
    showForAWhile(scene, mark, milliseconds);
    if (prefersReducedMotion()) return;
    scene.tweens.killTweensOf(mark);
    scene.tweens.add({ targets: mark, scale: { from: 1.4, to: 1 }, duration: 120 });
  },

  // 一段文字在它自己的位置显示片刻，然后隐藏
  notice(scene, { milliseconds }, { notice, words }) {
    showForAWhile(scene, notice.setText(words), milliseconds);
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
