// 全部可调数值。规则与 scene 只读取这里的值。
// 长度单位是 world 像素（world 为 1280×720），时间单位是秒，速度是每秒的 world 像素。
export const TUNING = {
  view: { width: 1280, height: 720 },
  // 名字与两个玩家的目标显示的时间：时钟与两个玩家都静止。它与时钟一起不超过 60 秒
  introSeconds: 3,
  roundSeconds: 56,
  // 碎了这么多件，猫赢；时钟先走完，管家赢
  goalBroken: 12,
  // 架子上的 count 个位置，第一个在 left
  shelf: { left: 160, gap: 192, count: 6 },
  // reach 与 trayReach 是手边的范围：瓷器离猫或者管家不超过这么远
  cat: { startX: 160, speed: 360, reach: 60 },
  butler: { startX: 544, speed: 340, trayReach: 88 },
  // 推到 rockSeconds 时瓷器开始摇晃，推到 fallSeconds 时它掉下去
  push: { rockSeconds: 0.7, fallSeconds: 1.75 },
  // 没有人扶的时候，摇晃这么久之后自己掉下去
  rockingSeconds: 2.6,
  fallingSeconds: 0.8,
  putBackSeconds: 1.2,
  // 放开之后，已经推的与已经扶的时间每一秒减少这么多秒，所以短短地按几次也有作用
  slideBackRate: 0.25,
  // 接住的瓷器在托盘上停留的时间，之后回到架子上
  caughtSeconds: 1,
  restockSeconds: 4,
  // 最后 seconds 秒里碎掉的每一件算 breakValue 件
  rush: { seconds: 10, breakValue: 2 },
  // 下面有垫子的位置，从 0 开始数：掉在那里的瓷器不会碎
  cushionSlots: [],
  // tapMilliseconds 与 stickDeadZone 由 session log 使用
  // pressRestSeconds：结算画面上，与前一次按下至少相隔这么久的一次按下才开始下一局
  // promptReadSeconds：提示显示这么久之后，每一次按下都开始下一局
  input: { tapMilliseconds: 250, stickDeadZone: 0.25, resultHoldSeconds: 2, pressRestSeconds: 0.5, promptReadSeconds: 1.5 },
};

// 有名字的局。nameKey 与 lineKey 是 locales.js 里的 key，lineKey 说明这一局有什么不同；changes 是它改变的数值，形状与 TUNING 的一部分相同
export const ROUNDS = {
  plain: { nameKey: 'roundPlain', lineKey: null, changes: {} },
  cushions: { nameKey: 'roundCushions', lineKey: 'roundCushionsLine', changes: { cushionSlots: [5], goalBroken: 10, cat: { startX: 352 } } },
};
// 第一局、第二局、第三局……用哪一个，走完之后从头开始
export const ROUND_ORDER = ['plain', 'plain', 'cushions'];

// 客人在场的时候可以换上的三个数值，每一个都用 model/tables.mjs 检查过。URL 开关 ?change=<名称> 换上其中一个
export const SECOND_VERSIONS = {
  // 猫更容易赢
  goal11: { goalBroken: 11 },
  // 管家更容易赢
  goal13: { goalBroken: 13 },
  // 管家更常接住掉落的瓷器
  falling1: { fallingSeconds: 1 },
};

const isGroup = (value) => typeof value === 'object' && !Array.isArray(value);
export const applyChanges = (tuning, changes) => ({
  ...tuning,
  ...Object.fromEntries(Object.entries(changes).map(([part, value]) => [part, isGroup(value) ? { ...tuning[part], ...value } : value])),
});

// 第 roundNumber 局的名称，从 1 开始数
export const roundNameOf = (roundNumber) => ROUND_ORDER[(roundNumber - 1) % ROUND_ORDER.length];

// roundName 是 ROUNDS 的一项，versionId 是 SECOND_VERSIONS 的一项或 null。局自己的改变写在后面，所以它最后生效
export function tuneRound(roundName, versionId = null) {
  const versionChanges = versionId === null ? {} : SECOND_VERSIONS[versionId];
  if (versionChanges === undefined) throw new Error(`Unknown change "${versionId}", expected one of ${Object.keys(SECOND_VERSIONS).join(', ')}`);
  return applyChanges(applyChanges(TUNING, versionChanges), ROUNDS[roundName].changes);
}
