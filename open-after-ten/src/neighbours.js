// 来店里的邻居。这里只有稳定的标识，名字与台词在 locales.js 里。

// 两种果子：屋顶上长的 wild，与 Tollbright 卖的 sealed
export const WAYS = ['wild', 'sealed'];

// 邻居身上的机器部分，它们的光会用完
export const PARTS = ['hand', 'leg', 'eye'];

// 没有名字的邻居使用的身体，数值是 art.js 里身体图形的编号
export const STRANGER_BODIES = [0, 1, 2, 3];

// 有名字的邻居：身体图形、机器部分与要买的果子
export const NAMED_NEIGHBOURS = {
  baker: { person: 'baker', part: 'hand', way: 'sealed' },
};

const pick = (list, random) => list[Math.floor(random() * list.length)];

// random 返回 0 到 1 之间的数
export const pickStranger = (random) => ({
  person: `stranger-${pick(STRANGER_BODIES, random)}`,
  part: pick(PARTS, random),
  way: pick(WAYS, random),
});
