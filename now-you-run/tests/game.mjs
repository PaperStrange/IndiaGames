// 全部浏览器检查通过这个文件认识游戏：每个玩家的按键、动作的名称、texture、一局的样子、代替玩家操作的 bot。
// 其他检查只使用这里的名称。
import { PLANS } from '../src/bots.js';
import { ANIMALS } from '../src/rules.js';
import { TUNING } from '../src/tuning.js';

const WASD_KEYS = { up: 'KeyW', left: 'KeyA', down: 'KeyS', right: 'KeyD' };
const ARROW_KEYS = { up: 'ArrowUp', left: 'ArrowLeft', down: 'ArrowDown', right: 'ArrowRight' };

// 每个 mode 里每个玩家的按键（KeyboardEvent.code），按玩家编号排列。act 是动作键，在这个游戏里是 pounce
export const PLAYER_KEYS = {
  solo: [{ ...WASD_KEYS, act: 'Space' }],
  duo: [
    { ...WASD_KEYS, act: 'Space' },
    { ...ARROW_KEYS, act: 'Enter' },
  ],
};

// 一次动作开始之后，这么多秒的游戏时间里不能再动作
export const ACT_COOLDOWN_SECONDS = TUNING.pounce.cooldownSeconds;

// 一局开始之后，这么多秒的游戏时间里动作键还没有作用，两个玩家也静止
export const OPENING_SECONDS = TUNING.introSeconds;

// 一局开始之后，最多这么多秒的游戏时间里出现结算画面：名字的时间、时钟，再加上结束时的停顿
export const LONGEST_ROUND_SECONDS = TUNING.introSeconds + TUNING.roundSeconds + 1;

// 一局能够结束的全部原因，也是结算画面的标题在 locales.js 里的 key
export const END_REASONS = ['timeUp'];

// 每个玩家的每一种动物平时、冷却中与减少动态效果时动作中的 texture：PLAYER_TEXTURES[玩家编号][动物]
export const PLAYER_TEXTURES = ['player', 'player-two'].map((name) =>
  Object.fromEntries(ANIMALS.map((animal) => [animal, { usual: `${name}-${animal}`, cooling: `${name}-${animal}-cooling`, acting: `${name}-${animal}-dash` }])),
);

// 画在玩家上面的标记的 texture。动作还不能用的时候按下动作键，被拒绝的标记显示出来
export const MARK_TEXTURES = ['refused'];

// 场地上其余图形的 texture。FIELD_TEXTURES 是玩家什么也不做时也会出现的图形，burst 只在一个事件之后短暂出现。
// FIELD_LAYERS 的每一项是同一种对象会换上的 texture：有人在追的时候，每一项里都有一个在场地上
export const FIELD_LAYERS = [
  ['cheese-one', 'cheese-two', 'cheese-both'],
  ANIMALS.map((animal) => `pad-${animal}`),
  ['pad-empty'],
  ['star-pad'],
  ['star-hunter'],
  ['runner-drops'],
];
export const FIELD_TEXTURES = FIELD_LAYERS.flat();
export const THING_TEXTURES = [...FIELD_TEXTURES, 'burst'];

// 停在画面上的图标的 texture：静音控件的两个状态、结算画面停留时间里的圆点、三种动物的一行图。
// 每个玩家的标记也是图标，它使用这个玩家平时的 texture
export const SIGN_TEXTURES = ['sound-on', 'sound-off', 'wait-dot', 'circle-row', 'crown'];

// 画面上写的按键名称，值是 locales.js 里的 key。LESSON_CONTROLS[mode][玩家编号] 的 key 是 LESSONS 里的 control
export const ACT_KEY_NAMES = ['keySpace', 'keyEnter'];
export const LESSON_CONTROLS = {
  solo: [{ steer: 'keysSteerSolo', dash: 'keysPounceSolo' }],
  duo: [
    { steer: 'keysSteerPlayerOne', dash: ACT_KEY_NAMES[0] },
    { steer: 'keysSteerPlayerTwo', dash: ACT_KEY_NAMES[1] },
  ],
};

