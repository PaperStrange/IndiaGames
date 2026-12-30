// 全部浏览器检查通过这个文件认识游戏：每个玩家的按键、texture、一局的样子、代替玩家操作的 bot。
// 名称的含义写在 tests/README-NAMES.md。
import { PLANS } from '../model/play.js';
import { PEOPLE, pullInput } from '../src/bots.js';
import { DUO_KEYS } from '../src/keys.js';
import { createRoundState, NO_INPUT, step } from '../src/rules.js';
import { createSitting, SITTING_ROUNDS, startsClosedIn } from '../src/sitting.js';
import { STEPS_PER_SECOND } from '../src/steps.js';
import { TUNING, tuningForRound } from '../src/tuning.js';

// 每个 mode 里每个玩家的按键（KeyboardEvent.code），按玩家编号排列。act 是举起键
export const PLAYER_KEYS = { duo: DUO_KEYS.map(({ lift, ...steering }) => ({ ...steering, act: lift })) };

// 街名显示的时间、车道关着的时间、一局的时钟，再加上结束时的停顿：这么多秒的游戏时间里一定出现结算画面
export const LONGEST_INTRO_SECONDS = Math.max(...SITTING_ROUNDS.map((roundName) => tuningForRound(roundName, []).intro.seconds));
export const LONGEST_ROUND_SECONDS = LONGEST_INTRO_SECONDS + TUNING.closedLane.longestSeconds + TUNING.roundSeconds + 2;

// 一局能够结束的全部原因，也是结算画面的标题在 locales.js 里的 key
export const END_REASONS = ['beatStreet', 'streetWins'];

// 两个 bot 在 Node 里用 src/rules.js 玩完一局，返回这一局的按键与最后的状态。
// changes 的每一项是 { fromStep, codes }：从第 fromStep 步起按住的键正好是 codes（Set）。
// events 是全部的 event，每一项还有 step：它在前进这么多步之后出现在画面上。onStep(round, stepCount) 在每一步之后执行
// 两个人的第一条街开始的时候第一条车道关着，两个 bot 轮流拉动搭档之后它才打开
export function scriptRound({ roundName = 'plainStreet', seed, secondVersion = [], panesGiven = 0, plan = 'under', people = 'practised', onStep = () => {} }) {
  const person = PEOPLE[people];
  const bots = PLANS[plan]({ seed, person, roundNumber: 0, roundName });
  const delaySteps = Math.round(person.reactionSeconds * STEPS_PER_SECOND);
  let round = createRoundState(roundName, seed, secondVersion, panesGiven, startsClosed(roundName, plan));
  const past = [round];
  const changes = [];
  const allEvents = [];
  let stepCount = 0;
  let heldCodes = new Set();
  let inputs = NO_HANDS;
  while (!round.finished) {
    const seen = past[Math.max(0, past.length - 1 - delaySteps)];
    inputs = bots.map((decide, player) => decide(seen, round, inputs[1 - player]));
    const { round: after, events } = step(round, inputs, 1 / STEPS_PER_SECOND);
    // withPartner：玩家 2 是游戏自己的搭档，按键只有玩家 1 的
    const codes = codesForInputs(plan === 'withPartner' ? inputs.slice(0, 1) : inputs);
    if (stepCount === 0 || codes.symmetricDifference(heldCodes).size > 0) changes.push({ fromStep: stepCount, codes });
    heldCodes = codes;
    stepCount += 1;
    allEvents.push(...events.map((event) => ({ ...event, step: stepCount })));
    onStep(after, stepCount);
    round = after;
    past.push(round);
    if (past.length > delaySteps + 1) past.shift();
  }
  return { changes, stepCount, round, events: allEvents };
}

// 两个人只在一次坐下来的第一局玩第一条街，所以那条街总是从关着的车道开始
const startsClosed = (roundName, plan) => roundName === SITTING_ROUNDS[0] && startsClosedIn(createSitting(), plan === 'withPartner' ? 'computer' : 'person');

