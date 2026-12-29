// 全部浏览器检查通过这个文件认识游戏：每个玩家的按键、texture、一局的样子、代替玩家操作的 bot。
// 名称的含义写在 tests/README-NAMES.md。
import { playRound } from '../model/play.js';
import { DUO_KEYS } from '../src/keys.js';
import { TUNING } from '../src/tuning.js';

// 每个 mode 里每个玩家的按键（KeyboardEvent.code），按玩家编号排列。act 是举起键
export const PLAYER_KEYS = { duo: DUO_KEYS.map(({ lift, ...steering }) => ({ ...steering, act: lift })) };

// 街名显示的时间、一局的时钟，再加上结束时的停顿：这么多秒的游戏时间里一定出现结算画面
export const LONGEST_ROUND_SECONDS = TUNING.intro.seconds + TUNING.roundSeconds + 2;

// 一局能够结束的全部原因，也是结算画面的标题在 locales.js 里的 key
export const END_REASONS = ['beatStreet', 'streetWins'];

// 两个 bot 在 Node 里用 src/rules.js 玩完一局，返回这一局的按键与最后的状态。
// changes 的每一项是 { fromStep, codes }：从第 fromStep 步起按住的键正好是 codes（Set）
export function scriptRound({ roundName = 'plainStreet', seed, secondVersion = [], plan = 'under', people = 'practised' }) {
  const changes = [];
  let stepCount = 0;
  let heldCodes = new Set();
  const { round, report } = playRound({
    roundName,
    plan,
    people,
    seed,
    roundNumber: 0,
    secondVersion,
    watch(before, after, events, inputs) {
      const codes = new Set(inputs.flatMap(({ x, y, lift }, index) => codesFor(PLAYER_KEYS.duo[index], x, y, lift)));
      if (stepCount === 0 || codes.symmetricDifference(heldCodes).size > 0) changes.push({ fromStep: stepCount, codes });
      heldCodes = codes;
      stepCount += 1;
    },
  });
  return { changes, stepCount, round, report };
}

function codesFor(keys, x, y, lift) {
  const codes = [];
  if (x !== 0) codes.push(x > 0 ? keys.right : keys.left);
  if (y !== 0) codes.push(y > 0 ? keys.down : keys.up);
  if (lift) codes.push(keys.act);
  return codes;
}

// describeRound() 在页面里执行，返回正在进行的一局：
//   round             rules.js 的一局的状态，形状见 createRoundState
//   introSecondsLeft  街名还要显示多久，大于 0 时 round 静止
//   tally             见 src/tally.js
//   lessons           每个玩家看到的教学文字，没有显示时是 null
function describeRound() {
  const play = window.game.scene.getScene('play');
  return {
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

const PAGE_FUNCTIONS = [describeRound, describePractice];

// 在 page.goto 之前调用
export const installGameReader = (page) => page.addInitScript(PAGE_FUNCTIONS.map((pageFunction) => `window.${pageFunction.name} = ${pageFunction};`).join('\n'));

// 最近的一局，形状见 describeRound。target 可以是 page，也可以是 page 里包含游戏的 frame
export const readRound = (target) => target.evaluate(() => window.describeRound());

export const readPractice = (target) => target.evaluate(() => window.describePractice());

// 结算画面收到的 result，形状见 src/scenes/play-scene.js 的 createResult
export const readResult = (target) => target.evaluate(() => window.game.scene.getScene('over').result);
