import * as Tone from 'tone';

// 全部声音与音乐，用 Tone.js 合成，项目里没有音频文件。
// 哪一件事播放哪个声音写在 src/events.js 里。音量单位是 dB。
//
// 每个声音经过同一条路径：乐器 → limiter → ceiling → master（玩家的音量）→ Tone 的 destination（静音）→ 扬声器。
// 音乐的两个乐器在进入 limiter 之前多经过一个 music gain：有玩家插在雪里的时候它关上，房间里的喊声因此听得见。
// tests/sound-browser.mjs 计算每个声音并量出大小：扔人、撞出洞、一局结束比音乐大，全部声音同时响也不超过 CEILING_DECIBELS。
// 同一帧里可能触发多次的声音使用 PolySynth；噪声没有 PolySynth，它们通过 triggerNoise 触发。
const MUSIC = {
  bpm: 112,
  bass: ['C2', null, null, 'C2', null, null, 'G1', null, 'A#1', null, null, 'A#1', null, 'G1', null, null],
  hat: [null, null, 'x', null, null, null, 'x', null, null, null, 'x', null, null, 'x', 'x', null],
};

// 每个玩家自己的声音，按玩家编号排列。同一件事在两个玩家身上用同样的音名、不同的音色与音区：
// 玩家 1 用方波，低两个八度；玩家 2 用三角波。扔人的鼓声与 dash 的噪声也一个低、一个高。
// 撞出洞的声音（hole）对两个玩家使用同一种锯齿波，只有音区不同。
//   semitones  音高移动的半音数
//   thump      扔人时的鼓声
//   noise      dash 的噪声：type 是噪声的种类，filter 与 hertz 决定留下哪一部分
export const PLAYER_VOICES = [
  { oscillator: 'square', volume: -7, semitones: -24, thump: 'C2', noise: { type: 'pink', filter: 'lowpass', hertz: 700, volume: 9 } },
  { oscillator: 'triangle', volume: -4, semitones: 0, thump: 'C3', noise: { type: 'white', filter: 'highpass', hertz: 3000, volume: -8 } },
];

// 有玩家插在雪里时音乐的 gain（0 是没有声音），以及关上与恢复音乐用的秒数
const SNOW_MUSIC_GAIN = 0;
const SNOW_QUIET_SECONDS = 0.08;
const SNOW_RETURN_SECONDS = 0.3;

// 两条腿轮流踢出的两个音，还没有移到玩家的音区
const LEG_NOTES = ['G5', 'C6'];
// 秒针一声之后隔这么久是较轻的第二声；最后十秒里每 0.5 秒走一次，两声因此正好均匀
const CLOCK_TOCK_SECONDS = 0.25;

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

  // 雪外面的腿：短而亮的敲击，是叫房间里的人开口的信号
  const legs = new Tone.PolySynth(Tone.MembraneSynth, {
    pitchDecay: 0.012,
    octaves: 1.5,
    envelope: { attack: 0.001, decay: 0.11, sustain: 0, release: 0.05 },
  }).connect(limiter);
  legs.volume.value = 0;

  // 两张红脸相撞的金属声
  const bell = new Tone.PolySynth(Tone.FMSynth, {
    harmonicity: 1.41,
    modulationIndex: 9,
    envelope: { attack: 0.002, decay: 0.3, sustain: 0, release: 0.2 },
    modulationEnvelope: { attack: 0.002, decay: 0.2, sustain: 0.1, release: 0.2 },
  }).connect(limiter);
  bell.volume.value = -3;

  // 火窜高：低的噪声慢慢涨起，filter 同时打开
  const flareFilter = new Tone.Filter(300, 'lowpass').connect(limiter);
  const flare = new Tone.NoiseSynth({
    noise: { type: 'brown' },
    envelope: { attack: 0.35, decay: 0.8, sustain: 0, release: 0.1 },
  }).connect(flareFilter);
  flare.volume.value = -6;

  const music = new Tone.Gain(1).connect(limiter);

  const bass = new Tone.MonoSynth({
    oscillator: { type: 'square' },
    filter: { Q: 1, type: 'lowpass', rolloff: -24 },
    envelope: { attack: 0.01, decay: 0.15, sustain: 0.2, release: 0.1 },
    filterEnvelope: { attack: 0.01, decay: 0.1, sustain: 0.2, release: 0.1, baseFrequency: 120, octaves: 2.5 },
  }).connect(music);
  bass.volume.value = -17;

  const hat = new Tone.NoiseSynth({
    noise: { type: 'white' },
    envelope: { attack: 0.001, decay: 0.03, sustain: 0, release: 0.01 },
  }).connect(music);
  hat.volume.value = -27;

  // inSnow 是现在插在雪里的玩家，legKicks 是每个玩家踢过的次数
  const inSnow = new Set();
  const legKicks = PLAYER_VOICES.map(() => 0);

  return { voices, whooshes, thump, buzz, horn, legs, bell, flare, flareFilter, bass, hat, music, master, inSnow, legKicks };
}