// script 的前 stepCount 步
export const cutScript = ({ changes }, stepCount) => ({ changes: changes.filter(({ fromStep }) => fromStep < stepCount), stepCount });

// 两个人的操作（rules.js 的 step 的 inputs）需要按住的键
export const codesForInputs = (inputs) => new Set(inputs.flatMap(({ x, y, lift }, index) => codesFor(PLAYER_KEYS.duo[index], x, y, lift)));

function codesFor(keys, x, y, lift) {
  const codes = [];
  if (x !== 0) codes.push(x > 0 ? keys.right : keys.left);
  if (y !== 0) codes.push(y > 0 ? keys.down : keys.up);
  if (lift) codes.push(keys.act);
  return codes;
}

// 两个人的图形的 texture 是 '<名称>-<姿势>'，姿势是 src/look.js 的 FIGURE_POSES 里的一项
// 主要的动作的声音，少见的事的声音（比主要的动作更响），以及两个玩家各有一个音高的声音
export { MAIN_ACTION } from '../src/pane-sound.js';
export const LOUD_SOUNDS = ['smash', 'delivered', 'roundWon', 'roundLost'];
export const PLAYER_SOUNDS = ['lift', 'ready', 'tired', 'creak'];

export const PLAYER_TEXTURE_NAMES = ['player-one', 'player-two'];

// 停在画面上的图标的 texture。前两个是教学旁边的玩家标记
export const SIGN_TEXTURES = ['player-one-mark', 'player-two-mark','sound-on', 'sound-off', 'outline', 'outline-full', 'wait-dot', 'wait-dot-lit', 'partner-sign'];

// 每条街最好的走法，bot 用它玩这条街
export const STREET_PLANS = { plainStreet: 'under', rushHour: 'under', truckStreet: 'choose' };

// 从 seed 起第一个让 bot 得到 won 这个结果的 seed，以及它的 script
export function findScript({ seed, won, roundName = 'plainStreet', secondVersion = [] }) {
  const plan = won ? STREET_PLANS[roundName] : 'standStill';
  for (let candidate = seed; candidate < seed + 200; candidate += 1) {
    const script = scriptRound({ roundName, seed: candidate, secondVersion, plan });
    if (script.round.won === won) return { seed: candidate, script };
  }
  throw new Error(`no seed from ${seed} on gives a ${roundName} with won ${won}`);
}

// 一局依次发生的事，每一项用两个人的按键引出它：decide(round) 返回两个人的操作，玻璃完整的时候才使用；
// 出现 type 与 details 相同的 event 时完成。front 是走在前面的人
const NO_HANDS = [NO_INPUT, NO_INPUT];
const bothMove = (x) => [{ ...NO_INPUT, x }, { ...NO_INPUT, x }];
const frontOf = ({ workers, direction }) => (direction > 0 ? workers[1] : workers[0]);
// 两个人一起向前走，直到走在前面的人到 readGoal(round) 这个 x，然后站住
const walkTo = (readGoal) => (round) => ((readGoal(round) - frontOf(round).x) * round.direction > 20 ? bothMove(round.direction) : NO_HANDS);
const firstIsland = ({ lanes }) => (lanes[0].right + lanes[1].left) / 2;
const oneLifts = (player) => () => NO_HANDS.map((input, index) => ({ ...input, lift: index === player }));

