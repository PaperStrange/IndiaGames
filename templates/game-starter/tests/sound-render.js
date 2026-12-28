// 在页面里计算游戏的声音，由 sound-browser.mjs 通过 Vite 的开发服务器加载。
// 声音与乐器来自 src/sounds.js，Tone.Offline 把它们计算成 samples，速度与机器的声音设备无关。
import * as Tone from 'tone';
import { RECORDINGS } from '../src/assets.js';
import { createInstruments, setMusicEnding, SOUNDS, startMusic, triggerSound } from '../src/sounds.js';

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

async function measure(samples) {
  const peak = samples.reduce((highest, sample) => Math.max(highest, Math.abs(sample)), 0);
  return { loudness: await loudnessOf(samples), peakDecibels: decibels(peak), hertz: pitchOf(samples, peak) };
}

const render = async (seconds, play) => (await Tone.Offline(play, seconds, 1, SAMPLE_RATE)).getChannelData(0);

export const soundNames = [...new Set([...Object.keys(SOUNDS), ...Object.keys(RECORDINGS)])];

// 在玩家现在的音量下计算声音。sounds 的每一项是 { name, details, seconds }，name 是 soundNames 的一项，
// seconds 是它开始的时间，没有写的时候是 0。
// endingProgress 是音乐所在的时刻，说明见 src/sounds.js 的 setMusicEnding；计算的时候没有一局在进行，所以它之后回到 null。
// 返回 { loudness, peakDecibels, hertz }：最响的 0.1 秒的响度，最大的 sample，声音的高低
export async function measureSounds(sounds, { withMusic = false, endingProgress = null, renderedSeconds = 1 } = {}) {
  setMusicEnding(endingProgress);
  const samples = await render(renderedSeconds, () => {
    const instruments = createInstruments();
    if (withMusic) startMusic(instruments);
    for (const { name, details, seconds = 0 } of sounds) triggerSound(instruments, name, START_SECONDS + seconds, details);
  });
  setMusicEnding(null);
  return measure(samples);
}

// 游戏里正在播放的音乐的速度，单位是每分钟的拍数
export const readMusicBpm = () => Tone.getTransport().bpm.value;

// 噪声每一次都不同。把同样的声音计算 RENDERING_COUNT 次，返回响度在中间的那一次
const RENDERING_COUNT = 9;
export async function measureTypical(sounds) {
  const measured = [];
  for (let count = 0; count < RENDERING_COUNT; count += 1) measured.push(await measureSounds(sounds));
  return measured.toSorted((first, second) => first.loudness - second.loudness)[Math.floor(RENDERING_COUNT / 2)];
}

// 标准给出的参考：一个声道里 0 dBFS、997 Hz 的正弦波是 −3.01 LKFS
export function measureReference() {
  const samples = Float32Array.from({ length: SAMPLE_RATE }, (value, index) => Math.sin((2 * Math.PI * 997 * index) / SAMPLE_RATE));
  return measure(samples);
}
