// 全部浏览器检查通过这个文件认识游戏：每个玩家的按键、动作的名称、texture、一局的样子、代替玩家操作的 bot。
// 其他检查只使用这里的名称。
import { BUTLER_PLANS, CAT_PLANS, COMPETENT, createComputer } from '../src/bots.js';
import { KINDS } from '../src/china.js';
import { WALK_FRAMES } from '../src/figures.js';
import { TUNING } from '../src/tuning.js';

// 每个 mode 里每个玩家的按键（KeyboardEvent.code），按玩家编号排列。act 是动作键：猫用它推，管家用它扶
const PLAYER_ONE_KEYS = { left: 'KeyA', right: 'KeyD', act: 'Space' };
const PLAYER_TWO_KEYS = { left: 'ArrowLeft', right: 'ArrowRight', act: 'Enter' };
export const PLAYER_KEYS = { solo: [PLAYER_ONE_KEYS], duo: [PLAYER_ONE_KEYS, PLAYER_TWO_KEYS] };

// 一局开始之后，这么多秒的游戏时间里动作键还没有作用，两个玩家也静止
export const OPENING_SECONDS = TUNING.introSeconds;

// 一局开始之后，最多这么多秒的游戏时间里出现结算画面：名字的时间、时钟，再加上结束时的停顿
export const LONGEST_ROUND_SECONDS = TUNING.introSeconds + TUNING.roundSeconds + 2;

// 一局能够结束的全部原因，见 src/rules.js 的 roundResult
export const END_REASONS = ['timeUp', 'allBroken'];

// 每个角色的图形的 texture。停下来的猫的眼睛看着管家所在的一侧，推瓷器的时候有一侧的脚不在地上，胜负已定之后是 glad 或 sulk；
// 管家有三种心情，把瓷器放回去的时候 (reach) 一只手臂向上伸；走路的图形有几张，轮流显示
const walkTexturesOf = (name) => Array.from({ length: WALK_FRAMES }, (unused, frame) => `${name}-walk-${frame}`);
const CAT_TEXTURES = ['cat-left', 'cat-ahead', 'cat-right'];
const BUTLER_MOODS = ['calm', 'alarm', 'proud'];
export const ROLE_TEXTURES = {
  cat: [...CAT_TEXTURES, ...CAT_TEXTURES.flatMap((name) => [`${name}-push-left`, `${name}-push-right`]), 'cat-glad', 'cat-sulk', ...walkTexturesOf('cat')],
  butler: BUTLER_MOODS.flatMap((mood) => [`butler-${mood}`, `butler-reach-${mood}`, ...walkTexturesOf(`butler-${mood}`)]),
};

// 画在玩家上面的标记的 texture。手边没有可以推或者可以扶的瓷器时按下动作键，被拒绝的标记显示出来
export const MARK_TEXTURES = ['refused'];

// 场地上其余图形的 texture。FIELD_TEXTURES 是玩家什么也不做时也会出现的图形，其余的在一局进行的时候出现，
// burst 只在减少动态效果时、一个事件之后短暂出现，cushion 只在特别的一局里
export const FIELD_TEXTURES = [...KINDS.map((kind) => `china-${kind}-steady`), 'tray', 'mark-whole'];
export const THING_TEXTURES = [
  ...FIELD_TEXTURES,
  ...KINDS.flatMap((kind) => [`china-${kind}-loose`, `china-${kind}-shards`]),
  'mark-broken',
  'paw',
  'arm',
  'cushion',
  'burst',
];

// 停在画面上的图标的 texture：静音控件的两个状态、结算画面停留时间里的圆点
export const SIGN_TEXTURES = ['sound-on', 'sound-off', 'wait-dot'];

// 画面上写的按键名称，值是 locales.js 里的 key。LESSON_CONTROLS[mode][玩家编号] 的 key 是 LESSONS 里的 control
export const ACT_KEY_NAMES = ['keySpace', 'keyEnter'];
export const LESSON_CONTROLS = {
  solo: [{ steer: 'keysSteerSolo', dash: 'keysActSolo' }],
  duo: [
    { steer: 'keysSteerPlayerOne', dash: ACT_KEY_NAMES[0] },
    { steer: 'keysSteerPlayerTwo', dash: ACT_KEY_NAMES[1] },
  ],
};

// 代替两个玩家操作的 bot，按玩家编号排列。每个 bot 是 (round) => { x, y, act }，每一步调用一次，round 是 describeRound 的返回值
const PLANS = { cat: CAT_PLANS.baitThenStrike, butler: BUTLER_PLANS.tidyUp };
export const createBots = ({ players, tuning, randomSeed }) =>
  players.map(({ role }, index) => createComputer(role, PLANS[role], COMPETENT, tuning, randomSeed + index));

// src/sounds.js 里 SOUNDS 的名称。MAIN_ACTION_SOUND 是主要动作的声音；LOUD_SOUNDS 必须明显比音乐大；
// PLAYER_SOUNDS 属于一个玩家，两个玩家的声音高低不同
export const MAIN_ACTION_SOUND = 'push';
export const LOUD_SOUNDS = ['smash', 'over'];
export const PLAYER_SOUNDS = ['ready', 'refuse'];