// 有玩家插在雪里时关上音乐，没有时恢复
function followSnow({ music, inSnow }, now) {
  if (inSnow.size > 0) music.gain.linearRampTo(SNOW_MUSIC_GAIN, SNOW_QUIET_SECONDS, now);
  else music.gain.linearRampTo(1, SNOW_RETURN_SECONDS, now);
}

function clearSnow(instruments, now) {
  instruments.inSnow.clear();
  followSnow(instruments, now);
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
  start: (instruments, now) => {
    clearSnow(instruments, now);
    const { horn } = instruments;
    horn.triggerAttackRelease('C4', '16n', now);
    horn.triggerAttackRelease('G4', '8n', now + 0.12);
  },
  // 音量改变之后播放，让人听到新的大小
  volume: ({ voices }, now) => voices[1].triggerAttackRelease(['C5', 'G5'], '16n', now, 0.6),
  ready: (instruments, now, { player }) => {
    playVoice(instruments, player, ['C5'], '16n', now);
    playVoice(instruments, player, ['G5'], '16n', now + 0.09);
  },
  // 吸气：蓄力开始时两个低的音，蓄满时两个高的音
  runUp: (instruments, now, { player }) => {
    playVoice(instruments, player, ['C5'], '32n', now, 0.5);
    playVoice(instruments, player, ['E5'], '32n', now + 0.08, 0.5);
  },
  full: (instruments, now, { player }) => playVoice(instruments, player, ['C6', 'G6'], '16n', now),
  breathless: (instruments, now, { player }) => {
    playVoice(instruments, player, ['A5'], '32n', now, 0.7);
    playVoice(instruments, player, ['D5'], '16n', now + 0.09, 0.7);
  },
  dash: ({ whooshes }, now, { player }) => triggerNoise(whooshes[player], '16n', now),
  bigDash: (instruments, now, { player }) => {
    triggerNoise(instruments.whooshes[player], '8n', now);
    playVoice(instruments, player, ['G5'], '16n', now);
  },
  miss: (instruments, now, { player }) => playVoice(instruments, player, ['F5', 'E5'], '32n', now, 0.6),
  // 一次冲撞没有结果的每一种原因有自己的声音
  // 撞在墙上：鼓声加上锯齿波的一声闷响，墙板再弹一下
  missWall: ({ thump, buzz }, now, { player }) => {
    thump.triggerAttackRelease(PLAYER_VOICES[player].thump, '16n', now, 0.7);
    buzz.triggerAttackRelease(inRegister(player, 'F4'), '16n', now, 0.8);
    thump.triggerAttackRelease(PLAYER_VOICES[player].thump, '32n', now + 0.09, 0.35);
  },
  // 穿过刚刚站起来的对手：一团雪的噪声，之后是向下跳的两个音
  missSafe: (instruments, now, { player }) => {
    triggerNoise(instruments.whooshes[player], '8n', now);
    playVoice(instruments, player, ['B5'], '32n', now + 0.1, 0.6);
    playVoice(instruments, player, ['F5'], '32n', now + 0.18, 0.6);
  },
  // 扑空：一级一级往下的四个音，比其余的失败声音长
  missNobody: (instruments, now, { player }) => {
    for (const [index, note] of ['A5', 'F5', 'D5', 'A4'].entries()) {
      playVoice(instruments, player, [note], '32n', now + index * 0.11, 0.7 - index * 0.08);
    }
  },
  // 走着的时候墙挡住了路：同一个低音轻轻敲两下
  blocked: (instruments, now, { player }) => {
    playVoice(instruments, player, ['C5'], '64n', now, 0.6);
    playVoice(instruments, player, ['C5'], '64n', now + 0.13, 0.6);
  },
  // 喘不过气之前的提醒：两个相邻的高音快速交替
  lastBreath: (instruments, now, { player }) => {
    for (const [index, note] of ['B5', 'C6', 'B5', 'C6'].entries()) {
      playVoice(instruments, player, [note], 0.03, now + index * 0.06, 0.7);
    }
  },
  // 相差半音的两个音同时响 0.05 秒
  refuse: (instruments, now, { player }) => playVoice(instruments, player, ['C#5', 'D5'], 0.05, now, 0.6),
  // 一方赢的相撞：一声金属撞击，随后是更高的一声，赢家占了上风
  clash: ({ thump, bell }, now) => {
    thump.triggerAttackRelease('G2', '16n', now, 0.4);
    bell.triggerAttackRelease('G4', '16n', now);
    bell.triggerAttackRelease('D6', '8n', now + 0.18);
  },
  // 没有蓄满的相撞：两下闷的轻敲，没有金属声
  clashSmall: ({ thump }, now) => {
    thump.triggerAttackRelease('E3', '32n', now, 0.45);
    thump.triggerAttackRelease('B2', '32n', now + 0.1, 0.3);
  },
  // 一样长的相撞：完全相同的金属和音响两次
  clashSame: ({ thump, bell }, now) => {
    for (const delaySeconds of [0, 0.24]) {
      thump.triggerAttackRelease('G2', '16n', now + delaySeconds, 0.4);
      bell.triggerAttackRelease(['E5', 'F5'], '16n', now + delaySeconds);
    }
  },
  push: (instruments, now, { player }) => {
    instruments.thump.triggerAttackRelease(PLAYER_VOICES[player].thump, '16n', now, 0.6);
    playVoice(instruments, player, ['C5'], '32n', now);
  },
  throw: (instruments, now, { player }) => {
    instruments.thump.triggerAttackRelease(PLAYER_VOICES[player].thump, '8n', now);
    playVoice(instruments, player, ['C6'], '32n', now);
  },
  // player 是被扔出去的玩家
  hole: ({ buzz }, now, { player }) => {
    buzz.triggerAttackRelease(inRegister(player, 'A4'), '8n', now);
    buzz.triggerAttackRelease(inRegister(player, 'E4'), '8n', now + 0.12);
  },
  // 落进雪里，音乐从这一刻起安静下来
  land: (instruments, now, { player }) => {
    triggerNoise(instruments.whooshes[player], '16n', now);
    instruments.thump.triggerAttackRelease(PLAYER_VOICES[player].thump, '32n', now, 0.3);
    instruments.inSnow.add(player);
    followSnow(instruments, now);
  },
  // 露在雪外面的腿踢一次，两条腿轮流，一高一低
  kick: (instruments, now, { player }) => {
    const note = LEG_NOTES[instruments.legKicks[player] % LEG_NOTES.length];
    instruments.legKicks[player] += 1;
    instruments.legs.triggerAttackRelease(inRegister(player, note), '32n', now);
  },
  dig: ({ whooshes }, now, { player }) => triggerNoise(whooshes[player], '32n', now),
  standUp: (instruments, now, { player }) => {
    instruments.inSnow.delete(player);
    followSnow(instruments, now);
    playVoice(instruments, player, ['E5'], '32n', now);
    playVoice(instruments, player, ['A5'], '32n', now + 0.07);
  },
  // 独自在里面的人的秒针：一声高，一声低而轻
  warm: (instruments, now, { player }) => {
    playVoice(instruments, player, ['G5'], '64n', now, 0.5);
    playVoice(instruments, player, ['D5'], '64n', now + CLOCK_TOCK_SECONDS, 0.3);
  },
  // 最后十秒：火窜高，号声响起
  finale: ({ horn, flare, flareFilter }, now) => {
    flareFilter.frequency.setValueAtTime(300, now);
    flareFilter.frequency.exponentialRampToValueAtTime(2500, now + 0.6);
    triggerNoise(flare, 0.7, now);
    for (const [index, note] of ['G4', 'G4', 'C5'].entries()) horn.triggerAttackRelease(note, '16n', now + index * 0.14);
  },
  over: (instruments, now) => {
    clearSnow(instruments, now);
    const { thump, horn } = instruments;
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
