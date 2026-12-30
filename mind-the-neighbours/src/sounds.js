import * as Tone from 'tone';
import { createChipPlanner, TICK_SECONDS } from './sound-plans.js';

// 全部声音与音乐，用 Tone.js 合成，项目里没有音频文件。
// 哪一件事播放哪个声音写在 src/events.js 里。音量单位是 dB。
//
// 每个声音经过同一条路径：乐器 → limiter → ceiling → master（玩家的音量）→ Tone 的 destination（静音）→ 扬声器。
// tests/sound-browser.mjs 计算每个声音并量出大小，全部声音同时响也不超过 CEILING_DECIBELS。
// 同一帧里可能触发多次的声音使用 PolySynth；噪声没有 PolySynth，它们通过 triggerNoise 触发。
const MUSIC = {
  bpm: 96,
  bass: ['D2', null, null, 'A1', null, null, 'D2', null, 'F2', null, null, 'C2', null, null, 'A1', null],
  hat: [null, null, 'x', null, null, null, 'x', null, null, null, 'x', null, null, null, 'x', 'x'],
};

const ATTACK_SECONDS = 0.001;

// 玩家的音量：最高一级是声音原来的大小，每低一级小 VOLUME_STEP_DECIBELS。没有声音的状态属于静音
export const HIGHEST_VOLUME_LEVEL = 10;
const LOWEST_VOLUME_LEVEL = 1;
const VOLUME_STEP_DECIBELS = 3;
let volumeLevel = 8;
const volumeDecibels = () => (volumeLevel - HIGHEST_VOLUME_LEVEL) * VOLUME_STEP_DECIBELS;

const LIMITER_THRESHOLD_DECIBELS = -14;
// 任何时刻的声音都不超过这个大小，输出因此不会被削去波峰
const CEILING_DECIBELS = -1;
// 小于这个数值的声音原样通过，更大的声音逐渐靠近 ceiling
const CEILING_BEND = 0.6;

function belowCeiling(value) {
  const size = Math.abs(value);
  if (size <= CEILING_BEND) return value;
  const room = Tone.dbToGain(CEILING_DECIBELS) - CEILING_BEND;
  return Math.sign(value) * (CEILING_BEND + room * Math.tanh((size - CEILING_BEND) / room));
}

// 一种噪声经过一个 filter。sustain 为 1 的 envelope 让声音的长度由触发时的 duration 决定
function createNoise(output, { type, filter, volume, release = 0.02 }) {
  const passed = new Tone.Filter(filter).connect(output);
  const synth = new Tone.NoiseSynth({
    noise: { type },
    envelope: { attack: ATTACK_SECONDS, decay: 0.01, sustain: 1, release },
  }).connect(passed);
  synth.volume.value = volume;
  return { synth, filter: passed };
}

// 凿子的四个部分，数值见 src/sound-plans.js：tick 是金属碰到砖，ring 是金属的余音，grain 是碎屑，creak 是墙嘎吱作响
function createChisel(output) {
  const tick = createNoise(output, { type: 'white', filter: { type: 'highpass', frequency: 3000 }, volume: -7, release: 0.004 });
  const grain = createNoise(output, { type: 'white', filter: { type: 'bandpass', frequency: 2400, Q: 1.6 }, volume: 0, release: 0.008 });
  const creak = createNoise(output, { type: 'pink', filter: { type: 'bandpass', frequency: 300, Q: 14 }, volume: 12, release: 0.06 });
  const ring = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: 'sine' },
    envelope: { attack: ATTACK_SECONDS, decay: 0.05, sustain: 0, release: 0.02 },
  }).connect(output);
  ring.volume.value = -16;
  return { tick, grain, creak, ring, plan: createChipPlanner(Math.random) };
}

