import * as Tone from 'tone';
import { TUNING } from './tuning.js';

// 全部声音与音乐，用 Tone.js 合成，项目里没有音频文件。
// 哪一件事播放哪个声音写在 src/events.js 里。音量单位是 dB。
//
// 每个声音经过同一条路径：乐器 → limiter → ceiling → master（玩家的音量）→ Tone 的 destination（静音）→ 扬声器。
// 音乐的乐器在 limiter 之前先经过 musicVolume，脸变紫的时候它变小（见 quietMusic）。
// tests/sound-browser.mjs 计算每个声音并量出大小：大喷嚏、打中、一局结束比音乐大，全部声音同时响也不超过 CEILING_DECIBELS。
// 同一帧里可能触发多次的声音使用 PolySynth；噪声没有 PolySynth，它们通过 triggerNoise 触发。
const MUSIC = {
  bpm: 112,
  bass: ['C2', null, null, 'C2', null, null, 'G1', null, 'A#1', null, null, 'A#1', null, 'G1', null, null],
  hat: [null, null, 'x', null, null, null, 'x', null, null, null, 'x', null, null, 'x', 'x', null],
};

// 每个玩家自己的声音，按玩家编号排列。同一件事在两个玩家身上用同样的音名、不同的音色与音区：
// 玩家 1 用方波，低两个八度；玩家 2 用三角波。喷嚏的鼓声与噪声也一个低、一个高。
// 被打中的声音（hit）对两个玩家使用同一种锯齿波，只有音区不同。
//   semitones  音高移动的半音数
//   thump      大喷嚏的鼓声
//   noise      喷嚏的噪声：type 是噪声的种类，filter 与 hertz 决定留下哪一部分
export const PLAYER_VOICES = [
  { oscillator: 'square', volume: -7, semitones: -24, thump: 'C2', noise: { type: 'pink', filter: 'lowpass', hertz: 700, volume: 9 } },
  { oscillator: 'triangle', volume: -4, semitones: 0, thump: 'C3', noise: { type: 'white', filter: 'highpass', hertz: 3000, volume: -8 } },
];

// 脸变紫的时候音乐变小这么多，以及变小与恢复所用的时间
const QUIET_MUSIC_DECIBELS = -18;
const QUIET_MUSIC_SECONDS = 0.3;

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

// 在 Tone 当前的 context 里创建全部乐器，返回 SOUNDS 与 startMusic 使用的 instruments
export function createInstruments() {
  const master = new Tone.Volume(volumeDecibels()).toDestination();
  // WaveShaper 把超出 −1 到 1 的输入当作 −1 或 1，所以输出有确定的上限
  const ceiling = new Tone.WaveShaper(belowCeiling, 8192).connect(master);
  const limiter = new Tone.Limiter(LIMITER_THRESHOLD_DECIBELS).connect(ceiling);
  const musicVolume = new Tone.Volume(0).connect(limiter);

  const voices = PLAYER_VOICES.map(({ oscillator, volume }) => {
    const voice = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: oscillator },
      envelope: { attack: 0.005, decay: 0.09, sustain: 0, release: 0.06 },
    }).connect(limiter);
    voice.volume.value = volume;
    return voice;
  });

  const whooshes = PLAYER_VOICES.map(({ noise: { type, filter, hertz, volume } }) => {
    const whoosh = new Tone.NoiseSynth({
      noise: { type },
      envelope: { attack: 0.002, decay: 0.12, sustain: 0, release: 0.03 },
    }).chain(new Tone.Filter(hertz, filter), limiter);
    whoosh.volume.value = volume;
    return whoosh;
  });

  const thump = new Tone.PolySynth(Tone.MembraneSynth, {
    pitchDecay: 0.04,
    octaves: 5,
    envelope: { attack: 0.001, decay: 0.22, sustain: 0, release: 0.1 },
  }).connect(limiter);
  thump.volume.value = 0;

  // 吸气：一个持续上升的音，长度与吸满的时间相同。放开键的时候由喷嚏的声音把它停掉
  const breaths = PLAYER_VOICES.map(({ oscillator }) =>
    new Tone.Synth({
      oscillator: { type: oscillator },
      envelope: { attack: 0.03, decay: 0, sustain: 1, release: 0.04 },
    }).connect(limiter),
  );

  // 吸满喷嚏的长噪声，比 early 的噪声长得多
  const blasts = PLAYER_VOICES.map(({ noise: { type, filter, hertz, volume } }) => {
    const blast = new Tone.NoiseSynth({
      noise: { type },
      envelope: { attack: 0.004, decay: 0.45, sustain: 0, release: 0.05 },
    }).chain(new Tone.Filter(hertz, filter), limiter);
    blast.volume.value = volume;
    return blast;
  });

  // 打中之后对手飞出去的下滑哨音
  const flights = PLAYER_VOICES.map(() => {
    const flight = new Tone.Synth({
      oscillator: { type: 'triangle' },
      envelope: { attack: 0.01, decay: 0, sustain: 1, release: 0.05 },
    }).connect(limiter);
    flight.volume.value = -8;
    return flight;
  });

  const buzz = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: 'sawtooth' },
    envelope: { attack: 0.005, decay: 0.18, sustain: 0, release: 0.08 },
  }).connect(limiter);
  buzz.volume.value = -4;

  const horn = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: 'fatsquare', count: 3, spread: 18 },
    envelope: { attack: 0.01, decay: 0.3, sustain: 0.2, release: 0.2 },
  }).connect(limiter);
  horn.volume.value = -8;

  const bass = new Tone.MonoSynth({
    oscillator: { type: 'square' },
    filter: { Q: 1, type: 'lowpass', rolloff: -24 },
    envelope: { attack: 0.01, decay: 0.15, sustain: 0.2, release: 0.1 },
    filterEnvelope: { attack: 0.01, decay: 0.1, sustain: 0.2, release: 0.1, baseFrequency: 120, octaves: 2.5 },
  }).connect(musicVolume);
  bass.volume.value = -17;

  const hat = new Tone.NoiseSynth({
    noise: { type: 'white' },
    envelope: { attack: 0.001, decay: 0.03, sustain: 0, release: 0.01 },
  }).connect(musicVolume);
  hat.volume.value = -27;

  return { voices, whooshes, blasts, breaths, flights, thump, buzz, horn, bass, hat, musicVolume, master };
}

