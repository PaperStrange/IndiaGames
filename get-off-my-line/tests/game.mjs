// 全部浏览器检查通过这个文件认识游戏：每个玩家的按键、动作的名称、texture、一局的样子、代替玩家操作的 bot。
// 换成新游戏时改写这个文件；其他检查只使用这里的名称。
import { createBot, PLANS } from '../src/bots.js';
import { TUNING } from '../src/tuning.js';

// 每个 mode 里每个玩家的按键（KeyboardEvent.code），按玩家编号排列。act 是动作键，在这个游戏里是跳跃。
// up 与 down 在这个游戏里没有作用，browser.mjs 检查这一点
export const PLAYER_KEYS = {
  duo: [
    { up: 'KeyW', left: 'KeyA', down: 'KeyS', right: 'KeyD', act: 'Space' },
    { up: 'ArrowUp', left: 'ArrowLeft', down: 'ArrowDown', right: 'ArrowRight', act: 'Enter' },
  ],
};

// 检查的输出里使用的动作名称：玩家 to hop，一个玩家 hops
export const ACT = 'hop';
export const ACTS = 'hops';

// 一次动作开始之后，这么多秒的游戏时间里不能再动作：在空中的时间，再加上落地之后的休息
export const ACT_COOLDOWN_SECONDS = TUNING.hop.seconds + TUNING.hop.restSeconds;

// 一局开始之后，这么多秒的游戏时间里动作键还没有作用
export const OPENING_SECONDS = TUNING.opening.safeSeconds;

// 一局开始之后，最多这么多秒的游戏时间里出现结算画面：一局的时钟，再加上结束时的停顿
export const LONGEST_ROUND_SECONDS = TUNING.roundSeconds + 1;

// 一局能够结束的全部原因，也是结算画面的标题在 locales.js 里的 key
export const END_REASONS = ['timeUp'];

// 每个玩家平时、动作键还没有作用时与在空中时的 texture，按玩家编号排列
export const PLAYER_TEXTURES = [
  { usual: 'player', cooling: 'player-cooling', acting: 'player-hop' },
  { usual: 'player-two', cooling: 'player-two-cooling', acting: 'player-two-hop' },
];

// 画在玩家上面的标记的 texture。按下动作键没有作用的时候，被拒绝的标记显示出来
export const MARK_TEXTURES = ['refused'];

// 场地上其余图形的 texture。FIELD_TEXTURES 是玩家什么也不做时也会出现的图形；
// BUMP_TEXTURES 是两个玩家各自送出的 bump；bump-out 表示自己的 bump 还在绳子上；burst 只在一个事件之后短暂出现
export const BUMP_TEXTURES = ['bump', 'bump-two'];
export const FIELD_TEXTURES = ['peg'];
export const THING_TEXTURES = [...FIELD_TEXTURES, ...BUMP_TEXTURES, 'shield', 'bump-out', 'burst'];

// 停在画面上的图标的 texture：静音控件的两个状态、结算画面停留时间里的圆点。每个玩家平时的 texture 也是图标
export const SIGN_TEXTURES = ['sound-on', 'sound-off', 'wait-dot'];

// 画面上写的控件名称，值是 locales.js 里的 key。
// ACT_KEY_NAMES 是两个玩家各自的动作键。LESSON_CONTROLS 是教学里的控件：keys 按一局的玩家人数与玩家编号排列，每一项的 key 是 LESSONS 里的 control
export const ACT_KEY_NAMES = ['keySpace', 'keyEnter'];
export const LESSON_CONTROLS = {
  keys: {
    2: [
      { steer: 'keysSteerPlayerOne', hop: ACT_KEY_NAMES[0] },
      { steer: 'keysSteerPlayerTwo', hop: ACT_KEY_NAMES[1] },
    ],
  },
  touch: { steer: 'fingerSteer', hop: 'fingerHop' },
};

// 代替两个玩家操作的 bot，说明见 src/bots.js。bot 记住它看见过的 bump，所以每一局都用这个函数得到新的 bot，按玩家编号排列
export const createBots = (seed) => [createBot(PLANS.act, seed * 2), createBot(PLANS.act, seed * 2 + 1)];

