// 全部浏览器检查通过这个文件认识游戏：每个玩家的按键、动作的名称、texture、一局的样子、代替玩家操作的 bot。
// 换成新游戏时改写这个文件；其他检查只使用这里的名称。
import { createBot, PLANS } from '../src/bots.js';
import { TUNING } from '../src/tuning.js';

// 每个 mode 里每个玩家的按键（KeyboardEvent.code），按玩家编号排列。act 是动作键：按住吸气，放开打喷嚏。
// 一次动作是按下再放开
export const PLAYER_KEYS = {
  duo: [
    { up: 'KeyW', left: 'KeyA', down: 'KeyS', right: 'KeyD', act: 'Space' },
    { up: 'ArrowUp', left: 'ArrowLeft', down: 'ArrowDown', right: 'ArrowRight', act: 'Enter' },
  ],
};

// 检查的输出里使用的动作名称：玩家 to sneeze，一个玩家 sneezes
export const ACT = 'sneeze';
export const ACTS = 'sneezes';

// 一次动作结束之后，这么多秒的游戏时间里不能再动作
export const ACT_COOLDOWN_SECONDS = TUNING.sneeze.restSeconds;

// 一局开始之后，这么多秒的游戏时间里动作键还没有作用
export const OPENING_SECONDS = TUNING.opening.safeSeconds;

// 一局开始之后，最多这么多秒的游戏时间里出现结算画面：一局的时钟，再加上结束时的停顿
export const LONGEST_ROUND_SECONDS = TUNING.roundSeconds + 1;

// 一局能够结束的全部原因，也是结算画面的标题在 locales.js 里的 key
export const END_REASONS = ['timeUp'];

// 每个玩家的帽子平时、动作键还不能用（一局刚刚开始时与打过喷嚏之后）与吸满气时的 texture，按玩家编号排列
export const PLAYER_TEXTURES = [
  { usual: 'player', cooling: 'player-cooling', acting: 'player-full' },
  { usual: 'player-two', cooling: 'player-two-cooling', acting: 'player-two-full' },
];

// 画在玩家身体上面的图形的 texture：germ，以及动作还不能用的时候按下动作键而显示出来的标记
export const MARK_TEXTURES = ['germ', 'refused'];

// 场地上其余图形的 texture。FIELD_TEXTURES 是玩家什么也不做时也会出现的图形；
// 头的颜色随着吸气改变，圆环是保护，cloud 是喷嚏，burst 只在一个事件之后短暂出现
export const FIELD_TEXTURES = ['body', 'head-0', 'nose'];
export const THING_TEXTURES = [...FIELD_TEXTURES, 'head-1', 'head-2', 'head-3', 'head-4', 'head-5', 'head-full', 'shield', 'cloud', 'burst'];

// 停在画面上的图标的 texture：静音控件的两个状态、结算画面停留时间里的圆点。每个玩家平时的帽子也是图标
export const SIGN_TEXTURES = ['sound-on', 'sound-off', 'wait-dot'];

// 画面上写的控件名称，值是 locales.js 里的 key。
// ACT_KEY_NAMES 是两个玩家各自的动作键。LESSON_CONTROLS 是教学里的控件：keys 按一局的玩家人数与玩家编号排列，每一项的 key 是 LESSONS 里的 control
export const ACT_KEY_NAMES = ['keySpace', 'keyEnter'];
export const LESSON_CONTROLS = {
  keys: {
    2: [
      { steer: 'keysSteerPlayerOne', sneeze: ACT_KEY_NAMES[0] },
      { steer: 'keysSteerPlayerTwo', sneeze: ACT_KEY_NAMES[1] },
    ],
  },
  touch: { steer: 'fingerSteer', sneeze: 'fingerSneeze' },
};

