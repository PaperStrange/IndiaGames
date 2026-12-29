// 会唱歌的玻璃：每个声音先在这里变成一张 grain 列表，src/sounds.js 再用 Tone.js 演奏。
// 这里只做计算，random 由参数传入，单元测试因此能读到每一个数值。
//   grain = { layer, start, pitch, loudness, length }
//   start 与 length 是秒，pitch 是 Hz（噪声层是 filter 的频率），loudness 是 0 到 1 的 velocity

export const MAIN_ACTION = 'lift';
// 回应手的 layer（tick 与第一下敲击）的起音时间
export const RISE_SECONDS = 0.002;

// 自由金属棒的前三个分音，越高的分音越轻、消失越快。length 是玻璃的余音
const PARTIALS = [
  { layer: 'ring1', ratio: 1, loudness: 1, length: 0.35 },
  { layer: 'ring2', ratio: 2.76, loudness: 0.45, length: 0.18 },
  { layer: 'ring3', ratio: 5.4, loudness: 0.2, length: 0.08 },
];

// 玩家 2 的音，strength 1 到 3 依次是 C6、E6、G6；玩家 1 低一个八度。两人同时举起时正好是一对八度
const BASE_HERTZ = [1046.5, 1318.5, 1568];
const PLAYER_RATIOS = [0.5, 1];
const STRIKE_COUNTS = [2, 3, 3];
const STRENGTH_LOUDNESS = [0.76, 0.87, 1];

// 五阵风：后面几下敲击相对第一下的半音数。相邻两次一定换一阵风，所以第二下至少差两个半音
export const GUSTS = {
  echo: [0, 0],
  climb: [2, 4],
  skip: [7, 4],
  dip: [-5, 0],
  chime: [12, 7],
};

// 迟到的第二个音低一个半音
const LATE_SEMITONES = -1;
const DETUNE_SEMITONES = 0.2;
const TICK_HERTZ = [2800, 5200];

const between = (random, low, high) => low + (high - low) * random();
const pickOne = (random, list) => list[Math.floor(random() * list.length)];
const shifted = (hertz, semitones) => hertz * 2 ** (semitones / 12);
const grain = (layer, start, pitch, loudness, length) => ({ layer, start, pitch, loudness, length });

// 一下敲击：三个分音同时开始
const strike = (start, hertz, loudness) =>
  PARTIALS.map((partial) => grain(partial.layer, start, hertz * partial.ratio, loudness * partial.loudness, partial.length));

export function planLift({ player, strength, together, late }, previousVariation, random) {
  const variation = pickOne(
    random,
    Object.keys(GUSTS).filter((name) => name !== previousVariation),
  );
  const loudness = STRENGTH_LOUDNESS[strength - 1];
  // 第一下保持准确，两端的音才能成为干净的一对；后面几下每次偏一点
  const base = BASE_HERTZ[strength - 1];
  const hertz = shifted(base * PLAYER_RATIOS[player], late ? LATE_SEMITONES : 0);

  const grains = [
    grain('tick', 0, TICK_HERTZ[player] * between(random, 0.9, 1.1), loudness * between(random, 0.8, 1), 0.004),
    ...strike(0, hertz, loudness * between(random, 0.93, 1)),
  ];
  let start = 0;
  for (const semitones of GUSTS[variation].slice(0, STRIKE_COUNTS[strength - 1] - 1)) {
    start += between(random, 0.07, 0.095);
    const detune = between(random, -DETUNE_SEMITONES, DETUNE_SEMITONES);
    grains.push(...strike(start, shifted(hertz, semitones + detune), loudness * between(random, 0.34, 0.5)));
  }
  // 及时的第二端让伙伴的音同时再响一次
  if (together) grains.push(...strike(0, base * PLAYER_RATIOS[1 - player], loudness * 0.7));
  return { variation, grains };
}

// 玻璃碎开：一声大的噪声，再落下许多碎片
const SHARD_COUNT = 14;
function glassBreak(start, random) {
  const grains = [grain('shatter', start, between(random, 2600, 3400), 1, between(random, 0.3, 0.4))];
  for (let count = 0; count < SHARD_COUNT; count += 1) {
    grains.push(
      grain('shard', start + 0.01 + count * 0.028 + between(random, 0, 0.02), between(random, 2000, 6500), between(random, 0.35, 0.9) * (1 - count / 20), between(random, 0.05, 0.16)),
    );
  }
  return grains;
}

// 四种原因各有不同的第一声噪声，glassStart 是玻璃碎开的时间
export const SMASH_FIRST_NOISES = {
  // 人被撞到：低沉的一撞
  worker: { glassStart: 0.07, plan: (random) => [grain('thud', 0, between(random, 70, 90), 1, 0.2), grain('smack', 0, between(random, 500, 700), 0.8, 0.07)] },
  // 玻璃太低：几下连续的挤压声
  low: {
    glassStart: 0.09,
    plan: (random) => [0, 0.03, 0.055].map((start) => grain('crunch', start, between(random, 900, 1700), between(random, 0.7, 1), 0.03)),
  },
  // 车太高：金属的撞击
  tall: {
    glassStart: 0.1,
    plan: (random) => {
      const hertz = between(random, 190, 230);
      return [1, 1.48, 2.13].map((ratio) => grain('clang', 0, hertz * ratio, 0.9, 0.25));
    },
  },
  // 玻璃滑落：先有一段摩擦声
  slide: { glassStart: 0.24, plan: (random) => [grain('scrape', 0, between(random, 1100, 1500), 0.9, 0.22)] },
};

export function planSmash(cause, random) {
  const { glassStart, plan } = SMASH_FIRST_NOISES[cause];
  return [...plan(random), ...glassBreak(glassStart, random)];
}

// 送到：五个上行的玻璃音，最后一个音和低八度一起响得最久。count 是已经送到的块数，每块高一个全音
const DELIVERY_SEMITONES = [0, 4, 7, 12, 16];
export function planDelivery(count, random) {
  const hertz = shifted(523.25, 2 * (count - 1) + between(random, -0.1, 0.1));
  const grains = DELIVERY_SEMITONES.map((semitones, index) => grain('chime', index * 0.085, shifted(hertz, semitones), between(random, 0.8, 0.95), 0.2));
  const last = DELIVERY_SEMITONES.length * 0.085;
  for (const semitones of [12, 24]) grains.push(grain('chime', last, shifted(hertz, semitones), 1, 0.6));
  return grains;
}

// 歪着挂的玻璃吱嘎作响：越来越密的几下摩擦。player 是低的那一端
export function planCreak(player, random) {
  const grains = [];
  let start = 0;
  let gap = between(random, 0.075, 0.095);
  for (let count = 0; count < 5; count += 1) {
    grains.push(grain('creak', start, shifted(player === 0 ? 330 : 520, count + between(random, -0.4, 0.4)), 0.6 + count * 0.1, 0.035));
    start += gap;
    gap *= 0.8;
  }
  return grains;
}

// 一辆车从玻璃下开过：轻的风声，玻璃随着颤一下
export function planPass(random) {
  const grains = [grain('whoosh', 0, between(random, 550, 800), 0.8, 0.3)];
  const hertz = between(random, 2000, 2400);
  for (let count = 0; count < 5; count += 1) {
    grains.push(grain('shiver', 0.07 + count * 0.035, hertz * (count % 2 === 0 ? 1 : 1.03), 0.6 - count * 0.08, 0.06));
  }
  return grains;
}
