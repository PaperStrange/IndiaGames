// 全部浏览器检查通过这个文件认识游戏：每个玩家的按键、动作的名称、texture、一局的样子、代替玩家操作的 bot。
// 游戏改变的时候改写这个文件；其他检查只使用这里的名称。
import { createActBot } from '../src/bots.js';
import { TUNING } from '../src/tuning.js';

const WASD_KEYS = { up: 'KeyW', left: 'KeyA', down: 'KeyS', right: 'KeyD' };
const ARROW_KEYS = { up: 'ArrowUp', left: 'ArrowLeft', down: 'ArrowDown', right: 'ArrowRight' };

// 每个 mode 里每个玩家的按键（KeyboardEvent.code），按玩家编号排列。act 是动作键：按住蓄力，松开冲撞
export const PLAYER_KEYS = {
  duo: [
    { ...WASD_KEYS, act: 'Space' },
    { ...ARROW_KEYS, act: 'Enter' },
  ],
};

// 检查的输出里使用的名称：动作（玩家 to dash，一个玩家 dashes）
export const ACT = 'dash';
export const ACTS = 'dashes';

// 一次短的动作开始之后，这么多秒的游戏时间里不能再动作
export const ACT_COOLDOWN_SECONDS = TUNING.dash.smallSeconds + TUNING.dash.standSeconds;

// 一局开始之后，这么多秒的游戏时间里动作键还没有作用。这个游戏里动作键一开始就有作用
export const OPENING_SECONDS = 0;

// 一局开始之后，最多这么多秒的游戏时间里出现结算画面：一局的时钟，再加上结束时的停顿
export const LONGEST_ROUND_SECONDS = TUNING.roundSeconds + 1;

// 一局能够结束的全部原因，也是结算画面的标题在 locales.js 里的 key
export const END_REASONS = ['timeUp'];

// 每个玩家的每一种姿势的 texture，按玩家编号排列
export const PLAYER_TEXTURES = ['player', 'player-two'].map((usual) => ({
  usual,
  tired: `${usual}-tired`,
  acting: `${usual}-dash`,
  flat: `${usual}-flat`,
  flying: `${usual}-fly`,
  snow: `${usual}-snow`,
  walking: `${usual}-walk`,
  runUp: `${usual}-run-up`,
  runUpStep: `${usual}-run-up-step`,
  diagonal: `${usual}-dash-diagonal`,
  kicking: `${usual}-snow-kick`,
}));

// 画在玩家上面的标记的 texture。动作还不能用的时候按下动作键，被拒绝的标记显示出来
export const MARK_TEXTURES = ['refused'];

// 场地上其余图形的 texture。FIELD_TEXTURES 是玩家什么也不做时也会出现的图形，其余的只在一个事件之后出现，burst 只出现片刻
export const FIELD_TEXTURES = ['fire', 'face', 'face-two'];
const RED_FACE_TEXTURES = ['face', 'face-two'].flatMap((face) => ['red', 'redder-1', 'redder-2', 'redder-3'].map((heat) => `${face}-${heat}`));
const RING_TEXTURES = [1, 2, 3, 4].map((step) => `ring-close-${step}`);
const OTHER_FACE_TEXTURES = ['face', 'face-two'].flatMap((face) => [`${face}-warm`, `${face}-cold`]);
export const THING_TEXTURES = [...FIELD_TEXTURES, ...RED_FACE_TEXTURES, ...OTHER_FACE_TEXTURES, ...RING_TEXTURES, 'hole', 'hole-two', 'shield', 'burst', 'inside-one', 'inside-two', 'mug', 'mug-two'];

// 停在画面上的图标的 texture：静音控件的两个状态、结算画面停留时间里的圆点。每个玩家平时的 texture 也是图标
export const SIGN_TEXTURES = ['sound-on', 'sound-off', 'wait-dot'];

// 画面上写的控件名称，值是 locales.js 里的 key。
// ACT_KEY_NAMES 是两个玩家各自的动作键。LESSON_CONTROLS 是教学里的控件：keys 按一局的玩家人数与玩家编号排列，每一项的 key 是 LESSONS 里的 control
export const ACT_KEY_NAMES = ['keySpace', 'keyEnter'];
export const LESSON_CONTROLS = {
  keys: {
    2: [
      { steer: 'keysSteerPlayerOne', hold: ACT_KEY_NAMES[0], tap: ACT_KEY_NAMES[0] },
      { steer: 'keysSteerPlayerTwo', hold: ACT_KEY_NAMES[1], tap: ACT_KEY_NAMES[1] },
    ],
  },
  touch: { steer: 'fingerSteer', hold: 'fingerHold', tap: 'fingerTap' },
};

