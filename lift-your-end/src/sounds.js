import * as Tone from 'tone';
import { planCreak, planDelivery, planLift, planPass, planSmash, RISE_SECONDS } from './pane-sound.js';

// 全部声音与音乐，用 Tone.js 合成，项目里没有音频文件。
// 哪一件事播放哪个声音写在 src/events.js 里。玻璃的声音先由 src/pane-sound.js 排成 grain 列表。音量单位是 dB。
//
// 每个声音经过同一条路径：乐器 → limiter → ceiling → master（玩家的音量）→ Tone 的 destination（静音）→ 扬声器。
// tests/sound-browser.mjs 计算每个声音并量出大小，全部声音同时响也不超过 CEILING_DECIBELS。
// 有音高的 layer 使用 PolySynth；噪声没有 PolySynth，它们通过 triggerNoise 触发。

// 两小节的街边音乐：稀疏的低音、几个高处的玻璃音与很轻的拍子
const MUSIC = {
  bpm: 100,
  bass: ['F2', null, null, null, null, null, 'C3', null, 'A#1', null, null, null, 'C2', null, null, null],
  motif: [null, null, null, null, 'A4', null, null, null, null, null, 'G4', null, null, null, 'C5', null],
  tap: [null, null, 'x', null, null, null, 'x', null, null, null, 'x', null, null, null, 'x', 'x'],
};
const MUSIC_VOLUMES = { bass: -17.2, motif: -22.2, tap: -32.2 };

// 有音高的 layer。attack 与 decay 是秒，decay 与 grain 的 length 相配
const TONE_LAYERS = {
  ring1: { type: 'sine', attack: RISE_SECONDS, decay: 0.35, volume: -12 },
  ring2: { type: 'sine', attack: RISE_SECONDS, decay: 0.18, volume: -12 },
  ring3: { type: 'sine', attack: RISE_SECONDS, decay: 0.08, volume: -12 },
  shard: { type: 'sine', attack: 0.001, decay: 0.12, volume: -10 },
  clang: { type: 'square', attack: 0.001, decay: 0.25, volume: -12 },
  chime: { type: 'triangle', attack: 0.003, decay: 0.45, volume: -6 },
  shiver: { type: 'sine', attack: 0.004, decay: 0.06, volume: -14 },
  creak: { type: 'sawtooth', attack: 0.002, decay: 0.035, volume: -7 },
};

// 噪声的 layer。grain 的 pitch 是 filter 的频率
const NOISE_LAYERS = {
  smack: { type: 'brown', filter: 'lowpass', Q: 1, attack: 0.001, decay: 0.07, volume: 0 },
  crunch: { type: 'white', filter: 'bandpass', Q: 1.5, attack: 0.001, decay: 0.03, volume: 4 },
  scrape: { type: 'pink', filter: 'bandpass', Q: 3, attack: 0.06, decay: 0.2, volume: 6 },
  shatter: { type: 'white', filter: 'highpass', Q: 0.7, attack: 0.001, decay: 0.35, volume: -2 },
  whoosh: { type: 'pink', filter: 'bandpass', Q: 0.8, attack: 0.12, decay: 0.18, volume: 3 },
};
// 每个玩家有自己的 tick
const TICK_LAYER = { type: 'white', filter: 'highpass', Q: 0.7, attack: 0.001, decay: 0.004, volume: -11 };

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

// voices 是同时响着的音的上限，远高于一局里能出现的数目，音不会被丢掉
function createTone({ type, attack, decay, volume, voices = 256 }, output) {
  const synth = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type },
    envelope: { attack, decay, sustain: 0, release: 0.03 },
  }).connect(output);
  synth.maxPolyphony = voices;
  synth.volume.value = volume;
  return synth;
}

function createNoise({ type, filter: filterType, Q, attack, decay, volume }, output) {
  const filter = new Tone.Filter({ type: filterType, Q }).connect(output);
  const synth = new Tone.NoiseSynth({
    noise: { type },
    envelope: { attack, decay, sustain: 0, release: 0.03 },
  }).connect(filter);
  synth.volume.value = volume;
  return { synth, filter };
}

