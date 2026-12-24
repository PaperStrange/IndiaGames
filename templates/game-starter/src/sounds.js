import * as Tone from 'tone';
import { readFiles } from './asset-names.js';

// 全部声音与音乐，用 Tone.js 合成，src/assets/ 里同名的录音代替一个声音。
// 哪一件事播放哪个声音写在 src/events.js 里。音量单位是 dB。
//
// 每个声音经过同一条路径：乐器 → limiter → ceiling → master（玩家的音量）→ Tone 的 destination（静音）→ 扬声器。
// tests/sound-browser.mjs 计算每个声音并量出大小：撞碎、受伤、决定胜负、一局结束比音乐大，全部声音同时响也不超过 CEILING_DECIBELS。
// 同一帧里可能触发多次的声音使用 PolySynth；噪声没有 PolySynth，它们通过 triggerNoise 触发。
const MUSIC = {
  bpm: 112,
  bass: ['C2', null, null, 'C2', null, null, 'G1', null, 'A#1', null, null, 'A#1', null, 'G1', null, null],
  hat: [null, null, 'x', null, null, null, 'x', null, null, null, 'x', null, null, 'x', 'x', null],
};
// 一局的最后几秒里音乐上升：速度逐渐到 bpm，每一步都有 hat，低音依次经过 parts，每一部分升高 semitones 个半音。
// 人耳听较高的低音更灵敏，所以低音的 velocity（平时是 1）逐渐降低。音乐因此与平时一样大，每个声音仍然比它大
const MUSIC_ENDING = {
  bpm: 144,
  parts: [
    { semitones: 3, velocity: 0.9 },
    { semitones: 5, velocity: 0.85 },
    { semitones: 7, velocity: 0.8 },
    { semitones: 10, velocity: 0.75 },
  ],
};

// 每个玩家自己的声音，按玩家编号排列。同一件事在两个玩家身上用同样的音名、不同的音色与音区：
// 玩家 1 用方波，低两个八度；玩家 2 用三角波。撞碎的鼓声与 dash 的噪声也一个低、一个高。
// 失去生命的声音（hurt）对两个玩家使用同一种锯齿波，只有音区不同。
//   semitones      音高移动的半音数
//   thump          撞碎时的鼓声
//   recordingRate  播放录音的速度，速度越快声音越高
//   noise          dash 的噪声：type 是噪声的种类，filter 与 hertz 决定留下哪一部分
export const PLAYER_VOICES = [
  {
    oscillator: 'square',
    volume: -7,
    semitones: -24,
    thump: 'C2',
    recordingRate: 1,
    noise: { type: 'pink', filter: 'lowpass', hertz: 700, volume: 9 },
  },
  {
    oscillator: 'triangle',
    volume: -4,
    semitones: 0,
    thump: 'C3',
    recordingRate: 1.6,
    noise: { type: 'white', filter: 'highpass', hertz: 3000, volume: -8 },
  },
];

const PICKUP_NOTES = ['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6'];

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
  }).connect(limiter);
  bass.volume.value = -17;

  const hat = new Tone.NoiseSynth({
    noise: { type: 'white' },
    envelope: { attack: 0.001, decay: 0.03, sustain: 0, release: 0.01 },
  }).connect(limiter);
  hat.volume.value = -27;

  return { voices, whooshes, thump, buzz, horn, bass, hat, limiter, master };
}

// NoiseSynth 只有一个声部，Tone.js 要求它每一次开始的时间都严格晚于上一次。
// 同一时刻的第二次触发顺延 NOISE_START_GAP_SECONDS
const NOISE_START_GAP_SECONDS = 0.002;
const lastNoiseStartSeconds = new WeakMap();

function triggerNoise(noiseSynth, duration, now) {
  const earliestSeconds = (lastNoiseStartSeconds.get(noiseSynth) ?? -Infinity) + NOISE_START_GAP_SECONDS;
  const startSeconds = Math.max(now, earliestSeconds);
  noiseSynth.triggerAttackRelease(duration, startSeconds);
  lastNoiseStartSeconds.set(noiseSynth, startSeconds);
}

// 把音名移到这个玩家的音区
const inRegister = (player, note) => Tone.Frequency(note).transpose(PLAYER_VOICES[player].semitones).toNote();

