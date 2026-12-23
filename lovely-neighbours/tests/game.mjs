// 全部浏览器检查通过这个文件认识游戏：每个玩家的按键、动作的名称、texture、一局的样子、代替玩家操作的 bot。
import { act, createMemory } from '../src/bots.js';
import { LESSONS } from '../src/lessons.js';
import { TUNING } from '../src/tuning.js';
import { createRandom } from './simulate.mjs';

// 每个 mode 里每个玩家的按键（KeyboardEvent.code），按玩家编号排列。act 是动作键
export const PLAYER_KEYS = {
  duo: [
    { up: 'KeyW', left: 'KeyA', down: 'KeyS', right: 'KeyD', act: 'Space' },
    { up: 'ArrowUp', left: 'ArrowLeft', down: 'ArrowDown', right: 'ArrowRight', act: 'Enter' },
  ],
};

// 一次 lunge 的长度。动作键任何时候都有作用，两次按下之间不需要等待
export const ACT_COOLDOWN_SECONDS = TUNING.lunge.seconds;

// 最后一个黎明之后，结算画面在这么多秒以内出现
export const LAST_COUNT_SECONDS = 2;

// 每个玩家的 texture，按玩家编号排列。usual 也是 HUD 与标题画面上的标记
export const PLAYER_TEXTURES = [
  { usual: 'player-one-day', night: 'player-one-night' },
  { usual: 'player-two-day', night: 'player-two-night' },
];

// 画在玩家上面的标记的 texture，这个游戏没有
export const MARK_TEXTURES = [];

// 场地上其余图形的 texture。KEY_TEXTURES 是玩家头上的小图画，名称是 src/rules.js 的 keyEffect 的返回值
export const KEY_TEXTURES = { hang: 'key-hang', snatch: 'key-snatch', catch: 'key-catch', lunge: 'key-lunge' };
export const THING_TEXTURES = ['sock', 'cart', 'burst', ...Object.values(KEY_TEXTURES)];

// 停在画面上的图标的 texture。每个玩家平时的 texture 也是图标
export const SIGN_TEXTURES = ['sound-on', 'sound-off', 'wait-dot'];

// 画面上写的控件名称，值是 locales.js 里的 key，每一项的 key 是 LESSONS 里的 control
export const ACT_KEY_NAMES = ['keySpace', 'keyEnter'];
export const LESSON_CONTROLS = {
  keys: [
    { steer: 'keysSteerPlayerOne', act: ACT_KEY_NAMES[0] },
    { steer: 'keysSteerPlayerTwo', act: ACT_KEY_NAMES[1] },
  ],
  touch: { steer: 'fingerSteer', act: 'fingerAct' },
};
export const LESSON_IDS = LESSONS.map(({ id }) => id);

// src/sounds.js 里 SOUNDS 的名称。LOUD_SOUNDS 必须明显比音乐大；PLAYER_SOUNDS 属于一个玩家，两个玩家的声音高低不同
export const LOUD_SOUNDS = ['catch', 'over'];
export const PLAYER_SOUNDS = ['ready', 'receive', 'hang', 'snatch', 'catch', 'lunge', 'count'];

// 与目标的距离在一个轴上小于这个值时，不再按这个轴的方向键。它小于 src/bots.js 里算作到了的距离
const ARRIVED_WORLD_PIXELS = 9;
const axisToward = (from, to) => (Math.abs(to - from) <= ARRIVED_WORLD_PIXELS ? 0 : Math.sign(to - from));

// 把 src/bots.js 的一种打法变成按键：(round, index) => { x, y, act }，x 与 y 是 -1、0 或 1，表示按住的方向。
// 新的一局从空的 memory 与同样的 seed 开始，所以同样的一局每次都得到同样的操作
export function createKeyBot(plan, seed) {
  let memory;
  let random;
  let lastElapsedSeconds = Infinity;
  return (round, index) => {
    if (round.elapsedSeconds < lastElapsedSeconds) {
      memory = createMemory();
      random = createRandom(seed);
    }
    lastElapsedSeconds = round.elapsedSeconds;
    const decision = plan(round, index, memory, random, TUNING);
    memory = decision.memory;
    const { x, y } = round.players[index];
    return { x: axisToward(x, decision.goal.x), y: axisToward(y, decision.goal.y), act: decision.act };
  };
}

// 代替每个玩家操作的 bot，按玩家编号排列
export const createBots = (seed) => PLAYER_KEYS.duo.map((keys, index) => createKeyBot(act, seed * 2 + index));

