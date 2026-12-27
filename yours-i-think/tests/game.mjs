// 全部浏览器检查通过这个文件认识游戏：每个玩家的按键、动作的名称、texture、一局的样子、代替玩家操作的 bot。
// 其他检查只使用这里的名称。
import { playAct } from '../src/bots.js';
import { TUNING } from '../src/tuning.js';

// 每个 mode 里每个玩家的按键（KeyboardEvent.code），按玩家编号排列。act 是动作键，在这个游戏里是甩尾巴
export const PLAYER_KEYS = {
  duo: [
    { up: 'KeyW', left: 'KeyA', down: 'KeyS', right: 'KeyD', act: 'Space' },
    { up: 'ArrowUp', left: 'ArrowLeft', down: 'ArrowDown', right: 'ArrowRight', act: 'Enter' },
  ],
};

// 检查的输出里使用的名称：动作（玩家 to slap，一个玩家 slaps），以及玩家用手指或鼠标就能做到的第一项教学
export const ACT = 'slap';
export const ACTS = 'slaps';
export const GOAL = `walk of ${TUNING.lesson.walkDistance} px`;

// 一次动作开始之后，这么多秒的游戏时间里不能再动作
export const ACT_COOLDOWN_SECONDS = TUNING.slap.restSeconds;

// 一局开始之后，这么多秒的游戏时间里动作键还没有作用
export const OPENING_SECONDS = TUNING.opening.safeSeconds;

// 一局开始之后，最多这么多秒的游戏时间里出现结算画面：一局的时钟，再加上结束时的停顿
export const LONGEST_ROUND_SECONDS = TUNING.roundSeconds + 1;

// 一局能够结束的全部原因，也是结算画面的标题在 locales.js 里的 key
export const END_REASONS = ['timeUp'];

// 每个玩家开始一局时的蛋
export const START_SCORE = TUNING.player.eggs;

// 每个玩家平时、动作键还没有作用（一局刚刚开始时与停顿时）与尾巴摆动时的 texture，按玩家编号排列
export const PLAYER_TEXTURES = [
  { usual: 'player', cooling: 'player-cooling', acting: 'player-swing' },
  { usual: 'player-two', cooling: 'player-two-cooling', acting: 'player-two-swing' },
];

// 画在玩家上面的标记的 texture。动作键没有作用的时候按下它，被拒绝的标记显示出来
export const MARK_TEXTURES = ['refused'];

// 场地上其余图形的 texture。FIELD_TEXTURES 是第一块石头落下之后同时出现的图形，玩家什么也不做时也是这样
export const FIELD_TEXTURES = ['shadow', 'shadow-clock', 'crater'];
export const THING_TEXTURES = [
  ...FIELD_TEXTURES,
  'shadow-warn',
  'shadow-clock-warn',
  'rock',
  'rock-warn',
  'player-flat',
  'player-two-flat',
  'shell',
  'slow',
  'swing',
  'burst',
];

// 平铺在地上的图形，它们画在目标与教学的文字下面。其余的图形画在这些文字上面
export const GROUND_TEXTURES = ['crater', 'shadow', 'shadow-clock', 'shadow-warn', 'shadow-clock-warn'];

// 停在画面上的图标的 texture：领先的玩家的标记、静音控件的两个状态、结算画面停留时间里的圆点。每个玩家平时的 texture 也是图标
export const SIGN_TEXTURES = ['lead', 'sound-on', 'sound-off', 'wait-dot'];

// 画面上写的控件名称，值是 locales.js 里的 key。
// ACT_KEY_NAMES 是两个玩家各自的动作键。LESSON_CONTROLS 是教学里的控件：keys 按一局的玩家人数与玩家编号排列，每一项的 key 是 LESSONS 里的 control
export const ACT_KEY_NAMES = ['keySpace', 'keyEnter'];
export const LESSON_CONTROLS = {
  keys: {
    2: [
      { steer: 'keysSteerPlayerOne', slap: ACT_KEY_NAMES[0] },
      { steer: 'keysSteerPlayerTwo', slap: ACT_KEY_NAMES[1] },
    ],
  },
  touch: { steer: 'fingerSteer', slap: 'fingerSlap' },
};

// 代替每个玩家操作的 bot，按玩家编号排列。每个 bot 是 (round, index) => { x, y, act }，说明见 src/bots.js
export const BOTS = [playAct, playAct];

// src/sounds.js 里 SOUNDS 的名称。LOUD_SOUNDS 必须明显比音乐大；PLAYER_SOUNDS 属于一个玩家，两个玩家的声音高低不同
export const LOUD_SOUNDS = ['pass', 'rock', 'lastRock', 'crack', 'over'];
export const PLAYER_SOUNDS = ['ready', 'refuse', 'swing', 'shove', 'pass', 'answer', 'miss', 'warn', 'crack'];

// 玩家从开始的位置走过去就完成第一项教学的地方，每个玩家那一侧各有一个
const { left, right, top, bottom } = TUNING.field;
export const WALK_PLACES = [left + 20, right - 20].map((x) => ({ x, y: (top + bottom) / 2 }));

// 结算画面的 result 里一个玩家的成绩：剩下的蛋，以及写成输出里的文字
export const scoreOf = ({ eggs }) => eggs;
export const describeTally = ({ eggs, slaps, passes }) => `eggs ${eggs}, slaps ${slaps}, passes ${passes}`;

