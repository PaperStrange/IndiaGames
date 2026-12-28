// 全部浏览器检查通过这个文件认识游戏：每个玩家的按键、动作的名称、texture、一局的样子、代替玩家操作的 bot。
// 换成新游戏时改写这个文件；其他检查只使用这里的名称。新游戏没有的内容（例如出局、被拒绝的动作），在 browser.mjs 里删去它的那一段检查。
import { collectMotes, huntShades, walkIntoShades } from '../src/bots.js';
import { TUNING } from '../src/tuning.js';
import { findLeadChanges } from './round-measures.mjs';

const WASD_KEYS = { up: 'KeyW', left: 'KeyA', down: 'KeyS', right: 'KeyD' };
const ARROW_KEYS = { up: 'ArrowUp', left: 'ArrowLeft', down: 'ArrowDown', right: 'ArrowRight' };

// 每个 mode 里每个玩家的按键（KeyboardEvent.code），按玩家编号排列。act 是动作键，在这个游戏里是 dash
export const PLAYER_KEYS = {
  solo: [{ ...ARROW_KEYS, act: 'Space' }],
  duo: [
    { ...WASD_KEYS, act: 'Space' },
    { ...ARROW_KEYS, act: 'Enter' },
  ],
};

// 检查的输出里使用的名称：动作（玩家 to dash，一个玩家 dashes），以及玩家走到上面就得分的对象
export const ACT = 'dash';
export const ACTS = 'dashes';
export const GOAL = 'mote';

// 一次动作开始之后，这么多秒的游戏时间里不能再动作
export const ACT_COOLDOWN_SECONDS = TUNING.dash.cooldownSeconds;

// 一局开始之后，这么多秒的游戏时间里动作键还没有作用。动作键一开始就有作用的游戏写 0
export const OPENING_SECONDS = TUNING.opening.safeSeconds;

// 一局开始之后，最多这么多秒的游戏时间里出现结算画面：一局的时钟，再加上结束时的停顿。时钟走完之后还有别的内容的游戏把它也算进来
export const LONGEST_ROUND_SECONDS = TUNING.roundSeconds + 1;

// 一局能够结束的全部原因，也是结算画面的标题在 locales.js 里的 key
export const END_REASONS = ['timeUp', 'caught'];

// 每个玩家平时、动作还不能用（一局刚刚开始时与冷却中）与减少动态效果时动作中的 texture，按玩家编号排列
export const PLAYER_TEXTURES = [
  { usual: 'player', cooling: 'player-cooling', acting: 'player-dash' },
  { usual: 'player-two', cooling: 'player-two-cooling', acting: 'player-two-dash' },
];

// 从一个玩家的中心到他的边缘的距离。演示的第一件事里，这么大的一块地方没有被标题画面的文字遮住
export const PLAYER_RADIUS_WORLD_PIXELS = TUNING.player.radius;

// 画在玩家上面的标记的 texture，没有标记的游戏写 []。动作还不能用的时候按下动作键，被拒绝的标记显示出来
export const MARK_TEXTURES = ['refused'];

// 场地上其余图形的 texture。FIELD_TEXTURES 是玩家什么也不做时也会出现的图形，burst 与 wave 只在一个事件之后短暂出现
export const FIELD_TEXTURES = ['mote', 'shade'];
export const THING_TEXTURES = [...FIELD_TEXTURES, 'burst', 'wave'];

// 停在画面上的图标的 texture：生命值、静音控件的两个状态、结算画面停留时间里的圆点。两个玩家时，每个玩家平时的 texture 也是图标
export const SIGN_TEXTURES = ['heart', 'sound-on', 'sound-off', 'wait-dot'];

// 画面上写的控件名称，值是 locales.js 里的 key。
// ACT_KEY_NAMES 是两个玩家各自的动作键。LESSON_CONTROLS 是教学里的控件：keys 按一局的玩家人数与玩家编号排列，每一项的 key 是 LESSONS 里的 control
export const ACT_KEY_NAMES = ['keySpace', 'keyEnter'];
export const LESSON_CONTROLS = {
  keys: {
    1: [{ steer: 'keysSteerSolo', dash: ACT_KEY_NAMES[0] }],
    2: [
      { steer: 'keysSteerPlayerOne', dash: ACT_KEY_NAMES[0] },
      { steer: 'keysSteerPlayerTwo', dash: ACT_KEY_NAMES[1] },
    ],
  },
  touch: { steer: 'fingerSteer', dash: 'fingerDash' },
};

