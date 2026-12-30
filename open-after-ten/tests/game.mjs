// 全部浏览器检查通过这个文件认识游戏：玩家的按键、texture、一局的样子、代替玩家操作的 bot。
import { createPlayer, HANDS } from '../src/bots.js';
import { PARTS, WAYS } from '../src/neighbours.js';
import { TUNING } from '../src/tuning.js';

// 每个 mode 里每个玩家的按键（KeyboardEvent.code），按玩家编号排列。act 是动作键，在这个游戏里是切
export const PLAYER_KEYS = {
  solo: [{ up: 'ArrowUp', left: 'ArrowLeft', down: 'ArrowDown', right: 'ArrowRight', act: 'Space' }],
};

// gamepad 标准布局的按钮编号，与 src/controls.js 的 PAD_BUTTONS 相同；那个文件需要浏览器，这里不能读取它
export const PAD_BUTTONS = { cut: 0, pause: 9 };

// 一局是一夜。一局开始之后，最多这么多秒的游戏时间里出现结算画面：早上，一夜的时钟，再加上结束时的停顿
export const LONGEST_ROUND_SECONDS = TUNING.morningSeconds + TUNING.roundSeconds + 1;

// 一局能够结束的全部原因，也是结算画面的标题在 locales.js 里的 key
export const END_REASONS = ['rentPaid', 'shopClosed'];

// 刀的 texture：平时、卡住与休息时、减少动态效果时落下的样子，按玩家编号排列
export const PLAYER_TEXTURES = [{ usual: 'knife', cooling: 'knife-cooling', acting: 'knife-cutting' }];

// 画在刀上面的标记的 texture。按下没有作用的时候，被拒绝的标记显示出来
export const MARK_TEXTURES = ['refused'];

// 场地上其余图形的 texture。FIELD_TEXTURES 是玩家什么也不做时也会出现的图形，arm-coral 是一个要 wild 的邻居的手臂；burst 只在一个事件之后短暂出现
export const FIELD_TEXTURES = ['arm-coral', 'fruit-wild', 'glow', 'meter', 'dot'];
export const THING_TEXTURES = [
  ...['none', ...Object.keys(TUNING.tools)].map((toolId) => `tool-${toolId}`),
  'meter',
  'dot-lit',
  'spot',
  'roof-box',
  'box-lid',
  'warning-bell',
  'rival-stall',
  ...WAYS.flatMap((way) => [`want-${way}`, `fruit-${way}`, ...PARTS.map((part) => `part-${part}-${way}-${TUNING.light.blocks}`)]),
  'glow',
  'burst',
];

// 停在画面上的图标的 texture：静音控件的两个状态、结算画面停留时间里的圆点
export const SIGN_TEXTURES = ['sound-on', 'sound-off', 'wait-dot'];

// 教学里的控件：keys 按一局的玩家人数与玩家编号排列，每一项的 key 是 LESSONS 里的 control
export const LESSON_CONTROLS = {
  keys: { 1: [{ cut: 'keySpace', turn: 'keyTurn' }] },
  touch: { cut: 'fingerCut', turn: 'fingerTurn' },
  pad: { cut: 'padCut', turn: 'padTurn' },
};

// session build 的标题画面不显示 tagline，所以 tagline 说出的每一条规则都要在一局进行的时候再说一次。
// 每一项的 key 是英文 tagline 的一部分，全部 key 用空格连起来就是整个 tagline。
// 值是说出同一条规则的那一项教学（LESSONS 里的 id）；由目标的那一行说出时写 'goal'
export const TAGLINE_RULES = { 'Cut when it glows.': 'cut', 'Serve them before their light goes out.': 'turn' };

// 创建代替玩家操作的 bot，(round) => { x, y, act }，round 由 readRound 给出。它记得看过的人，所以每一局创建一个新的。
// 早上它直接开门；一夜里它与 src/bots.js 的 practised 玩家一样。它的随机数总在中间，所以每一局的操作相同
export function createBot() {
  const player = createPlayer(HANDS.practised, () => 0.5);
  return ({ isMorning, state, rules }) => (isMorning ? { x: 0, y: 0, act: true } : player(state, rules));
}

// src/sounds.js 里 SOUNDS 的名称。LOUD_SOUNDS 必须明显比音乐大，也比一刀大
export const LOUD_SOUNDS = ['sale', 'lightOut', 'check', 'over'];