// tagline 说出的每一条规则都要在一局进行的时候再说一次。
// 每一项的 key 是英文 tagline 的一部分，是它的一行，全部 key 按顺序就是整个 tagline。
// 值是说出同一条规则的那一项教学（LESSONS 里的 id）；由目标的那一行说出时写 'goal'，这一部分没有说出规则时写 null
export const TAGLINE_RULES = { 'New: the one in the blue star hunts.': 'turn', 'The mouse runs slower.': null };

// 代替每个玩家操作的 bot，按玩家编号排列。每个 bot 是 (round, index) => { x, y, act }，说明见 src/bots.js
export const BOTS = [PLANS.runAndEat, PLANS.turnAndHunt];

// src/sounds.js 里 SOUNDS 的名称。MAIN_ACTION_SOUND 是主要动作的声音；LOUD_SOUNDS 必须明显比音乐大；
// PLAYER_SOUNDS 属于一个玩家，两个玩家的声音高低不同
export const MAIN_ACTION_SOUND = 'pounce';
export const LOUD_SOUNDS = ['catch', 'over'];
export const PLAYER_SOUNDS = ['ready', 'eat', 'pounce', 'refuse', 'turn', 'calm', 'catch', 'home'];

// 场地上能吃的全部 cheese
export const cheesesOn = (round) => round.cheeses.filter(({ restSecondsLeft }) => restSecondsLeft === 0);

// 以下的函数在页面里执行，由 installGameReader 放进每一个页面。检查与页面里的记录器都通过它们认识游戏。
//
// describeRound() 返回正在进行的一局：rules.js 的 round 的全部内容，bot 根据它决定操作，再加上
//   players  按玩家编号排列，每一项是规则里的玩家，再加上
//     canAct           动作键现在有作用；isActing 动作正在进行；actCount 动作发生过的次数
//     gainCount        得分的次数
//     learned          做到了的教学（LESSONS 里的 id）
//     texture, scale   玩家的图形
//     sign             动物上面的字
//     refusal          动作被拒绝时的标记：{ shows, x, y, scale }
//     lesson           教学的那一行：{ text, left, right }，没有显示时 text 是 null。教学只属于人，由电脑操作的动物的 lesson 是 null
//   hunt     画面怎样说明谁追谁，没有显示的一项是 null：
//     star, drops   追的玩家身后的星形与被追的玩家的汗珠：{ x, y, rotation }
//     lit           后面有星形的 pad：{ animal, texture }，texture 是 pad 上看得见的图形
//     plain         其余的 pad 的动物
//     cheese        看得见的 cheese 的 texture，每一种一次
function describeRound() {
  const play = window.game.scene.getScene('play');
  const round = play.state;
  const isMoving = round.endReason === null && round.introSecondsLeft === 0 && round.pauseSecondsLeft === 0;
  const describePlace = ({ visible, x, y, rotation }) => (visible ? { x, y, rotation } : null);
  const describeLesson = (text) => ({ text: text.visible ? text.text : null, left: text.getBounds().left, right: text.getBounds().right });
  return {
    ...round,
    hunt: {
      star: describePlace(play.hunterStar),
      drops: describePlace(play.runnerDrops),
      lit: play.pads
        .filter(({ star }) => star.visible)
        .map(({ animal, image, figure }) => ({ animal, texture: [image, figure].filter(({ visible }) => visible).map(({ texture }) => texture.key) })),
      plain: play.pads.filter(({ star, image, figure }) => !star.visible && image.visible && !figure.visible).map(({ animal }) => animal),
      cheese: [...new Set(play.cheeseImages.filter(({ visible }) => visible).map(({ texture }) => texture.key))],
      crownX: play.leadCrown.visible ? play.leadCrown.x : null,
      // 从后到前画出的次序：没有星形的 pad 在追的玩家的星形后面，亮着的 pad 是星形、圆、动物。
      // 深度相同的对象的次序会在一局里改变，所以每两个的深度都要不同
      isDrawnInOrder: play.pads.every(({ star, image, figure }) =>
        star.visible ? play.hunterStar.depth < star.depth && star.depth < image.depth && image.depth < figure.depth : image.depth < play.hunterStar.depth,
      ),
    },
    players: round.players.map((player, index) => {
      const sprite = play.playerSprites[index];
      const mark = play.refusalMarks[index];
      const isPerson = index < play.lessons.texts.length;
      return {
        ...player,
        canAct: isMoving && player.restSecondsLeft === 0,
        isActing: player.pounceSecondsLeft > 0,
        actCount: player.pounces,
        gainCount: player.catches + player.cheeses,
        learned: isPerson ? play.lessons.learned(index) : [],
        texture: sprite.texture.key,
        scale: sprite.scaleX,
        sign: play.signTexts[index].text,
        refusal: { shows: mark.visible, x: mark.x, y: mark.y, scale: mark.scaleX },
        lesson: isPerson ? describeLesson(play.lessons.texts[index]) : null,
      };
    }),
  };
}

