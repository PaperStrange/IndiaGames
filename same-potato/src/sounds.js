import * as Tone from 'tone';

// 全部声音与音乐，用 Tone.js 合成，项目里没有音频文件。
// 哪一件事播放哪个声音写在 src/events.js 里。音量单位是 dB。
//
// 每个声音经过同一条路径：乐器 → limiter → ceiling → master（玩家的音量）→ Tone 的 destination（静音）→ 扬声器。
// tests/sound-browser.mjs 计算每个声音并量出大小：爆开与一局结束比音乐大，全部声音同时响也不超过 CEILING_DECIBELS。
// 同一帧里可能触发多次的声音使用 PolySynth；噪声没有 PolySynth，它们通过 triggerNoise 触发。
const MUSIC = {
  bpm: 112,
  bass: ['C2', null, null, 'C2', null, null, 'G1', null, 'A#1', null, null, 'A#1', null, 'G1', null, null],
  hat: [null, null, 'x', null, null, null, 'x', null, null, null, 'x', null, null, 'x', 'x', null],
};

// 每个玩家自己的声音，按玩家编号排列。同一件事在两个玩家身上用同样的音名、不同的音色与音区：
// 玩家 1 用方波，低两个八度；玩家 2 用三角波。爆开时的鼓声与噪声也一个低、一个高。
//   semitones  音高移动的半音数
//   thump      爆开时的鼓声
//   noise      爆开时的噪声：type 是噪声的种类，filter 与 hertz 决定留下哪一部分
export const PLAYER_VOICES = [
  { oscillator: 'square', volume: -7, semitones: -24, thump: 'C2', noise: { type: 'pink', filter: 'lowpass', hertz: 700, volume: 9 } },
  { oscillator: 'triangle', volume: -4, semitones: 0, thump: 'C3', noise: { type: 'white', filter: 'highpass', hertz: 3000, volume: -8 } },
];

// 叫声的音高跟随价格：每涨一级升高 SQUEAK_SEMITONES_PER_STEP 个半音
const SQUEAK_NOTE = 'C5';
const SQUEAK_SEMITONES_PER_STEP = 0.75;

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

// 一个 PolySynth 同时能响的音的数量。声部用到时才创建，所以平时的一局只有几个。
// 数量不够时 Tone.js 丢掉那个音，tests/sound-browser.mjs 在这时停下
const MOST_NOTES_AT_ONCE = 64;

const createPolySynth = (voice, volume, options) => new Tone.PolySynth({ voice, volume, maxPolyphony: MOST_NOTES_AT_ONCE, options });

// 在 Tone 当前的 context 里创建全部乐器，返回 SOUNDS 与 startMusic 使用的 instruments
export function createInstruments() {
  const master = new Tone.Volume(volumeDecibels()).toDestination();
  // WaveShaper 把超出 −1 到 1 的输入当作 −1 或 1，所以输出有确定的上限
  const ceiling = new Tone.WaveShaper(belowCeiling, 8192).connect(master);
  const limiter = new Tone.Limiter(LIMITER_THRESHOLD_DECIBELS).connect(ceiling);

  const voices = PLAYER_VOICES.map(({ oscillator, volume }) =>
    createPolySynth(Tone.Synth, volume, {
      oscillator: { type: oscillator },
      envelope: { attack: 0.005, decay: 0.09, sustain: 0, release: 0.06 },
    }).connect(limiter),
  );

  const blasts = PLAYER_VOICES.map(({ noise: { type, filter, hertz, volume } }) => {
    const blast = new Tone.NoiseSynth({
      noise: { type },
      envelope: { attack: 0.002, decay: 0.3, sustain: 0, release: 0.05 },
    }).chain(new Tone.Filter(hertz, filter), limiter);
    blast.volume.value = volume;
    return blast;
  });

  const thump = createPolySynth(Tone.MembraneSynth, 0, {
    pitchDecay: 0.04,
    octaves: 5,
    envelope: { attack: 0.001, decay: 0.22, sustain: 0, release: 0.1 },
  }).connect(limiter);

  const buzz = createPolySynth(Tone.Synth, -4, {
    oscillator: { type: 'sawtooth' },
    envelope: { attack: 0.005, decay: 0.18, sustain: 0, release: 0.08 },
  }).connect(limiter);

  const horn = createPolySynth(Tone.Synth, -8, {
    oscillator: { type: 'fatsquare', count: 3, spread: 18 },
    envelope: { attack: 0.01, decay: 0.3, sustain: 0.2, release: 0.2 },
  }).connect(limiter);

  // 铃声：两个相差不到整数倍的音，慢慢变小
  const bell = createPolySynth(Tone.FMSynth, 0, {
    harmonicity: 3.5,
    modulationIndex: 6,
    envelope: { attack: 0.002, decay: 0.7, sustain: 0, release: 0.2 },
  }).connect(limiter);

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

  return { voices, blasts, thump, buzz, horn, bell, bass, hat, master };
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

// 把音移到这个玩家的音区，note 是音名或者 hertz，返回 hertz
const inRegister = (player, note) => Tone.Frequency(note).transpose(PLAYER_VOICES[player].semitones).toFrequency();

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
  // 音量改变之后播放，让人听到新的大小
  volume: ({ voices }, now) => voices[1].triggerAttackRelease(['C5', 'G5'], '16n', now, 0.6),
  ready: (instruments, now, { player }) => {
    playVoice(instruments, player, ['C5'], '16n', now);
    playVoice(instruments, player, ['G5'], '16n', now + 0.09);
  },
  // 新的 potato 出现
  appear: (instruments, now, { player }) => playVoice(instruments, player, ['C5'], '16n', now),
  // potato 的叫声，价格越高，音高越高。它的高低来自拿着 potato 的玩家的音区
  squeak: (instruments, now, { player, step }) => {
    const hertz = Tone.Frequency(SQUEAK_NOTE).transpose(step * SQUEAK_SEMITONES_PER_STEP).toFrequency();
    playVoice(instruments, player, [hertz], '32n', now, 0.7);
  },
  // 卖出是向上的两个音，买下是向下的两个音
  sell: (instruments, now, { player }) => {
    playVoice(instruments, player, ['E5'], '32n', now);
    playVoice(instruments, player, ['B5'], '16n', now + 0.06);
  },
  grab: (instruments, now, { player }) => {
    playVoice(instruments, player, ['B5'], '32n', now);
    playVoice(instruments, player, ['E5'], '16n', now + 0.06);
  },
  // 相差半音的两个音同时响 0.05 秒
  refuse: (instruments, now, { player }) => playVoice(instruments, player, ['C#5', 'D5'], 0.05, now, 0.6),
  burst: ({ blasts, thump }, now, { player }) => {
    thump.triggerAttackRelease(PLAYER_VOICES[player].thump, '8n', now);
    triggerNoise(blasts[player], '4n', now);
  },
  bell: ({ bell }, now) => {
    for (const delaySeconds of [0, 0.22, 0.44]) bell.triggerAttackRelease(['A5', 'E6'], '4n', now + delaySeconds);
  },
  broke: ({ buzz, thump }, now) => {
    buzz.triggerAttackRelease('A4', '8n', now);
    buzz.triggerAttackRelease('E4', '8n', now + 0.16);
    buzz.triggerAttackRelease(['A3', 'A2'], '4n', now + 0.32);
    thump.triggerAttackRelease('C2', '8n', now + 0.32);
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
