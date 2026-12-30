import { addText, fruitTexture, SIZES } from './art.js';
import { COIN_SIZE, raysTexture, shardTexture } from './effects-art.js';
import { EVENTS } from './events.js';
import { clampShare, easeIn, easeOut, prefersReducedMotion, shakeOffset } from './motion.js';
import { ACTS, sunkIn } from './people.js';
import { playSound } from './sounds.js';

// 事件的画面。每种 effect 都有两个样子：平时的样子，以及玩家要求减少动态效果时静止的样子
// 经过 HUD 的文字从 HUD 的下面经过，时间与钱始终看得见
const EFFECT_DEPTH = 9;
// 光芒在案板的后面，裂纹在果子的上面、刀的后面，被拿走的果子在刀的前面
const RAYS_DEPTH = 2;
const CRACKS_DEPTH = 4;
// 钱在刀的前面、案板上的文字与说话的文字的后面
const COIN_DEPTH = 5;
const TAKEN_FRUIT_DEPTH = 7;
const TRAIL_DEPTH = 4;
const STILL_BURST_MILLISECONDS = 350;
const WORDS_MILLISECONDS = 800;
const WORDS_TRAVEL = 48;
const CHOP_TRAVEL = 74;
const RISE_MILLISECONDS = 160;
const LEAN_DEGREES = 10;
// 光熄灭的人的机器部分倒向一边，它的中心最后在 y
const PART_TURN = { fromMilliseconds: 250, milliseconds: 300, degrees: 80, y: 409 };
// 切好的果子的两半：每一半先离开中间 gap 像素，转 degrees 度，再移动 travelX 与 travelY 到机器部分那里
const HALF_FRUIT = { gap: 26, degrees: 12, travelX: 92, travelY: -150, endScale: 0.4 };

// 一次闪光之后这么久之内的光芒与完整的 ink 省略；光柱在街上的时候与它离开之后的 AFTER_SWEEP_MILLISECONDS 里也省略
const FLASH_REST_MILLISECONDS = 334;
const AFTER_SWEEP_MILLISECONDS = 300;

// 一件事发生了：播放它的声音，显示它的全部画面。id 是 src/events.js 里 EVENTS 的一项。
// details 是这一次的情况，每种声音与 effect 从里面读取自己需要的部分：
//   x, y       发生的位置，world 像素
//   seat       发生在哪一个位置
//   words      显示片刻的文字，例如 "+10"
//   figure     得到 words 的那个图形，words 出现在它的上方或者下方
//   notice     显示 words 的一个 text，它有自己的位置
//   way        果子的种类，cutNumber 是这一件果子的第几刀，isLastCut 表示它是最后一刀
//   knife      刀的图形，它自己的 homeX 与 homeY 是平时的位置
//   target     放大片刻的图形或者文字
//   neighbour  一个邻居的图形，一个 container
//   mark       刀上面的标记，一个 image
//   beam       探照灯的光柱，一个 image，x 是刀的位置
//   coinsText  钱箱里的钱的那段文字，homeWindow 是刚刚亮起来的窗户的中心 { x, y }，没有新的窗户时是 null
//   dots       电表的一排点，每一个的 homeY 是平时的位置
//   data       交给下一个 scene 的数据
// 会动的 effect 使用 scene.clock，见 src/motion.js
export function happen(scene, id, details = {}) {
  const { sound, effects } = EVENTS[id];
  playSound(sound, details);
  for (const [name, settings] of Object.entries(effects)) EFFECTS[name](scene, settings, details);
}

// shards 使用的粒子。显示 shards 的 scene 在 create 里执行 this.sparks = addSparks(this)。
// 它们在 420 毫秒里离开 80 到 200 像素，边长 8 到 16
export function addSparks(scene) {
  return scene.add.particles(0, 0, shardTexture('wild'), {
    speed: { min: 190, max: 476 },
    lifespan: 420,
    scale: { min: 1, max: 2 },
    emitting: false,
  });
}

