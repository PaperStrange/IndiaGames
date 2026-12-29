// pounce 的声音计划：爪子在木地板上的一串 click。纯函数，不依赖 Tone.js，由 sounds.js 播放，tests/claws.test.mjs 检查。
//
// 计划是 { variation, grains }。variation 是这一种变化的名称；grains 是一个接一个的小声音，按开始时间排列：
//   layer     'claw' 是带泛音的 click，'tick' 是爪尖碰到木头的噪声，'knock' 是大象的低沉一击
//   start     开始时间，从按键算起，单位是秒
//   pitch     MIDI 音高，只有 'claw' 有，是玩家 2 的音高；玩家 1 低一个八度（见 sounds.js）
//   velocity  从 0 到 1
//   seconds   音的长度

export const CLICK_DETUNE_SEMITONES = 0.3;
export const CLAW_SECONDS = 0.06;
export const TICK_SECONDS = 0.004;
export const KNOCK_SECONDS = 0.07;

const SOFTEST_VELOCITY = 0.75;

// 每种动物的 runs 是四种音高次序（MIDI）：mouse 从 E7 往上 5 个 click，cat 从 E6 往上 3 个，elephant 从 E4 起的 4 对音高。
// gapSeconds 是相邻两个 click 之间时间的最小值与最大值
export const CLAWS = {
  mouse: {
    gapSeconds: [0.03, 0.042],
    runs: [
      [100, 102, 104, 107, 109],
      [102, 100, 107, 104, 109],
      [104, 107, 102, 109, 100],
      [100, 107, 104, 109, 102],
    ],
  },
  cat: {
    gapSeconds: [0.042, 0.058],
    runs: [
      [88, 91, 95],
      [91, 88, 95],
      [88, 95, 91],
      [95, 91, 88],
    ],
  },
  elephant: {
    gapSeconds: [0.09, 0.11],
    knock: true,
    runs: [
      [64, 67],
      [67, 64],
      [66, 71],
      [69, 66],
    ],
  },
};

const between = ([lowest, highest], random) => lowest + random() * (highest - lowest);

// animal 是 CLAWS 的一项；previousVariation 是同一个玩家上一次的 variation 或 null，这一次一定不同；random 返回 [0, 1) 的数
export function planPounce(animal, previousVariation, random) {
  const { runs, gapSeconds, knock = false } = CLAWS[animal];
  const choices = runs.map((run, index) => ({ variation: `${animal}-${index + 1}`, run })).filter(({ variation }) => variation !== previousVariation);
  const { variation, run } = choices[Math.floor(random() * choices.length)];

  const grains = [];
  let start = 0;
  for (const [index, note] of run.entries()) {
    if (index > 0) start += between(gapSeconds, random);
    const velocity = between([SOFTEST_VELOCITY, 1], random);
    const pitch = note + between([-CLICK_DETUNE_SEMITONES, CLICK_DETUNE_SEMITONES], random);
    grains.push({ layer: 'claw', start, pitch, velocity, seconds: CLAW_SECONDS });
    grains.push({ layer: 'tick', start, velocity, seconds: TICK_SECONDS });
    if (knock) grains.push({ layer: 'knock', start, velocity, seconds: KNOCK_SECONDS });
  }
  return { variation, grains };
}
