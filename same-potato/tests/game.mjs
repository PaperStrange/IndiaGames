// 全部浏览器检查通过这个文件认识游戏：每个玩家的键、动作的名称、texture、一局的样子、代替玩家操作的 bot。
// 其他检查只使用这里的名称。
import { tradeBoldly, tradeByPlan, tradeWithoutRest } from '../src/bots.js';
import { TUNING } from '../src/tuning.js';

// 每个 mode 里每个玩家的键（KeyboardEvent.code），按玩家编号排列。act 是动作键，在这个游戏里让 potato 换手
export const PLAYER_KEYS = { duo: [{ act: 'Space' }, { act: 'Enter' }] };

// 检查的输出里使用的名称：动作（玩家 to trade，一个玩家 trades）
export const ACT = 'trade';
export const ACTS = 'trades';

// 一次动作开始之后，这么多秒的游戏时间里不能再动作
export const ACT_COOLDOWN_SECONDS = TUNING.potato.flightSeconds;

// 每个玩家的手的 texture，按玩家编号排列：空着、拿着 potato、刚按下键
export const PLAYER_TEXTURES = [
  { open: 'hand', holding: 'hand-holding', pressing: 'hand-pressing' },
  { open: 'hand-two', holding: 'hand-two-holding', pressing: 'hand-two-pressing' },
];

// 画在每只手下面的键的 texture，按玩家用来开始的输入方式与玩家编号排列
export const KEY_HINT_TEXTURES = { keys: ['key-space', 'key-enter'], touch: ['key-touch', 'key-touch'], pad: ['key-pad', 'key-pad'] };

// potato 爆开时的 texture
export const BURST_TEXTURE = 'potato-burst';

// 标题画面上每个玩家的键的名称，值是 locales.js 里的 key
export const ACT_KEY_NAMES = ['keySpace', 'keyEnter'];

// 代替每个玩家操作的 bot，按玩家编号排列。每个 bot 是 (round, index) => { act }，说明见 src/bots.js。
// LOSING_BOTS 让玩家 1 花光 coin：用 LOSING_SEED 玩的一局因此提前结束。tuning.js 的数值改变之后，可能需要另一个 seed
export const BOTS = [tradeByPlan, tradeBoldly];
export const LOSING_BOTS = [tradeWithoutRest, tradeBoldly];
export const LOSING_SEED = 2;

// src/sounds.js 里 SOUNDS 的名称。LOUD_SOUNDS 必须明显比音乐大；PLAYER_SOUNDS 属于一个玩家，两个玩家的声音高低不同
export const LOUD_SOUNDS = ['burst', 'bell', 'broke'];
export const PLAYER_SOUNDS = ['ready', 'appear', 'squeak', 'sell', 'grab', 'refuse', 'burst'];
// 叫声的 details：价格刚开始上涨时，与价格最高时
export const FIRST_SOUND_DETAILS = { step: 1 };
export const LAST_SOUND_DETAILS = { step: 40 };

// 结算画面的 result 里一个玩家的成绩，写成输出里的文字
export const describeTally = ({ coins, trades, bursts }) => `coins ${coins}, trades ${trades}, bursts ${bursts}`;

// 以下的函数在页面里执行，由 installGameReader 放进每一个页面。检查与页面里的记录器都通过它们认识游戏。
//
// describeRound() 返回正在进行的一局，看不见的上限不在里面：
//   mode, secondsLeft, elapsedSeconds, isOver
//   canTrade         按键现在能让 potato 换手
//   potato           { price, holder, heldSeconds, isBurst, isFlying, x, y, radius, texture, words }，words 是写着的价格
//   hudBottom        时钟、钱包与两个控件的下边缘
//   players          按玩家编号排列，每一项是
//     coins          钱包里的 coin；purseWords 画面上钱包的数字
//     pressCount     按键的次数；actCount 其中让 potato 换手的次数；burstCount potato 在他手里爆开的次数
//     texture, x     他的手的图形与位置
//     refusal        按键没有作用时的标记：{ shows, x, y, scale }，handX 与 handY 是手原来的位置
//     keyHint        画出的键：{ shows, texture, left, right, y }
function describeRound() {
  const play = window.game.scene.getScene('play');
  const { mode, secondsLeft, elapsedSeconds, openingSecondsLeft, players, potato, endReason } = play.state;
  const { price, holder, heldSeconds, isBurst, flightSecondsLeft } = potato;
  const figure = play.potatoFigure;
  return {
    mode,
    secondsLeft,
    elapsedSeconds,
    isOver: endReason !== null,
    canTrade: endReason === null && openingSecondsLeft === 0 && !isBurst && flightSecondsLeft === 0,
    potato: {
      price,
      holder,
      heldSeconds,
      isBurst,
      isFlying: flightSecondsLeft > 0,
      x: figure.x,
      y: figure.y,
      radius: figure.displayWidth / 2,
      texture: figure.texture.key,
      words: play.priceText.text,
    },
    hudBottom: Math.max(...[play.timeText, ...play.purseTexts, play.pauseControl, play.muteControl].map((object) => object.getBounds().bottom)),
    players: players.map((player, index) => {
      const hand = play.hands[index];
      const mark = play.refusalMarks[index];
      const hint = play.keyHints[index];
      const { left, right } = hint.getBounds();
      return {
        coins: player.coins,
        purseWords: play.purseTexts[index].text,
        pressCount: player.presses,
        actCount: player.trades,
        burstCount: player.bursts,
        texture: hand.texture.key,
        x: hand.x,
        refusal: { shows: mark.visible, x: mark.x, y: mark.y, scale: mark.scaleX, handX: hand.getData('homeX'), handY: hand.y },
        keyHint: { shows: hint.visible, texture: hint.texture.key, left, right, y: hint.y },
      };
    }),
  };
}

