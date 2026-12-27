// 全部浏览器检查通过这个文件认识游戏：每个玩家的按键、动作的名称、texture、一局的样子、代替玩家操作的 bot。
// 游戏改变时改写这个文件；其他检查只使用这里的名称。
import { createActBot } from '../src/bots.js';
import { LESSONS } from '../src/lessons.js';
import { LOCALES, resources } from '../src/locales.js';
import { cellCount } from '../src/rules.js';
import { STEPS_PER_SECOND } from '../src/steps.js';
import { TUNING } from '../src/tuning.js';

const WASD_KEYS = { up: 'KeyW', left: 'KeyA', down: 'KeyS', right: 'KeyD' };
const ARROW_KEYS = { up: 'ArrowUp', left: 'ArrowLeft', down: 'ArrowDown', right: 'ArrowRight' };

// 每个 mode 里每个玩家的按键（KeyboardEvent.code），按玩家编号排列。act 是动作键，在这个游戏里是撕洞
export const PLAYER_KEYS = {
  duo: [
    { ...WASD_KEYS, act: 'Space' },
    { ...ARROW_KEYS, act: 'Enter' },
  ],
};

// 检查的输出里使用的动作的名称：玩家 to rip，一个玩家 rips
export const ACT = 'rip';
export const ACTS = 'rips';

// 一次动作开始之后，这么多秒的游戏时间里不能再动作
export const ACT_COOLDOWN_SECONDS = TUNING.hole.restSeconds;

// 一局开始之后，这么多秒的游戏时间里动作键还没有作用
export const OPENING_SECONDS = 0;

// 一局开始之后，最多这么多秒的游戏时间里出现结算画面：一局的时钟，再加上结束时的停顿
export const LONGEST_ROUND_SECONDS = TUNING.roundSeconds + 2;

// 一局能够结束的全部原因，也是结算画面的标题在 locales.js 里的 key
export const END_REASONS = ['timeUp'];

// 两个玩家的得分（格子的数量）的和，以及一局开始时每个玩家的得分
export const ALL_CELLS = cellCount(TUNING);
export const START_SCORES = [ALL_CELLS / 2, ALL_CELLS / 2];

// 每个玩家平时、动作还不能用、动作中与摔倒的时候的 texture，按玩家编号排列
export const PLAYER_TEXTURES = [
  { usual: 'player', cooling: 'player-cooling', acting: 'player-acting', tumbling: 'player-tumbling' },
  { usual: 'player-two', cooling: 'player-two-cooling', acting: 'player-two-acting', tumbling: 'player-two-tumbling' },
];

// 画在玩家上面的标记的 texture。动作还不能用的时候按下动作键，被拒绝的标记显示出来
export const MARK_TEXTURES = ['refused'];

// 场地上其余图形的 texture。FIELD_TEXTURES 是玩家什么也不做时也会出现的图形，其余的在 bot 玩的一局里出现：
// 洞的主人的标记，没有格子换主人的洞的等号，以及减少动态效果时的爆发图形
export const FIELD_TEXTURES = ['aim'];
export const THING_TEXTURES = [...FIELD_TEXTURES, 'sign', 'sign-two', 'calm', 'burst'];

// 停在画面上的图标的 texture：静音控件的两个状态、结算画面停留时间里的圆点。每个玩家平时的 texture 也是图标
export const SIGN_TEXTURES = ['sound-on', 'sound-off', 'wait-dot'];

// 画面上写的控件名称，值是 locales.js 里的 key。
// ACT_KEY_NAMES 是两个玩家各自的动作键。LESSON_CONTROLS 是教学里的控件：keys 按一局的玩家人数与玩家编号排列，每一项的 key 是 LESSONS 里的 control
export const ACT_KEY_NAMES = ['keySpace', 'keyEnter'];
export const LESSON_CONTROLS = {
  keys: {
    2: [
      { steer: 'keysSteerPlayerOne', rip: ACT_KEY_NAMES[0] },
      { steer: 'keysSteerPlayerTwo', rip: ACT_KEY_NAMES[1] },
    ],
  },
  touch: { steer: 'fingerSteer', rip: 'fingerRip' },
};

