import * as Tone from 'tone';

// 全部声音与音乐，用 Tone.js 合成，项目里没有音频文件。
// 哪一件事播放哪个声音写在 src/events.js 里。音量单位是 dB。
//
// 每个声音经过同一条路径：乐器 → limiter → ceiling → master（玩家的音量）→ Tone 的 destination（静音）→ 扬声器。
// tests/sound-browser.mjs 计算每个声音并量出大小：抓住小偷、一局结束比音乐大，全部声音同时响也不超过 CEILING_DECIBELS。
// 同一帧里可能触发多次的声音使用 PolySynth；噪声没有 PolySynth，它们通过 triggerNoise 触发。

// 两段音乐都是两小节、32 个十六分音符的循环，一直同时运行，听到哪一段由各自的 bus 音量决定。
//   day    晾衣服时整齐、有礼貌的 C 大调
//   night  低而稀疏、踮着脚走的半音旋律
const MUSIC = {
  bpm: 112,
  day: {
    tune: [
      'E5', null, 'G5', null, 'C6', null, 'G5', null, 'A5', null, 'G5', null, 'E5', null, null, null,
      'F5', null, 'A5', null, 'D6', null, 'A5', null, 'G5', null, 'B5', null, 'C6', null, null, null,
    ],
    bass: [
      'C3', null, null, null, 'G3', null, null, null, 'C3', null, null, null, 'G3', null, null, null,
      'F3', null, null, null, 'C3', null, null, null, 'G2', null, null, null, 'C3', null, null, null,
    ],
    click: [
      null, null, null, null, 'x', null, null, null, null, null, null, null, 'x', null, null, null,
      null, null, null, null, 'x', null, null, null, null, null, null, null, 'x', null, null, null,
    ],
  },
  night: {
    tune: [
      null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null,
      null, null, null, null, null, null, 'E4', null, 'F4', null, 'E4', null, null, null, null, null,
    ],
    bass: [
      'A1', null, null, null, 'C2', null, null, null, 'D2', null, 'D#2', null, 'E2', null, null, null,
      'A1', null, null, null, 'C2', null, null, null, 'D#2', null, 'D2', null, null, null, 'G#1', null,
    ],
    click: [
      null, null, null, null, null, null, 'x', null, null, null, null, null, null, null, 'x', null,
      null, null, null, null, null, null, 'x', null, null, null, null, null, null, null, 'x', 'x',
    ],
  },
};

// 播放这些声音时，音乐换成对应的一段
const MUSIC_MOOD_OF_SOUND = { start: 'day', dusk: 'night', dawn: 'day', over: 'day' };
const MUSIC_FADE_SECONDS = 0.4;
// 玩家现在所处的时段。playSound 在声音还不能播放时也记录它，夜里才启动的声音因此从 night 音乐开始
let musicMood = 'day';

// 每个玩家自己的声音，按玩家编号排列。同一件事在两个玩家身上用同样的音名、不同的音色与音区：
// 玩家 1 用方波，低两个八度；玩家 2 用三角波。抓住小偷的鼓声与 lunge 的噪声也一个低、一个高。
//   semitones  音高移动的半音数
//   thump      抓住小偷时的鼓声
//   noise      lunge 的噪声：type 是噪声的种类，filter 与 hertz 决定留下哪一部分
export const PLAYER_VOICES = [
  { oscillator: 'square', volume: -7, semitones: -24, thump: 'C2', noise: { type: 'pink', filter: 'lowpass', hertz: 700, volume: 9 } },
  { oscillator: 'triangle', volume: -4, semitones: 0, thump: 'C3', noise: { type: 'white', filter: 'highpass', hertz: 3000, volume: -8 } },
];

// 手里的袜子越多，得到下一只的音越高；分数越高的一条草地，计数的音越高
const RECEIVE_NOTES = ['C5', 'E5', 'G5'];
const COUNT_NOTES = ['D5', 'G5', 'B5'];
// 一个黎明最多有几十只袜子在 1.3 秒里计数。同一个玩家的两个计数音至少相隔这么久，听起来是均匀的嘀嗒声
const COUNT_MINIMUM_GAP_SECONDS = 0.075;

// 重复的声音每次在这个范围里改变一点音高，单位是音分（半音的百分之一）
const PITCH_VARIATION_CENTS = 30;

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

