// 一个星期的七天。一天只改变这里写出的数值，其余的来自 tuning.js。
// 每一处不同都画在画面上：墙的高矮、走过的街、墙上的 +、第八个缺口上的 +、屋顶上的 −、风。
//
//   id           稳定的标识，也是 locales.js 里 day-<id> 与 news-<id> 的一部分
//   wallHeight   'low' 矮墙倒得慢，'high' 高墙倒得快
//   walkSeconds  从一面墙走到下一面墙的时间
//   wallPay      每打倒一面墙另外得到的砖
//   fullPay      八块都凿松之后打倒的墙另外得到的砖
//   roofCost     砸坏一个屋顶要付的砖
//   gustPush     风给墙的最大加速度，度每秒每秒
//   keepsake     这一天的纪念物：它藏在第八块砖的后面
//   better       两种打法里更好的一种：'quick' 三块就打，'full' 凿满八块；差不多的时候是 null
export const DAYS = [
  { id: 'plain', wallHeight: 'low', walkSeconds: 1.5, wallPay: 0, fullPay: 0, roofCost: 8, gustPush: 0, keepsake: 'spoon', better: null },
  { id: 'long', wallHeight: 'low', walkSeconds: 4, wallPay: 0, fullPay: 8, roofCost: 8, gustPush: 0, keepsake: 'key', better: 'full' },
  { id: 'town', wallHeight: 'high', walkSeconds: 1.5, wallPay: 3, fullPay: 0, roofCost: 8, gustPush: 0, keepsake: 'medal', better: 'quick' },
  { id: 'builder', wallHeight: 'low', walkSeconds: 1.5, wallPay: 0, fullPay: 12,roofCost: 8, gustPush: 0, keepsake: 'boot', better: 'full' },
  { id: 'roofs', wallHeight: 'high', walkSeconds: 1.5, wallPay: 3, fullPay: 0, roofCost: 16, gustPush: 0, keepsake: 'bird', better: 'quick' },
  { id: 'wind', wallHeight: 'high', walkSeconds: 1.5, wallPay: 2, fullPay: 0, roofCost: 8, gustPush: 6, keepsake: 'kite', better: 'quick' },
  { id: 'tobit', wallHeight: 'high', walkSeconds: 1.5, wallPay: 0, fullPay: 20, roofCost: 8, gustPush: 0, keepsake: 'cup', better: 'full' },
];

export const KEEPSAKES = DAYS.map(({ keepsake }) => keepsake);

// dayNumber 从 1 开始
export const dayOf = (dayNumber) => DAYS[dayNumber - 1];