// 以下的函数在页面里执行，由 installGameReader 放进每一个页面。检查与页面里的记录器都通过它们认识游戏。
//
// describeRound() 返回正在进行的一局：src/rules.js 的 round 的全部内容，players 的每一项再加上
//   actCount         按下动作键的次数
//   learned          做到了的教学（LESSONS 里的 id）
//   texture, scale   玩家的图形
//   picture          头上的小图画的 texture
//   carriedCount     画出来的手里的袜子
//   shownScore       画面上的得分
//   lesson           教学的那一行：{ text, left, right }，没有显示时 text 是 null
// 以及 sockImageCount（画出来的挂着的袜子）、isCartShown、notice（白天与夜晚交替时的文字，没有显示时是 null）、
// textures（场地上每个图形的 texture，玩家除外）
function describeRound() {
  const play = window.game.scene.getScene('play');
  const learnedBy = { receive: 'received', hang: 'hung', snatch: 'snatched', catch: 'caught' };
  return {
    ...play.state,
    players: play.state.players.map((player, index) => {
      const sprite = play.playerSprites[index];
      const lessonText = play.lessons.texts[index];
      const { left, right } = lessonText.getBounds();
      return {
        ...player,
        actCount: player.presses,
        learned: Object.keys(learnedBy).filter((id) => player[learnedBy[id]] > 0),
        texture: sprite.texture.key,
        scale: sprite.scaleX,
        picture: play.keyPictures[index].texture.key,
        carriedCount: play.carriedSocks[index].filter((image) => image.visible).length,
        shownScore: play.shownScores[index],
        lesson: { text: lessonText.visible ? lessonText.text : null, left, right },
      };
    }),
    sockImageCount: play.sockImages.size,
    isCartShown: play.cart.visible,
    notice: play.phaseNotice.visible ? play.phaseNotice.text : null,
    textures: [...new Set(window.listFigures().others.map((object) => object.texture.key))],
  };
}

// describeEffects() 返回此刻的效果：particleCount 存活的粒子数；effects 每一项是 { object, kind }，object 是 Phaser 的对象，
// kind 是 'gain text'（一只袜子的分数，或者抓住小偷的文字）或 'still burst'（静止的爆发图形）
function describeEffects() {
  const play = window.game.scene.getScene('play');
  // 事件的文字与静止图形是 create 之后才加入的对象，HUD 的文字都在 HUD_DEPTH 上
  const kindOf = (object) => {
    if (object.type === 'Text' && object.depth === 9) return 'gain text';
    if (object.type === 'Image' && object.texture.key === 'burst') return 'still burst';
    return null;
  };
  return {
    particleCount: play.sparks.getAliveParticleCount(),
    effects: play.children.list.map((object) => ({ object, kind: kindOf(object) })).filter(({ kind }) => kind !== null),
  };
}

// performAct(index) 让玩家 index 动作一次，与 gamepad 的动作按钮调用 play scene 的同一个函数
function performAct(index) {
  window.game.scene.getScene('play').act(index);
}

// listFigures() 返回此刻画在场地上的 Phaser 对象，文字不在里面：
//   players  按玩家编号排列的玩家图形
//   marks    画在一个玩家上面的标记，这个游戏没有
//   others   其余的图形
function listFigures() {
  const play = window.game.scene.getScene('play');
  const stillBursts = window.describeEffects().effects.filter(({ kind }) => kind === 'still burst').map(({ object }) => object);
  const others = [play.cart, ...play.sockImages.values(), ...play.carriedSocks.flat(), ...play.keyPictures, ...stillBursts];
  return { players: play.playerSprites, marks: [], others: others.filter(({ visible }) => visible) };
}

const PAGE_FUNCTIONS = [describeRound, describeEffects, performAct, listFigures];

// 在 page.goto 之前调用
export const installGameReader = (page) => page.addInitScript(PAGE_FUNCTIONS.map((pageFunction) => `window.${pageFunction.name} = ${pageFunction};`).join('\n'));

// 正在进行或者暂停着的一局，形状见 describeRound；没有这样的一局时返回 null。target 可以是 page，也可以是 page 里包含游戏的 frame
export const readRound = (target) =>
  target.evaluate(() => (window.game.scene.isActive('play') || window.game.scene.isPaused('play') ? window.describeRound() : null));

// 结算画面收到的 result，形状见 src/rules.js 的 roundResult
export const readResult = (target) => target.evaluate(() => window.game.scene.getScene('over').result);
