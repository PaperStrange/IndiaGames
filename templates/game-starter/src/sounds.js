import * as Tone from 'tone';

// 全部声音与音乐，用 Tone.js 合成，项目里没有音频文件。
// 哪一件事播放哪个声音写在 src/events.js 里。音量单位是 dB。
// 同一帧里可能触发多次的声音使用 PolySynth；噪声没有 PolySynth，它们通过 triggerNoise 触发。
const MUSIC = {
  bpm: 112,
  bass: ['C2', null, null, 'C2', null, null, 'G1', null, 'A#1', null, null, 'A#1', null, 'G1', null, null],
  hat: [null, null, 'x', null, null, null, 'x', null, null, null, 'x', null, null, 'x', 'x', null],
};

// 每个玩家的 dash 有自己的噪声，按玩家编号排列，两个玩家同时 dash 时各用一个声部。
// white 比 pink 明亮，所以音量更低
const DASH_NOISES = [
  { type: 'pink', volume: -16 },
  { type: 'white', volume: -20 },
];

const PICKUP_NOTES = ['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6'];
const READY_NOTES = ['C5', 'E5'];

let instruments;

function createInstruments() {
  const blip = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: 'triangle' },
    envelope: { attack: 0.005, decay: 0.09, sustain: 0, release: 0.06 },
  }).toDestination();
  blip.volume.value = -12;

  const thump = new Tone.PolySynth(Tone.MembraneSynth, {
    pitchDecay: 0.04,
    octaves: 5,
    envelope: { attack: 0.001, decay: 0.22, sustain: 0, release: 0.1 },
  }).toDestination();
  thump.volume.value = -8;

  const buzz = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: 'sawtooth' },
    envelope: { attack: 0.005, decay: 0.18, sustain: 0, release: 0.08 },
  }).toDestination();
  buzz.volume.value = -14;

  const whooshes = DASH_NOISES.map(({ type, volume }) => {
    const whoosh = new Tone.NoiseSynth({
      noise: { type },
      envelope: { attack: 0.002, decay: 0.12, sustain: 0, release: 0.03 },
    }).toDestination();
    whoosh.volume.value = volume;
    return whoosh;
  });

  const bass = new Tone.MonoSynth({
    oscillator: { type: 'square' },
    filter: { Q: 1, type: 'lowpass', rolloff: -24 },
    envelope: { attack: 0.01, decay: 0.15, sustain: 0.2, release: 0.1 },
    filterEnvelope: { attack: 0.01, decay: 0.1, sustain: 0.2, release: 0.1, baseFrequency: 120, octaves: 2.5 },
  }).toDestination();
  bass.volume.value = -22;

  const hat = new Tone.NoiseSynth({
    noise: { type: 'white' },
    envelope: { attack: 0.001, decay: 0.03, sustain: 0, release: 0.01 },
  }).toDestination();
  hat.volume.value = -32;

  return { blip, thump, buzz, whooshes, bass, hat };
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

// 每个声音是 (now, details) => void，details 说明见 src/feel.js 的 happen
export const SOUNDS = {
  start: (now) => {
    instruments.blip.triggerAttackRelease('C5', '16n', now);
    instruments.blip.triggerAttackRelease('G5', '16n', now + 0.09);
  },
  choose: (now) => instruments.blip.triggerAttackRelease('E5', '32n', now),
  // 每个玩家有自己的音高
  ready: (now, { player }) => instruments.blip.triggerAttackRelease(READY_NOTES[player], '16n', now),
  // combo 越高，音高越高
  pickup: (now, { combo }) => {
    const note = PICKUP_NOTES[Math.min(PICKUP_NOTES.length - 1, combo - 1)];
    instruments.blip.triggerAttackRelease(note, '32n', now);
  },
  dash: (now, { player }) => triggerNoise(instruments.whooshes[player], '16n', now),
  // 相差半音的两个音同时响 0.05 秒
  refuse: (now) => instruments.blip.triggerAttackRelease(['C#4', 'D4'], 0.05, now),
  smash: (now) => {
    instruments.thump.triggerAttackRelease('C2', '8n', now);
    instruments.blip.triggerAttackRelease('C6', '32n', now);
  },
  hurt: (now) => {
    instruments.buzz.triggerAttackRelease('A2', '8n', now);
    instruments.buzz.triggerAttackRelease('E2', '8n', now + 0.12);
  },
  over: (now) => {
    instruments.blip.triggerAttackRelease('G4', '8n', now);
    instruments.blip.triggerAttackRelease('E4', '8n', now + 0.16);
    instruments.blip.triggerAttackRelease('C4', '4n', now + 0.32);
  },
};

// 浏览器在玩家的第一次手势之前让 AudioContext 保持 suspended。main.js 在每一次手势里调用 startAudio。
// AudioContext 开始运行之后，乐器与音乐只创建一次。游戏的进行不等待声音：没有手势时一局照样开始，声音随后加入
export async function startAudio() {
  if (isAudioRunning()) return;
  await Tone.start();
  if (!instruments) {
    instruments = createInstruments();
    startMusic();
  }
  playWaitingSounds();
}

function isAudioRunning() {
  return instruments !== undefined && Tone.getContext().state === 'running';
}

function startMusic() {
  const transport = Tone.getTransport();
  transport.bpm.value = MUSIC.bpm;
  new Tone.Sequence((time, note) => instruments.bass.triggerAttackRelease(note, '16n', time), MUSIC.bass, '16n').start(0);
  new Tone.Sequence((time) => instruments.hat.triggerAttackRelease('32n', time), MUSIC.hat, '16n').start(0);
  transport.start();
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
    SOUNDS[name](Tone.now(), details);
    return;
  }
  waitingSounds = [...recentSounds(), { name, details, requestedAtMilliseconds: performance.now() }];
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