// 代替两个玩家操作的 bot，说明见 src/bots.js。bot 记住对手过去的样子，所以每一局都用这个函数得到新的 bot，按玩家编号排列。
// 玩家 1 使用 act 这种打法，玩家 2 使用 walkIn
export const createBots = (seed) => [createBot(PLANS.act, seed * 2), createBot(PLANS.walkIn, seed * 2 + 1)];

// src/sounds.js 里 SOUNDS 的名称。LOUD_SOUNDS 必须明显比音乐大；PLAYER_SOUNDS 属于一个玩家，两个玩家的声音高低不同
export const LOUD_SOUNDS = ['full', 'sneeze', 'hit', 'over'];
export const PLAYER_SOUNDS = ['ready', 'breath', 'full', 'refuse', 'early', 'sneeze', 'hit', 'gave', 'grow'];

// 以下的函数在页面里执行，由 installGameReader 放进每一个页面。检查与页面里的记录器都通过它们认识游戏。
//
// describeRound() 返回正在进行的一局：
//   mode, secondsLeft, elapsedSeconds
//   players  按玩家编号排列，每一项是
//     x, y, facing      位置与方向（弧度）
//     breathSeconds     已经吸了多少秒的气，没有吸气时是 null
//     safeSecondsLeft, tumbleSecondsLeft   保护与翻倒剩下的时间
//     germs             身体上的 germ；shownGermCount 是画出来的数量
//     canAct            动作键现在有作用；actCount 是打过的喷嚏，fullCount 与 fullHitCount 是其中吸满的与打中的
//     learned           做到了的教学（LESSONS 里的 id）
//     texture           帽子；headTexture 与 headScale 是头；showsShield 表示保护的圆环看得见
//     refusal           动作被拒绝时的标记：{ shows, x, y, scale }
//     lesson            教学的那一行：{ text, left, right }，没有显示时 text 是 null
function describeRound() {
  const play = window.game.scene.getScene('play');
  const { mode, secondsLeft, openingSecondsLeft, elapsedSeconds, players } = play.state;
  return {
    mode,
    secondsLeft,
    elapsedSeconds,
    players: players.map((player, index) => {
      const { hat, mark, parts } = play.figures[index];
      const partOf = (prefix) => parts().find(({ texture }) => texture.key.startsWith(prefix));
      const lessonText = play.lessons.texts[index];
      const { left, right } = lessonText.getBounds();
      const { x, y, facing, breathSeconds, safeSecondsLeft, tumbleSecondsLeft, germs } = player;
      return {
        x,
        y,
        facing,
        breathSeconds,
        safeSecondsLeft,
        tumbleSecondsLeft,
        germs,
        shownGermCount: play.children.list.filter((object) => object.texture?.key === 'germ' && object.depth === partOf('germ')?.depth).length,
        canAct: openingSecondsLeft === 0 && breathSeconds === null && player.restSecondsLeft === 0,
        actCount: player.sneezes,
        fullCount: player.fullSneezes,
        fullHitCount: player.fullHits,
        learned: [...play.lessons.learned(index)],
        texture: hat.texture.key,
        headTexture: partOf('head').texture.key,
        headScale: partOf('head').scaleX,
        showsShield: partOf('shield').visible,
        refusal: { shows: mark.visible, x: mark.x, y: mark.y, scale: mark.scaleX },
        lesson: { text: lessonText.visible ? lessonText.text : null, left, right },
      };
    }),
  };
}

// describeEffects() 返回此刻的效果：particleCount 存活的粒子数；effects 每一项是 { object, kind }，object 是 Phaser 的对象，
// kind 是 'gain text'（送出去的 germ，"-5"）、'loss text'（得到的 germ，"+5"）、'still burst'（静止的爆发图形）或 'cloud'（喷嚏的云）
function describeEffects() {
  const play = window.game.scene.getScene('play');
  const kindOf = (object) => {
    if (object.type === 'Text' && /^-\d+$/.test(object.text)) return 'gain text';
    if (object.type === 'Text' && /^\+\d+$/.test(object.text)) return 'loss text';
    if (object.type === 'Image' && object.texture.key === 'burst') return 'still burst';
    if (object.type === 'Image' && object.texture.key === 'cloud') return 'cloud';
    return null;
  };
  return {
    particleCount: play.sparks.getAliveParticleCount(),
    effects: play.children.list.map((object) => ({ object, kind: kindOf(object) })).filter(({ kind }) => kind !== null),
  };
}