// session build 的标题画面不显示 tagline，所以 tagline 说出的每一条规则都要在一局进行的时候再说一次。
// 每一项的 key 是英文 tagline 的一部分，全部 key 用空格连起来就是整个 tagline。
// 值是说出同一条规则的那一项教学（LESSONS 里的 id）；由目标的那一行说出时写 'goal'，这一部分没有说出规则时写 null
export const TAGLINE_RULES = { 'Gather the light.': 'gather', 'Dash through the dark.': 'smash' };

// 代替每个玩家操作的 bot，按玩家编号排列。每个 bot 是 (round, index) => { x, y, act }，说明见 src/bots.js。
// COLLECTING_BOT 让玩家得分，LOSING_BOT 让玩家出局
export const BOTS = [collectMotes, huntShades];
export const COLLECTING_BOT = collectMotes;
export const LOSING_BOT = walkIntoShades;

// rounds-browser.mjs 用这些 bot 玩许多局。一组里按玩家编号写出 bot 的名称，只有一个玩家时用第一个。
// PLAYING_PAIRS 里的每个 bot 都想得分，所以检查从这些局里读出领先者的改变；OTHER_PAIRS 只用来看一局怎样结束
export const ROUND_BOTS = { collector: collectMotes, hunter: huntShades, loser: walkIntoShades, idler: () => ({ x: 0, y: 0, act: false }) };
export const PLAYING_PAIRS = [
  ['collector', 'hunter'],
  ['hunter', 'collector'],
  ['collector', 'collector'],
  ['hunter', 'hunter'],
];
export const OTHER_PAIRS = [
  ['idler', 'collector'],
  ['idler', 'idler'],
  ['loser', 'hunter'],
  ['loser', 'loser'],
];

// 演示的第一件事（见 describeDemo 的 firstAct）发生的那一刻，两个玩家之间的距离不超过这么多 world 像素
export const FIRST_ACT_REACH_WORLD_PIXELS = 160;

// before 与 now 是一局里相邻的两个时刻（见 describeRound）。
// isActBetweenPlayers：两个玩家之间的事在它们之间发生。在这个游戏里，它是一个玩家在另一个玩家旁边撞碎一个 shade。
// nameGain：玩家 index 因为什么得分，写成输出里的文字
const hasSmashed = (before, now, index) => now.players[index].smashCount > before.players[index].smashCount;
export function isActBetweenPlayers(before, now) {
  const [first, second] = now.players;
  const areTogether = first.isIn && second.isIn && Math.hypot(first.x - second.x, first.y - second.y) <= FIRST_ACT_REACH_WORLD_PIXELS;
  return areTogether && now.players.some((player, index) => hasSmashed(before, now, index));
}
export const nameGain = (before, now, index) => (hasSmashed(before, now, index) ? 'a smash' : 'a mote');

// 一局里决定胜负的每一个动作发生的时刻，写成那一刻剩下的秒数。moments 是这一局里每一步之后的 { secondsLeft, players: [{ score }] }。
// 在这个游戏里，它是最后几秒里领先者的一次改变
export const findDecisiveActs = (moments) =>
  findLeadChanges(moments)
    .map(({ before }) => before.secondsLeft)
    .filter((secondsLeft) => secondsLeft <= TUNING.ending.seconds);

// src/sounds.js 里 SOUNDS 的名称，或者 src/assets/ 里录音的名称。LOUD_SOUNDS 必须明显比音乐大；PLAYER_SOUNDS 属于一个玩家，两个玩家的声音高低不同
export const LOUD_SOUNDS = ['smash', 'overtake', 'hurt', 'over'];
export const PLAYER_SOUNDS = ['ready', 'pickup', 'dash', 'refuse', 'smash', 'overtake', 'hurt'];

// 一个玩家连续走到这么多个 GOAL 上面之后，HUD 里由连续得分决定的每一种文字都已经显示过：在这个游戏里是 combo 的每一个倍数。
// HUD 里没有这种文字的游戏写 0
export const GOALS_FOR_EVERY_HUD_TEXT = TUNING.combo.step * (TUNING.combo.maxMultiplier - 1);

// 场地上全部的 GOAL
export const goalsOf = (round) => round.motes;

// 结算画面的 result 里一个玩家的成绩：走到 GOAL 上面的次数，以及写成输出里的文字
export const goalCount = ({ collected }) => collected;
export const describeTally = ({ collected, smashed }) => `motes ${collected}, shades ${smashed}`;

