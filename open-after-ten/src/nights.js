// 一个星期的七夜，以及每一夜的规则。纯函数，不依赖 Phaser。
//
// NIGHTS 的每一项：
//   id         稳定的标识
//   news       早上的两行消息，值是 locales.js 里的 key。第一夜没有消息
//   better     不看店里的东西时更好的招牌，null 表示两块差不多
//   change     (rules) => void，改变这一夜的规则
export const NIGHTS = [
  { id: 'opening', news: [], better: null, change() {} },
  {
    id: 'meter-week',
    news: ['newsMeterMoney', 'newsMeterOther'],
    better: 'sealed',
    change(rules) {
      rules.ways.sealed.cost -= 2;
      rules.meter.dots = 3;
    },
  },
  {
    id: 'weak-power',
    news: ['newsWeakMoney', 'newsWeakOther'],
    better: 'wild',
    change(rules) {
      rules.ways.wild.pay += 3;
      rules.knife.passSeconds = 2;
      rules.meter.dots = 2;
      rules.meter.fineCoins = 0;
      rules.maker.wildSeconds *= 2;
      rules.maker.sealedSeconds *= 2;
    },
  },
  {
    id: 'inspection',
    news: ['newsInspectionMoney', 'newsInspectionOther'],
    better: 'sealed',
    change(rules) {
      rules.ways.wild.pay += 1;
      rules.meter.dots = 1;
    },
  },
  {
    id: 'pay-day',
    news: ['newsPayMoney', 'newsPayOther'],
    better: 'sealed',
    change(rules) {
      rules.ways.sealed.pay += 6;
      rules.meter.dots = 8;
    },
  },
  {
    id: 'rain',
    news: ['newsRainMoney', 'newsRainOther'],
    better: 'wild',
    change(rules) {
      rules.ways.sealed.pay += 1;
      rules.ways.sealed.arrivalSeconds *= 4;
      rules.meter.dots = 4;
    },
  },
  {
    id: 'lights-out',
    news: ['newsLightsMoney', 'newsLightsOther'],
    better: null,
    change(rules) {
      rules.ways.wild.pay += 2;
      rules.meter.dots = 2;
      rules.meter.fineCoins = 25;
    },
  },
];

const WEEK_ORDER = NIGHTS.map(({ id }) => id);
// 第二个星期开始，这几夜的次序会改变
const SHUFFLED_FROM = 2;
const SHUFFLED_TO = 6;

export const nightById = (id) => NIGHTS.find((night) => night.id === id);

// 更好的招牌每一夜都改变的次序不使用：那样“每夜换一次”就是最好的办法
const changesEveryNight = (order) => {
  const better = order.map((id) => nightById(id).better).filter((way) => way !== null);
  return better.every((way, index) => index === 0 || way !== better[index - 1]);
};

function shuffle(list, random) {
  const shuffled = [...list];
  for (let last = shuffled.length - 1; last > 0; last -= 1) {
    const chosen = Math.floor(random() * (last + 1));
    [shuffled[last], shuffled[chosen]] = [shuffled[chosen], shuffled[last]];
  }
  return shuffled;
}

// 第 weekNumber 个星期（从 1 开始）的七夜的 id
export function nightOrder(weekNumber, random) {
  if (weekNumber === 1) return WEEK_ORDER;
  let order;
  do {
    order = [...WEEK_ORDER.slice(0, SHUFFLED_FROM), ...shuffle(WEEK_ORDER.slice(SHUFFLED_FROM, SHUFFLED_TO), random), ...WEEK_ORDER.slice(SHUFFLED_TO)];
  } while (changesEveryNight(order));
  return order;
}

// 一夜的全部规则，rules.js 的函数只读取它。形状是 TUNING 的一部分，再加上招牌、工具与故事留下的东西。
//   nightId, sign, tools: [id], gifts: [id]，visits 见 src/stories.js 的 visitsOfNight
export function createNightRules(tuning, { nightId, sign, tools = [], gifts = [], visits = [] }) {
  const rules = {
    nightId,
    sign,
    tools,
    gifts,
    visits,
    seconds: tuning.roundSeconds,
    knife: { ...tuning.knife },
    ways: { wild: { ...tuning.ways.wild }, sealed: { ...tuning.ways.sealed } },
    light: tuning.light,
    arrival: tuning.arrival,
    meter: { ...tuning.meter },
    maker: { ...tuning.tools.maker },
    shelfPlaces: tuning.shelf.places,
    visitTimes: tuning.visits,
    boxPieces: 0,
    handPieces: 0,
    bellSeconds: 0,
  };
  nightById(nightId).change(rules);
  if (tools.includes('second-blade')) rules.ways.sealed.cuts = tuning.tools['second-blade'].sealedCuts;
  if (gifts.includes('roof-box') && sign === 'wild') rules.boxPieces = tuning.gifts['roof-box'].pieces;
  if (gifts.includes('cutting-hand') && sign === 'sealed') rules.handPieces = tuning.gifts['cutting-hand'].pieces;
  if (gifts.includes('warning-bell')) rules.bellSeconds = tuning.gifts['warning-bell'].secondsBefore;
  if (gifts.includes('rival-stall')) {
    rules.ways.wild.pay += tuning.gifts['rival-stall'].wildPay;
    rules.ways.sealed.pay += tuning.gifts['rival-stall'].sealedPay;
  }
  return rules;
}