export const HAPPENINGS = {
  // 两个人都站在车道外面，玻璃低低地横在第一条车道上
  low: { type: 'smash', details: { cause: 'low' }, decide: walkTo(firstIsland) },
  // 第一条车道的车靠近时，两个人举起玻璃让它从下面开过
  passedUnder: {
    type: 'passedUnder',
    details: {},
    decide(round) {
      const lift = round.vehicles.some(({ lane, y }) => lane === 0 && Math.abs(y - round.pose.y) < 300);
      return walkTo(firstIsland)(round).map((input) => ({ ...input, lift }));
    },
  },
  // 两个人一直举着，停在第一条车道的两边，手臂用完力气的时候车开过来
  armsGaveOut: { type: 'smash', details: { cause: 'low' }, decide: (round) => walkTo(firstIsland)(round).map((input) => ({ ...input, lift: true })) },
  tall: { type: 'smash', details: { cause: 'tall' }, decide: walkTo(firstIsland) },
  // 走在前面的人站在车道中间
  worker: { type: 'smash', details: { cause: 'worker' }, decide: walkTo(({ lanes }) => lanes[0].center) },
  slideFirst: { type: 'smash', details: { cause: 'slide', player: 0 }, decide: oneLifts(1) },
  slideSecond: { type: 'smash', details: { cause: 'slide', player: 1 }, decide: oneLifts(0) },
  tired: { type: 'tired', details: { player: 1 }, decide: () => NO_HANDS.map((input) => ({ ...input, lift: true })) },
};

// 车道关着的时候两个人轮流拉动搭档，然后让 decide 引出它的那件事
function readHappening(round, decide) {
  if (round.phase !== 'carry') return NO_HANDS;
  return round.closedLane === null ? decide(round) : [0, 1].map((player) => pullInput(round, player));
}

// 在 Node 里让 names 里的事（HAPPENINGS 的 key）依次发生，返回值与 scriptRound 相同，这一局在最后一件事之后还没有结束
export function scriptHappenings({ roundName = 'plainStreet', seed, names, panesGiven = 0 }) {
  const changes = [];
  const events = [];
  let round = createRoundState(roundName, seed, [], panesGiven, startsClosed(roundName, 'under'));
  let stepCount = 0;
  let heldCodes = null;
  for (const name of names) {
    const { type, details, decide } = HAPPENINGS[name];
    const isWanted = (event) => event.type === type && Object.entries(details).every(([key, value]) => event[key] === value);
    let hasHappened = false;
    while (!hasHappened) {
      if (round.finished) throw new Error(`"${name}" did not happen in a ${roundName} with seed ${seed}`);
      const inputs = readHappening(round, decide);
      const codes = codesForInputs(inputs);
      if (heldCodes === null || codes.symmetricDifference(heldCodes).size > 0) changes.push({ fromStep: stepCount, codes });
      heldCodes = codes;
      const result = step(round, inputs, 1 / STEPS_PER_SECOND);
      round = result.round;
      stepCount += 1;
      events.push(...result.events.map((event) => ({ ...event, step: stepCount })));
      hasHappened = result.events.some(isWanted);
    }
  }
  return { changes, stepCount, round, events };
}

// describeRound() 在页面里执行，返回正在进行的一局：
//   round             rules.js 的一局的状态，形状见 createRoundState
//   introSecondsLeft  街名还要显示多久，大于 0 时 round 静止
//   tally             见 src/tally.js
//   lessons           每个玩家看到的教学文字，没有显示时是 null
//   lessonFrameShows  两个人站着不动，教学四周的边框显示着
//   way               指路的图形：arrow 是箭头指的方向（1 向右，-1 向左，没有显示时是 null），goal 是有边框的建筑（'left' 或 'right'）
//   arrowPlace        箭头显示的时候是 { x, covers }：x 是它的中心，covers 是它碰到的车道、文字与停在街上的图形；没有显示时是 null
//   goalLine          左上角此刻显示的那一句，目标或者下一块往哪里送
//   words             街上此刻显示片刻的文字
//   poses             两个人的姿势
//   panesGiven        街让出的玻璃
function describeRound() {
  const play = window.game.scene.getScene('play');
  const { arrow, frames } = play.street.waySigns;
  const readArrowPlace = () => {
    const box = arrow.getBounds();
    const touches = ({ left, right, top, bottom }) => left < box.right && right > box.left && top < box.bottom && bottom > box.top;
    const isStanding = ({ type, texture, visible }) => visible && (type === 'Text' || (type === 'Image' && /^(lane-sign|shop|van|arrow|player-.*-mark)/.test(texture.key)));
    const things = play.children.list.filter(isStanding).map((object) => ({ name: object.text ?? object.texture.key, bounds: object.getBounds() }));
    const lanes = play.state.lanes.map(({ left, right }, lane) => ({ name: `lane ${lane}`, bounds: { left, right, top: 0, bottom: window.game.canvas.height } }));
    return { x: arrow.x, covers: [...things, ...lanes].filter(({ bounds }) => touches(bounds)).map(({ name }) => name) };
  };
  return {
    arrowPlace: arrow.visible ? readArrowPlace() : null,
    goalLine: [play.goalText, play.nextPaneText].filter(({ visible }) => visible).map(({ text }) => text).join(' | '),
    lessonFrameShows: play.lessons.frame.visible,
    way: {
      arrow: arrow.visible ? (arrow.flipX ? -1 : 1) : null,
      goal: Object.keys(frames).find((side) => frames[side].visible) ?? null,
    },
    words: play.children.getAll('name', 'passing-words').map(({ text }) => text),
    poses: play.street.figures.map(({ texture }) => texture.key.split('-').slice(2).join('-')),
    panesGiven: play.panesGiven,
    round: play.state,
    introSecondsLeft: play.introSecondsLeft,
    tally: play.tally,
    lessons: play.lessons.texts.map((text) => (text.visible ? text.text : null)),
  };
}

