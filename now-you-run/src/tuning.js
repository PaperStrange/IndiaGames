// 全部可调数值。规则与 scene 只读取这里的值。
// 长度单位是 world 像素（world 为 1280×720），时间单位是秒，速度是每秒的 world 像素。
export const TUNING = {
  view: { width: 1280, height: 720 },
  // 时钟的长度。一局开始的时候名字先显示 introSeconds，所以一局从头到尾不超过 60 秒
  roundSeconds: 57,
  // 名字显示的时间：时钟与两个玩家都静止
  introSeconds: 2,
  field: { left: 60, right: 1220, top: 190, bottom: 610 },
  player: {
    starts: [{ x: 200, y: 460 }, { x: 1080, y: 460 }],
    speed: 330,
    // 正在追的玩家稍微快一点
    huntSpeed: 350,
    // 每种动物追的时候与被追的时候在 huntSpeed 与 speed 上增加的速度。
    // 它们与 pads 的位置一起让三种动物同样难抓，数值来自 tests/animals.mjs
    huntChange: { mouse: -5, cat: 10, elephant: -10 },
    fleeChange: { mouse: -20, cat: 0, elephant: -10 },
    // 从静止到全速大约 0.1 秒
    acceleration: 3300,
  },
  pounce: { speed: 906, seconds: 0.16, cooldownSeconds: 1.6 },
  catch: {
    distance: 60,
    score: 3,
    // 抓到之后两个玩家先在原地静止，再回到自己的一侧静止
    stillSeconds: 0.5,
    homeSeconds: 0.7,
  },
  // 左右两边完全对称，所以坐在哪一侧都公平
  pads: [
    { animal: 'cat', x: 310, y: 560 },
    { animal: 'cat', x: 970, y: 560 },
    { animal: 'elephant', x: 640, y: 250 },
    { animal: 'mouse', x: 640, y: 500 },
  ],
  pad: { radius: 46 },
  cheese: { count: 4, eatDistance: 44, score: 1, returnSeconds: 3.5, padDistance: 110, playerDistance: 150 },
  // tapMilliseconds 与 stickDeadZone 由 session log 使用
  // pressRestSeconds：结算画面上，与前一次按下至少相隔这么久的一次按下才开始下一局
  input: { tapMilliseconds: 250, stickDeadZone: 0.25, resultHoldSeconds: 2, pressRestSeconds: 0.5 },
};

// 有名字的局。nameKey 与 lineKey 是 locales.js 里的 key，lineKey 是 null 的时候名字的下面是三种动物的一行图。
// changes 是它改变的数值，形状与 TUNING 的一部分相同
export const ROUNDS = {
  plain: { nameKey: 'roundPlain', lineKey: null, changes: {} },
  cheeseParty: { nameKey: 'roundCheeseParty', lineKey: 'roundCheesePartyLine', changes: { cheese: { count: 5, returnSeconds: 3 } } },
};
// 第一局、第二局、第三局……用哪一个，走完之后从头开始
export const ROUND_ORDER = ['plain', 'plain', 'cheeseParty'];

// 客人在场的时候可以换上的三个数值，每一个都用 tests/balance.mjs 检查过。URL 开关 ?change=<名称> 换上其中一个
export const SECOND_VERSIONS = {
  'tired-paws': { pounce: { cooldownSeconds: 2.2 } },
  'slow-hunter': { player: { huntSpeed: 340 } },
  'cheese-heap': { cheese: { count: 6, returnSeconds: 6 } },
};

function applyChanges(tuning, changes) {
  const parts = Object.entries(changes).map(([part, values]) => [part, { ...tuning[part], ...values }]);
  return { ...tuning, ...Object.fromEntries(parts) };
}

// 第 roundNumber 局的名称，从 1 开始数
export const roundNameOf = (roundNumber) => ROUND_ORDER[(roundNumber - 1) % ROUND_ORDER.length];

// roundName 是 ROUNDS 的一项，versionId 是 SECOND_VERSIONS 的一项或 null。局自己的改变写在后面，所以它最后生效
export function tuneRound(roundName, versionId = null) {
  const versionChanges = versionId === null ? {} : SECOND_VERSIONS[versionId];
  if (versionChanges === undefined) throw new Error(`Unknown change "${versionId}", expected one of ${Object.keys(SECOND_VERSIONS).join(', ')}`);
  return applyChanges(applyChanges(TUNING, versionChanges), ROUNDS[roundName].changes);
}