// 以下的函数在页面里执行，由 installGameReader 放进每一个页面。检查与页面里的记录器都通过它们认识游戏。
//
// describeRound() 返回正在进行的一局：rules.js 的 round 的全部内容，再加上
//   roundName, catIndex, tuning   这一局的名称、做猫的玩家编号与它的全部数值
//   players  按玩家编号排列，每一项是规则里的猫或者管家，再加上
//     role             'cat' 或 'butler'
//     canAct           动作键现在有作用：时钟在走，胜负还没有定
//     isActing         正在推或者正在扶
//     learned          做到了的教学（LESSONS 里的 id）
//     texture, y       玩家的图形与它的高度
//     tag              图形旁边的字
//     refusal          动作被拒绝时的标记：{ shows, x, y, scale }
//     lesson           教学的那一行：{ text, left, right }，没有显示时 text 是 null。教学只属于人，由电脑操作的 seat 的 lesson 是 null
function describeRound() {
  const play = window.game.scene.getScene('play');
  const round = play.state;
  const isMoving = round.winner === null && round.introSecondsLeft === 0;
  const describeLesson = (text) => ({ text: text.visible ? text.text : null, left: text.getBounds().left, right: text.getBounds().right });
  return {
    ...round,
    roundName: play.roundName,
    catIndex: play.round.catIndex,
    tuning: play.tuning,
    players: play.roles.map((role, index) => {
      const { figure, tag, refusal } = play.people[role];
      const isPerson = index < play.lessons.texts.length;
      return {
        ...round[role],
        role,
        canAct: isMoving,
        isActing: round[role].slot !== null,
        learned: isPerson ? play.lessons.learned(index) : [],
        texture: figure.texture.key,
        y: figure.y,
        tag: tag.text,
        refusal: { shows: refusal.visible, x: refusal.x, y: refusal.y, scale: refusal.scaleX },
        lesson: isPerson ? describeLesson(play.lessons.texts[index]) : null,
      };
    }),
  };
}

// describeEffects() 返回此刻的效果：particleCount 存活的粒子数；effects 每一项是 { object, kind }，object 是 Phaser 的对象，
// kind 是 'gain text'（发生的事的文字）或 'still burst'（静止的爆发图形）
function describeEffects() {
  const play = window.game.scene.getScene('play');
  // 文字画在这一层，见 feel.js 的 EFFECT_DEPTH
  const effectDepth = 9;
  const kindOf = (object) => {
    if (object.type === 'Text' && object.depth === effectDepth) return 'gain text';
    if (object.type === 'Image' && object.texture.key === 'burst') return 'still burst';
    return null;
  };
  return {
    particleCount: play.sparks.getAliveParticleCount(),
    effects: play.children.list.map((object) => ({ object, kind: kindOf(object) })).filter(({ kind }) => kind !== null),
  };
}

// learnLesson(index, id) 让玩家 index 的教学换成下一项，与他做到教学 id 时 play scene 调用的是同一个函数
function learnLesson(index, id) {
  window.game.scene.getScene('play').lessons.learn(index, id);
}

// endRound(reason) 让正在进行的一局结束，规则在下一步里自己结束这一局：时钟只剩下一步，或者最后一件瓷器正好落到地上，管家不在它的下面
function endRound(reason) {
  const play = window.game.scene.getScene('play');
  const { state, tuning } = play;
  const lastStep = 1 / 60;
  if (reason === 'timeUp') {
    play.state = { ...state, introSecondsLeft: 0, secondsLeft: lastStep };
    return;
  }
  if (reason !== 'allBroken') throw new Error(`Unknown end "${reason}"`);
  const middle = 2;
  const china = state.china.map((piece, slot) => (slot === middle ? { ...piece, state: 'falling', secondsLeft: lastStep, holder: null } : piece));
  play.state = { ...state, introSecondsLeft: 0, broken: tuning.goalBroken - 1, butler: { ...state.butler, x: tuning.shelf.left }, china };
}

// listFigures() 返回此刻画在场地上的 Phaser 对象，文字不在里面：
//   players  按玩家编号排列的玩家图形
//   marks    画在一个玩家上面的标记，每一项是 { object, player, under }，player 是玩家的编号，under 是标记下面的图形
//   others   其余的图形
function listFigures() {
  const play = window.game.scene.getScene('play');
  const people = play.roles.map((role) => play.people[role]);
  const stillBursts = window.describeEffects().effects.filter(({ kind }) => kind === 'still burst');
  const others = [...play.chinaImages, ...play.shards, ...play.cushions, ...play.marks, play.paw, play.tray, play.arm, ...stillBursts.map(({ object }) => object)];
  return {
    players: people.map(({ figure }) => figure),
    marks: people.map(({ figure, refusal }, player) => ({ object: refusal, player, under: figure })).filter(({ object }) => object.visible),
    others: others.filter(({ visible }) => visible),
  };
}

// listMovingTexts() 返回跟着图形移动或者属于一个图形的文字：猫与管家旁边写着谁在操作的字，摇晃的瓷器下面的惊叹号。
// 它们与场地上的图形一样，可以经过停着的文字
function listMovingTexts() {
  const play = window.game.scene.getScene('play');
  return [...play.roles.map((role) => play.people[role].tag), ...play.warnings];
}

// setTally(mode, wins) 让 mode 的计数像已经玩过很多局一样，形状见 src/tally.js
function setTally(mode, wins) {
  window.game.registry.set(`tally-${mode}`, { wins });
}

const PAGE_FUNCTIONS = [describeRound, describeEffects, learnLesson, endRound, listFigures, listMovingTexts, setTally];

// 在 page.goto 之前调用
export const installGameReader = (page) => page.addInitScript(PAGE_FUNCTIONS.map((pageFunction) => `window.${pageFunction.name} = ${pageFunction};`).join('\n'));

// 正在进行或者暂停着的一局，形状见 describeRound；没有这样的一局时返回 null。target 可以是 page，也可以是 page 里包含游戏的 frame
export const readRound = (target) =>
  target.evaluate(() => (window.game.scene.isActive('play') || window.game.scene.isPaused('play') ? window.describeRound() : null));

// 结算画面收到的 result，形状见 src/scenes/over-scene.js
export const readResult = (target) => target.evaluate(() => window.game.scene.getScene('over').result);