// 一段音乐的三件乐器，都接到这一段自己的 bus
function createMusicPart(output, mood, { tune, bass, click }) {
  const bus = new Tone.Gain(mood === musicMood ? 1 : 0).connect(output);
  const tuneSynth = new Tone.Synth(tune.options).connect(bus);
  tuneSynth.volume.value = tune.volume;
  const bassSynth = new Tone.MonoSynth(bass.options).connect(bus);
  bassSynth.volume.value = bass.volume;
  const clickSynth = new Tone.NoiseSynth(click.options).chain(new Tone.Filter(click.hertz, 'bandpass'), bus);
  clickSynth.volume.value = click.volume;
  return { bus, tune: tuneSynth, bass: bassSynth, click: clickSynth };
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

  const horn = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: 'fatsquare', count: 3, spread: 18 },
    envelope: { attack: 0.01, decay: 0.3, sustain: 0.2, release: 0.2 },
  }).connect(limiter);
  horn.volume.value = -8;

  const music = {
    day: createMusicPart(limiter, 'day', {
      tune: { options: { oscillator: { type: 'triangle' }, envelope: { attack: 0.005, decay: 0.16, sustain: 0, release: 0.05 } }, volume: -18 },
      bass: {
        options: {
          oscillator: { type: 'triangle' },
          envelope: { attack: 0.01, decay: 0.2, sustain: 0, release: 0.05 },
          filterEnvelope: { attack: 0.01, decay: 0.1, sustain: 0.5, release: 0.1, baseFrequency: 300, octaves: 2 },
        },
        volume: -16,
      },
      click: { options: { noise: { type: 'white' }, envelope: { attack: 0.001, decay: 0.02, sustain: 0, release: 0.01 } }, hertz: 2500, volume: -22 },
    }),
    night: createMusicPart(limiter, 'night', {
      tune: { options: { oscillator: { type: 'sine' }, envelope: { attack: 0.02, decay: 0.2, sustain: 0, release: 0.1 } }, volume: -19 },
      bass: {
        options: {
          oscillator: { type: 'square' },
          filter: { Q: 1, type: 'lowpass', rolloff: -24 },
          envelope: { attack: 0.01, decay: 0.14, sustain: 0, release: 0.08 },
          filterEnvelope: { attack: 0.01, decay: 0.1, sustain: 0.2, release: 0.1, baseFrequency: 100, octaves: 2.5 },
        },
        volume: -16,
      },
      click: { options: { noise: { type: 'pink' }, envelope: { attack: 0.001, decay: 0.03, sustain: 0, release: 0.01 } }, hertz: 5000, volume: -22 },
    }),
  };

  return { voices, whooshes, thump, horn, music, master };
}

// 在 now 开始把音乐换成 mood 这一段
function turnMusic({ music }, mood, now) {
  for (const [name, { bus }] of Object.entries(music)) bus.gain.linearRampTo(name === mood ? 1 : 0, MUSIC_FADE_SECONDS, now);
}

// NoiseSynth 只有一个声部，Tone.js 要求它每一次开始的时间都严格晚于上一次。
// 同一时刻的第二次触发顺延 NOISE_START_GAP_SECONDS
const NOISE_START_GAP_SECONDS = 0.002;
const lastNoiseStartSeconds = new WeakMap();

function triggerNoise(noiseSynth, duration, now, velocity) {
  const earliestSeconds = (lastNoiseStartSeconds.get(noiseSynth) ?? -Infinity) + NOISE_START_GAP_SECONDS;
  const startSeconds = Math.max(now, earliestSeconds);
  noiseSynth.triggerAttackRelease(duration, startSeconds, velocity);
  lastNoiseStartSeconds.set(noiseSynth, startSeconds);
}

// 把音名移到这个玩家的音区，返回频率，带一点随机的音高变化
const inRegister = (player, note) => {
  const semitones = PLAYER_VOICES[player].semitones + ((Math.random() * 2 - 1) * PITCH_VARIATION_CENTS) / 100;
  return Tone.Frequency(note).toFrequency() * 2 ** (semitones / 12);
};

// 用这个玩家自己的声音播放 notes，它们同时响起。velocity 从 0 到 1，越小声音越小
function playVoice({ voices }, player, notes, duration, now, velocity = 1) {
  voices[player].triggerAttackRelease(notes.map((note) => inRegister(player, note)), duration, now, velocity);
}

const lastCountSeconds = new WeakMap();

