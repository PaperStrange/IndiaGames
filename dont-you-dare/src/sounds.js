import * as Tone from 'tone';
import { planCatch, planFall, planPush, planPutBack, planRock, planSmash } from './china.js';

// 全部声音与音乐，用 Tone.js 合成，项目里没有音频文件。
// 哪一件事播放哪个声音写在 src/events.js 里。音量单位是 dB。
//
// 每个声音经过同一条路径：乐器 → limiter → ceiling → master（玩家的音量）→ Tone 的 destination（静音）→ 扬声器。
// tests/sound-browser.mjs 计算每个声音并量出大小：音乐最小，push 在中间，smash 与一局结束最大，全部声音同时响也不超过 CEILING_DECIBELS。
// 同一帧里可能触发多次的声音使用 PolySynth；噪声没有 PolySynth，它们通过 triggerNoise 触发。
//
// 瓷器的六个声音（push、rock、fall、smash、catch、putBack）的 details 是 { player, role, kind, strength }：
// 音色与音区跟随 role（cat 低，butler 亮），因为两个玩家每一局交换角色。ready 与 refuse 跟随 player。

// 两小节的循环，蹑手蹑脚，每一项是一个八分音符
const MUSIC = {
  bpm: 112,
  bass: ['D2', null, null, 'A2', null, null, 'G#2', null, 'G2', null, null, 'C3', null, 'C#3', null, null],
  lead: [null, null, 'F4', null, 'A4', null, null, null, null, 'E4', null, null, 'A#3', null, null, null],
  brush: [null, null, 'x', null, null, null, 'x', null, null, null, 'x', null, null, null, 'x', 'x'],
};

// 每个玩家自己的声音，按玩家编号排列。semitones 是音名移动的半音数
export const PLAYER_VOICES = [
  { oscillator: 'square', volume: -7, semitones: -24 },
  { oscillator: 'triangle', volume: -4, semitones: 0 },
];

// 每个角色演奏瓷器的方式：semitones 移动音高，modulationIndex 越大声音越亮
export const ROLE_VOICES = {
  cat: { semitones: -7, modulationIndex: 1.5 },
  butler: { semitones: 0, modulationIndex: 4 },
};

// 瓷器的大小，单位是 dB
const CLINK_VOLUME = -3;
const RING_VOLUME = -9;
const SHARD_VOLUME = -8;
const CRACK_VOLUME = -3;
const SCRAPE_VOLUME = -14;
const KNOCK_VOLUME = -5;
const WHISTLE_VOLUME = -20;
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

function createNoise(type, envelope, filter, volume, output) {
  const noise = new Tone.NoiseSynth({ noise: { type }, envelope }).chain(new Tone.Filter(filter), output);
  noise.volume.value = volume;
  return noise;
}

