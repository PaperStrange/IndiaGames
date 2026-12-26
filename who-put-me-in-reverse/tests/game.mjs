// 全部浏览器检查通过这个文件认识游戏：每个玩家的按键、动作的名称、texture、一局的样子、代替玩家操作的 bot。
// 换成新游戏时改写这个文件；其他检查只使用这里的名称。
import { createBot, createRandom, PLANS } from '../src/bots.js';
import { TUNING } from '../src/tuning.js';

// 每个 mode 里每个玩家的按键（KeyboardEvent.code），按玩家编号排列。left 与 right 转向，act 拉动拉杆。
// up 与 down 在这个游戏里没有作用，检查用它们确认这一点
export const PLAYER_KEYS = {
  duo: [
    { up: 'KeyW', left: 'KeyA', down: 'KeyS', right: 'KeyD', act: 'Space' },
    { up: 'ArrowUp', left: 'ArrowLeft', down: 'ArrowDown', right: 'ArrowRight', act: 'Enter' },
  ],
};

// 检查的输出里使用的动作名称：玩家 to pull，一个玩家 pulls
export const ACT = 'pull';
export const ACTS = 'pulls';

// 一次动作开始之后，这么多秒的游戏时间里不能再动作
export const ACT_COOLDOWN_SECONDS = TUNING.lever.restSeconds;

// 一局开始之后，这么多秒的游戏时间里动作键还没有作用
export const OPENING_SECONDS = TUNING.opening.waitSeconds;

// 一局开始之后，最多这么多秒的游戏时间里出现结算画面：一局的时钟，再加上结束时的停顿
export const LONGEST_ROUND_SECONDS = TUNING.roundSeconds + 1;

// 一局能够结束的全部原因，也是结算画面的标题在 locales.js 里的 key
export const END_REASONS = ['timeUp'];

// 每个玩家的车平时与动作键还不能用（一局刚刚开始时与拉动之后的休息）时的 texture，按玩家编号排列
export const PLAYER_TEXTURES = [
  { usual: 'player', cooling: 'player-cooling' },
  { usual: 'player-two', cooling: 'player-two-cooling' },
];

// 画在车上面的图形的 texture：车顶上的鸭子，以及动作键还没有作用的时候按下它而显示出来的标记
export const MARK_TEXTURES = ['roof-duck', 'refused'];

// 场地上其余图形的 texture。FIELD_TEXTURES 是玩家什么也不做时也会出现的图形；
// duck-waiting 是还不能拿走的鸭子，ripple 在水里的车四周，no-duck 说明车顶没有鸭子，burst 只在一个事件之后短暂出现
export const FIELD_TEXTURES = ['duck', 'arrow'];
export const THING_TEXTURES = [...FIELD_TEXTURES, 'duck-waiting', 'ripple', 'no-duck', 'burst'];

// 停在画面上的图标的 texture：静音控件的两个状态、结算画面停留时间里的圆点。每个玩家平时的车也是图标
export const SIGN_TEXTURES = ['sound-on', 'sound-off', 'wait-dot'];

// 画面上写的控件名称，值是 locales.js 里的 key。
// ACT_KEY_NAMES 是两个玩家各自的动作键。LESSON_CONTROLS 是教学里的控件：keys 按一局的玩家人数与玩家编号排列，每一项的 key 是 LESSONS 里的 control
export const ACT_KEY_NAMES = ['keySpace', 'keyEnter'];
export const LESSON_CONTROLS = {
  keys: {
    2: [
      { steer: 'keysSteerPlayerOne', act: ACT_KEY_NAMES[0] },
      { steer: 'keysSteerPlayerTwo', act: ACT_KEY_NAMES[1] },
    ],
  },
  touch: { steer: 'fingerSteer', act: 'fingerAct' },
};

// 代替两个玩家操作的 bot，说明见 src/bots.js。bot 记住自己的打算，所以每一局都用这个函数得到新的 bot，按玩家编号排列。
// 两个玩家都使用 act 这种打法
export const createBots = (seed) => [0, 1].map((index) => createBot(PLANS.act, createRandom(seed * 2 + index)));

// src/sounds.js 里 SOUNDS 的名称。LOUD_SOUNDS 必须明显比音乐大；PLAYER_SOUNDS 属于一个玩家，两个玩家的声音高低不同
export const LOUD_SOUNDS = ['pull', 'splash', 'over'];
export const PLAYER_SOUNDS = ['ready', 'pickup', 'pull', 'quack', 'refuse', 'splash', 'back'];

