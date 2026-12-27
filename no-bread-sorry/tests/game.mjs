// 全部浏览器检查通过这个文件认识游戏：每个玩家的按键、动作的名称、texture、一局的样子、代替玩家操作的 bot。
// 其他检查只使用这里的名称。
import { playAct, playCareful } from '../src/bots.js';
import { TUNING } from '../src/tuning.js';

// 每个 mode 里每个玩家的按键（KeyboardEvent.code），按玩家编号排列。act 是动作键，在这个游戏里是吹哨
export const PLAYER_KEYS = {
  duo: [
    { up: 'KeyW', left: 'KeyA', down: 'KeyS', right: 'KeyD', act: 'Space' },
    { up: 'ArrowUp', left: 'ArrowLeft', down: 'ArrowDown', right: 'ArrowRight', act: 'Enter' },
  ],
};

// 检查的输出里使用的名称：动作（玩家 to whistle，一个玩家 whistles），以及玩家走到上面就得到的对象
export const ACT = 'whistle';
export const ACTS = 'whistles';
export const GOAL = 'bread';

// 一次动作开始之后，这么多秒的游戏时间里不能再动作
export const ACT_COOLDOWN_SECONDS = TUNING.whistle.restSeconds;

// 一局开始之后，这么多秒的游戏时间里动作键还没有作用
export const OPENING_SECONDS = TUNING.opening.safeSeconds;

// 一局开始之后，最多这么多秒的游戏时间里出现结算画面：一局的时钟，再加上结束时的停顿
export const LONGEST_ROUND_SECONDS = TUNING.roundSeconds + 1;

// 一局能够结束的全部原因，也是结算画面的标题在 locales.js 里的 key
export const END_REASONS = ['timeUp'];

// 每个玩家平时、动作还不能用（一局刚刚开始时与哨子停顿时）与动作中的 texture，按玩家编号排列
export const PLAYER_TEXTURES = [
  { usual: 'player', cooling: 'player-cooling', acting: 'player-whistle' },
  { usual: 'player-two', cooling: 'player-two-cooling', acting: 'player-two-whistle' },
];

// 画在玩家上面的标记的 texture。动作还不能用的时候按下动作键，被拒绝的标记显示出来
export const MARK_TEXTURES = ['refused'];

// 场地上其余图形的 texture。FIELD_TEXTURES 是玩家什么也不做时同时出现的图形，
// 其余的在玩家行动之后出现，或者随着相机的灯与照片轮流出现
export const FIELD_TEXTURES = ['bird', 'bread', 'hat', 'belief'];
export const THING_TEXTURES = [
  ...FIELD_TEXTURES,
  'camera',
  'camera-lit',
  'photo-nobody',
  'bird-flying',
  'bird-pecking',
  'bird-refusing',
  'belief-out',
  'photo-frame',
  'burst',
];

// 停在画面上的图标的 texture：静音控件的两个状态、结算画面停留时间里的圆点。每个玩家平时的 texture 也是图标
export const SIGN_TEXTURES = ['sound-on', 'sound-off', 'wait-dot'];

// 画面上写的控件名称，值是 locales.js 里的 key。
// ACT_KEY_NAMES 是两个玩家各自的动作键。LESSON_CONTROLS 是教学里的控件：keys 按一局的玩家人数与玩家编号排列，每一项的 key 是 LESSONS 里的 control
export const ACT_KEY_NAMES = ['keySpace', 'keyEnter'];
export const LESSON_CONTROLS = {
  keys: {
    2: [
      { steer: 'keysSteerPlayerOne', whistle: ACT_KEY_NAMES[0] },
      { steer: 'keysSteerPlayerTwo', whistle: ACT_KEY_NAMES[1] },
    ],
  },
  touch: { steer: 'fingerSteer', whistle: 'fingerWhistle' },
};

// 代替每个玩家操作的 bot，按玩家编号排列。每个 bot 是 (round, index) => { x, y, act }，说明见 src/bots.js。
// COLLECTING_BOT 让玩家得分
export const BOTS = [playAct, playCareful];
export const COLLECTING_BOT = playAct;

// src/sounds.js 里 SOUNDS 的名称。LOUD_SOUNDS 必须明显比音乐大；PLAYER_SOUNDS 属于一个玩家，两个玩家的声音高低不同
export const LOUD_SOUNDS = ['photo', 'over'];
export const PLAYER_SOUNDS = ['ready', 'whistle', 'doubtedWhistle', 'refuse', 'bread', 'photo'];