// describeEffects() 返回此刻的效果：particleCount 存活的粒子数；effects 每一项是 { object, kind }，object 是 Phaser 的对象，
// kind 是 'gain text'（得分的数字）或 'still burst'（静止的爆发图形）
function describeEffects() {
  const play = window.game.scene.getScene('play');
  // 得分画在这一层，见 feel.js 的 EFFECT_DEPTH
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

// endRound(reason) 让正在进行的一局结束：时钟与名字的时间都只剩下一步，规则在下一步里自己结束这一局
function endRound(reason) {
  if (reason !== 'timeUp') throw new Error(`Unknown end "${reason}"`);
  const play = window.game.scene.getScene('play');
  play.state = { ...play.state, introSecondsLeft: 0, secondsLeft: 1 / 60 };
}

// listFigures() 返回此刻画在场地上的 Phaser 对象，文字不在里面：
//   players  按玩家编号排列的玩家图形
//   marks    画在一个玩家上面的标记，每一项是 { object, player, under }，player 是玩家的编号，under 是标记下面的图形
//   others   其余的图形
function listFigures() {
  const play = window.game.scene.getScene('play');
  const stillBursts = window.describeEffects().effects.filter(({ kind }) => kind === 'still burst');
  const others = [play.hunterStar, play.runnerDrops, ...play.pads.flatMap(({ star, image, figure }) => [star, image, figure]), ...play.cheeseImages, ...stillBursts.map(({ object }) => object)];
  return {
    players: play.playerSprites,
    marks: play.refusalMarks.map((object, player) => ({ object, player, under: play.playerSprites[player] })).filter(({ object }) => object.visible),
    others: others.filter(({ visible }) => visible),
  };
}

// listMovingTexts() 返回跟着动物移动的文字：每个动物上面说明谁在追的字。它们与场地上的图形一样，可以经过停着的文字
function listMovingTexts() {
  return window.game.scene.getScene('play').signTexts;
}

// setTally(mode, wins, draws) 让 mode 的计数像已经玩过很多局一样，形状见 src/tally.js
function setTally(mode, wins, draws) {
  window.game.registry.set(`tally-${mode}`, { wins, draws, lastLeader: 0 });
}

const PAGE_FUNCTIONS = [describeRound, describeEffects, learnLesson, endRound, listFigures, listMovingTexts, setTally];

// 在 page.goto 之前调用
export const installGameReader = (page) => page.addInitScript(PAGE_FUNCTIONS.map((pageFunction) => `window.${pageFunction.name} = ${pageFunction};`).join('\n'));

// 正在进行或者暂停着的一局，形状见 describeRound；没有这样的一局时返回 null。target 可以是 page，也可以是 page 里包含游戏的 frame
export const readRound = (target) =>
  target.evaluate(() => (window.game.scene.isActive('play') || window.game.scene.isPaused('play') ? window.describeRound() : null));

// 结算画面收到的 result，形状见 src/rules.js 的 roundResult
export const readResult = (target) => target.evaluate(() => window.game.scene.getScene('over').result);
