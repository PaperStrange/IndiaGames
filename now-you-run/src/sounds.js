import * as Tone from 'tone';
import { CLAW_SECONDS, planPounce, TICK_SECONDS } from './claws.js';

// 全部声音与音乐，用 Tone.js 合成，项目里没有音频文件。
// 哪一件事播放哪个声音写在 src/events.js 里。音量单位是 dB。
//
// 每个声音经过同一条路径：乐器 → limiter → ceiling → master（玩家的音量）→ Tone 的 destination（静音）→ 扬声器。
// tests/sound-browser.mjs 计算每个声音并量出大小：音乐最小，pounce 在中间，抓到与一局结束最大，全部声音同时响也不超过 CEILING_DECIBELS。
// 同一帧里可能触发多次的声音使用 PolySynth；噪声没有 PolySynth，它们通过 triggerNoise 触发。

// 追逐的两小节循环，每一项是一个八分音符
const MUSIC = {
  bpm: 132,
  bass: ['A1', null, 'E2', null, 'A1', 'C2', 'D2', null, 'G1', null, 'D2', null, 'G1', 'B1', 'D2', 'D#2'],
  lead: [null, null, null, 'E4', null, null, 'G4', 'A4', null, null, null, 'D4', null, 'C4', null, null],
  hat: [null, 'x', null, 'x', null, 'x', null, 'x', null, 'x', null, 'x', null, 'x', 'x', 'x'],
};

// 每个玩家自己的声音，按玩家编号排列。同一件事在两个玩家身上用同样的音名、不同的音色与音区：
// 玩家 1 用方波，低两个八度；玩家 2 用三角波。
//   semitones      音名移动的半音数
//   clawSemitones  爪子的 click 移动的半音数
//   clawVolume     爪子的大小
//   tickHertz      爪尖噪声的 bandpass 中心频率
//   knockNote      大象的低沉一击
//   thump          抓到时的鼓声
export const PLAYER_VOICES = [
  { oscillator: 'square', volume: -7, semitones: -24, clawSemitones: -12, clawVolume: -13, tickHertz: 1250, knockNote: 'E2', thump: 'C2' },
  { oscillator: 'triangle', volume: -4, semitones: 0, clawSemitones: 0, clawVolume: -13, tickHertz: 2600, knockNote: 'C#3', thump: 'C3' },
];

// 爪子 click 的泛音只有第 1、4、9 个
const CLAW_PARTIALS = [1, 0, 0, 0.6, 0, 0, 0, 0, 0.35];
const TICK_VOLUME = -7;
const MAX_POLYPHONY = 64;

// 玩家的音量：最高一级是声音原来的大小，每低一级小 VOLUME_STEP_DECIBELS。没有声音的状态属于静音
export const HIGHEST_VOLUME_LEVEL = 10;
const LOWEST_VOLUME_LEVEL = 1;
const VOLUME_STEP_DECIBELS = 3;
let volumeLevel = 8;
const volumeDecibels = () => (volumeLevel - HIGHEST_VOLUME_LEVEL) * VOLUME_STEP_DECIBELS;

const LIMITER_THRESHOLD_DECIBELS = -10;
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

function createPolySynth(Voice, options, volume, output) {
  const synth = new Tone.PolySynth(Voice, options).connect(output);
  synth.maxPolyphony = MAX_POLYPHONY;
  synth.volume.value = volume;
  return synth;
}