// 标题画面上试搬的状态，形状与 round 相同
function describePractice() {
  return window.game.scene.getScene('title').practice;
}

// 正在进行的一局画着的对象，全部是 Phaser 的对象，只在页面里使用：
//   players   两个人的图形，按玩家编号排列
//   marks     此刻显示在人头顶的警告标记，每一项是 { object, player }
//   pane, arms  画着玻璃与两个人的力气的 Graphics
//   things    场地上其余的图形：车、箭头、裂纹、车道的牌子、指路的箭头、商店与货车、关着的车道的路障与围栏、卡车道地上的画、谁拉谁的箭头
//   ground    地面的矩形，打碎与送到的时候它换颜色
//   signalShapes  地面上此刻显示的信号图形，每一项是一个 Graphics
//   passing   显示片刻的文字与爆发图形，它们在街的上面、HUD 的下面
function listStreet() {
  const play = window.game.scene.getScene('play');
  const { figures, marks, paneGraphics, armsGraphics } = play.street;
  const shown = play.children.list.filter(({ visible }) => visible);
  const passing = shown.filter(({ type, depth }) => (type === 'Text' || type === 'Image') && depth > marks[0].depth && depth < play.timeText.depth);
  const thingTextures = ['vehicle-', 'arrow', 'crack', 'shop', 'van', 'lane-sign', 'way-arrow', 'lane-barrier', 'lane-fence', 'lane-edge-tight', 'glass-', 'pull-arrow'];
  const onGround = shown.filter(({ depth }) => depth === 0);
  return {
    ground: onGround.find(({ type }) => type === 'Rectangle'),
    signalShapes: onGround.filter(({ type }) => type === 'Graphics'),
    players: figures,
    marks: marks.map((object, player) => ({ object, player })).filter(({ object }) => object.visible),
    pane: paneGraphics,
    arms: armsGraphics,
    things: shown.filter(({ type, texture }) => type === 'Image' && thingTextures.some((name) => texture.key.startsWith(name))),
    passing,
  };
}

const PAGE_FUNCTIONS = [describeRound, describePractice, listStreet];

// 在 page.goto 之前调用
export const installGameReader = (page) => page.addInitScript(PAGE_FUNCTIONS.map((pageFunction) => `window.${pageFunction.name} = ${pageFunction};`).join('\n'));

// 最近的一局，形状见 describeRound。target 可以是 page，也可以是 page 里包含游戏的 frame
export const readRound = (target) => target.evaluate(() => window.describeRound());

export const readPractice = (target) => target.evaluate(() => window.describePractice());

// 结算画面收到的 result，形状见 src/scenes/play-scene.js 的 createResult
export const readResult = (target) => target.evaluate(() => window.game.scene.getScene('over').result);