// 减少动态效果时这种 effect 没有画面，所以使用它的事件同时有别的 effect。单元测试检查这一点
export const MOTION_ONLY_EFFECTS = ['shake', 'shards', 'coins', 'takeFruit', 'shakeCoins', 'jumpDots', 'fruitHalves', 'partHalves', 'hop', 'flinch', 'closeWindows', 'changeStreet'];

// 墙上的光与街道读取的几个动作，scene 用 clock.elapsed(key) 知道它们经过了多久
export const servedKey = (seat) => `served ${seat}`;
export const fullInkKey = (seat) => `full ink ${seat}`;
export const lostKey = (seat) => `lost ${seat}`;
export const arrivalKey = (seat) => `arrival ${seat}`;
export const HALVES_KEY = 'halves';
export const CLOSING_KEY = 'closing windows';
export const NEW_WINDOW_KEY = 'new window';
export const ENDING_KEY = 'ending';
const leavingKey = (seat) => `leaving ${seat}`;
const SWEEP_KEY = 'sweep';
const FLASH_KEY = 'flash';
const KNIFE_KEY = 'knife';
export const CRACKS_KEY = 'cracks';

// 此刻能不能闪光。同一次按下的几个 effect 在同一刻发生，它们算作一次
function mayFlash({ clock }) {
  if (clock.elapsed(SWEEP_KEY) !== null) return false;
  const elapsed = clock.elapsed(FLASH_KEY);
  if (elapsed !== null && elapsed > 0) return false;
  if (elapsed === null) clock.run(FLASH_KEY, FLASH_REST_MILLISECONDS);
  return true;
}

// 一个图形在 milliseconds 里显示，show(image, 经过的毫秒数) 每一步执行一次。key 省略的时候几个同样的 effect 能够同时进行
function runImage(scene, image, milliseconds, show = () => {}, key = image) {
  scene.clock.run(key, milliseconds, (elapsed) => show(image, elapsed), () => image.destroy());
}

function restKnife(knife) {
  knife.setPosition(knife.getData('homeX'), knife.getData('homeY')).setAngle(0);
}

// 刀在 downMilliseconds 里停在落下的位置，每一步执行 hold(经过的毫秒数)，然后升起
function dropKnife(scene, knife, downMilliseconds, hold = () => {}) {
  const [homeX, homeY] = [knife.getData('homeX'), knife.getData('homeY')];
  const show = (elapsed) => {
    if (elapsed < downMilliseconds) {
      knife.setPosition(homeX, homeY + CHOP_TRAVEL);
      hold(elapsed);
      return;
    }
    knife.setPosition(homeX, homeY + CHOP_TRAVEL * (1 - easeOut((elapsed - downMilliseconds) / RISE_MILLISECONDS))).setAngle(0);
  };
  scene.clock.run(KNIFE_KEY, downMilliseconds + RISE_MILLISECONDS, show, () => restKnife(knife));
}