// 场地上全部的 GOAL
export const goalsOf = (round) => (round.bread === null ? [] : [round.bread]);

// 结算画面的 result 里一个玩家的成绩：得分，走到 GOAL 上面的次数，以及写成输出里的文字
export const scoreOf = ({ photos }) => photos;
export const goalCount = ({ breads }) => breads;
export const describeTally = ({ photos, whistles, breads }) => `photos ${photos}, whistles ${whistles}, bread ${breads}`;

// 以下的函数在页面里执行，由 installGameReader 放进每一个页面。检查与页面里的记录器都通过它们认识游戏。
//
// describeRound() 返回正在进行的一局：rules.js 的 round 的全部内容（bot 根据它决定操作），以及
//   players  按玩家编号排列，每一项是规则里的内容，再加上
//     isIn             还在场上，这个游戏里总是 true
//     canAct           动作键现在有作用；isActing 动作正在进行；actCount 动作发生过的次数
//     score            得分；gainCount 走到 GOAL 上面的次数
//     learned          做到了的教学（LESSONS 里的 id）
//     texture, scale   玩家的图形；isShown 看得见
//     refusal          动作被拒绝时的标记：{ shows, x, y, scale }
//     lesson           教学的那一行：{ text, left, right }，没有显示时 text 是 null
function describeRound() {
  const play = window.game.scene.getScene('play');
  const round = play.state;
  return {
    ...round,
    players: round.players.map((player, index) => {
      const sprite = play.playerSprites[index];
      const mark = play.refusalMarks[index];
      const lessonText = play.lessons.texts[index];
      const { left, right } = lessonText.getBounds();
      return {
        ...player,
        isIn: true,
        canAct: round.openingSecondsLeft < 1e-6 && player.restSecondsLeft < 1e-6,
        isActing: sprite.texture.key.endsWith('-whistle'),
        actCount: player.whistles,
        score: player.photos,
        gainCount: player.breads,
        learned: [...(player.breads > 0 ? ['bread'] : []), ...(player.whistles > 0 ? ['whistle'] : [])],
        texture: sprite.texture.key,
        scale: sprite.scaleX,
        isShown: sprite.visible,
        refusal: { shows: mark.visible, x: mark.x, y: mark.y, scale: mark.scaleX },
        lesson: { text: lessonText.visible ? lessonText.text : null, left, right },
      };
    }),
  };
}

// describeEffects() 返回此刻的效果：particleCount 存活的粒子数；effects 每一项是 { object, kind }，object 是 Phaser 的对象，
// kind 是 'gain text'（"+1"）、'count text'（相信哨声的鸟的数量，例如 "8/12"）或 'still burst'（静止的爆发图形）
function describeEffects() {
  const play = window.game.scene.getScene('play');
  const kindOf = (object) => {
    if (object.type === 'Text' && object.text === '+1') return 'gain text';
    if (object.type === 'Text' && object.text.endsWith('/12')) return 'count text';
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
  window.game.scene.getScene('play').pressWhistle(index);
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
  const stillBursts = window.describeEffects().effects.filter(({ kind }) => kind === 'still burst');
  const others = [
    play.cameraImage,
    play.breadImage,
    ...play.hats,
    ...play.pocketBreads,
    ...play.beliefMarks.flat(),
    ...play.birdImages,
    play.photoFrame,
    play.emptyMark,
    ...stillBursts.map(({ object }) => object),
  ];
  return {
    players: play.playerSprites,
    marks: play.refusalMarks.map((object, player) => ({ object, player, under: play.playerSprites[player] })).filter(({ object }) => object.visible),
    others: others.filter(({ visible }) => visible),
  };
}

const PAGE_FUNCTIONS = [describeRound, describeEffects, performAct, learnLesson, endRound, listFigures];

// 在 page.goto 之前调用
export const installGameReader = (page) => page.addInitScript(PAGE_FUNCTIONS.map((pageFunction) => `window.${pageFunction.name} = ${pageFunction};`).join('\n'));

// 正在进行或者暂停着的一局，形状见 describeRound；没有这样的一局时返回 null。target 可以是 page，也可以是 page 里包含游戏的 frame
export const readRound = (target) =>
  target.evaluate(() => (window.game.scene.isActive('play') || window.game.scene.isPaused('play') ? window.describeRound() : null));

// 结算画面收到的 result，形状见 src/rules.js 的 roundResult
export const readResult = (target) => target.evaluate(() => window.game.scene.getScene('over').result);