// 在 Tone 当前的 context 里创建全部乐器，返回 SOUNDS 与 startMusic 使用的 instruments
export function createInstruments() {
  const master = new Tone.Volume(volumeDecibels()).toDestination();
  // WaveShaper 把超出 −1 到 1 的输入当作 −1 或 1，所以输出有确定的上限
  const ceiling = new Tone.WaveShaper(belowCeiling, 8192).connect(master);
  const limiter = new Tone.Limiter(LIMITER_THRESHOLD_DECIBELS).connect(ceiling);

  const chisel = createChisel(limiter);

  // 墙里面的闷响，与大块落地的声音
  const thud = new Tone.PolySynth(Tone.MembraneSynth, {
    pitchDecay: 0.02,
    octaves: 1.4,
    envelope: { attack: ATTACK_SECONDS, decay: 0.16, sustain: 0, release: 0.05 },
  }).connect(limiter);
  thud.volume.value = -6;

  // 锤子经过的空气，以及墙倒下来的灰尘与砖
  const air = createNoise(limiter, { type: 'pink', filter: { type: 'bandpass', frequency: 400, Q: 1.2 }, volume: 8, release: 0.05 });
  const debris = createNoise(limiter, { type: 'brown', filter: { type: 'lowpass', frequency: 1800 }, volume: 6, release: 0.35 });

  // 砖、纪念物与音量使用的明亮的音
  const chime = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: 'triangle' },
    envelope: { attack: 0.003, decay: 0.16, sustain: 0, release: 0.1 },
  }).connect(limiter);
  chime.volume.value = 1;

  // 屋顶坏了：音高往下沉
  const sinking = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: 'sawtooth' },
    envelope: { attack: 0.01, decay: 0.3, sustain: 0.1, release: 0.15 },
  }).connect(limiter);
  sinking.volume.value = 1;

  const horn = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: 'fatsquare', count: 3, spread: 18 },
    envelope: { attack: 0.01, decay: 0.3, sustain: 0.2, release: 0.2 },
  }).connect(limiter);
  horn.volume.value = -3;

  const bass = new Tone.MonoSynth({
    oscillator: { type: 'triangle' },
    filter: { Q: 1, type: 'lowpass', rolloff: -24 },
    envelope: { attack: 0.02, decay: 0.4, sustain: 0.2, release: 0.3 },
    filterEnvelope: { attack: 0.01, decay: 0.2, sustain: 0.3, release: 0.2, baseFrequency: 160, octaves: 2 },
  }).connect(limiter);
  bass.volume.value = -13;

  const hat = new Tone.NoiseSynth({
    noise: { type: 'white' },
    envelope: { attack: 0.001, decay: 0.03, sustain: 0, release: 0.01 },
  }).connect(limiter);
  hat.volume.value = -30;

  return { chisel, thud, air, debris, chime, sinking, horn, bass, hat, master };
}

// NoiseSynth 只有一个声部，Tone.js 要求它每一次开始的时间都严格晚于上一次。
// 同一时刻的第二次触发顺延 NOISE_START_GAP_SECONDS
const NOISE_START_GAP_SECONDS = 0.002;
const lastNoiseStartSeconds = new WeakMap();

function triggerNoise(noiseSynth, duration, now, loudness = 1) {
  const earliestSeconds = (lastNoiseStartSeconds.get(noiseSynth) ?? -Infinity) + NOISE_START_GAP_SECONDS;
  // 页面停顿的时候 now 可能已经过去，Tone.js 会把过去的时间改成此刻，所以这里也用此刻计算
  const startSeconds = Math.max(now, earliestSeconds, Tone.immediate());
  noiseSynth.triggerAttackRelease(duration, startSeconds, loudness);
  // 声音设备的时钟不等 JavaScript：触发的途中它可能走过 startSeconds，真正的开始就更晚。触发之后再读一次，记下的时间总不早于真正的开始
  lastNoiseStartSeconds.set(noiseSynth, Math.max(startSeconds, Tone.immediate()));
}

// filter 的频率在 seconds 秒里从 fromHertz 滑到 toHertz
function slide({ frequency }, fromHertz, toHertz, seconds, now) {
  frequency.cancelScheduledValues(now);
  frequency.setValueAtTime(fromHertz, now);
  frequency.exponentialRampToValueAtTime(toHertz, now + seconds);
}