// 在 Tone 当前的 context 里创建全部乐器，返回 SOUNDS 与 startMusic 使用的 instruments
export function createInstruments() {
  const master = new Tone.Volume(volumeDecibels()).toDestination();
  // WaveShaper 把超出 −1 到 1 的输入当作 −1 或 1，所以输出有确定的上限
  const ceiling = new Tone.WaveShaper(belowCeiling, 8192).connect(master);
  const limiter = new Tone.Limiter(LIMITER_THRESHOLD_DECIBELS).connect(ceiling);

  const voices = PLAYER_VOICES.map(({ oscillator, volume }) =>
    createPolySynth(Tone.Synth, { oscillator: { type: oscillator }, envelope: { attack: 0.005, decay: 0.09, sustain: 0, release: 0.06 } }, volume, limiter),
  );

  const claws = PLAYER_VOICES.map(({ clawVolume }) =>
    createPolySynth(
      Tone.Synth,
      { oscillator: { type: 'custom', partials: CLAW_PARTIALS }, envelope: { attack: 0.001, decay: CLAW_SECONDS, sustain: 0, release: 0.02 } },
      clawVolume,
      limiter,
    ),
  );

  // 每个玩家有自己的一个 NoiseSynth
  const ticks = PLAYER_VOICES.map(({ tickHertz }) => {
    const tick = new Tone.NoiseSynth({
      noise: { type: 'white' },
      envelope: { attack: 0.0005, decay: TICK_SECONDS, sustain: 0, release: 0.001 },
    }).chain(new Tone.Filter({ frequency: tickHertz,type: 'bandpass', Q: 1.2 }), limiter);
    tick.volume.value = TICK_VOLUME;
    return tick;
  });

  const knock = createPolySynth(
    Tone.MembraneSynth,
    { pitchDecay: 0.02, octaves: 2, envelope: { attack: 0.001, decay: 0.07, sustain: 0, release: 0.03 } },
    -12,
    limiter,
  );

  const thump = createPolySynth(
    Tone.MembraneSynth,
    { pitchDecay: 0.04, octaves: 5, envelope: { attack: 0.001, decay: 0.3, sustain: 0, release: 0.1 } },
    2,
    limiter,
  );

  const buzz = createPolySynth(
    Tone.Synth,
    { oscillator: { type: 'sawtooth' }, envelope: { attack: 0.005, decay: 0.25, sustain: 0, release: 0.1 } },
    -1,
    limiter,
  );

  const horn = createPolySynth(
    Tone.Synth,
    { oscillator: { type: 'fatsquare', count: 3, spread: 18 }, envelope: { attack: 0.01, decay: 0.3, sustain: 0.2, release: 0.2 } },
    -11,
    limiter,
  );

  const bass = new Tone.MonoSynth({
    oscillator: { type: 'square' },
    filter: { Q: 1, type: 'lowpass', rolloff: -24 },
    envelope: { attack: 0.01, decay: 0.15, sustain: 0.1, release: 0.08 },
    filterEnvelope: { attack: 0.01, decay: 0.1, sustain: 0.2, release: 0.1, baseFrequency: 120, octaves: 2.5 },
  }).connect(limiter);
  bass.volume.value = -22;

  const lead = new Tone.Synth({
    oscillator: { type: 'triangle' },
    envelope: { attack: 0.005, decay: 0.12, sustain: 0, release: 0.05 },
  }).connect(limiter);
  lead.volume.value = -24;

  const hat = new Tone.NoiseSynth({
    noise: { type: 'white' },
    envelope: { attack: 0.001, decay: 0.03, sustain: 0, release: 0.01 },
  }).connect(limiter);
  hat.volume.value = -32;

  // 每个玩家上一次的 pounce 计划，下一次因此换一种变化
  const lastPounces = PLAYER_VOICES.map(() => null);

  return { voices, claws, ticks, knock, thump, buzz, horn, bass, lead, hat, master, lastPounces };
}

// NoiseSynth 只有一个声部，Tone.js 要求它每一次开始的时间都严格晚于上一次。
// 同一时刻的第二次触发顺延 NOISE_START_GAP_SECONDS
const NOISE_START_GAP_SECONDS = 0.002;
const lastNoiseStartSeconds = new WeakMap();

function triggerNoise(noiseSynth, duration, time, velocity) {
  const earliestSeconds = (lastNoiseStartSeconds.get(noiseSynth) ?? -Infinity) + NOISE_START_GAP_SECONDS;
  // 页面停顿的时候 time 可能已经过去，Tone.js 会把过去的时间改成此刻，所以这里也用此刻计算
  const startSeconds = Math.max(time, earliestSeconds, Tone.immediate());
  noiseSynth.triggerAttackRelease(duration, startSeconds, velocity);
  // 声音设备的时钟不等 JavaScript：触发的途中它可能走过 startSeconds，真正的开始就更晚。
  // 触发之后再读一次，记下的时间总不早于真正的开始
  lastNoiseStartSeconds.set(noiseSynth, Math.max(startSeconds, Tone.immediate()));
}

// 把音名移到这个玩家的音区
const inRegister = (player, note) => Tone.Frequency(note).transpose(PLAYER_VOICES[player].semitones).toNote();

// 用这个玩家自己的声音播放 notes，它们同时响起。velocity 从 0 到 1，越小声音越小
function playVoice({ voices }, player, notes, duration, time, velocity = 1) {
  voices[player].triggerAttackRelease(notes.map((note) => inRegister(player, note)), duration, time, velocity);
}

// 一个爪子音色的 click。pitch 是玩家 2 的 MIDI 音高
function playClaw({ claws }, player, pitch, seconds, time, velocity) {
  const hertz = Tone.mtof(pitch + PLAYER_VOICES[player].clawSemitones);
  claws[player].triggerAttackRelease(hertz, seconds, time, velocity);
}

function playPounce(instruments, now, { player, animal }) {
  const plan = planPounce(animal, instruments.lastPounces[player]?.variation ?? null, Math.random);
  instruments.lastPounces[player] = plan;
  for (const { layer, start, pitch, velocity, seconds } of plan.grains) {
    const time = now + start;
    if (layer === 'claw') playClaw(instruments, player, pitch, seconds, time, velocity);
    if (layer === 'tick') triggerNoise(instruments.ticks[player], seconds, time, velocity);
    if (layer === 'knock') instruments.knock.triggerAttackRelease(PLAYER_VOICES[player].knockNote, seconds, time, velocity);
  }
}