// NoiseSynth 与 Synth 只有一个声部，Tone.js 要求它每一次开始的时间都严格晚于上一次。
// 同一时刻的第二次触发顺延 MONO_GAP_SECONDS
const MONO_GAP_SECONDS = 0.002;
const lastMonoSeconds = new WeakMap();

function nextMonoSeconds(synth, now) {
  const seconds = Math.max(now, (lastMonoSeconds.get(synth) ?? -Infinity) + MONO_GAP_SECONDS);
  lastMonoSeconds.set(synth, seconds);
  return seconds;
}

function triggerNoise(noiseSynth, duration, now, velocity = 1) {
  noiseSynth.triggerAttackRelease(duration, nextMonoSeconds(noiseSynth, now), velocity);
}

// 重复出现的声音每一次在上下 VARY_CENTS 之内改变音高
const VARY_CENTS = 60;
const varied = (frequency) => frequency * 2 ** (((Math.random() * 2 - 1) * VARY_CENTS) / 1200);

// 把音名移到这个玩家的音区
const inRegister = (player, note) => Tone.Frequency(note).transpose(PLAYER_VOICES[player].semitones).toNote();
const hertzInRegister = (player, note) => Tone.Frequency(inRegister(player, note)).toFrequency();

// 从 fromNote 滑到 toNote，经过 seconds 秒
function glide(synth, player, fromNote, toNote, seconds, now) {
  const start = nextMonoSeconds(synth, now);
  const pitchShift = varied(1);
  synth.frequency.cancelScheduledValues(start);
  synth.triggerAttackRelease(hertzInRegister(player, fromNote) * pitchShift, seconds, start);
  synth.frequency.exponentialRampToValueAtTime(hertzInRegister(player, toNote) * pitchShift, start + seconds);
  return start;
}

// 吸气时音量从 BREATH_QUIET_DECIBELS 升到 BREATH_LOUD_DECIBELS，与头一起变大。两个玩家的方波与三角波响度不同
const BREATH_SECONDS = TUNING.breath.fullSeconds;
const BREATH_DECIBELS = [
  { quiet: -23, loud: -14 },
  { quiet: -19, loud: -10 },
];

function playBreath({ breaths }, player, now) {
  const synth = breaths[player];
  const { quiet, loud } = BREATH_DECIBELS[player];
  const start = glide(synth, player, 'G4', 'G5', BREATH_SECONDS, now);
  synth.volume.cancelScheduledValues(start);
  synth.volume.setValueAtTime(quiet, start);
  synth.volume.linearRampToValueAtTime(loud, start + BREATH_SECONDS);
}

// 停掉正在响的吸气声
function stopBreath({ breaths }, player, now) {
  breaths[player].triggerRelease(nextMonoSeconds(breaths[player], now));
}

// 用这个玩家自己的声音播放 notes，它们同时响起。velocity 从 0 到 1，越小声音越小
function playVoice({ voices }, player, notes, duration, now, velocity = 1, pitchShift = 1) {
  voices[player].triggerAttackRelease(notes.map((note) => hertzInRegister(player, note) * pitchShift), duration, now, velocity);
}