// 以下的函数在页面里执行，由 installGameReader 放进每一个页面。检查与页面里的记录器都通过它们认识游戏。
//
// describeRound() 返回正在进行的一局：
//   mode, secondsLeft, elapsedSeconds
//   players  按玩家编号排列，每一项是
//     x, y             位置
//     isIn             还在场上
//     canAct           动作键现在有作用，动作一直有作用的游戏写 true；isActing 动作正在进行；actCount 动作发生过的次数
//     lives, score     生命与得分；gainCount 走到 GOAL 上面得分的次数；smashCount 撞碎 shade 的次数，只有这个文件使用它
//     learned          做到了的教学（LESSONS 里的 id）
//     texture, scale   玩家的图形；isShown 看得见；isTouchable 能碰到别的对象
//     refusal          动作被拒绝时的标记：{ shows, x, y, scale }
//     heartCount       显示着的生命值图标；hudAlphas 这个玩家那一侧 HUD 各部分的 alpha
//     lesson           教学的那一行：{ text, left, right }，没有显示时 text 是 null
//   motes, shades      场地上的对象，bot 根据它们决定操作
function describeRound() {
  const play = window.game.scene.getScene('play');
  const position = ({ x, y }) => ({ x, y });
  const { mode, secondsLeft, openingSecondsLeft, elapsedSeconds, players } = play.state;
  return {
    mode,
    secondsLeft,
    elapsedSeconds,
    players: players.map((player, index) => {
      const sprite = play.playerSprites[index];
      const mark = play.refusalMarks[index];
      const lessonText = play.lessons.texts[index];
      const { left, right } = lessonText.getBounds();
      return {
        ...position(sprite),
        isIn: player.lives > 0,
        canAct: player.lives > 0 && openingSecondsLeft === 0 && player.dashCooldownSecondsLeft === 0,
        isActing: player.dashSecondsLeft > 0,
        actCount: player.dashes,
        lives: player.lives,
        score: player.score,
        gainCount: player.collected,
        smashCount: player.smashed,
        learned: [...(player.collected > 0 ? ['gather'] : []), ...(player.smashed > 0 ? ['smash'] : [])],
        texture: sprite.texture.key,
        scale: sprite.scaleX,
        isShown: sprite.visible,
        isTouchable: sprite.body.enable,
        refusal: { shows: mark.visible, ...position(mark), scale: mark.scaleX },
        heartCount: play.playerHuds[index].hearts.filter((heart) => heart.visible).length,
        hudAlphas: play.playerHuds[index].parts.map((part) => part.alpha),
        lesson: { text: lessonText.visible ? lessonText.text : null, left, right },
      };
    }),
    motes: play.motes.getChildren().map(position),
    shades: play.shades.getChildren().map(position),
  };
}

// describeEffects() 返回此刻的效果：particleCount 存活的粒子数；effects 每一项是 { object, kind }，object 是 Phaser 的对象，
// kind 是 'gain text'（得分的数字）、'loss text'（失去生命的 "-1"）、'still burst'（静止的爆发图形）或 'wave'（最强的撞击的圆环）
function describeEffects() {
  const play = window.game.scene.getScene('play');
  const kindOf = (object) => {
    if (object.type === 'Text' && object.text.startsWith('+')) return 'gain text';
    if (object.type === 'Text' && object.text === '-1') return 'loss text';
    if (object.type === 'Image' && object.texture.key === 'burst') return 'still burst';
    if (object.type === 'Image' && object.texture.key === 'wave') return 'wave';
    return null;
  };
  return {
    particleCount: play.sparks.getAliveParticleCount(),
    effects: play.children.list.map((object) => ({ object, kind: kindOf(object) })).filter(({ kind }) => kind !== null),
  };
}

// performAct(index) 让玩家 index 动作一次，与 gamepad 的动作按钮调用 play scene 的同一个函数
function performAct(index) {
  window.game.scene.getScene('play').dash(index);
}

// gatherGoal(index) 让玩家 index 收集场地上的一个 mote，与他碰到 mote 时 play scene 调用的是同一个函数
function gatherGoal(index) {
  const play = window.game.scene.getScene('play');
  play.collectMote(index, play.motes.getFirstAlive());
}

// learnLesson(index, id) 让玩家 index 的教学换成下一项，与他做到教学 id 时 play scene 调用的是同一个函数
function learnLesson(index, id) {
  window.game.scene.getScene('play').lessons.learn(index, id);
}

// endRound(reason) 让正在进行的一局结束，与时钟走完或者全部玩家出局时 play scene 调用的是同一个函数。reason 是 END_REASONS 的一项
function endRound(reason) {
  window.game.scene.getScene('play').finish(reason);
}