// 墙倒下来：灰尘的声音从高到低，大块一块接一块落地。strength 从 0 到 1
function collapse({ debris, thud }, strength, now) {
  const seconds = 0.35 + 0.35 * strength;
  slide(debris.filter, 1200 + 2200 * strength, 220, seconds, now);
  triggerNoise(debris.synth, seconds, now, 0.6 + 0.4 * strength);
  const blockCount = 3 + Math.round(3 * strength);
  for (let block = 0; block < blockCount; block += 1) {
    thud.triggerAttackRelease(110 - block * 9 * strength, 0.12, now + 0.05 * block + 0.012 * block * block, 1 - block * 0.1);
  }
}

// 每个声音是 (instruments, now, details) => void，details 说明见 src/feel.js 的 happen
export const SOUNDS = {
  start: ({ horn }, now) => {
    horn.triggerAttackRelease('A3', '16n', now);
    horn.triggerAttackRelease('E4', '8n', now + 0.12);
  },
  // 音量改变之后播放，让人听到新的大小
  volume: ({ chime }, now) => chime.triggerAttackRelease(['A5', 'E6'], '16n', now, 0.6),
  // 凿一下：每一下的数值来自 src/sound-plans.js，所以每一下都有一点不同，而且一下比一下低
  chip: ({ chisel, thud }, now, { loose }) => {
    const plan = chisel.plan({ loose });
    triggerNoise(chisel.tick.synth, TICK_SECONDS, now);
    chisel.ring.triggerAttackRelease(plan.tickHertz / 2, 0.03, now);
    slide(chisel.grain.filter, plan.grainHertz, plan.grainHertz * 0.8, 0.12, now);
    for (const { atSeconds, seconds, loudness } of plan.grains) triggerNoise(chisel.grain.synth, seconds, now + atSeconds, loudness);
    thud.triggerAttackRelease(plan.knockHertz, 0.08, now + 0.004);
    if (!plan.hasCreak) return;
    slide(chisel.creak.filter, plan.creakHertz, plan.creakHertz * 0.75, 0.2, now + 0.08);
    triggerNoise(chisel.creak.synth, 0.18, now + 0.08);
  },
  // 相差半音的两个音同时响 0.05 秒
  refuse: ({ chime }, now) => chime.triggerAttackRelease(['C#5', 'D5'], 0.05, now, 0.5),
  // 锤子绕过头顶
  swing: ({ air }, now) => {
    slide(air.filter, 260, 1500, 0.36, now);
    triggerNoise(air.synth, 0.36, now);
  },
  // 墙落在自己的脚下，砖进了账
  collapse: (instruments, now) => {
    collapse(instruments, 0.4, now);
    ['D5', 'A5'].forEach((note, index) => instruments.chime.triggerAttackRelease(note, '16n', now + 0.16 + index * 0.08));
  },
  fullEight: (instruments, now) => {
    collapse(instruments, 1, now);
    ['D5', 'F#5', 'A5', 'D6', 'F#6'].forEach((note, index) => instruments.chime.triggerAttackRelease(note, '16n', now + 0.14 + index * 0.07));
    instruments.chime.triggerAttackRelease(['A5', 'D6'], '8n', now + 0.56);
  },
  // 墙自己倒下去：嘎吱的声音往下滑
  tip: ({ chisel, sinking }, now) => {
    slide(chisel.creak.filter, 620, 180, 0.34, now);
    triggerNoise(chisel.creak.synth, 0.34, now);
    sinking.triggerAttackRelease('A4', 0.1, now, 0.6);
    sinking.triggerAttackRelease('F4', 0.16, now + 0.13, 0.6);
  },
  roof: (instruments, now) => {
    collapse(instruments, 1, now);
    ['D4', 'C#4', 'G#3', 'G3'].forEach((note, index) => instruments.sinking.triggerAttackRelease(note, 0.14, now + 0.05 + index * 0.1));
  },
  keepsake: ({ chime }, now) => {
    ['F#5', 'B5', 'D6'].forEach((note, index) => chime.triggerAttackRelease(note, '8n', now + 0.7 + index * 0.13, 0.8));
  },
  // 走到了下一面墙
  arrive: ({ thud, chime }, now) => {
    thud.triggerAttackRelease(150, 0.05, now, 0.5);
    chime.triggerAttackRelease('D6', '32n', now + 0.03, 0.3);
  },
  over: ({ horn }, now) => {
    horn.triggerAttackRelease('E4', '8n', now);
    horn.triggerAttackRelease('C4', '8n', now + 0.16);
    horn.triggerAttackRelease(['A3', 'A2'], '4n', now + 0.32);
  },
};

