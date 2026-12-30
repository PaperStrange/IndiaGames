// 全部浏览器检查通过这个文件认识游戏：玩家的按键、一局的样子、代替玩家操作的 bot。
import { createPlayer, HANDS } from '../src/bots.js';
import { TUNING } from '../src/tuning.js';

// 每个 mode 里每个玩家的按键（KeyboardEvent.code），按玩家编号排列。act 是动作键，在这个游戏里是锤子
export const PLAYER_KEYS = { solo: [{ left: 'ArrowLeft', right: 'ArrowRight', act: 'Space' }] };

// gamepad 标准布局的按钮编号，与 src/controls.js 的 PAD_BUTTONS 相同；那个文件需要浏览器，这里不能读取它
export const PAD_BUTTONS = { hammer: 0, pause: 9 };

// 一局是一天。一局开始之后，最多这么多秒的游戏时间里出现结算画面：新闻，一天的时钟，正在倒下的墙，再加上结束时的停顿
export const LONGEST_ROUND_SECONDS = TUNING.newsSeconds + TUNING.roundSeconds + TUNING.fallSeconds + 1;

// 一局能够结束的全部原因，也是结算画面的标题在 locales.js 里的 key
export const END_REASONS = ['crewPaid', 'crewLeft'];

// 教学里的控件，每一项的 key 是 LESSONS 里的 control
export const LESSON_CONTROLS = {
  keys: { 1: [{ chip: 'keyChip', hammer: 'keyHammer' }] },
  touch: { chip: 'fingerChip', hammer: 'fingerHammer' },
  pad: { chip: 'padChip', hammer: 'padHammer' },
};

// 创建代替玩家操作的 bot，(round) => { side, act }，round 由 readRound 给出，side 是 -1、0 或 1。它记得看过的墙，所以每一局创建一个新的。
// 它与 src/bots.js 的 practised 玩家一样。它的随机数总在中间，所以每一局的操作相同。way 是 'quick'、'full' 或 'stubborn'
export function createBot(way = 'full') {
  const player = createPlayer(HANDS.practised, way, () => 0.5, TUNING);
  return ({ state }) => {
    const decision = player(state);
    return { side: { left: -1, right: 1 }[decision] ?? 0, act: decision === 'swing' };
  };
}

// src/sounds.js 里 SOUNDS 的名称。LOUD_SOUNDS 必须明显比音乐大，也比凿一下大
export const LOUD_SOUNDS = ['fullEight', 'roof', 'over'];

// 以下的函数在页面里执行，由 installGameReader 放进每一个页面。检查与页面里的记录器都通过它们认识游戏。
//
// describeRound() 返回正在进行的一局：
//   secondsLeft, elapsedSeconds
//   state      rules.js 的 round，bot 根据它决定操作
//   refusal    没有作用的标记：{ shows, x, y }
//   lesson     教学的那一行，没有显示时是 null
//   worker     工人的 x
//   wallAngle  立着的墙画在屏幕上的角度，墙已经倒下的时候是 null
//   hammer     锤子上的数字
function describeRound() {
  const play = window.game.scene.getScene('play');
  const { state, refusalMark, lessons, worker, plots, hammerText } = play;
  const standing = plots.find(({ container, wall }) => container.visible && wall.visible);
  return {
    secondsLeft: state.secondsLeft,
    elapsedSeconds: state.elapsedSeconds,
    state,
    refusal: { shows: refusalMark.visible, x: refusalMark.x, y: refusalMark.y },
    lesson: lessons.text.visible ? lessons.text.text : null,
    worker: worker.x,
    wallAngle: standing === undefined ? null : standing.wall.angle,
    hammer: hammerText.text,
  };
}

// describeEffects() 返回此刻的效果：particleCount 存活的粒子数；effects 每一项是 { object, kind }，object 是 Phaser 的对象，
// kind 是 'gain text'（得到的砖）、'loss text'（失去的砖）或 'still burst'（静止的爆发图形）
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
// reason 是 END_REASONS 的一项，由砖的数目决定：足够付工钱，或者一块也没有
function endRound(reason) {
  const play = window.game.scene.getScene('play');
  play.state = { ...play.state, bricks: reason === 'crewPaid' ? 60 : 0 };
  play.finish();
}

const PAGE_FUNCTIONS = [describeRound, describeEffects, learnLesson, endRound];

// 在 page.goto 之前调用
export const installGameReader = (page) => page.addInitScript(PAGE_FUNCTIONS.map((pageFunction) => `window.${pageFunction.name} = ${pageFunction};`).join('\n'));

// 正在进行或者暂停着的一局，形状见 describeRound；没有这样的一局时返回 null。target 可以是 page，也可以是 page 里包含游戏的 frame
export const readRound = (target) =>
  target.evaluate(() => (window.game.scene.isActive('play') || window.game.scene.isPaused('play') ? window.describeRound() : null));

// 结算画面收到的 result：账本的最后一行（形状见 src/ledger.js），再加上 mode 与 inputs
export const readResult = (target) => target.evaluate(() => window.game.scene.getScene('over').result);