// DESIGN.md 的 "What a player is told, and when"：按表的次序，每一项是一个教学、它的文字、文字里的控件与它的时机。
// 检查用这张表算出应该显示的教学，与画面上的文字比较，所以它不使用 src/lessons.js
const LESSON_TABLE = [
  { id: 'dig', textKey: 'lessonDig', control: 'tap', hasMoment: ({ state }) => state === 'snow' },
  { id: 'aside', textKey: 'lessonAside', hasMoment: ({ clashesLostInARow }) => clashesLostInARow >= 2 },
  {
    id: 'longer',
    textKey: 'lessonLonger',
    hasMoment: ({ clashesLostInARow, redFacesLessonSecondsLeft }) => clashesLostInARow >= 1 || redFacesLessonSecondsLeft > 0,
  },
  { id: 'hold', textKey: 'lessonHold', control: 'hold', hasMoment: () => true },
  { id: 'warm', textKey: 'lessonWarm', control: 'steer', hasMoment: () => true },
];

// player 是 describeRound 的一个玩家。返回此刻应该显示的教学 { id, textKey, control }：时机已到、还没有做到的第一项；没有时返回 undefined
export const lessonDue = (player) => LESSON_TABLE.find(({ id, hasMoment }) => !player.learned.includes(id) && hasMoment(player));

// session build 的标题画面不显示 tagline，所以 tagline 说出的每一条规则都要在一局进行的时候再说一次。
// 每一项的 key 是英文 tagline 的一部分，全部 key 用空格连起来就是整个 tagline。
// 值是说出同一条规则的那一项教学（LESSONS 里的 id）；由目标的那一行说出时写 'goal'，这一部分没有说出规则时写 null
export const TAGLINE_RULES = { 'Throw the other one out!': 'hold' };

// 代替两个玩家操作的 bot，按玩家编号排列，每一局创建新的一组。每个 bot 是 (round, index) => { x, y, act }，
// act 为 true 时动作键按着，说明见 src/bots.js
export const createBots = (seed = 1) => PLAYER_KEYS.duo.map(() => createActBot(seed));

// src/sounds.js 里 SOUNDS 的名称。LOUD_SOUNDS 必须明显比音乐大；PLAYER_SOUNDS 属于一个玩家，两个玩家的声音高低不同
export const LOUD_SOUNDS = ['throw', 'hole', 'over'];
export const PLAYER_SOUNDS = [
  'ready',
  'runUp',
  'full',
  'lastBreath',
  'breathless',
  'dash',
  'bigDash',
  'miss',
  'missWall',
  'missSafe',
  'missNobody',
  'blocked',
  'push',
  'throw',
  'hole',
  'land',
  'kick',
  'dig',
  'standUp',
  'refuse',
  'warm',
];

// 结算画面的 result 里一个玩家的成绩写成输出里的文字
export const describeTally = ({ warmSeconds, throws }) => `${warmSeconds.toFixed(1)} warm seconds, ${throws} throws`;

// 以下的函数在页面里执行，由 installGameReader 放进每一个页面。检查与页面里的记录器都通过它们认识游戏。
//
// describeRound() 返回正在进行的一局：
//   mode, secondsLeft, elapsedSeconds, openings
//   players  按玩家编号排列，每一项是 src/rules.js 的玩家状态，再加上
//     canAct           按下动作键再松开会有一次冲撞；isActing 冲撞正在进行；actCount 冲撞发生过的次数
//     learned          做到了的教学的 id，由这一局里玩家的次数按照 DESIGN.md 算出，不读 lessons.js 的记录
//     texture          玩家的图形；faceTexture 与 faceTint 是脸的图形与颜色
//     refusal          按下没有作用时的标记：{ shows, x, y, scale }
//     clock            身上的时钟，没有显示时是 null；warmText HUD 里的那一行；isLeading HUD 写着他领先
//     lesson           教学：{ text, left, right }，没有显示时 text 是 null
function describeRound() {
  const play = window.game.scene.getScene('play');
  const { mode, secondsLeft, elapsedSeconds, players, openings } = play.state;
  return {
    mode,
    secondsLeft,
    elapsedSeconds,
    openings,
    players: players.map((player, index) => {
      const { body, face } = play.people[index];
      const mark = play.refusalMarks[index];
      const clock = play.clocks[index];
      const { warmText, leadsText } = play.playerHuds[index];
      const lessonText = play.lessons.texts[index];
      const { left, right } = lessonText.getBounds();
      return {
        ...player,
        canAct: player.state === 'foot' && player.runUpSeconds === 0 && player.noHopSecondsLeft === 0,
        isActing: player.state === 'dashing',
        actCount: player.dashes,
        // 挖 3 下、把对手扔出去一次、攒到 3.0 的温暖。三个次数在一局里只增不减
        learned: [['dig', player.digs >= 3], ['hold', player.allThrows > 0], ['warm', player.warmSeconds >= 3]].filter(([, isDone]) => isDone).map(([id]) => id),
        texture: body.texture.key,
        faceTexture: face.texture.key,
        faceTint: face.tintTopLeft,
        refusal: { shows: mark.visible, x: mark.x, y: mark.y, scale: mark.scaleX },
        clock: clock.visible ? clock.text : null,
        warmText: warmText.text,
        isLeading: leadsText.visible,
        lesson: { text: lessonText.visible ? lessonText.text : null, left, right },
      };
    }),
  };
}