export const EFFECTS = {
  // 一刀的光芒在案板的后面打开；减少动态效果时，它从开始到结束是同一个图形
  rays(scene, { milliseconds }, { x, y, way }) {
    if (!mayFlash(scene)) return;
    const image = scene.add.image(x, y, raysTexture(way, 'full')).setDepth(RAYS_DEPTH);
    const isStill = prefersReducedMotion();
    runImage(scene, image, milliseconds, (rays, elapsed) => {
      if (isStill) return;
      const moving = elapsed < milliseconds * 0.6 ? 'full' : 'end';
      rays.setTexture(raysTexture(way, elapsed < 30 ? 'open' : moving));
    });
  },

  // 果子的碎片向四周飞开
  shards(scene, { count }, { x, y, way }) {
    if (prefersReducedMotion()) return;
    scene.sparks.setTexture(shardTexture(way));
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
    if (!prefersReducedMotion()) dropKnife(scene, knife, milliseconds);
  },

  // 刀斜着卡在果子里，左右摇动；减少动态效果时与 chop 相同
  stick(scene, { milliseconds }, { knife }) {
    if (prefersReducedMotion()) return;
    const homeX = knife.getData('homeX');
    dropKnife(scene, knife, milliseconds, (elapsed) => knife.setAngle(LEAN_DEGREES).setX(homeX + shakeOffset(elapsed, milliseconds, 4, 4)));
  },

  // 刀刃四周的裂纹，两种样子相同
  cracks(scene, { milliseconds }, { x, y }) {
    runImage(scene, scene.add.image(x, y, 'cracks').setDepth(CRACKS_DEPTH), milliseconds, undefined, CRACKS_KEY);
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

  // 刀朝着去的方向倾斜，走到新的位置，后面跟着两个越来越淡的影子；减少动态效果时直接出现在那里
  swing(scene, { milliseconds }, { knife, x }) {
    const { clock } = scene;
    const fromX = knife.x;
    clock.stop(CRACKS_KEY);
    clock.stop(KNIFE_KEY);
    restKnife(knife);
    if (prefersReducedMotion() || fromX === x) return;
    const lean = x > fromX ? LEAN_DEGREES : -LEAN_DEGREES;
    const placeAt = (elapsed, delayShare) => fromX + (x - fromX) * easeOut(clampShare(elapsed / milliseconds - delayShare));
    const trail = [0.4, 0.2].map((alpha, index) => ({
      delayShare: 0.25 * (index + 1),
      image: scene.add.image(fromX, knife.y, knife.texture.key).setAlpha(alpha).setAngle(lean).setDepth(TRAIL_DEPTH),
    }));
    const show = (elapsed) => {
      // 第一步已经离开原来的位置
      const moved = Math.max(elapsed, 33);
      knife.setX(placeAt(moved, 0)).setAngle(lean);
      for (const { image, delayShare } of trail) image.setX(placeAt(moved, delayShare));
    };
    clock.run(KNIFE_KEY, milliseconds, show, () => {
      restKnife(knife);
      for (const { image } of trail) image.destroy();
    });
  },

  // 切开的两半向两边跳开，再靠拢，scene 用 clock.elapsed(HALVES_KEY) 知道走到哪里
  partHalves(scene, { milliseconds }) {
    if (!prefersReducedMotion()) scene.clock.run(HALVES_KEY, milliseconds);
  },

  // 最后一刀之后，果子的两半分开，然后飞向买它的人的机器部分，一边飞一边变小
  fruitHalves(scene, { milliseconds, holdMilliseconds }, { x, y, way, isLastCut }) {
    if (!isLastCut || prefersReducedMotion()) return;
    const halves = [-1, 1].map((side) => ({ side, image: scene.add.image(x, y, fruitTexture(way)).setDepth(TAKEN_FRUIT_DEPTH) }));
    for (const { side, image } of halves) image.setCrop(side < 0 ? 0 : image.width / 2, 0, image.width / 2, image.height);
    const show = (elapsed) => {
      const share = easeIn(clampShare((elapsed - holdMilliseconds) / (milliseconds - holdMilliseconds)));
      for (const { side, image } of halves) {
        image
          .setPosition(x + side * HALF_FRUIT.gap * (1 - share) + HALF_FRUIT.travelX * share, y + HALF_FRUIT.travelY * share)
          .setAngle(side * HALF_FRUIT.degrees)
          .setScale(1 - (1 - HALF_FRUIT.endScale) * share);
      }
    };
    scene.clock.run(halves, milliseconds, show, () => halves.forEach(({ image }) => image.destroy()));
  },

  // 刀前面的人跳一下，或者躲一下。架子的前面没有人，那时 neighbour 是 null
  hop(scene, settings, { neighbour }) {
    if (neighbour !== null) playShortAct(scene, neighbour, 'hop');
  },
  flinch(scene, settings, { neighbour }) {
    if (neighbour !== null) playShortAct(scene, neighbour, 'flinch');
  },

  // 邻居从柜台后面升起，墙上的光从中间打开；减少动态效果时直接站在那里。
  // 上一个人留下的光、柱子、身体与机器部分在这一刻消失，他的钱继续飞
  comeIn(scene, { milliseconds }, { neighbour, seat }) {
    const { clock } = scene;
    for (const key of [servedKey(seat), lostKey(seat), leavingKey(seat)]) clock.stop(key);
    if (prefersReducedMotion()) return;
    clock.run(arrivalKey(seat), milliseconds);
    // 还在升起的人是一个 tween 的 target，见 playShortAct 与 leave
    neighbour.arrivalShare = 0;
    showAct(neighbour, 'arrive', 0);
    scene.tweens.add({
      targets: neighbour,
      arrivalShare: 1,
      duration: milliseconds,
      onUpdate: () => showAct(neighbour, 'arrive', neighbour.arrivalShare),
      onComplete: () => showAct(neighbour, 'none', 0),
    });
  },

  // 得到光的邻居举起手跳两下，然后沉到柜台后面。墙上的光在 lightMilliseconds 里是满的，开始的 inkMilliseconds 是完整的 ink
  leaveLit(scene, { lightMilliseconds, inkMilliseconds }, { neighbour, seat }) {
    scene.clock.run(servedKey(seat), lightMilliseconds);
    if (mayFlash(scene)) scene.clock.run(fullInkKey(seat), prefersReducedMotion() ? lightMilliseconds : inkMilliseconds);
    leave(scene, neighbour, seat, 'served');
  },

  // 没有等到光的邻居沉下去，他的后面有一根柱子，他想要的果子不再显示。他的机器部分独自留在柜台上，倒向一边，最后也不见了
  leaveDark(scene, { milliseconds }, { neighbour, seat }) {
    scene.clock.run(lostKey(seat), milliseconds);
    neighbour.getData('want').setVisible(false);
    const part = neighbour.getData('part');
    const homeY = part.y;
    leave(scene, neighbour, seat, 'lost', (elapsed) => {
      const share = easeOut(clampShare((elapsed - PART_TURN.fromMilliseconds) / PART_TURN.milliseconds));
      part.setAngle(PART_TURN.degrees * share).setY(homeY + (PART_TURN.y - neighbour.y - homeY) * share);
    });
  },

  // 街道的窗户从右向左拉下一半，scene 用 clock.elapsed(CLOSING_KEY) 知道走到哪里
  closeWindows(scene, { milliseconds }) {
    if (!prefersReducedMotion()) scene.clock.run(CLOSING_KEY, milliseconds);
  },

  // 一夜结束，街道一扇窗接一扇窗地亮起或者熄灭；减少动态效果时直接是最后的样子
  changeStreet(scene, { milliseconds }) {
    if (!prefersReducedMotion()) scene.clock.run(ENDING_KEY, milliseconds);
  },

  // 钱从得到果子的人飞到钱箱，一个接一个，钱箱的数字在它们到达的时候变大
  coins(scene, { milliseconds, count }, { neighbour, coinsText }) {
    if (prefersReducedMotion()) return;
    const [fromX, fromY] = [neighbour.x + 92, 406];
    const [toX, toY] = [100, 52];
    const flight = milliseconds * 0.8;
    const spacing = (milliseconds - flight) / count;
    const coins = Array.from({ length: count }, () => scene.add.image(fromX, fromY, 'coin').setDepth(COIN_DEPTH));
    const show = (elapsed) =>
      coins.forEach((coin, index) => {
        const share = clampShare((elapsed - index * spacing) / flight);
        // 先向两边散开，再一起飞向钱箱
        const spread = Math.sin(share * Math.PI) * (index - (count - 1) / 2);
        coin.setPosition(fromX + (toX - fromX) * easeIn(share) + spread * 14, fromY + (toY - fromY) * easeOut(share) + spread * 8).setVisible(share < 1);
      });
    scene.clock.run(coins, milliseconds, show, () => coins.forEach((coin) => coin.destroy()));
    const grow = (elapsed) => coinsText.setScale(elapsed < milliseconds * 0.6 ? 1 : 1.25);
    scene.clock.run(coinsText, milliseconds, grow, () => coinsText.setScale(1));
  },

  // 得到果子的人点亮自己家的窗户，窗户的四周有一个框；减少动态效果时框从开始就在。
  // scene 用 clock.elapsed(NEW_WINDOW_KEY) 知道这扇窗什么时候亮起
  openWindow(scene, { delayMilliseconds, milliseconds }, { homeWindow }) {
    if (homeWindow === null) return;
    const isStill = prefersReducedMotion();
    const frame = scene.add.image(homeWindow.x, homeWindow.y, 'window-frame');
    runImage(scene, frame, milliseconds, (image, elapsed) => image.setVisible(isStill || elapsed >= delayMilliseconds), NEW_WINDOW_KEY);
  },

  // 探照灯的光柱从右向左扫过柜台；减少动态效果时，光柱在刀的位置上停留同样的时间
  sweep(scene, { milliseconds }, { beam, x }) {
    scene.clock.run(SWEEP_KEY, milliseconds + AFTER_SWEEP_MILLISECONDS);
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

  // 光柱到达之后，刀下面的 wild 一边转一边升起，然后不见了
  takeFruit(scene, { reachMilliseconds, milliseconds, toY }, { x, y }) {
    if (prefersReducedMotion()) return;
    const image = scene.add.image(x, y, fruitTexture('wild')).setDepth(TAKEN_FRUIT_DEPTH);
    runImage(scene, image, milliseconds, (fruit, elapsed) => {
      const share = clampShare((elapsed - reachMilliseconds) / (milliseconds - reachMilliseconds));
      fruit.setY(y + (toY - y) * share).setAngle(180 * share);
    });
  },

  // 付罚金的时候，钱箱的数字左右摇动
  shakeCoins(scene, { milliseconds }, { coinsText }) {
    if (prefersReducedMotion()) return;
    const homeX = coinsText.getData('homeX');
    scene.clock.run('shake coins', milliseconds, (elapsed) => coinsText.setX(homeX + shakeOffset(elapsed, milliseconds, 4, 4)), () => coinsText.setX(homeX));
  },

  // 电表的点一个接一个跳起来
  jumpDots(scene, { milliseconds, spacingMilliseconds, height }, { dots }) {
    if (prefersReducedMotion()) return;
    const place = (elapsed) =>
      dots.forEach((dot, index) => {
        const share = clampShare((elapsed - index * spacingMilliseconds) / milliseconds);
        dot.setY(dot.getData('homeY') - Math.sin(share * Math.PI) * height);
      });
    const total = milliseconds + dots.length * spacingMilliseconds;
    scene.clock.run('dots', total, place, () => place(total));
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

// 一个人的动作 name 进行到 share，动作的说明在 people.js 的 ACTS
const showAct = (figure, name, share) => figure.setAct(name, share).setSunk(name === 'none' ? 0 : sunkIn(name, share));

// 坐着的人做一个短的动作，然后继续等；他还在升起的时候继续升起。clock 上的 key 是这个人的图形
export function playShortAct(scene, figure, name) {
  if (prefersReducedMotion() || scene.tweens.isTweening(figure)) return;
  const { milliseconds } = ACTS[name];
  scene.clock.run(figure, milliseconds, (elapsed) => showAct(figure, name, elapsed / milliseconds), () => showAct(figure, 'none', 0));
}

// 离开的人做完动作 name，然后消失，follow(经过的毫秒数) 每一步执行一次。减少动态效果时，他在原地停留同样的时间
function leave(scene, figure, seat, name, follow = () => {}) {
  const { clock } = scene;
  scene.tweens.killTweensOf(figure);
  clock.stop(figure);
  const isStill = prefersReducedMotion();
  const { milliseconds } = ACTS[name];
  const show = (elapsed) => {
    if (isStill) return;
    showAct(figure, name, elapsed / milliseconds);
    follow(elapsed);
  };
  clock.run(leavingKey(seat), milliseconds, show, () => figure.destroy());
}