// 以下的函数在页面里执行，由 installGameReader 放进每一个页面。检查与页面里的记录器都通过它们认识游戏。
//
// describeRound() 返回正在进行的一局，也是 bot 看到的 field（见 src/bots.js）。坐标以岛的中心为原点：
//   mode, secondsLeft, elapsedSeconds
//   duck     岛上的鸭子：{ x, y, waitSecondsLeft }
//   glow     { players, secondsLeft }：拉杆的光，shownGlowPlayers 是画面上拉杆旁边的标记属于哪些玩家
//   players  按玩家编号排列，每一项是
//     x, y, heading, steer, ducks, points, pulls, waterSecondsLeft   见 src/rules.js
//     gear             1 前进，-1 倒车
//     isInWater, isKeyAwake   车在水里；开场与按键的休息都已经过去
//     canAct           动作键现在能拉动拉杆，不计算车顶的鸭子；actCount 是拉动的次数
//     shownDuckCount   画在车顶上的鸭子的数量；arrowAngle 是箭头的方向，arrowShows 表示它看得见
//     learned          做到了的教学（LESSONS 里的 id）
//     texture          车的图形
//     refusal, noDuck  动作没有作用时的两种标记：{ shows, x, y, scale }
//     screen           车在 world 里的位置 { x, y }
//     lesson           教学的那一行：{ text, left, right }，没有显示时 text 是 null
function describeRound() {
  const play = window.game.scene.getScene('play');
  const { mode, secondsLeft, openingSecondsLeft, elapsedSeconds, duck, glow, reverseIndex, players } = play.state;
  const describeMark = ({ visible, x, y, scaleX }) => ({ shows: visible, x, y, scale: scaleX });
  return {
    mode,
    secondsLeft,
    elapsedSeconds,
    duck,
    glow,
    shownGlowPlayers: play.field.glowMarks.flatMap((mark, index) => (mark.visible ? [index] : [])),
    players: players.map((player, index) => {
      const car = play.field.cars[index];
      const arrow = play.field.arrows[index];
      const lessonText = play.lessons.texts[index];
      const { left, right } = lessonText.getBounds();
      const isKeyAwake = openingSecondsLeft === 0 && player.restSecondsLeft === 0;
      return {
        ...player,
        gear: reverseIndex === index ? -1 : 1,
        isInWater: player.waterSecondsLeft > 0,
        isKeyAwake,
        canAct: isKeyAwake,
        actCount: player.pulls,
        shownDuckCount: play.field.roofDucks[index].filter(({ visible }) => visible).length,
        arrowAngle: arrow.rotation,
        arrowShows: arrow.visible,
        learned: [...play.lessons.learned(index)],
        texture: car.texture.key,
        refusal: describeMark(play.field.refusedMarks[index]),
        noDuck: describeMark(play.field.noDuckMarks[index]),
        screen: { x: car.x, y: car.y },
        lesson: { text: lessonText.visible ? lessonText.text : null, left, right },
      };
    }),
  };
}

// describeEffects() 返回此刻的效果：particleCount 存活的粒子数；effects 每一项是 { object, kind }，object 是 Phaser 的对象，
// kind 是 'gain text'（得到的分数 "+1" 或者鸭子的数量 "2/3"）或 'still burst'（静止的爆发图形）
function describeEffects() {
  const play = window.game.scene.getScene('play');
  const kindOf = (object) => {
    if (object.type === 'Text' && /^\+\d+$|\d\/\d$/.test(object.text)) return 'gain text';
    if (object.type === 'Image' && object.texture.key === 'burst') return 'still burst';
    return null;
  };
  return {
    particleCount: play.sparks.getAliveParticleCount(),
    effects: play.children.list.map((object) => ({ object, kind: kindOf(object) })).filter(({ kind }) => kind !== null),
  };
}

// performAct(index) 让玩家 index 按下动作键一次，与 gamepad 的动作按钮调用 play scene 的同一个函数。规则在下一步决定它的结果
function performAct(index) {
  window.game.scene.getScene('play').pull(index);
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
//   players  按玩家编号排列的车
//   marks    画在一辆车上面的图形，每一项是 { object, player }，player 是玩家的编号
//   others   其余会移动或者很快消失的图形
function listFigures() {
  const { cars, roofDucks, refusedMarks, things } = window.game.scene.getScene('play').field;
  const isVisible = ({ visible }) => visible;
  const stillBursts = window.describeEffects().effects.filter(({ kind }) => kind === 'still burst');
  return {
    players: cars,
    marks: cars.flatMap((car, player) => [...roofDucks[player], refusedMarks[player]].filter(isVisible).map((object) => ({ object, player }))),
    others: [...things, ...stillBursts.map(({ object }) => object)].filter(isVisible),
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