// listFigures() 返回此刻画在场地上的 Phaser 对象，文字不在里面：
//   players  按玩家编号排列的玩家图形，已经出局的玩家是 null
//   marks    画在一个玩家上面的标记，每一项是 { object, player, under }，player 是玩家的编号，under 是标记下面的图形。
//            一个玩家由几个图形组成的游戏，players 写出代表他的那一个，under 写出标记画在上面的那一个，其余的写在 others 里
//   others   其余会移动或者很快消失的图形
function listFigures() {
  const play = window.game.scene.getScene('play');
  const passing = window.describeEffects().effects.map(({ object }) => object);
  const others = [...play.motes.getChildren(), ...play.shades.getChildren(), ...passing.filter(({ type }) => type === 'Image')];
  return {
    players: play.playerSprites.map((sprite) => (sprite.visible ? sprite : null)),
    marks: play.refusalMarks.map((object, player) => ({ object, player, under: play.playerSprites[player] })).filter(({ object }) => object.visible),
    others: others.filter(({ visible }) => visible),
  };
}

// listLessons() 返回此刻显示着的教学，每一项是 Phaser 的文字对象
function listLessons() {
  return window.game.scene.getScene('play').lessons.texts.filter(({ visible }) => visible);
}

// listHudTexts() 返回此刻显示着的 HUD 文字：时间、暂停控件、每个玩家的分数与 combo，每一项是 Phaser 的文字对象
function listHudTexts() {
  const { timeText, pauseControl, playerHuds } = window.game.scene.getScene('play');
  const playerTexts = playerHuds.flatMap(({ scoreText, comboText }) => [scoreText, comboText]);
  return [timeText, pauseControl, ...playerTexts].filter(({ visible }) => visible);
}

// recordImpacts() 在一局刚刚开始时调用，从那一刻起记下这一局，写进 window.impactRecord：
//   impacts   画面的每一次震动，每一项是 { strength, secondsLeft, isOver }：震动的幅度、那一刻剩下的秒数、这一局是否已经结束
//   moments   每一步之后的 { secondsLeft, players: [{ score }] }
function recordImpacts() {
  const { game } = window;
  const play = game.scene.getScene('play');
  const record = { impacts: [], moments: [] };
  window.impactRecord = record;
  play.cameras.main.on('camerashakestart', (camera, effect, milliseconds, strength) => {
    record.impacts.push({ strength, secondsLeft: play.state.secondsLeft, isOver: play.state.finished });
  });
  game.events.on('poststep', () => {
    if (!game.scene.isActive('play')) return;
    const { secondsLeft, players } = play.state;
    record.moments.push({ secondsLeft, players: players.map(({ score }) => ({ score })) });
  });
}

// describeDemo()返回标题画面后面的演示此刻的样子，没有演示时返回 null：
//   mode, elapsedSeconds
//   positions   按玩家编号排列的位置
//   eventCount  到现在为止会发出声音的事件的次数
//   firstAct    两个玩家之间的第一件事有没有发生。在这个游戏里，它是一个玩家在另一个玩家旁边撞碎一个 shade；
//               只有一个玩家的时候，是这个玩家撞碎一个 shade
function describeDemo() {
  if (!window.game.scene.isActive('demo')) return null;
  const { state, playerSprites } = window.game.scene.getScene('demo');
  const sum = (key) => state.players.reduce((total, player) => total + player[key], 0);
  return {
    mode: state.mode,
    elapsedSeconds: state.elapsedSeconds,
    positions: playerSprites.map(({ x, y }) => ({ x, y })),
    eventCount: sum('collected') + sum('smashed') + sum('dashes'),
    firstAct: sum('smashed') > 0,
  };
}

const PAGE_FUNCTIONS = [
  describeRound,
  describeEffects,
  performAct,
  gatherGoal,
  learnLesson,
  endRound,
  listFigures,
  listLessons,
  listHudTexts,
  recordImpacts,
  describeDemo,
];

// 在 page.goto 之前调用
export const installGameReader = (page) => page.addInitScript(PAGE_FUNCTIONS.map((pageFunction) => `window.${pageFunction.name} = ${pageFunction};`).join('\n'));

// 正在进行或者暂停着的一局，形状见 describeRound；没有这样的一局时返回 null。target 可以是 page，也可以是 page 里包含游戏的 frame
export const readRound = (target) =>
  target.evaluate(() => (window.game.scene.isActive('play') || window.game.scene.isPaused('play') ? window.describeRound() : null));

export const readDemo = (page) => page.evaluate(() => window.describeDemo());

// 结算画面收到的 result，形状见 src/rules.js 的 roundResult
export const readResult = (target) => target.evaluate(() => window.game.scene.getScene('over').result);
