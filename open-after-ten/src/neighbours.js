// 来店里的邻居。这里只有稳定的标识，名字与台词在 locales.js 里。

// 两种果子：屋顶上长的 wild，与 Tollbright 卖的 sealed
export const WAYS = ['wild', 'sealed'];

// 邻居身上的机器部分，它们的光会用完。lamp 是 Mirrin 手里提着的灯，chest 是 Osric 胸口的灯
export const PARTS = ['hand', 'leg', 'eye', 'lamp', 'chest'];
const STRANGER_PARTS = ['hand', 'leg', 'eye'];

// 没有名字的邻居
export const STRANGERS = ['stranger-0', 'stranger-1', 'stranger-2', 'stranger-3'];

// 有名字的邻居：机器部分，与名字在 locales.js 里的 key
export const NAMED_NEIGHBOURS = {
  baker: { part: 'hand', nameKey: 'nameBaker' },
  lamplighter: { part: 'chest', nameKey: 'nameLamplighter' },
  reseller: { part: 'lamp', nameKey: 'nameReseller', way: 'wild', lineKey: 'regularReseller' },
  poster: { part: 'eye', nameKey: 'namePoster', way: 'sealed', lineKey: 'regularPoster' },
};

// 每天晚上都来的人：某个时刻之后，第一个想要 wild 的是 Mirrin，第一个想要 sealed 的是 Lorcan
export const REGULARS = { wild: 'reseller', sealed: 'poster' };

const pick = (list, random) => list[Math.floor(random() * list.length)];

// random 返回 0 到 1 之间的数
export const pickStranger = (random) => ({ person: pick(STRANGERS, random), part: pick(STRANGER_PARTS, random) });
