// 全部可调数值。规则、机器人与表格只读取这里的值。
// 长度单位是 world 像素（world 为 1280×720），时间单位是秒，角度单位是弧度。
export const TUNING = {
  view: { width: 1280, height: 720 },
  roundSeconds: 60,
  // 一局需要的玻璃数是 targetPanes + extraPanes，有名字的局只改 targetPanes
  targetPanes: 3,
  extraPanes: 0,
  // 脚底可以站的范围。人物高 160，头顶上方留给招牌与时钟
  field: { left: 0, right: 1280, top: 240, bottom: 700 },
  // 三条车道从左到右，车道之间是安全岛。一条车道加一个安全岛正好等于玻璃的长度
  street: { bankWidth: 315, laneWidth: 130, islandWidth: 130, laneHeadings: [1, -1, 1] },
  worker: {
    radius: 22,
    walkSpeed: 270,
    liftedWalkFactor: 0.8,
    // 速度每秒向目标靠近的比率，数值越大，手感越轻
    response: 14,
    slideOutSpeed: 480,
  },
  pane: {
    length: 260,
    startY: 470,
    handoverSeconds: 0.5,
    smashSeconds: 2,
  },
  lift: {
    raiseSeconds: 0.2,
    clearHeight: 0.7,
    armSeconds: 4,
    armRecovery: 1.5,
    tiredSeconds: 1,
    // 举着的手臂的力气只剩这么久的时候，人的样子变了，文字说出他累了
    tiringSeconds: 1.4,
    slideSeconds: 0.6,
    // 玻璃歪了这么久，响起滑落之前的警告
    creakSeconds: 0.3,
    togetherSeconds: 0.25,
    maxStrength: 3,
  },
  vehicles: {
    car: { width: 88, length: 140, speed: 300, fitsUnder: true },
    truck: { width: 100, length: 240, speed: 260, fitsUnder: false },
  },
  // gapSeconds 是前车车尾与后车车头之间的时间；longGapShare 是换用 longGapSeconds 的比例
  traffic: {
    car: { gapSeconds: [1.5, 2], longGapSeconds: [2.1, 2.5], longGapShare: 0.15 },
    truck: { gapSeconds: [2.2, 3], longGapSeconds: [3, 3.4], longGapShare: 0.2 },
    entryDistance: 250,
    queueDistance: 24,
    // 开局时第一条车道是空的，它的第一辆车在这个时刻开到玻璃所在的 pane.startY
    firstAtGlassSeconds: 4,
  },
  // 一次坐下来的第一局，第一条车道先关着，两个人试着互相拉动，见 rules.js 的 advanceClosedLane。
  //   fieldRight      围栏所在的 x，场地到这里为止
  //   pullDistances   每个玩家把搭档拉动这么远（world 像素），他的一次就完成。玩家 1 背后的地方小，所以他的距离短
  //   longestSeconds  过了这么久车道自己打开
  //   tugRate         两个人对拉而谁也没有移动的时候，上面的时间快这么多倍
  //   openingSeconds  车道打开之后围栏还留着这么久，玻璃也还不会滑落，按着键的人因此有时间停下
  closedLane: { fieldRight: 575, pullDistances: [40, 60], longestSeconds: 20, tugRate: 4, openingSeconds: 1.5 },
  // 时钟开始之前，街名与它的一句说明显示这么久
  intro: { seconds: 2 },
  input: { tapMilliseconds: 250, stickDeadZone: 0.25, resultHoldSeconds: 2 },
};

// 连续输了 lossesInRow 局之后，街让出 panesGiven 块玻璃，直到两个人赢一局
export const HELP = { lossesInRow: 2, panesGiven: 1 };

// 一局里的提示，单位是秒：
//   noWaySeconds   玻璃这么久没有朝目标前进 wayDistance（world 像素），箭头再次出现
//   standSeconds   两个人这么久没有动，当前的教学开始闪动
//   smashesToRecall 一局里同一种错误第几次打碎玻璃时，已经学会的教学再次出现
export const HINTS = { noWaySeconds: 4, wayDistance: 40, standSeconds: 5, smashesToRecall: 2 };

// 标题画面上试着搬的一块玻璃：没有车，场地留出两侧的文字，歪着举也不会滑落
export const PRACTICE_CHANGES = {
  field: { left: 330, right: 950, top: 310, bottom: 620 },
  lift: { slideSeconds: Infinity, creakSeconds: Infinity },
};

// 有名字的局。laneKinds 从左到右；其他键覆盖 TUNING 里同名的组
export const ROUNDS = {
  plainStreet: { laneKinds: ['car', 'car', 'car'] },
  rushHour: { laneKinds: ['car', 'car', 'car'], traffic: { car: { gapSeconds: [1.4, 1.8], longGapSeconds: [2, 2.6], longGapShare: 0.15 } } },
  truckStreet: {
    laneKinds: ['truck', 'car', 'truck'],
    targetPanes: 2,
    intro: { seconds: 3 },
    vehicles: { truck: { speed: 450 } },
    // 小汽车之间放得下一块竖着的玻璃，所以转一次就可以走过三条车道；卡车之间放不下平着的玻璃
    traffic: { car: { gapSeconds: [2.1, 2.4], longGapShare: 0 }, truck: { gapSeconds: [1.9, 2.1], longGapShare: 0 } },
  },
};

export const ROUND_ORDER = ['plainStreet', 'rushHour', 'truckStreet'];

// 客人在场时可以在两局之间改动的数值。roundNames 是改动生效的局，在其他局里保持原来的数值
export const SECOND_VERSION = [
  { name: 'onePaneMore', roundNames: ['plainStreet', 'rushHour', 'truckStreet'], changes: { extraPanes: 1 } },
  { name: 'heavierGlass', roundNames: ['plainStreet', 'rushHour', 'truckStreet'], changes: { worker: { response: 9 } } },
  { name: 'quickShoes', roundNames: ['plainStreet', 'rushHour'], changes: { worker: { walkSpeed: 310 } } },
];

export function mergeValues(base, changes) {
  const merged = { ...base };
  for (const [key, value] of Object.entries(changes)) {
    const isGroup = value !== null && typeof value === 'object' && !Array.isArray(value);
    merged[key] = isGroup ? mergeValues(base[key], value) : value;
  }
  return merged;
}

// 一局实际使用的数值。secondVersion 是 SECOND_VERSION 里的名字的数组，没有改动时传入 []
export function tuningForRound(roundName, secondVersion) {
  const roundChanges = ROUNDS[roundName];
  if (roundChanges === undefined) throw new Error(`Unknown round "${roundName}"`);
  let tuning = mergeValues(TUNING, roundChanges);
  for (const name of secondVersion) {
    const entry = SECOND_VERSION.find((candidate) => candidate.name === name);
    if (entry === undefined) throw new Error(`Unknown second version "${name}"`);
    if (entry.roundNames.includes(roundName)) tuning = mergeValues(tuning, entry.changes);
  }
  return tuning;
}