// 以下的函数在页面里执行，由 installGameReader 放进每一个页面。检查与页面里的记录器都通过它们认识游戏。
//
// describeRound() 返回正在进行的一局：
//   secondsLeft, elapsedSeconds
//   isMorning  还在早上，门没有打开；morning 是 { sign, toolIndex, secondsLeft, toolChoices }，不是早上时是 null
//   state      rules.js 的 round，rules 是这一夜的规则，bot 根据它们决定操作
//   knife      刀的图形：{ x, y, texture, refusal: { shows, x, y } }
//   lesson     教学的那一行，没有显示时是 null
//   neighbours 站在柜台前面的邻居的机器部分的 texture，按位置排列，空着的位置是 null
function describeRound() {
  const play = window.game.scene.getScene('play');
  const { state, knife, refusalMark, lessons } = play;
  return {
    secondsLeft: state.secondsLeft,
    elapsedSeconds: state.elapsedSeconds,
    isMorning: play.morning !== null,
    morning: play.morning === null ? null : { ...play.morning.state, toolChoices: play.morning.toolChoices },
    state,
    rules: play.rules,
    knife: { x: knife.x, y: knife.y, texture: knife.texture.key, refusal: { shows: refusalMark.visible, x: refusalMark.x, y: refusalMark.y } },
    lesson: lessons.text.visible ? lessons.text.text : null,
    neighbours: play.neighbourFigures.map((figure) => (figure === null ? null : figure.getData('part').texture.key)),
  };
}

// describeEffects() 返回此刻的效果：particleCount 存活的粒子数；effects 每一项是 { object, kind }，object 是 Phaser 的对象，
// kind 是 'gain text'（得到的钱）、'loss text'（失去的钱）或 'still burst'（静止的爆发图形）
function describeEffects() {
  const play = window.game.scene.getScene('play');
  const kindOf = (object) => {
    if (object.name === 'gain words') return 'gain text';
    if (object.name === 'loss words') return 'loss text';
    if (object.type === 'Image' && object.texture.key === 'burst') return 'still burst';
    return null;
  };
  return {
    particleCount: play.sparks.getAliveParticleCount(),
    effects: play.children.list.map((object) => ({ object, kind: kindOf(object) })).filter(({ kind }) => kind !== null),
  };
}

// learnLesson(index, id) 让教学换成下一项，与玩家做到教学 id 时 play scene 调用的是同一个函数
function learnLesson(index, id) {
  window.game.scene.getScene('play').lessons.learn(id);
}

// endRound(reason) 让正在进行的一局结束，与时钟走完时 play scene 调用的是同一个函数。
// reason 是 END_REASONS 的一项，由钱箱里的钱决定：正好够付房租，或者一个也没有
function endRound(reason) {
  const play = window.game.scene.getScene('play');
  const rent = play.week.rents[play.week.nightNumber - 1];
  play.state = { ...play.state, coins: reason === 'rentPaid' ? rent : 0 };
  play.finish();
}

// listFigures() 返回此刻画在场地上的 Phaser 对象，文字不在里面：
//   players  按玩家编号排列的刀
//   marks    画在刀上面的标记，每一项是 { object, player, under }，under 是标记下面的图形
//   others   其余的图形：邻居的三个部分、果子的每一条、光、店里的东西、电表、探照灯的光圈与静止的爆发图形
function listFigures() {
  const play = window.game.scene.getScene('play');
  const stillBursts = window.describeEffects().effects.filter(({ kind }) => kind === 'still burst');
  const parts = play.neighbourFigures.flatMap((figure) => (figure === null ? [] : figure.list));
  const box = [...play.boxPieces, play.roofBox, play.roofBoxLid, play.boxFront, play.boxFrontLid];
  const shop = [...play.shelfPieces, ...box, ...play.toolImages, play.meterBox, ...play.meterDots, play.spot, play.osricGift];
  const others = [...parts, ...play.slices, play.glow, ...shop, ...stillBursts.map(({ object }) => object)];
  return {
    players: [play.knife],
    marks: play.refusalMark.visible ? [{ object: play.refusalMark, player: 0, under: play.knife }] : [],
    others: others.filter(({ visible }) => visible),
  };
}

const PAGE_FUNCTIONS = [describeRound, describeEffects, learnLesson, endRound, listFigures];

// 在 page.goto 之前调用
export const installGameReader = (page) => page.addInitScript(PAGE_FUNCTIONS.map((pageFunction) => `window.${pageFunction.name} = ${pageFunction};`).join('\n'));

// 正在进行或者暂停着的一局，形状见 describeRound；没有这样的一局时返回 null。target 可以是 page，也可以是 page 里包含游戏的 frame
export const readRound = (target) =>
  target.evaluate(() => (window.game.scene.isActive('play') || window.game.scene.isPaused('play') ? window.describeRound() : null));

// 结算画面收到的 result：账本的最后一行（形状见 src/week.js），再加上 mode 与 inputs
export const readResult = (target) => target.evaluate(() => window.game.scene.getScene('over').result);