// 代替每个玩家操作的 bot，按玩家编号排列。每个 bot 是 (round, index) => { x, y, act }，说明见 src/bots.js。
// createBots() 为一局创建新的 "Act" bot，两边的随机序列不同
export const createBots = () => [createActBot(1), createActBot(2)];

// src/sounds.js 里 SOUNDS 的名称。LOUD_SOUNDS 必须明显比音乐大；PLAYER_SOUNDS 属于一个玩家，两个玩家的声音高低不同
export const LOUD_SOUNDS = ['toss', 'grow', 'over'];
export const PLAYER_SOUNDS = ['ready', 'rip', 'refuse', 'toss', 'grow', 'calm'];

// 结算画面的 result 里一个玩家的成绩，写成输出里的文字
export const describeTally = ({ share, rips, tosses, wonCells }) => `${share}% of the lawn, ${rips} holes, ${tosses} throws, ${wonCells} cells won`;

// 以下的函数在页面里执行，由 installGameReader 放进每一个页面。检查与页面里的记录器都通过它们认识游戏。
//
// describeRound() 返回正在进行的一局：
//   mode, stepCount, owner, open, holes   与 src/rules.js 的 round 相同，bot 与教学根据它们决定
//   secondsLeft, elapsedSeconds
//   players  按玩家编号排列，每一项有 src/rules.js 里这个玩家的全部数值，再加上
//     canAct           动作键现在有作用；isActing 图形正在显示动作；actCount 动作发生过的次数
//     score            格子的数量；gainCount 赢得过的格子
//     learned          他已经学会的教学的 id：他的第一个洞为他赢得格子之后是全部，在那之前一项也没有
//     texture, scale   玩家的图形
//     refusal          动作被拒绝时的标记：{ shows, x, y, scale }
//     hudText          草坪的百分比的那一行
//     lesson           教学的那一行：{ text, left, right }，没有显示时 text 是 null
function describeRound() {
  const { TIME_STEPS_PER_SECOND, ROUND_SECONDS, LESSON_LIST } = window.gameNumbers;
  const play = window.game.scene.getScene('play');
  const { mode, stepCount, owner, open, holes, players } = play.state;
  const elapsedSeconds = stepCount / TIME_STEPS_PER_SECOND;
  return {
    mode,
    stepCount,
    owner,
    open,
    holes,
    secondsLeft: Math.max(0, ROUND_SECONDS - elapsedSeconds),
    elapsedSeconds,
    players: players.map((player, index) => {
      const sprite = play.playerSprites[index];
      const mark = play.refusalMarks[index];
      const lessonText = play.lessons.texts[index];
      const { left, right } = lessonText.getBounds();
      return {
        ...player,
        canAct: stepCount >= player.readyAtStep,
        isActing: sprite.texture.key.endsWith('-acting'),
        actCount: player.rips,
        score: owner.filter((cellOwner) => cellOwner === index).length,
        gainCount: player.wonCells,
        learned: player.wonHoles > 0 ? LESSON_LIST.map(({ id }) => id) : [],
        texture: sprite.texture.key,
        scale: sprite.scaleX,
        refusal: { shows: mark.visible, x: mark.x, y: mark.y, scale: mark.scaleX },
        hudText: play.shareTexts[index].text,
        lesson: { text: lessonText.visible ? lessonText.text : null, left, right },
      };
    }),
  };
}