export function startMusic({ bass, hat }) {
  const transport = Tone.getTransport();
  transport.bpm.value = MUSIC.bpm;
  // 页面停顿之后，Sequence 一次补上停顿里的全部音，它们会在同一时刻开始，Tone.js 因此抛出错误。所以跳过时间已经过去的音
  const isPast = (time) => time < Tone.immediate();
  new Tone.Sequence((time, note) => isPast(time) || bass.triggerAttackRelease(note, '8n', time), MUSIC.bass, '16n').start(0);
  new Tone.Sequence((time) => isPast(time) || hat.triggerAttackRelease('32n', time), MUSIC.hat, '16n').start(0);
  transport.start();
}

let instruments;

// 浏览器在玩家的第一次手势之前让 AudioContext 保持 suspended。main.js 在每一次手势里调用 startAudio。
// AudioContext 开始运行之后，乐器与音乐只创建一次。游戏的进行不等待声音：没有手势时一局照样开始，声音随后加入
export async function startAudio() {
  if (isAudioRunning()) return;
  await Tone.start();
  if (!instruments) {
    instruments = createInstruments();
    startMusic(instruments);
  }
  playWaitingSounds();
}

function isAudioRunning() {
  return instruments !== undefined && Tone.getContext().state === 'running';
}

// 启动 AudioContext 的那一次输入自己也有声音，它在启动完成的时候播放。
// 等待时间超过 LATEST_SOUND_DELAY_MILLISECONDS 的声音已经与画面无关，不再播放
const LATEST_SOUND_DELAY_MILLISECONDS = 500;
let waitingSounds = [];

const recentSounds = () =>
  waitingSounds.filter(({ requestedAtMilliseconds }) => performance.now() - requestedAtMilliseconds <= LATEST_SOUND_DELAY_MILLISECONDS);

function playWaitingSounds() {
  const sounds = recentSounds();
  waitingSounds = [];
  for (const { name, details } of sounds) playSound(name, details);
}

// Tone.immediate() 是声音设备此刻的时间；Tone.now() 比它晚 0.1 秒，一刀的声音会落在手的后面
export function playSound(name, details) {
  if (isAudioRunning()) {
    SOUNDS[name](instruments, Tone.immediate(), details);
    return;
  }
  waitingSounds = [...recentSounds(), { name, details, requestedAtMilliseconds: performance.now() }];
}

// 音量升高或降低 steps 级，返回新的一级，startAudio 之前也可以改变。静音的时候改变音量，声音随之恢复
export function changeVolume(steps) {
  volumeLevel = Math.min(HIGHEST_VOLUME_LEVEL, Math.max(LOWEST_VOLUME_LEVEL, volumeLevel + steps));
  if (instruments) instruments.master.volume.value = volumeDecibels();
  Tone.getDestination().mute = false;
  return volumeLevel;
}

// 静音状态保存在 Tone 的 destination 上，startAudio 之前就可以读取与切换
export function isMuted() {
  return Tone.getDestination().mute;
}

export function toggleMuted() {
  const destination = Tone.getDestination();
  destination.mute = !destination.mute;
  return destination.mute;
}