// 每个声音是 (instruments, now, details) => void，details 说明见 src/feel.js 的 happen
export const SOUNDS = {
  start: ({ horn }, now) => {
    horn.triggerAttackRelease('C4', '16n', now);
    horn.triggerAttackRelease('G4', '8n', now + 0.12);
  },
  choose: ({ voices }, now) => voices[1].triggerAttackRelease('E5', '32n', now),
  // 音量改变之后播放，让人听到新的大小
  volume: ({ voices }, now) => voices[1].triggerAttackRelease(['C5', 'G5'], '16n', now, 0.6),
  ready: (instruments, now, { player }) => {
    playVoice(instruments, player, ['C5'], '16n', now);
    playVoice(instruments, player, ['G5'], '16n', now + 0.09);
  },
  // 开始吸气：上升一个八度、逐渐变大的音，一直到吸满
  breath: (instruments, now, { player }) => playBreath(instruments, player, now),
  // 这口气满了：上升的音停下，接着是两下很快的高和音。音高固定，玩家听到就认得
  full: (instruments, now, { player }) => {
    stopBreath(instruments, player, now);
    playVoice(instruments, player, ['C6', 'G6', 'C7'], '32n', now);
    playVoice(instruments, player, ['C6', 'G6', 'C7'], '16n', now + 0.08);
  },
  // 相差半音的两个音同时响 0.05 秒
  refuse: (instruments, now, { player }) => playVoice(instruments, player, ['C#5', 'D5'], 0.05, now, 0.6, varied(1)),
  // 没有吸满的喷嚏很短很轻：一小段噪声。吸满的喷嚏长而重：长噪声、鼓声与两个下行的音
  early: (instruments, now, { player }) => {
    stopBreath(instruments, player, now);
    triggerNoise(instruments.whooshes[player], '16n', now);
  },
  sneeze: (instruments, now, { player }) => {
    stopBreath(instruments, player, now);
    triggerNoise(instruments.blasts[player], '4n', now);
    instruments.thump.triggerAttackRelease(PLAYER_VOICES[player].thump, '4n', now);
    playVoice(instruments, player, ['C6'], '32n', now);
    playVoice(instruments, player, ['G5'], '16n', now + 0.07);
  },
  // 送出了 germ：一个明亮的音
  gave: (instruments, now, { player }) => playVoice(instruments, player, ['E5'], '16n', now + 0.05, 1, varied(1)),
  // 每个玩家多长出一个 germ
  grow: (instruments, now, { player }) => playVoice(instruments, player, ['A4'], '32n', now, 0.7, varied(1)),
  // 打中：两个下行的锯齿波，之后是对手飞出去的下滑哨音，长度与飞行时间相同
  hit: ({ buzz, flights }, now, { player }) => {
    buzz.triggerAttackRelease(inRegister(player, 'A4'), '8n', now, 1);
    buzz.triggerAttackRelease(inRegister(player, 'D#4'), '8n', now + 0.1);
    glide(flights[player], player, 'C6', 'C5', TUNING.hit.flySeconds, now + 0.08);
  },
  over: (instruments, now) => {
    const { thump, horn } = instruments;
    for (const player of PLAYER_VOICES.keys()) stopBreath(instruments, player, now);
    thump.triggerAttackRelease('C2', '8n', now);
    horn.triggerAttackRelease('G4', '8n', now);
    horn.triggerAttackRelease('E4', '8n', now + 0.16);
    horn.triggerAttackRelease(['C4', 'C3'], '4n', now + 0.32);
  },
};

export function startMusic({ bass, hat }) {
  const transport = Tone.getTransport();
  transport.bpm.value = MUSIC.bpm;
  new Tone.Sequence((time, note) => bass.triggerAttackRelease(note, '16n', time), MUSIC.bass, '16n').start(0);
  new Tone.Sequence((time) => hat.triggerAttackRelease('32n', time), MUSIC.hat, '16n').start(0);
  transport.start();
}

let instruments;
let isMusicQuiet = false;

// isQuiet 为 true 时音乐变小，为 false 时恢复。startAudio 之前也可以调用
export function quietMusic(isQuiet) {
  if (isQuiet === isMusicQuiet) return;
  isMusicQuiet = isQuiet;
  if (instruments) instruments.musicVolume.volume.rampTo(isQuiet ? QUIET_MUSIC_DECIBELS : 0, QUIET_MUSIC_SECONDS);
}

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
    SOUNDS[name](instruments, Tone.now(), details);
    return;
  }
  waitingSounds = [...recentSounds(), { name, details, requestedAtMilliseconds: performance.now() }];
}

// 立刻停掉两个玩家的吸气声，一局暂停或页面失去焦点时调用。没有吸气声在响时什么也听不到
export function stopBreaths() {
  waitingSounds = waitingSounds.filter(({ name }) => name !== 'breath');
  if (!instruments) return;
  for (const player of PLAYER_VOICES.keys()) stopBreath(instruments, player, Tone.now());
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
