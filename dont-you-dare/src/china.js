// 瓷器的声音计划。纯函数，不依赖 Tone.js，由 sounds.js 播放，tests/china.test.mjs 检查。
//
// 计划是 { variation, grains }。variation 是这一种变化的名称；grains 是按开始时间排列的小声音：
//   layer     'clink' 瓷器相碰，'ring' 瓷器的长鸣，'scrape' 刮擦噪声，'crack' 碎裂噪声，
//             'shard' 碎片，'knock' 低沉一击，'whistle' 下滑的哨音
//   start     开始时间，从触发算起，单位是秒
//   pitch     MIDI 音高（噪声没有）
//   velocity  从 0 到 1
//   seconds   音的长度

// 每种瓷器自己的音高（MIDI）与长鸣时间
export const CHINA = {
  teapot: { pitch: 84, ringSeconds: 0.34 },
  vase: { pitch: 88, ringSeconds: 0.45 },
  cup: { pitch: 96, ringSeconds: 0.22 },
  plate: { pitch: 92, ringSeconds: 0.4 },
  jug: { pitch: 81, ringSeconds: 0.3 },
  bowl: { pitch: 77, ringSeconds: 0.38 },
};
export const KINDS = Object.keys(CHINA);

export const DETUNE_SEMITONES = 0.3;

const between = (lowest, highest, random) => lowest + random() * (highest - lowest);
const detune = (random) => between(-DETUNE_SEMITONES, DETUNE_SEMITONES, random);

// 从 patterns 里选一个与上一次不同的变化
function choose(kind, patterns, previousVariation, random) {
  const choices = patterns.map((pattern, index) => ({ variation: `${kind}-${index + 1}`, pattern })).filter(({ variation }) => variation !== previousVariation);
  return choices[Math.floor(random() * choices.length)];
}

// 爪子推瓷器：每一项是依次相碰的音高偏移
const PUSH_RUNS = [
  [0, 2, 4, 5],
  [2, 0, 5, 4],
  [0, 4, 2, 7],
  [4, 2, 0, 5],
];
const PUSH_FIRST_GAP_SECONDS = [0.09, 0.11];
// 每一个间隔是前一个的这个倍数，所以越靠近边缘越快
const PUSH_QUICKENING = 0.7;
const CLINK_SECONDS = 0.045;

export function planPush(kind, previousVariation, strength, random) {
  const { pitch } = CHINA[kind];
  const { variation, pattern } = choose(kind, PUSH_RUNS, previousVariation, random);
  const grains = [];
  let start = 0;
  let gap = between(...PUSH_FIRST_GAP_SECONDS, random);
  for (const offset of pattern.slice(0, strength + 1)) {
    grains.push({ layer: 'clink', start, pitch: pitch + offset + detune(random), velocity: between(0.75, 1, random), seconds: CLINK_SECONDS });
    start += gap;
    gap *= PUSH_QUICKENING;
  }
  const lastStart = grains.at(-1).start;
  grains.unshift({ layer: 'scrape', start: 0, velocity: between(0.5, 0.7, random), seconds: lastStart });
  return { variation, grains };
}

// 摇晃：长鸣在两个音高之间来回。每一项是 [两个音高的距离, 一次摆动的秒数]
const ROCK_SWINGS = [
  [1, 0.1],
  [2, 0.11],
  [1.5, 0.09],
];
const ROCK_SECONDS = 0.6;

export function planRock(kind, previousVariation, strength, random) {
  const { pitch } = CHINA[kind];
  const { variation, pattern } = choose(kind, ROCK_SWINGS, previousVariation, random);
  const [spread, swingSeconds] = pattern;
  const count = Math.floor(ROCK_SECONDS / swingSeconds);
  const grains = Array.from({ length: count }, (value, index) => ({
    layer: 'ring',
    start: index * swingSeconds,
    pitch: pitch - 5 + (index % 2) * spread + detune(random),
    velocity: (index % 2 === 0 ? 0.85 : 0.65) + 0.05 * strength * random(),
    seconds: swingSeconds,
  }));
  return { variation, grains };
}

// 坠落：哨音从高处滑到 pitch。每一项是哨音的秒数
const FALL_WHISTLES = [0.36, 0.41, 0.46];

export function planFall(kind, previousVariation, strength, random) {
  const { variation, pattern } = choose(kind, FALL_WHISTLES, previousVariation, random);
  const pitch = CHINA[kind].pitch - 19 + detune(random);
  return { variation, grains: [{ layer: 'whistle', start: 0, pitch, velocity: between(0.8, 1, random), seconds: pattern }] };
}

// 摔碎：每一项是碎片音高偏移的取值范围
const SMASH_SPREADS = [
  [-5, 12],
  [0, 17],
  [-9, 9],
];

export function planSmash(kind, previousVariation, strength, random) {
  const { pitch, ringSeconds } = CHINA[kind];
  const { variation, pattern } = choose(kind, SMASH_SPREADS, previousVariation, random);
  const loudness = 0.7 + 0.1 * strength;
  // strength 1 到 3：5 到 9 片
  const shardCount = 4 + strength + Math.floor(random() * 3);
  const shards = [];
  let start = 0.015;
  for (let index = 0; index < shardCount; index += 1) {
    shards.push({ layer: 'shard', start, pitch: pitch + between(...pattern, random), velocity: loudness * between(0.6, 1, random), seconds: between(0.03, ringSeconds / 2, random) });
    start += between(0.012, 0.055, random);
  }
  const grains = [
    { layer: 'crack', start: 0, velocity: loudness, seconds: 0.07 + 0.02 * strength },
    { layer: 'knock', start: 0, pitch: pitch - 48, velocity: loudness, seconds: 0.12 },
    ...shards,
  ];
  return { variation, grains };
}

// 托盘接住：一下软的撞击，然后向上的暖音。每一项是第二个音与第一个音的距离
const CATCH_RISES = [7, 9, 12];

export function planCatch(kind, previousVariation, strength, random) {
  const { pitch, ringSeconds } = CHINA[kind];
  const { variation, pattern } = choose(kind, CATCH_RISES, previousVariation, random);
  const root = pitch - 12 + detune(random) / 3;
  const velocity = 0.7 + 0.1 * strength;
  return {
    variation,
    grains: [
      { layer: 'knock', start: 0, pitch: pitch - 36, velocity: velocity * 0.7, seconds: 0.05 },
      { layer: 'ring', start: 0.03, pitch: root, velocity: velocity * 0.8, seconds: ringSeconds },
      { layer: 'ring', start: 0.13, pitch: root + pattern, velocity, seconds: ringSeconds + 0.1 },
    ],
  };
}

// 放回架子：两下小的相碰，然后一个安定的音。每一项是两下相碰的音高偏移
const PUT_BACK_TAPS = [
  [2, 0],
  [4, 0],
  [0, -2],
];

export function planPutBack(kind, previousVariation, strength, random) {
  const { pitch } = CHINA[kind];
  const { variation, pattern } = choose(kind, PUT_BACK_TAPS, previousVariation, random);
  const grains = pattern.map((offset, index) => ({ layer: 'clink', start: index * 0.075, pitch: pitch + offset + detune(random), velocity: between(0.6, 0.8, random), seconds: CLINK_SECONDS }));
  grains.push({ layer: 'ring', start: 0.16, pitch: pitch - 12 + detune(random) / 3, velocity: 0.45 + 0.05 * strength, seconds: 0.18 });
  return { variation, grains };
}