// describeEffects() 返回此刻的效果：particleCount 存活的粒子数；effects 每一项是 { object, kind }，object 是 Phaser 的对象，
// kind 是 'words'（一件事之后显示片刻的文字）、'clock'（玩家身上的时钟）或 'still burst'（静止的爆发图形）
function describeEffects() {
  const play = window.game.scene.getScene('play');
  const wordsDepth = 9;
  const kindOf = (object) => {
    if (play.clocks.includes(object)) return object.visible ? 'clock' : null;
    if (object.type === 'Text' && object.depth === wordsDepth) return 'words';
    if (object.type === 'Image' && object.texture.key === 'burst') return 'still burst';
    return null;
  };
  return {
    particleCount: play.chips.getAliveParticleCount(),
    effects: play.children.list.map((object) => ({ object, kind: kindOf(object) })).filter(({ kind }) => kind !== null),
  };
}

// performAct(index) 让玩家 index 按下动作并立即松开，与他的键调用 play scene 的同样的函数
function performAct(index) {
  const play = window.game.scene.getScene('play');
  play.pressAct(index, 'check');
  play.releaseAct(index, 'check');
}

// showLesson(index, id) 显示玩家 index 的教学 id，直到游戏前进一步
function showLesson(index, id) {
  window.game.scene.getScene('play').lessons.show(index, id);
}

// endRound(reason) 让正在进行的一局结束，与时钟走完时 play scene 调用的是同一个函数。reason 是 END_REASONS 的一项
function endRound(reason) {
  window.game.scene.getScene('play').finish(reason);
}

// listFigures() 返回此刻画在场地上的 Phaser 对象，文字不在里面：
//   players  按玩家编号排列的玩家图形
//   marks    画在一个玩家上面的标记，每一项是 { object, player, under }，player 是玩家的编号，under 是标记下面的图形
//   others   其余的图形：火、洞、两张脸、站起来之后的保护圈、站住时合上的圆环，以及静止的爆发图形
function listFigures() {
  const play = window.game.scene.getScene('play');
  const stillBursts = window.describeEffects().effects.filter(({ kind }) => kind === 'still burst');
  const others = [play.fire, ...play.mugs, play.insideSign, ...play.holes,...play.people.map(({ face }) => face), ...play.shields, ...play.standRings, ...stillBursts.map(({ object }) => object)];
  return {
    players: play.people.map(({ body }) => body),
    marks: play.refusalMarks.map((object, player) => ({ object, player, under: play.people[player].body })).filter(({ object }) => object.visible),
    others: others.filter(({ visible }) => visible),
  };
}

const PAGE_FUNCTIONS = [describeRound, describeEffects, performAct, showLesson, endRound, listFigures];

// 在 page.goto 之前调用
export const installGameReader = (page) => page.addInitScript(PAGE_FUNCTIONS.map((pageFunction) => `window.${pageFunction.name} = ${pageFunction};`).join('\n'));

// 正在进行或者暂停着的一局，形状见 describeRound；没有这样的一局时返回 null。target 可以是 page，也可以是 page 里包含游戏的 frame
export const readRound = (target) =>
  target.evaluate(() => (window.game.scene.isActive('play') || window.game.scene.isPaused('play') ? window.describeRound() : null));

// 结算画面收到的 result，形状见 src/rules.js 的 roundResult
export const readResult = (target) => target.evaluate(() => window.game.scene.getScene('over').result);
