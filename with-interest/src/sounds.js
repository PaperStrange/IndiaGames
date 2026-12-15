import * as Tone from 'tone';

// 全部声音与音乐，用 Tone.js 合成，项目里没有音频文件。
// 规则代码只调用 playSound(name)。音量单位是 dB。
// 同一帧里可能触发多次的声音使用 PolySynth。
const MUSIC = {
  bpm: 112,
  bass: ['C2', null, null, 'C2', null, null, 'G1', null, 'A#1', null, null, 'A#1', null, 'G1', null, null],
  hat: [null, null, 'x', null, null, null, 'x', null, null, null, 'x', null, null, 'x', 'x', null],
};

const PICKUP_NOTES = ['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6'];

// loan 的五个声音各有一件自己的乐器。volume 是这件乐器的音量（dB），数值越小越轻；
// 名字里带 Seconds 的值是声音的长度（秒）。
const LOAN_SOUNDS = {
  // borrow：明亮，音高上行。每隔 stepSeconds 响一个音
  borrow: { volume: -18, notes: ['E5', 'A5', 'E6'], noteSeconds: 0.09, stepSeconds: 0.05 },
  // repay：loan 到期，音高在 slideSeconds 之内从 fromNote 连续下降到 toNote
  repay: { volume: -10, fromNote: 'B4', toNote: 'E3', slideSeconds: 0.35 },
  // refuse：短促、干涩，两个相邻的低音同时响
  refuse: { volume: -12, notes: ['A2', 'A#2'], noteSeconds: 0.05 },
  // warning：loan 最后一秒里的 tick
  warning: { volume: -16, note: 'D6', noteSeconds: 0.04 },
  // interest：lender 的新速度出现时的声音，在 repay 之后 delaySeconds 响起，音高上行。
  // lender 借出过的 loan 越多，起音在 notes 里越靠后
  interest: { volume: -12, notes: ['C3', 'D#3', 'F#3', 'A3', 'C4', 'D#4'], noteSeconds: 0.16, stepSeconds: 0.08, delaySeconds: 0.25 },
};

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

  const whoosh = new Tone.NoiseSynth({
    noise: { type: 'pink' },
    envelope: { attack: 0.002, decay: 0.12, sustain: 0, release: 0.03 },
  }).toDestination();
  whoosh.volume.value = -16;

  const shine = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: 'sawtooth' },
    envelope: { attack: 0.002, decay: LOAN_SOUNDS.borrow.noteSeconds, sustain: 0, release: 0.03 },
  }).toDestination();
  shine.volume.value = LOAN_SOUNDS.borrow.volume;

  // 一笔 loan 只到期一次，所以滑音用单音的 Synth，它的 frequency 可以连续变化
  const slide = new Tone.Synth({
    oscillator: { type: 'triangle' },
    envelope: { attack: 0.005, decay: LOAN_SOUNDS.repay.slideSeconds, sustain: 0, release: 0.03 },
  }).toDestination();
  slide.volume.value = LOAN_SOUNDS.repay.volume;

  const knock = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: 'square' },
    envelope: { attack: 0.001, decay: LOAN_SOUNDS.refuse.noteSeconds, sustain: 0, release: 0.01 },
  }).toDestination();
  knock.volume.value = LOAN_SOUNDS.refuse.volume;

  const tick = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: 'square' },
    envelope: { attack: 0.001, decay: LOAN_SOUNDS.warning.noteSeconds, sustain: 0, release: 0.01 },
  }).toDestination();
  tick.volume.value = LOAN_SOUNDS.warning.volume;

  const growl = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: 'sawtooth' },
    envelope: { attack: 0.005, decay: LOAN_SOUNDS.interest.noteSeconds, sustain: 0, release: 0.05 },
  }).toDestination();
  growl.volume.value = LOAN_SOUNDS.interest.volume;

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

  return { blip, thump, buzz, whoosh, shine, slide, knock, tick, growl, bass, hat };
}

const SOUNDS = {
  start: (now) => {
    instruments.blip.triggerAttackRelease('C5', '16n', now);
    instruments.blip.triggerAttackRelease('G5', '16n', now + 0.09);
  },
  // combo 越高音越高
  pickup: (now, combo) => {
    const note = PICKUP_NOTES[Math.min(PICKUP_NOTES.length - 1, combo - 1)];
    instruments.blip.triggerAttackRelease(note, '32n', now);
  },
  borrow: (now) => {
    const { notes, noteSeconds, stepSeconds } = LOAN_SOUNDS.borrow;
    instruments.whoosh.triggerAttackRelease('16n', now);
    notes.forEach((note, index) => instruments.shine.triggerAttackRelease(note, noteSeconds, now + index * stepSeconds));
  },
  repay: (now) => {
    const { fromNote, toNote, slideSeconds } = LOAN_SOUNDS.repay;
    instruments.thump.triggerAttackRelease('C2', '8n', now);
    instruments.slide.triggerAttackRelease(fromNote, slideSeconds, now);
    instruments.slide.frequency.exponentialRampTo(toNote, slideSeconds, now);
  },
  // 键盘、pointer 与 gamepad 可以在同一帧里各触发一次 refuse
  refuse: (now) => {
    const { notes, noteSeconds } = LOAN_SOUNDS.refuse;
    instruments.knock.triggerAttackRelease(notes, noteSeconds, now);
  },
  warning: (now) => instruments.tick.triggerAttackRelease(LOAN_SOUNDS.warning.note, LOAN_SOUNDS.warning.noteSeconds, now),
  // loansGiven 是 lender 借出过的 loan 次数，至少是 1
  interest: (now, loansGiven) => {
    const { notes, noteSeconds, stepSeconds, delaySeconds } = LOAN_SOUNDS.interest;
    const first = Math.min(loansGiven, notes.length - 1) - 1;
    instruments.growl.triggerAttackRelease(notes[first], noteSeconds, now + delaySeconds);
    instruments.growl.triggerAttackRelease(notes[first + 1], noteSeconds, now + delaySeconds + stepSeconds);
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

// 浏览器只允许在用户手势里启动 AudioContext，所以由标题画面的第一次输入调用
export async function startAudio() {
  if (instruments) return;
  await Tone.start();
  instruments = createInstruments();
  const transport = Tone.getTransport();
  transport.bpm.value = MUSIC.bpm;
  new Tone.Sequence((time, note) => instruments.bass.triggerAttackRelease(note, '16n', time), MUSIC.bass, '16n').start(0);
  new Tone.Sequence((time) => instruments.hat.triggerAttackRelease('32n', time), MUSIC.hat, '16n').start(0);
  transport.start();
}

export function playSound(name, detail) {
  SOUNDS[name](Tone.now(), detail);
}

export function toggleMuted() {
  const destination = Tone.getDestination();
  destination.mute = !destination.mute;
  return destination.mute;
}