const createEach = (layers, create) => Object.fromEntries(Object.entries(layers).map(([name, layer]) => [name, create(layer)]));

// 在 Tone 当前的 context 里创建全部乐器，返回 SOUNDS 与 startMusic 使用的 instruments
export function createInstruments() {
  const master = new Tone.Volume(volumeDecibels()).toDestination();
  // WaveShaper 把超出 −1 到 1 的输入当作 −1 或 1，所以输出有确定的上限
  const ceiling = new Tone.WaveShaper(belowCeiling, 8192).connect(master);
  const limiter = new Tone.Limiter(LIMITER_THRESHOLD_DECIBELS).connect(ceiling);

  const tones = createEach(TONE_LAYERS, (layer) => createTone(layer, limiter));
  const noises = createEach(NOISE_LAYERS, (layer) => createNoise(layer, limiter));
  const ticks = [0, 1].map(() => createNoise(TICK_LAYER, limiter));

  const thud = new Tone.PolySynth(Tone.MembraneSynth, {
    pitchDecay: 0.04,
    octaves: 4,
    envelope: { attack: 0.001, decay: 0.22, sustain: 0, release: 0.1 },
  }).connect(limiter);
  thud.maxPolyphony = 256;
  thud.volume.value = 0;

  // 界面的短音与手臂的叹气、输掉时的低音
  const dry = createTone({ type: 'triangle', attack: 0.002, decay: 0.07, volume: -8 }, limiter);
  const buzz = createTone({ type: 'sawtooth', attack: 0.01, decay: 0.22, volume: -10 }, limiter);

  const bass = new Tone.MonoSynth({
    oscillator: { type: 'triangle' },
    envelope: { attack: 0.02, decay: 0.4, sustain: 0.1, release: 0.2 },
    filterEnvelope: { attack: 0.01, decay: 0.2, sustain: 0.3, release: 0.2, baseFrequency: 200, octaves: 2 },
  }).connect(limiter);
  const motif = new Tone.Synth({ oscillator: { type: 'sine' }, envelope: { attack: 0.01, decay: 0.3, sustain: 0, release: 0.1 } }).connect(limiter);
  const tap = new Tone.NoiseSynth({ noise: { type: 'pink' }, envelope: { attack: 0.001, decay: 0.03, sustain: 0, release: 0.01 } }).connect(limiter);
  bass.volume.value = MUSIC_VOLUMES.bass;
  motif.volume.value = MUSIC_VOLUMES.motif;
  tap.volume.value = MUSIC_VOLUMES.tap;

  return { tones, noises, ticks, thud, dry, buzz, bass, motif, tap, master, previousLift: [undefined, undefined] };
}

// NoiseSynth、Synth、MonoSynth 只有一个声部，Tone.js 要求它每一次开始的时间都严格晚于上一次。
// 过去的时间会被 Tone.js 移到 context.currentTime，所以这里先做同样的事，再与上一次拉开 START_GAP_SECONDS。
// 计算与开始之间 currentTime 还可能前进，记录的是两者中较晚的一个。全部单声部乐器都经过 startInOrder
const START_GAP_SECONDS = 0.002;
const lastStartSeconds = new WeakMap();

function startInOrder(synth, seconds, start) {
  const earliestSeconds = (lastStartSeconds.get(synth) ?? -Infinity) + START_GAP_SECONDS;
  const startSeconds = Math.max(seconds, earliestSeconds, synth.context.currentTime);
  start(startSeconds);
  lastStartSeconds.set(synth, Math.max(startSeconds, synth.context.currentTime));
}

function triggerNoise({ synth, filter }, { pitch, length, loudness }, seconds) {
  startInOrder(synth, seconds, (startSeconds) => {
    filter.frequency.setValueAtTime(pitch, startSeconds);
    synth.triggerAttackRelease(length, startSeconds, loudness);
  });
}

