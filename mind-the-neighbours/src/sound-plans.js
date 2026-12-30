// 凿一下旧砖墙的声音由三个部分组成：金属碰到砖的一声短响，碎屑落下的几粒噪声，墙里面的一声闷响。
// 这里算出每一下的数值，src/sounds.js 用 Tone.js 播放它们。这个文件不依赖 Tone.js，可以在 Node 里测试。
//
// 每一下都有一点不同：同一种砖从不连续出现两次，音高也在移动。
// 闷响随着每一块松动的砖低一个半音，耳朵能够数出松了几块；从第五块开始，墙嘎吱作响。

// 单位：Hertz 是频率，Seconds 是时间，grains 是碎屑的粒数
export const BRICKS = [
  { id: 'baked', tickHertz: 5200, grains: 3, grainHertz: 2600, knockHertz: 196 },
  { id: 'damp', tickHertz: 4100, grains: 2, grainHertz: 1700, knockHertz: 165 },
  { id: 'brittle', tickHertz: 6100, grains: 5, grainHertz: 3400, knockHertz: 220 },
  { id: 'stone', tickHertz: 4700, grains: 4, grainHertz: 2100, knockHertz: 185 },
];

// 每一粒碎屑在凿下之后的这段时间里落下
export const GRAIN_WINDOW_SECONDS = 0.12;
export const GRAIN_SECONDS = { least: 0.006, most: 0.022 };
export const TICK_SECONDS = 0.004;
export const FIRST_CREAK_LOOSE = 5;
const FIRST_GRAIN_SECONDS = 0.012;
// 碎屑的间隔至少这么长，耳朵才听得出是几粒
const SMALLEST_GAP_SECONDS = 0.01;
const LARGEST_SHIFT_SEMITONES = 1.5;

export const semitonesToRatio = (semitones) => 2 ** (semitones / 12);

// 返回一个函数 plan({ loose })，loose 是凿完之后松动的砖，它给出这一下的数值。
// random 返回 0 到 1 之间的数，只属于声音：墙使用另一个随机序列，所以声音打开或者关上，来的都是同样的墙
export function createChipPlanner(random) {
  let lastBrick = null;
  return ({ loose }) => {
    const candidates = BRICKS.filter((brick) => brick !== lastBrick);
    const brick = candidates[Math.floor(random() * candidates.length)];
    lastBrick = brick;
    const shift = (random() * 2 - 1) * LARGEST_SHIFT_SEMITONES;
    const ratio = semitonesToRatio(shift);
    const span = (GRAIN_WINDOW_SECONDS - FIRST_GRAIN_SECONDS) / brick.grains;
    const grains = Array.from({ length: brick.grains }, (unused, index) => ({
      atSeconds: FIRST_GRAIN_SECONDS + index * span + random() * (span - SMALLEST_GAP_SECONDS),
      seconds: GRAIN_SECONDS.least + random() * (GRAIN_SECONDS.most - GRAIN_SECONDS.least),
      loudness: 0.45 + random() * 0.55,
    }));
    return {
      brick: brick.id,
      shift,
      tickHertz: brick.tickHertz * ratio,
      grainHertz: brick.grainHertz * ratio,
      grains,
      // 砖的种类与这一下的移动只改变闷响的一小部分，所以每一下都比前一下低
      knockHertz: 196 * semitonesToRatio(1 - loose + shift * 0.15),
      hasCreak: loose >= FIRST_CREAK_LOOSE,
      creakHertz: 310 * semitonesToRatio(shift - (loose - FIRST_CREAK_LOOSE)),
    };
  };
}