// src/sounds.js 里 SOUNDS 的名称。LOUD_SOUNDS 必须明显比音乐大；PLAYER_SOUNDS 属于一个玩家，两个玩家的声音高低不同
export const LOUD_SOUNDS = ['send', 'toss', 'echo', 'over'];
export const PLAYER_SOUNDS = ['ready', 'hop', 'refuse', 'send', 'touchdown', 'swing', 'climb', 'turn', 'toss', 'echo'];

// 以下的函数在页面里执行，由 installGameReader 放进每一个页面。检查与页面里的记录器都通过它们认识游戏。
//
// describeRound() 返回正在进行的一局：
//   mode, secondsLeft, elapsedSeconds
//   players  按玩家编号排列，每一项是
//     x, y             图形在画面上的位置
//     position, place  在绳子上的位置，与 'line'、'air' 或 'hang'
//     safeSecondsLeft  保护剩下的时间
//     canAct           动作键现在有作用；acts 与 actCount 是动作键起作用的次数
//     score            得分
//     learned          做到了的教学（LESSONS 里的 id）
//     texture          玩家的图形；showsShield 保护的圆环看得见；showsBumpOut 自己的 bump 还在绳子上的标记看得见
//     refusal          动作被拒绝时的标记：{ shows, x, y, scale }
//     lesson           教学的那一行：{ text, left, right }，没有显示时 text 是 null
//   bumps    绳子上的 bump，每一项是 { id, owner, position, direction, hasTurned, texture, x, isFlipped }，后三项来自画面
function describeRound() {
  const play = window.game.scene.getScene('play');
  const { mode, secondsLeft, elapsedSeconds, players, bumps } = play.state;
  return {
    mode,
    secondsLeft,
    elapsedSeconds,
    players: players.map((player, index) => {
      const { sprite, mark, busySign, shield, canAct } = play.stage.figures[index];
      const lessonText = play.lessons.texts[index];
      const { left, right } = lessonText.getBounds();
      return {
        x: sprite.x,
        y: sprite.y,
        position: player.position,
        place: player.place,
        safeSecondsLeft: player.safeSecondsLeft,
        canAct,
        acts: player.acts,
        actCount: player.acts,
        score: player.score,
        learned: [...play.lessons.learned(index)],
        texture: sprite.texture.key,
        showsShield: shield.visible,
        showsBumpOut: busySign.visible,
        refusal: { shows: mark.visible, x: mark.x, y: mark.y, scale: mark.scaleX },
        lesson: { text: lessonText.visible ? lessonText.text : null, left, right },
      };
    }),
    bumps: bumps.map((bump) => {
      const image = play.stage.bumpImages[bump.owner];
      return { ...bump, texture: image.visible ? image.texture.key : null, x: image.x, isFlipped: image.flipX };
    }),
  };
}

// describeEffects() 返回此刻的效果：particleCount 存活的粒子数；effects 每一项是 { object, kind }，object 是 Phaser 的对象，
// kind 是 'gain text'（得分的数字）或 'still burst'（静止的爆发图形）
function describeEffects() {
  const play = window.game.scene.getScene('play');
  const kindOf = (object) => {
    if (object.type === 'Text' && /^\+\d+$/.test(object.text)) return 'gain text';
    if (object.type === 'Image' && object.texture.key === 'burst') return 'still burst';
    return null;
  };
  return {
    particleCount: play.sparks.getAliveParticleCount(),
    effects: play.children.list.map((object) => ({ object, kind: kindOf(object) })).filter(({ kind }) => kind !== null),
  };
}

// performAct(index) 让玩家 index 按下动作键一次，与 gamepad 的动作按钮调用 play scene 的同一个函数
function performAct(index) {
  window.game.scene.getScene('play').press(index);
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
//   marks    画在一个玩家上面的标记，每一项是 { object, player, under }，player 是玩家的编号，under 是他的图形
//   others   其余会移动或者很快消失的图形
function listFigures() {
  const { figures, pegs, bumpImages } = window.game.scene.getScene('play').stage;
  const stillBursts = window.describeEffects().effects.filter(({ kind }) => kind === 'still burst').map(({ object }) => object);
  const signs = figures.flatMap(({ shield, busySign }) => [shield, busySign]);
  return {
    players: figures.map(({ sprite }) => sprite),
    marks: figures.map(({ mark, sprite }, player) => ({ object: mark, player, under: sprite })).filter(({ object }) => object.visible),
    others: [...pegs, ...bumpImages, ...signs, ...stillBursts].filter(({ visible }) => visible),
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