// 每个声音是 (instruments, now, details) => void，details 说明见 src/feel.js 的 happen
export const SOUNDS = {
  start: ({ horn }, now) => {
    horn.triggerAttackRelease('A3', '16n', now);
    horn.triggerAttackRelease('E4', '16n', now + 0.1);
    horn.triggerAttackRelease('A4', '8n', now + 0.2);
  },
  // 音量改变之后播放，让人听到新的大小
  volume: ({ voices }, now) => voices[1].triggerAttackRelease(['C5', 'G5'], '16n', now, 0.6),
  ready: (instruments, now, { player }) => {
    playVoice(instruments, player, ['C5'], '16n', now);
    playVoice(instruments, player, ['G5'], '16n', now + 0.09);
  },
  go: ({ horn }, now) => horn.triggerAttackRelease(['A4', 'E5'], '8n', now),
  // 两小口：两个很短的 click，第二个低一些
  eat: (instruments, now, { player }) => {
    playClaw(instruments, player, 96, CLAW_SECONDS, now, 0.85);
    playClaw(instruments, player, 93, CLAW_SECONDS, now + 0.07, 0.7);
  },
  pounce: playPounce,
  // 相差半音的两个音同时响 0.05 秒
  refuse: (instruments, now, { player }) => playVoice(instruments, player, ['C#5', 'D5'], 0.05, now, 0.5),
  // 追与跑反过来：四个音快速上升，最后一个更长
  turn: (instruments, now, { player }) => {
    ['C5', 'E5', 'G5'].forEach((note, index) => playVoice(instruments, player, [note], '32n', now + index * 0.055));
    playVoice(instruments, player, ['C6'], '8n', now + 0.165);
  },
  calm: (instruments, now, { player }) => {
    playVoice(instruments, player, ['G5'], '16n', now, 0.6);
    playVoice(instruments, player, ['G5'], '16n', now + 0.12, 0.45);
  },
  // 鼓声与上升的三个音
  catch: (instruments, now, { player }) => {
    instruments.thump.triggerAttackRelease(PLAYER_VOICES[player].thump, '8n', now);
    instruments.buzz.triggerAttackRelease(inRegister(player, 'A4'), '8n', now);
    instruments.buzz.triggerAttackRelease(inRegister(player, 'E5'), '8n', now + 0.1);
    instruments.buzz.triggerAttackRelease(inRegister(player, 'A5'), '4n', now + 0.2);
  },
  // "now YOU run"：三个音，中间的一个最高、最响
  home: (instruments, now, { player }) => {
    playVoice(instruments, player, ['G5'], '32n', now, 0.6);
    playVoice(instruments, player, ['D6'], '8n', now + 0.11);
    playVoice(instruments, player, ['B5'], '16n', now + 0.28, 0.8);
  },
  over: ({ thump, horn }, now) => {
    thump.triggerAttackRelease('C2', '8n', now);
    horn.triggerAttackRelease(['G4', 'G5'], '8n', now);
    horn.triggerAttackRelease(['E4', 'E5'], '8n', now + 0.16);
    horn.triggerAttackRelease(['C4', 'C5', 'C3'], '4n', now + 0.32);
  },
};

export function startMusic({ bass, lead, hat }) {
  const transport = Tone.getTransport();
  transport.bpm.value = MUSIC.bpm;
  // 页面停顿之后，Sequence 一次补上停顿里的全部音，它们会在同一时刻开始，Tone.js 因此抛出错误。所以跳过时间已经过去的音
  const isPast = (time) => time < Tone.immediate();
  new Tone.Sequence((time, note) => isPast(time) || bass.triggerAttackRelease(note, '16n', time), MUSIC.bass, '8n').start(0);
  new Tone.Sequence((time, note) => isPast(time) || lead.triggerAttackRelease(note, '16n', time), MUSIC.lead, '8n').start(0);
  new Tone.Sequence((time) => isPast(time) || hat.triggerAttackRelease('32n', time), MUSIC.hat, '8n').start(0);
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

export function playSound(name, details) {
  if (isAudioRunning()) {
    // immediate() 没有 Tone.js 的 lookAhead（0.1 秒），声音与按键同时到达
    SOUNDS[name](instruments, Tone.immediate(), details);
    return;
  }
  waitingSounds = [...recentSounds(), { name, details, requestedAtMilliseconds: performance.now() }];
}

// 玩家 player 最近一次播放的 pounce 计划，还没有播放过时是 null。tests/sound-browser.mjs 读取它
export const lastPouncePlan = (player) => instruments?.lastPounces[player] ?? null;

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