// 一个角色的三种瓷器乐器：clink 与 shard 是 FM 合成的非整数泛音，ring 是长鸣
function createChinaVoice({ modulationIndex }, output) {
  const porcelain = (harmonicity, index, decay, volume) =>
    createPolySynth(
      Tone.FMSynth,
      {
        harmonicity,
        modulationIndex: index,
        envelope: { attack: 0.001, decay, sustain: 0, release: 0.03 },
        modulationEnvelope: { attack: 0.001, decay: decay / 2, sustain: 0, release: 0.03 },
      },
      volume,
      output,
    );
  return {
    clink: porcelain(3.5, modulationIndex, 0.07, CLINK_VOLUME),
    shard: porcelain(5.3, modulationIndex * 2, 0.14, SHARD_VOLUME),
    ring: porcelain(2.76, modulationIndex / 4, 0.6, RING_VOLUME),
  };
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

  const china = Object.fromEntries(Object.entries(ROLE_VOICES).map(([role, voice]) => [role, createChinaVoice(voice, limiter)]));

  const scrape = createNoise('pink', { attack: 0.004, decay: 0.2, sustain: 0.4, release: 0.02 }, { frequency: 2400, type: 'bandpass', Q: 1.5 }, SCRAPE_VOLUME, limiter);
  const crack = createNoise('white', { attack: 0.0005, decay: 0.11, sustain: 0, release: 0.02 }, { frequency: 2500, type: 'highpass' }, CRACK_VOLUME, limiter);

  const knock = createPolySynth(
    Tone.MembraneSynth,
    { pitchDecay: 0.02, octaves: 2, envelope: { attack: 0.001, decay: 0.14, sustain: 0, release: 0.03 } },
    KNOCK_VOLUME,
    limiter,
  );

  // MembraneSynth 从音高的 octaves 倍滑到音高，pitchDecay 足够长就是下滑的哨音
  const whistle = createPolySynth(
    Tone.MembraneSynth,
    { pitchDecay: 0.4, octaves: 3, oscillator: { type: 'sine' }, envelope: { attack: 0.02, decay: 0.4, sustain: 0.6, release: 0.04 } },
    WHISTLE_VOLUME,
    limiter,
  );

  const thump = createPolySynth(
    Tone.MembraneSynth,
    { pitchDecay: 0.04, octaves: 5, envelope: { attack: 0.001, decay: 0.3, sustain: 0, release: 0.1 } },
    2,
    limiter,
  );

  const horn = createPolySynth(
    Tone.Synth,
    { oscillator: { type: 'fatsquare', count: 3, spread: 18 }, envelope: { attack: 0.01, decay: 0.3, sustain: 0.2, release: 0.2 } },
    -11,
    limiter,
  );

  const bass = new Tone.MonoSynth({
    oscillator: { type: 'triangle' },
    filter: { Q: 1, type: 'lowpass', rolloff: -24 },
    envelope: { attack: 0.005, decay: 0.16, sustain: 0, release: 0.05 },
    filterEnvelope: { attack: 0.005, decay: 0.1, sustain: 0.2, release: 0.1, baseFrequency: 150, octaves: 2 },
  }).connect(limiter);
  bass.volume.value = -20;

  const lead = new Tone.Synth({
    oscillator: { type: 'triangle' },
    envelope: { attack: 0.003, decay: 0.09, sustain: 0, release: 0.04 },
  }).connect(limiter);
  lead.volume.value = -26;

  const brush = new Tone.NoiseSynth({
    noise: { type: 'pink' },
    envelope: { attack: 0.008, decay: 0.05, sustain: 0, release: 0.01 },
  }).connect(limiter);
  brush.volume.value = -34;

  // 每个声音上一次的计划，下一次因此换一种变化
  const lastPlans = {};

  return { voices, china, scrape, crack, knock, whistle, thump, horn, bass, lead, brush, master, lastPlans };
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

function playGrain(instruments, role, now, { layer, start, pitch, velocity, seconds }) {
  const time = now + start;
  if (layer === 'scrape' || layer === 'crack') {
    triggerNoise(instruments[layer], seconds, time, velocity);
    return;
  }
  // knock 与 whistle 是房间里的声音，音高不随角色改变
  const isRoomSound = layer === 'knock' || layer === 'whistle';
  const synth = isRoomSound ? instruments[layer] : instruments.china[role][layer];
  const hertz = Tone.mtof(pitch + (isRoomSound ? 0 : ROLE_VOICES[role].semitones));
  synth.triggerAttackRelease(hertz, seconds, time, velocity);
}

const playPlanned = (name, planner) => (instruments, now, { role, kind, strength }) => {
  const plan = planner(kind, instruments.lastPlans[name]?.variation ?? null, strength, Math.random);
  instruments.lastPlans[name] = plan;
  for (const grain of plan.grains) playGrain(instruments, role, now, grain);
};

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
  // 相差半音的两个音同时响 0.05 秒
  refuse: (instruments, now, { player }) => playVoice(instruments, player, ['C#5', 'D5'], 0.05, now, 0.5),
  push: playPlanned('push', planPush),
  rock: playPlanned('rock', planRock),
  fall: playPlanned('fall', planFall),
  smash: playPlanned('smash', planSmash),
  catch: playPlanned('catch', planCatch),
  putBack: playPlanned('putBack', planPutBack),
  over: ({ thump, horn }, now) => {
    thump.triggerAttackRelease('C2', '8n', now);
    horn.triggerAttackRelease(['G4', 'G5'], '8n', now);
    horn.triggerAttackRelease(['E4', 'E5'], '8n', now + 0.16);
    horn.triggerAttackRelease(['C4', 'C5', 'C3'], '4n', now + 0.32);
  },
};

export function startMusic({ bass, lead, brush }) {
  const transport = Tone.getTransport();
  transport.bpm.value = MUSIC.bpm;
  // 页面停顿之后，Sequence 一次补上停顿里的全部音，它们会在同一时刻开始，Tone.js 因此抛出错误。所以跳过时间已经过去的音
  const isPast = (time) => time < Tone.immediate();
  new Tone.Sequence((time, note) => isPast(time) || bass.triggerAttackRelease(note, '16n', time), MUSIC.bass, '8n').start(0);
  new Tone.Sequence((time, note) => isPast(time) || lead.triggerAttackRelease(note, '16n', time), MUSIC.lead, '8n').start(0);
  new Tone.Sequence((time) => isPast(time) || brush.triggerAttackRelease('32n', time), MUSIC.brush, '8n').start(0);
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

// 瓷器声音 name 最近一次播放的计划，还没有播放过时是 null。tests/sound-browser.mjs 读取它
export const lastPlan = (name) => instruments?.lastPlans[name] ?? null;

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