// 每个声音是 (instruments, now, details) => void，details 说明见 src/feel.js 的 happen
export const SOUNDS = {
  start: (instruments, now) => {
    turnMusic(instruments, MUSIC_MOOD_OF_SOUND.start, now);
    instruments.horn.triggerAttackRelease('C4', '16n', now);
    instruments.horn.triggerAttackRelease('G4', '8n', now + 0.12);
  },
  // 音量改变之后播放，让人听到新的大小
  volume: ({ voices }, now) => voices[1].triggerAttackRelease(['C5', 'G5'], '16n', now, 0.6),
  ready: (instruments, now, { player }) => {
    playVoice(instruments, player, ['C5'], '16n', now);
    playVoice(instruments, player, ['G5'], '16n', now + 0.09);
  },
  receive: (instruments, now, { player, socks }) => playVoice(instruments, player, [RECEIVE_NOTES[socks - 1]], '32n', now),
  // 整齐地夹好：向上的两个音
  hang: (instruments, now, { player }) => {
    playVoice(instruments, player, ['C5'], '32n', now);
    playVoice(instruments, player, ['G5'], '16n', now + 0.06);
  },
  // 做贼：相差半音的两个踮脚的音，然后一把抓走
  snatch: (instruments, now, { player }) => {
    playVoice(instruments, player, ['D5'], '32n', now, 0.7);
    playVoice(instruments, player, ['D#5'], '32n', now + 0.06, 0.8);
    playVoice(instruments, player, ['A5'], '16n', now + 0.12);
  },
  catch: (instruments, now, { player }) => {
    instruments.thump.triggerAttackRelease(PLAYER_VOICES[player].thump, '8n', now);
    playVoice(instruments, player, ['G5'], '32n', now);
    playVoice(instruments, player, ['C6'], '16n', now + 0.07);
  },
  lunge: ({ whooshes }, now, { player }) => triggerNoise(whooshes[player], '16n', now, 0.85 + Math.random() * 0.15),
  // 邻居的面具戴上了：下行的半音，停在低处
  dusk: (instruments, now) => {
    turnMusic(instruments, MUSIC_MOOD_OF_SOUND.dusk, now);
    instruments.horn.triggerAttackRelease('E4', '16n', now);
    instruments.horn.triggerAttackRelease('D#4', '16n', now + 0.14);
    instruments.horn.triggerAttackRelease(['A3', 'C4'], '4n', now + 0.3);
  },
  // 早上好：向上的大三和弦
  dawn: (instruments, now) => {
    turnMusic(instruments, MUSIC_MOOD_OF_SOUND.dawn, now);
    instruments.horn.triggerAttackRelease('C4', '16n', now);
    instruments.horn.triggerAttackRelease('E4', '16n', now + 0.12);
    instruments.horn.triggerAttackRelease(['G4', 'C5'], '8n', now + 0.24);
  },
  count: (instruments, now, { player, points }) => {
    const voice = instruments.voices[player];
    if (now - (lastCountSeconds.get(voice) ?? -Infinity) < COUNT_MINIMUM_GAP_SECONDS) return;
    lastCountSeconds.set(voice, now);
    playVoice(instruments, player, [COUNT_NOTES[points - 1]], '32n', now, 0.7);
  },
  over: (instruments, now) => {
    const { thump, horn } = instruments;
    turnMusic(instruments, MUSIC_MOOD_OF_SOUND.over, now);
    thump.triggerAttackRelease('C2', '8n', now);
    horn.triggerAttackRelease('G4', '8n', now);
    horn.triggerAttackRelease('E4', '8n', now + 0.16);
    horn.triggerAttackRelease(['C4', 'C3'], '4n', now + 0.32);
  },
};

export function startMusic({ music }) {
  const transport = Tone.getTransport();
  transport.bpm.value = MUSIC.bpm;
  for (const [mood, part] of Object.entries(music)) {
    for (const line of ['tune', 'bass']) {
      new Tone.Sequence((time, note) => part[line].triggerAttackRelease(note, '16n', time), MUSIC[mood][line], '16n').start(0);
    }
    new Tone.Sequence((time) => part.click.triggerAttackRelease('32n', time), MUSIC[mood].click, '16n').start(0);
  }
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
  if (Object.hasOwn(MUSIC_MOOD_OF_SOUND, name)) musicMood = MUSIC_MOOD_OF_SOUND[name];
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