// listFlyingGerms() 返回此刻正在从一个玩家飞向另一个玩家的 germ，都是 Phaser 的对象。它们画在全部玩家的帽子上面
function listFlyingGerms() {
  const play = window.game.scene.getScene('play');
  const highestHatDepth = Math.max(...play.figures.map(({ hat }) => hat.depth));
  return play.children.list.filter((object) => object.texture?.key === 'germ' && object.depth > highestHatDepth);
}

// pressAct(index) 与 releaseAct(index) 让玩家 index 按住与放开动作键，
// 与 gamepad 的动作按钮的 down 事件与 up 事件调用 play scene 的同样的函数
function pressAct(index) {
  window.game.scene.getScene('play').sneezeHolds.press(index, 'pad');
}

function releaseAct(index) {
  window.game.scene.getScene('play').sneezeHolds.release(index, 'pad');
}

// performAct(index) 让玩家 index 按下并放开动作键一次
function performAct(index) {
  window.pressAct(index);
  window.releaseAct(index);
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
//   players  按玩家编号排列的玩家的帽子
//   marks    画在一个玩家身体上面的图形，每一项是 { object, player, under }，player 是玩家的编号，under 是他的身体。
//            一个玩家的全部 germ 样子相同，所以只列出一个
//   others   其余会移动或者很快消失的图形
function listFigures() {
  const play = window.game.scene.getScene('play');
  const isVisible = ({ visible }) => visible;
  const passing = play.children.list.filter((object) => ['cloud', 'burst'].includes(object.texture?.key));
  const isGerm = (part) => part.texture.key === 'germ';
  return {
    players: play.figures.map(({ hat }) => hat),
    marks: play.figures.flatMap(({ mark, parts }, player) => {
      const under = parts().find(({ texture }) => texture.key === 'body');
      return [...parts().filter(isGerm), mark].filter(isVisible).map((object) => ({ object, player, under }));
    }),
    others: [...play.figures.flatMap(({ parts }) => parts().filter((part) => !isGerm(part))), ...passing].filter(isVisible),
  };
}

// listFigureParts() 返回每个玩家的图形的三个部分 { hat, head, body }，都是 Phaser 的对象，按玩家编号排列。吸满气时 head 包括身后的星
function listFigureParts() {
  return window.game.scene.getScene('play').figures.map(({ hat, parts }) => {
    const partOf = (prefix) => parts().find(({ texture }) => texture.key.startsWith(prefix));
    return { hat, head: partOf('head'), body: partOf('body') };
  });
}

const PAGE_FUNCTIONS = [
  describeRound,
  describeEffects,
  listFlyingGerms,
  pressAct,
  releaseAct,
  performAct,
  learnLesson,
  endRound,
  listFigures,
  listFigureParts,
];

// 在 page.goto 之前调用
export const installGameReader = (page) => page.addInitScript(PAGE_FUNCTIONS.map((pageFunction) => `window.${pageFunction.name} = ${pageFunction};`).join('\n'));

// 正在进行或者暂停着的一局，形状见 describeRound；没有这样的一局时返回 null。target 可以是 page，也可以是 page 里包含游戏的 frame
export const readRound = (target) =>
  target.evaluate(() => (window.game.scene.isActive('play') || window.game.scene.isPaused('play') ? window.describeRound() : null));

// 结算画面收到的 result，形状见 src/rules.js 的 roundResult
export const readResult = (target) => target.evaluate(() => window.game.scene.getScene('over').result);