// describeEffects() 返回此刻的效果：particleCount 存活的粒子数；effects 每一项是 { object, kind }，object 是 Phaser 的对象，
// kind 是 'gain text'（"+8"）、'loss text'（"OFF!"）、'still burst'（静止的爆发图形）或 'calm'（没有格子换主人的洞上的等号）
function describeEffects() {
  const play = window.game.scene.getScene('play');
  const kindOf = (object) => {
    if (object.type === 'Text' && /^\+\d+$/.test(object.text)) return 'gain text';
    if (object.type === 'Text' && window.gameNumbers.TOSS_WORDS.includes(object.text)) return 'loss text';
    if (object.type !== 'Image') return null;
    if (object.texture.key === 'burst') return 'still burst';
    return object.texture.key === 'calm' ? 'calm' : null;
  };
  return {
    particleCount: play.sparks.getAliveParticleCount(),
    effects: play.children.list.map((object) => ({ object, kind: kindOf(object) })).filter(({ kind }) => kind !== null),
  };
}

// performAct(index) 让玩家 index 动作一次，与 gamepad 的动作按钮调用 play scene 的同一个函数
function performAct(index) {
  window.game.scene.getScene('play').rip(index);
}

// learnLesson(index, id) 让玩家 index 的教学换成 id 的下一项，全部看完之后让它消失，与 play scene 每一步调用的是同一个函数
function learnLesson(index, id) {
  const { LESSON_LIST } = window.gameNumbers;
  const next = LESSON_LIST[LESSON_LIST.findIndex((lesson) => lesson.id === id) + 1] ?? null;
  window.game.scene.getScene('play').lessons.show(index, next);
}

// endRound(reason) 让正在进行的一局结束，与时钟走完时 play scene 调用的是同一个函数。reason 是 END_REASONS 的一项
function endRound(reason) {
  window.game.scene.getScene('play').finish(reason);
}

// listFigures() 返回此刻画在草坪上的 Phaser 对象，文字不在里面：
//   players  按玩家编号排列的玩家图形
//   marks    画在一个玩家上面的标记，每一项是 { object, player, under }，player 是玩家的编号，under 是标记下面的图形
//   others   其余会移动或者很快消失的图形
function listFigures() {
  const play = window.game.scene.getScene('play');
  const passing = window.describeEffects().effects.filter(({ kind }) => ['still burst', 'calm'].includes(kind));
  const others = [...play.aimMarks, ...play.lawn.signs.values(), ...passing.map(({ object }) => object)];
  return {
    players: play.playerSprites,
    marks: play.refusalMarks.map((object, player) => ({ object, player, under: play.playerSprites[player] })).filter(({ object }) => object.visible),
    others: others.filter(({ visible }) => visible),
  };
}

const PAGE_FUNCTIONS = [describeRound, describeEffects, performAct, learnLesson, endRound, listFigures];
const PAGE_NUMBERS = {
  TIME_STEPS_PER_SECOND: STEPS_PER_SECOND,
  ROUND_SECONDS: TUNING.roundSeconds,
  LESSON_LIST: LESSONS,
  TOSS_WORDS: LOCALES.map((locale) => resources[locale].translation.tossed),
};

// 把以上的函数放进页面的 script。page.evaluate(READER_SCRIPT) 把它们放进已经打开的页面
export const READER_SCRIPT = [
  `window.gameNumbers = ${JSON.stringify(PAGE_NUMBERS)};`,
  ...PAGE_FUNCTIONS.map((pageFunction) => `window.${pageFunction.name} = ${pageFunction};`),
].join('\n');

// 在 page.goto 之前调用
export const installGameReader = (page) => page.addInitScript(READER_SCRIPT);

// 正在进行或者暂停着的一局，形状见 describeRound；没有这样的一局时返回 null。target 可以是 page，也可以是 page 里包含游戏的 frame
export const readRound = (target) =>
  target.evaluate(() => (window.game.scene.isActive('play') || window.game.scene.isPaused('play') ? window.describeRound() : null));

// 结算画面收到的 result，形状见 src/rules.js 的 roundResult
export const readResult = (target) => target.evaluate(() => window.game.scene.getScene('over').result);