// 用这个玩家自己的声音播放 notes，它们同时响起。velocity 从 0 到 1，越小声音越小
function playVoice({ voices }, player, notes, duration, now, velocity = 1) {
  voices[player].triggerAttackRelease(notes.map((note) => inRegister(player, note)), duration, now, velocity);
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
  // combo 越高，音高越高
  pickup: (instruments, now, { player, combo }) => {
    const note = PICKUP_NOTES[Math.min(PICKUP_NOTES.length - 1, combo - 1)];
    playVoice(instruments, player, [note], '32n', now);
  },
  dash: ({ whooshes }, now, { player }) => triggerNoise(whooshes[player], '16n', now),
  // 相差半音的两个音同时响 0.05 秒
  refuse: (instruments, now, { player }) => playVoice(instruments, player, ['C#5', 'D5'], 0.05, now, 0.6),
  smash: (instruments, now, { player }) => {
    instruments.thump.triggerAttackRelease(PLAYER_VOICES[player].thump, '8n', now);
    playVoice(instruments, player, ['C6'], '32n', now);
  },
  // 三个音一个比一个高，第一个音带着撞碎时的鼓声，最后一个音留得最久
  overtake: (instruments, now, { player }) => {
    const [first, second, last] = ['C5', 'E5', 'G5'].map((note) => inRegister(player, note));
    instruments.thump.triggerAttackRelease(PLAYER_VOICES[player].thump, '8n', now);
    instruments.horn.triggerAttackRelease(first, '16n', now);
    instruments.horn.triggerAttackRelease(second, '16n', now + 0.09);
    instruments.horn.triggerAttackRelease(last, '4n', now + 0.18);
  },
  hurt: ({ buzz }, now, { player }) => {
    buzz.triggerAttackRelease(inRegister(player, 'A4'), '8n', now);
    buzz.triggerAttackRelease(inRegister(player, 'E4'), '8n', now + 0.12);
  },
  over: ({ thump, horn }, now) => {
    thump.triggerAttackRelease('C2', '8n', now);
    horn.triggerAttackRelease('G4', '8n', now);
    horn.triggerAttackRelease('E4', '8n', now + 0.16);
    horn.triggerAttackRelease(['C4', 'C3'], '4n', now + 0.32);
  },
};

// 录音：名称 → { buffer, gain }。gain 让每段录音最大的 sample 都是 RECORDING_PEAK_DECIBELS，所以录音时离话筒多远没有关系
const RECORDING_PEAK_DECIBELS = -3;
const recordings = new Map();

// urls 是 { 名称: data URI }，见 src/assets.js
export async function loadRecordings(urls) {
  const decode = async (url) => {
    const response = await fetch(url);
    return Tone.getContext().decodeAudioData(await response.arrayBuffer());
  };
  for (const [name, buffer] of await readFiles(urls, 'recording', decode)) {
    const channels = Array.from({ length: buffer.numberOfChannels }, (unused, channel) => buffer.getChannelData(channel));
    const peak = channels.reduce((highest, samples) => samples.reduce((loudest, sample) => Math.max(loudest, Math.abs(sample)), highest), 0);
    if (peak === 0) throw new Error(`the recording "${name}" in src/assets/ is silent`);
    recordings.set(name, { buffer, gain: Tone.dbToGain(RECORDING_PEAK_DECIBELS) / peak });
  }
}

// 每次播放都有自己的 ToneBufferSource，同一段录音因此可以与它自己重叠
function playRecording({ limiter }, { buffer, gain }, now, { player = 0 }) {
  const source = new Tone.ToneBufferSource({ url: buffer, playbackRate: PLAYER_VOICES[player].recordingRate });
  source.connect(limiter).start(now, 0, undefined, gain);
}

// 名称是 name 的声音：有这个名称的录音时是录音，否则是 SOUNDS 的一项
export function triggerSound(instruments, name, now, details) {
  if (recordings.has(name)) playRecording(instruments, recordings.get(name), now, details);
  else SOUNDS[name](instruments, now, details);
}

// 音乐的第 step 步：{ bpm, bass, velocity, hasHat }，bass 是低音的音名，没有低音的时候是 null，velocity 是低音的力度。
// endingProgress 见 setMusicEnding
export function musicStep(step, endingProgress) {
  const bass = MUSIC.bass[step];
  if (endingProgress === null) return { bpm: MUSIC.bpm, bass, velocity: 1, hasHat: MUSIC.hat[step] !== null };
  const { bpm, parts } = MUSIC_ENDING;
  const { semitones, velocity } = parts[Math.min(parts.length - 1, Math.floor(endingProgress * parts.length))];
  return {
    bpm: MUSIC.bpm + (bpm - MUSIC.bpm) * endingProgress,
    bass: bass === null ? null : Tone.Frequency(bass).transpose(semitones).toNote(),
    velocity,
    hasHat: true,
  };
}

let musicEndingProgress = null;

// play scene 在每一帧说明一局的 ending 过去了多少，从 0 到 1；null 是 ending 之外的时间，音乐是平时的样子
export function setMusicEnding(endingProgress) {
  musicEndingProgress = endingProgress;
}

export function startMusic({ bass, hat }) {
  const transport = Tone.getTransport();
  let currentBpm = MUSIC.bpm;
  transport.bpm.value = currentBpm;
  const playStep = (time, step) => {
    const music = musicStep(step, musicEndingProgress);
    if (music.bpm !== currentBpm) {
      transport.bpm.setValueAtTime(music.bpm, time);
      currentBpm = music.bpm;
    }
    if (music.bass !== null) bass.triggerAttackRelease(music.bass, '16n', time, music.velocity);
    if (music.hasHat) hat.triggerAttackRelease('32n', time);
  };
  new Tone.Sequence(playStep, [...MUSIC.bass.keys()], '16n').start(0);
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
    triggerSound(instruments, name, Tone.now(), details);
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