// 按 pane-sound.js 的列表演奏。player 决定 tick 用哪一个 NoiseSynth
function playGrains(instruments, grains, now, player) {
  for (const grain of grains) {
    const seconds = now + grain.start;
    if (grain.layer === 'tick') triggerNoise(instruments.ticks[player], grain, seconds);
    else if (grain.layer in instruments.noises) triggerNoise(instruments.noises[grain.layer], grain, seconds);
    else {
      const synth = grain.layer === 'thud' ? instruments.thud : instruments.tones[grain.layer];
      synth.triggerAttackRelease(grain.pitch, grain.length, seconds, grain.loudness);
    }
  }
}

// notes 是 [音名, 开始的秒数]
const playNotes = (synth, notes, duration, now, velocity = 1) => {
  for (const [note, seconds] of notes) synth.triggerAttackRelease(note, duration, now + seconds, velocity);
};

// 每个声音是 (instruments, now, details) => void，details 说明见 tests/README-NAMES.md
export const SOUNDS = {
  start: ({ dry }, now) => playNotes(dry, [['C5', 0], ['G5', 0.11]], 0.07, now),
  choose: ({ dry }, now) => playNotes(dry, [['E5', 0]], 0.07, now),
  // 音量改变之后播放，让人听到新的大小
  volume: ({ dry }, now) => playNotes(dry, [['C5', 0], ['G5', 0]], 0.07, now, 0.8),
  ready: ({ dry }, now, { player }) =>
    playNotes(dry, player === 0 ? [['C4', 0], ['G4', 0.09]] : [['C5', 0], ['G5', 0.09]], 0.07, now),
  lift: (instruments, now, details) => {
    const { player } = details;
    const { variation, grains } = planLift(details, instruments.previousLift[player], Math.random);
    instruments.previousLift[player] = variation;
    playGrains(instruments, grains, now, player);
  },
  passedUnder: (instruments, now) => playGrains(instruments, planPass(Math.random), now),
  creak: (instruments, now, { player }) => playGrains(instruments, planCreak(player, Math.random), now),
  // 两个下行的音，像一声叹气
  tired: ({ buzz }, now, { player }) =>
    playNotes(buzz, player === 0 ? [['A3', 0], ['E3', 0.14]] : [['A4', 0], ['E4', 0.14]], 0.16, now),
  smash: (instruments, now, { cause }) => playGrains(instruments, planSmash(cause, Math.random), now),
  delivered: (instruments, now, { count }) => playGrains(instruments, planDelivery(count, Math.random), now),
  newPane: ({ dry }, now) => playNotes(dry, [['E6', 0], ['B6', 0.05]], 0.05, now, 0.7),
  roundWon: ({ tones }, now) =>
    playNotes(tones.chime, [['C5', 0.3], ['E5', 0.42], ['G5', 0.54], ['C6', 0.66], ['G5', 0.66], ['E5', 0.66]], 0.45, now),
  roundLost: ({ thud, buzz }, now) => {
    thud.triggerAttackRelease('C2', 0.25, now);
    playNotes(buzz, [['G3', 0], ['D#3', 0.18], ['C3', 0.36], ['C2', 0.36]], 0.22, now);
    playNotes(buzz, [['G4', 0], ['D#4', 0.18], ['C4', 0.36]], 0.22, now);
  },
};

export function startMusic({ bass, motif, tap }) {
  const transport = Tone.getTransport();
  transport.bpm.value = MUSIC.bpm;
  // 页面停顿之后，Sequence 一次补上停顿里的全部音。时间已经过去的音跳过
  const playInTime = (synth, play) => (time, note) => {
    if (time >= synth.context.currentTime) startInOrder(synth, time, (seconds) => play(note, seconds));
  };
  const playNote = (synth) => playInTime(synth, (note, seconds) => synth.triggerAttackRelease(note, '8n', seconds));
  new Tone.Sequence(playNote(bass), MUSIC.bass, '8n').start(0);
  new Tone.Sequence(playNote(motif), MUSIC.motif, '8n').start(0);
  new Tone.Sequence(playInTime(tap, (note, seconds) => tap.triggerAttackRelease('32n', seconds)), MUSIC.tap, '8n').start(0);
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

// Tone.immediate() 是此刻，声音在按键的同时开始；Tone.now() 会晚 0.1 秒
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