// describeEffects() 返回此刻的效果：particleCount 存活的碎片数；effects 每一项是 { object, kind }，object 是 Phaser 的对象，
// kind 是 'coin'（换到另一个钱包的 coin）
function describeEffects() {
  const play = window.game.scene.getScene('play');
  const coins = play.children.list.filter((object) => object.type === 'Image' && object.texture.key === 'coin');
  return { particleCount: play.shreds.getAliveParticleCount(), effects: coins.map((object) => ({ object, kind: 'coin' })) };
}

// canTradeUntil(growth) 表示按键现在能让 potato 换手，而且价格再涨到 growth 倍时它仍然没有爆开。
// 检查用它选择按键的时刻，按键从检查到达页面的途中 potato 不会爆开。它是唯一读取上限的函数
function canTradeUntil(growth) {
  const { price, limit } = window.game.scene.getScene('play').state.potato;
  return window.describeRound().canTrade && price * growth < limit;
}

// describePicture() 返回此刻画面上的每一个对象的样子，写成一段文字。文字的 texture key 每次都是新的编号，所以只记下它的内容
function describePicture() {
  const { list } = window.game.scene.getScene('play').children;
  return JSON.stringify(
    list.map(({ type, visible, x, y, scaleX, scaleY, alpha, texture, text, fillColor }) => [type, visible, x, y, scaleX, scaleY, alpha, type === 'Text' ? text : texture?.key, fillColor]),
  );
}

// performAct(index) 让玩家 index 按一次键，与 gamepad 的动作按钮调用 play scene 的同一个函数
function performAct(index) {
  window.game.scene.getScene('play').press(index);
}

// pressPad(sceneKey, padIndex, buttonIndex) 调用这个 scene 回答 gamepad 按钮的函数（controls.js 的 onPadPress）。
// 编号从 0 开始。Phaser 读取一个真实的 gamepad 的那一段不在里面，由人用真实的 gamepad 检查
function pressPad(sceneKey, padIndex, buttonIndex) {
  if (!window.game.scene.isActive(sceneKey)) throw new Error(`the ${sceneKey} scene is not active`);
  window.game.scene.getScene(sceneKey).pressPad(padIndex, buttonIndex);
}

// listFigures() 返回此刻画在场地上的 Phaser 对象，文字不在里面：
//   players  按玩家编号排列的手
//   others   其余会移动或者很快消失的图形。potato 是价格的底色，所以它不在里面
function listFigures() {
  const play = window.game.scene.getScene('play');
  const coins = window.describeEffects().effects.map(({ object }) => object);
  return { players: play.hands, others: [...play.refusalMarks, ...play.keyHints, ...coins].filter(({ visible }) => visible) };
}

const PAGE_FUNCTIONS = [describeRound, describeEffects, canTradeUntil, describePicture, performAct, pressPad, listFigures];

// 在 page.goto 之前调用
export const installGameReader = (page) => page.addInitScript(PAGE_FUNCTIONS.map((pageFunction) => `window.${pageFunction.name} = ${pageFunction};`).join('\n'));

// 正在进行或者暂停着的一局，形状见 describeRound；没有这样的一局时返回 null。target 可以是 page，也可以是 page 里包含游戏的 frame
export const readRound = (target) =>
  target.evaluate(() => (window.game.scene.isActive('play') || window.game.scene.isPaused('play') ? window.describeRound() : null));

// 结算画面收到的 result，形状见 src/rules.js 的 roundResult
export const readResult = (target) => target.evaluate(() => window.game.scene.getScene('over').result);