// 以下的函数在页面里执行，由 installGameReader 放进每一个页面。检查与页面里的记录器都通过它们认识游戏。
//
// describeRound() 返回正在进行的一局：rules.js 的 round 的全部内容（bot 根据它决定操作），以及
//   players  按玩家编号排列，每一项是规则里的内容，再加上
//     canAct           动作键现在有作用；isActing 尾巴正在摆动；actCount 动作发生过的次数
//     score            剩下的蛋；gainCount 自己走完了教学里的那段路时是 1，之前是 0
//     learned          做到了的教学（LESSONS 里的 id）
//     texture, scale   玩家的图形
//     refusal          动作被拒绝时的标记：{ shows, x, y, scale }
//     lesson           教学的那一行：{ text, left, right }，没有显示时 text 是 null
//     lossText         HUD 里少了几个蛋的数字，没有显示时是 null；isLeadShown 领先的标记显示在这个玩家那一侧
function describeRound() {
  const play = window.game.scene.getScene('play');
  const round = play.state;
  return {
    ...round,
    players: round.players.map((player, index) => {
      const sprite = play.playerSprites[index];
      const mark = play.refusalMarks[index];
      const lessonText = play.lessons.texts[index];
      const lossText = play.lossTexts[index];
      const { left: lessonLeft, right: lessonRight } = lessonText.getBounds();
      const hasWalked = player.walkedDistance >= window.WALK_LESSON_DISTANCE;
      return {
        ...player,
        canAct: round.openingSecondsLeft === 0 && player.restSecondsLeft === 0 && player.slideSecondsLeft === 0,
        isActing: sprite.texture.key.endsWith('-swing'),
        actCount: player.slaps,
        score: player.eggs,
        gainCount: hasWalked ? 1 : 0,
        learned: [...(hasWalked || round.elapsedSeconds >= window.RUN_LESSON_SECONDS ? ['run'] : []),...(player.passes > 0 ? ['slap'] : []), ...(player.escapes > 0 ? ['away'] : [])],
        texture: sprite.texture.key,
        scale: sprite.scaleX,
        refusal: { shows: mark.visible, x: mark.x, y: mark.y, scale: mark.scaleX },
        lesson: { text: lessonText.visible ? lessonText.text : null, left: lessonLeft, right: lessonRight },
        lossText: lossText.visible ? lossText.text : null,
        isLeadShown: play.leadMarks[index].visible,
      };
    }),
  };
}

// describeEffects() 返回此刻的效果：particleCount 存活的粒子数；effects 每一项是 { object, kind }，object 是 Phaser 的对象，
// kind 是 'still burst'（静止的爆发图形）
function describeEffects() {
  const play = window.game.scene.getScene('play');
  const stillBursts = play.children.list.filter((object) => object.type === 'Image' && object.texture.key === 'burst');
  return {
    particleCount: play.sparks.getAliveParticleCount(),
    effects: stillBursts.map((object) => ({ object, kind: 'still burst' })),
  };
}

// listPassing() 返回此刻从停着的文字旁边经过的 Phaser 对象：全部效果，以及石头上的数字
function listPassing() {
  const { rockText } = window.game.scene.getScene('play');
  return [...window.describeEffects().effects.map(({ object }) => object), ...(rockText.visible ? [rockText] : [])];
}

// performAct(index) 让玩家 index 动作一次，与 gamepad 的动作按钮调用 play scene 的同一个函数
function performAct(index) {
  window.game.scene.getScene('play').slap(index);
}

// learnLesson(index, id) 让玩家 index 的教学换成下一项，与他做到教学 id 时 play scene 调用的是同一个函数
function learnLesson(index, id) {
  window.game.scene.getScene('play').lessons.learn(index, id);
}

// endRound(reason) 让正在进行的一局结束，与时钟走完时 play scene 调用的是同一个函数。reason 是 END_REASONS 的一项
function endRound(reason) {
  window.game.scene.getScene('play').finish(reason);
}

// listFigures() 返回此刻画在场地上的 Phaser 对象，文字不在里面：
//   players  按玩家编号排列的玩家图形
//   marks    画在一个玩家上面的标记，每一项是 { object, player, under }，player 是玩家的编号，under 是标记下面的图形
//   others   其余会移动或者很快消失的图形
function listFigures() {
  const play = window.game.scene.getScene('play');
  return {
    players: play.playerSprites,
    marks: play.refusalMarks.map((object, player) => ({ object, player, under: play.playerSprites[player] })).filter(({ object }) => object.visible),
    others: [...play.listThings(), ...window.describeEffects().effects.map(({ object }) => object)],
  };
}

const PAGE_FUNCTIONS = [describeRound, describeEffects, listPassing, performAct, learnLesson, endRound, listFigures];

// 在 page.goto 之前调用
export const installGameReader = (page) =>
  page.addInitScript(
    [
      `window.WALK_LESSON_DISTANCE = ${TUNING.lesson.walkDistance};`,
      `window.RUN_LESSON_SECONDS = ${TUNING.lesson.runSeconds};`,
      ...PAGE_FUNCTIONS.map((pageFunction) => `window.${pageFunction.name} = ${pageFunction};`),
    ].join('\n'),
  );

// 正在进行或者暂停着的一局，形状见 describeRound；没有这样的一局时返回 null。target 可以是 page，也可以是 page 里包含游戏的 frame
export const readRound = (target) =>
  target.evaluate(() => (window.game.scene.isActive('play') || window.game.scene.isPaused('play') ? window.describeRound() : null));

// 结算画面收到的 result，形状见 src/rules.js 的 roundResult
export const readResult = (target) => target.evaluate(() => window.game.scene.getScene('over').result);
