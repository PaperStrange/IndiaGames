// 在页面里计算游戏的声音，由 sound-browser.mjs 通过 Vite 的开发服务器加载。
// 声音与乐器来自 src/sounds.js，Tone.Offline 把它们计算成 samples，速度与机器的声音设备无关。
import * as Tone from 'tone';
import { takeRandom } from '../src/rules.js';
import { createInstruments, SOUNDS, startMusic } from '../src/sounds.js';

const SAMPLE_RATE = 48000;
const START_SECONDS = 0.05;

// ITU-R BS.1770 的 K-weighting 在 48 kHz 时的系数：按人耳对不同音高的灵敏度调整声音，然后再量大小
const K_WEIGHTING = [
  { feedforward: [1.53512485958697, -2.69169618940638, 1.19839281085285], feedback: [1, -1.69065929318241, 0.73248077421585] },
  { feedforward: [1, -2, 1], feedback: [1, -1.99004745483398, 0.99007225036621] },
];
const LOUDNESS_OFFSET = -0.691;
// 游戏里的声音很短，所以用 0.1 秒的窗口，取最大的一个窗口
const WINDOW_SECONDS = 0.1;

const decibels = (gain) => 20 * Math.log10(gain);

// samples 最大的一个窗口的响度，单位是 LKFS：数值越高，声音越大
async function loudnessOf(samples) {
  const context = new OfflineAudioContext(1, samples.length, SAMPLE_RATE);
  const buffer = context.createBuffer(1, samples.length, SAMPLE_RATE);
  buffer.copyToChannel(samples, 0);
  const source = new AudioBufferSourceNode(context, { buffer });
  const filters = K_WEIGHTING.map((coefficients) => new IIRFilterNode(context, coefficients));
  filters.reduce((from, to) => from.connect(to), source).connect(context.destination);
  source.start();
  const weighted = (await context.startRendering()).getChannelData(0);

  const windowLength = Math.round(WINDOW_SECONDS * SAMPLE_RATE);
  let energy = 0;
  let highestEnergy = 0;
  weighted.forEach((sample, index) => {
    energy += sample * sample - (index >= windowLength ? weighted[index - windowLength] ** 2 : 0);
    highestEnergy = Math.max(highestEnergy, energy);
  });
  return LOUDNESS_OFFSET + 10 * Math.log10(highestEnergy / windowLength);
}

// 声音每秒经过零的次数的一半：有音高的声音得到音高，噪声得到它大致的高低。
// 小于最大值 5% 的 samples 不计，所以声音结束之后的部分没有影响
function pitchOf(samples, peak) {
  let sign = 0;
  let crossings = 0;
  let first;
  let last;
  samples.forEach((sample, index) => {
    if (Math.abs(sample) < peak * 0.05 || Math.sign(sample) === sign) return;
    sign = Math.sign(sample);
    crossings += 1;
    first ??= index;
    last = index;
  });
  return ((crossings - 1) / 2) * (SAMPLE_RATE / (last - first));
}

const ENVELOPE_SECONDS = 0.005;
const LENGTH_FLOOR_DECIBELS = 30;

// 从声音开始，到它最后一次比自己最响的时刻小 LENGTH_FLOOR_DECIBELS 以内为止的时间
function lengthOf(samples) {
  const windowLength = Math.round(ENVELOPE_SECONDS * SAMPLE_RATE);
  const levels = [];
  for (let start = 0; start < samples.length; start += windowLength) {
    const window = samples.subarray(start, start + windowLength);
    levels.push(Math.sqrt(window.reduce((energy, sample) => energy + sample * sample, 0) / window.length));
  }
  const floor = Math.max(...levels) * 10 ** (-LENGTH_FLOOR_DECIBELS / 20);
  const lastIndex = levels.findLastIndex((level) => level > floor);
  return ((lastIndex + 1) * windowLength) / SAMPLE_RATE - START_SECONDS;
}

async function measure(samples) {
  const peak = samples.reduce((highest, sample) => Math.max(highest, Math.abs(sample)), 0);
  return { loudness: await loudnessOf(samples), peakDecibels: decibels(peak), hertz: pitchOf(samples, peak), lengthSeconds: lengthOf(samples) };
}

const render = async (seconds, play) => (await Tone.Offline(play, seconds, 1, SAMPLE_RATE)).getChannelData(0);

export const soundNames = Object.keys(SOUNDS);

// 在玩家现在的音量下计算声音。sounds 的每一项是 { name, details, seconds }，name 是 SOUNDS 的名称，
// seconds 是它开始的时间，没有写的时候是 0。
// 返回 { loudness, peakDecibels, hertz, lengthSeconds }：最响的 0.1 秒的响度，最大的 sample，声音的高低，声音的长短
export const measureSounds = async (sounds, { withMusic = false, renderedSeconds = 1 } = {}) =>
  measure(
    await render(renderedSeconds, () => {
      const instruments = createInstruments();
      if (withMusic) startMusic(instruments);
      for (const { name, details, seconds = 0 } of sounds) SOUNDS[name](instruments, START_SECONDS + seconds, details);
    }),
  );

// 噪声与瓷器声音的变化每一次都不同。把同样的声音计算 RENDERING_COUNT 次，返回响度在中间的那一次，hertz 取中间值，lengthSeconds 取最长的
// 第几次计算决定那一次的随机数，所以两次调用比较的是同样的变化
const RENDERING_COUNT = 9;
export async function measureTypical(sounds) {
  const measured = [];
  const { random } = Math;
  for (let count = 0; count < RENDERING_COUNT; count += 1) {
    const holder = { randomSeed: count + 1 };
    Math.random = () => takeRandom(holder);
    measured.push(await measureSounds(sounds));
  }
  Math.random = random;
  const middleBy = (key) => measured.toSorted((first, second) => first[key] - second[key])[Math.floor(RENDERING_COUNT / 2)];
  return { ...middleBy('loudness'), hertz: middleBy('hertz').hertz, lengthSeconds: Math.max(...measured.map(({ lengthSeconds }) => lengthSeconds)) };
}

// 标准给出的参考：一个声道里 0 dBFS、997 Hz 的正弦波是 −3.01 LKFS
export function measureReference() {
  const samples = Float32Array.from({ length: SAMPLE_RATE }, (value, index) => Math.sin((2 * Math.PI * 997 * index) / SAMPLE_RATE));
  return measure(samples);
}
