// 一刀切过果子的声音由四个部分组成：刀经过空气，果皮裂开，果汁流出，刀碰到案板。
// 这里算出每一刀的数值，src/sounds.js 用 Tone.js 播放它们。这个文件不依赖 Tone.js，可以在 Node 里测试。
//
// 每一刀都有一点不同：同一种果子从不连续出现两次，音高也在移动。
// wild 比 sealed 高；sealed 的第二刀与第三刀各升高一个半音，耳朵能够数出切了几刀。

// 单位：Hertz 是频率，Seconds 是时间，skinBursts 是果皮裂开的次数
export const FRUITS = [
  { id: 'crisp', airTopHertz: 6200, skinBursts: 3, skinGapSeconds: 0.011, juiceHertz: 1500, juiceSeconds: 0.07, boardHertz: 200 },
  { id: 'ripe', airTopHertz: 5200, skinBursts: 1, skinGapSeconds: 0.012, juiceHertz: 1050, juiceSeconds: 0.13, boardHertz: 165 },
  { id: 'seedy', airTopHertz: 5800, skinBursts: 4, skinGapSeconds: 0.009, juiceHertz: 1250, juiceSeconds: 0.09, boardHertz: 185 },
  { id: 'thin', airTopHertz: 6600, skinBursts: 2, skinGapSeconds: 0.014, juiceHertz: 1800, juiceSeconds: 0.05, boardHertz: 225 },
];

export const AIR = { bottomHertz: 2600, seconds: 0.05 };
export const SKIN = { lowestHertz: 3800, burstSeconds: 0.006 };
// 噪声从安静到最响的时间
export const ATTACK_SECONDS = 0.003;
// 果汁的频率在流出的时候降到开始时的这个比例
export const JUICE_END_SHARE = 0.42;

const WAY_SEMITONES = { wild: 3, sealed: -3 };
const LARGEST_SHIFT_SEMITONES = 1.5;

export const semitonesToRatio = (semitones) => 2 ** (semitones / 12);

// 返回一个函数 plan({ way, cutNumber })，它给出下一刀的数值。random 返回 0 到 1 之间的数，只属于声音：
// 邻居来的顺序使用另一个随机序列，所以声音打开或者关上，来的都是同样的人
export function createCutPlanner(random) {
  let lastFruit = null;
  let pieceShift = 0;
  return ({ way, cutNumber }) => {
    const candidates = FRUITS.filter((fruit) => fruit !== lastFruit);
    const fruit = candidates[Math.floor(random() * candidates.length)];
    lastFruit = fruit;
    // 一件果子的移动在第一刀选定，后面的几刀从它开始一个半音一个半音地升高
    if (cutNumber === 1) pieceShift = (random() * 2 - 1) * LARGEST_SHIFT_SEMITONES;
    const semitones = WAY_SEMITONES[way] + pieceShift + (cutNumber - 1);
    const ratio = semitonesToRatio(semitones);
    return {
      fruit: fruit.id,
      semitones,
      airTopHertz: fruit.airTopHertz * ratio,
      skinStartSeconds: 0.022,
      skinBursts: fruit.skinBursts,
      skinGapSeconds: fruit.skinGapSeconds,
      juiceStartSeconds: 0.034,
      juiceHertz: fruit.juiceHertz * ratio,
      juiceSeconds: fruit.juiceSeconds,
      boardStartSeconds: 0.085,
      boardHertz: fruit.boardHertz * ratio,
    };
  };
}
