// 直接引用 Tone.js 的各个 ES module:入口 tone/build/esm/index.js 在载入时就创建 AudioContext 并启动 Transport 的 source,
// 而这些 module 只在第一次用到 getContext() 时创建。
import { getContext, start } from 'tone/build/esm/core/Global.js';
import { Filter } from 'tone/build/esm/component/filter/Filter.js';
import { MembraneSynth } from 'tone/build/esm/instrument/MembraneSynth.js';
import { NoiseSynth } from 'tone/build/esm/instrument/NoiseSynth.js';
import { PolySynth } from 'tone/build/esm/instrument/PolySynth.js';
import { Synth } from 'tone/build/esm/instrument/Synth.js';

// 全部声音用 Tone.js 合成,游戏里没有音频文件,也没有循环的声音。
// 规则代码只调用 playSound(id)。音量单位是 dB,时长单位是秒。
// 第一次 playSound 发生在用户手势里,这时才创建 AudioContext 与乐器。
export type SoundId =
  | 'nib-down' | 'nib-scratch' | 'nib-lift' | 'ink-settle'
  | 'eraser-down' | 'eraser-rub' | 'undo' | 'tool-pick' | 'page-restore'
  | 'water-pass' | 'water-fail' | 'ash-pass' | 'ash-fail' | 'moth-pass' | 'moth-fail'
  | 'folio-done' | 'page-turn' | 'garden-reached';

// 整体音量:所有声音默认都很轻,嫌整体太响或太轻时只改这一个数
const MASTER_DB = -8;
// 笔尖与橡皮每移动这么多纸页像素发出一粒摩擦声
export const GRAIN_SPACING_PX = 40;

type Instruments = ReturnType<typeof createInstruments>;
let instruments: Instruments | null = null;
let muted = false;

function createInstruments() {
  const tick = new PolySynth(MembraneSynth, { pitchDecay: 0.008, octaves: 2, envelope: { attack: 0.001, decay: 0.04, sustain: 0, release: 0.02 } }).toDestination();
  tick.volume.value = -24;
  const pluck = new PolySynth(Synth, { oscillator: { type: 'triangle' }, envelope: { attack: 0.002, decay: 0.07, sustain: 0, release: 0.04 } }).toDestination();
  pluck.volume.value = -22;
  const drop = new PolySynth(MembraneSynth, { pitchDecay: 0.06, octaves: 1.5, oscillator: { type: 'sine' }, envelope: { attack: 0.003, decay: 0.12, sustain: 0, release: 0.05 } }).toDestination();
  drop.volume.value = -20;
  const bell = new PolySynth(Synth, { oscillator: { type: 'sine' }, envelope: { attack: 0.003, decay: 0.16, sustain: 0, release: 0.12 } }).toDestination();
  bell.volume.value = -16;
  // 下降而粗糙:失败的声音用 lowpass 之后的 sawtooth
  const groanFilter = new Filter({ type: 'lowpass', frequency: 900, Q: 0.7 }).toDestination();
  const groan = new PolySynth(Synth, { oscillator: { type: 'sawtooth' }, envelope: { attack: 0.01, decay: 0.2, sustain: 0, release: 0.08 } }).connect(groanFilter);
  groan.volume.value = -22;
  const gulp = new PolySynth(MembraneSynth, { pitchDecay: 0.22, octaves: 2, oscillator: { type: 'sine' }, envelope: { attack: 0.005, decay: 0.3, sustain: 0, release: 0.08 } }).toDestination();
  gulp.volume.value = -16;
  const scratchFilter = new Filter({ type: 'bandpass', frequency: 3000, Q: 1.5 }).toDestination();
  const scratch = new NoiseSynth({ noise: { type: 'white' }, envelope: { attack: 0.002, decay: 0.025, sustain: 0, release: 0.01 } }).connect(scratchFilter);
  scratch.volume.value = -30;
  const rubFilter = new Filter({ type: 'lowpass', frequency: 900, Q: 0.5 }).toDestination();
  const rub = new NoiseSynth({ noise: { type: 'brown' }, envelope: { attack: 0.01, decay: 0.06, sustain: 0, release: 0.02 } }).connect(rubFilter);
  rub.volume.value = -20;
  // 翻页、灰、蛾翅都用同一个 pink noise,用 bandpass 的频率区分
  const airFilter = new Filter({ type: 'bandpass', frequency: 1200, Q: 1 }).toDestination();
  const air = new NoiseSynth({ noise: { type: 'pink' }, envelope: { attack: 0.02, decay: 0.16, sustain: 0, release: 0.04 } }).connect(airFilter);
  air.volume.value = -22;
  return { tick, pluck, drop, bell, groan, gulp, scratch, scratchFilter, rub, rubFilter, air, airFilter };
}

// NoiseSynth 是单音乐器,Tone 要求同一乐器的开始时间严格递增;同一帧的两次触发顺延 2 ms。
// Source.start() 会把过去的时间推到 context.currentTime,而 Chromium 的 currentTime 在一个 task 之内也会前进,
// 所以触发之后再读一次 currentTime:它不早于 Tone 实际采用的开始时间,下一次触发从它往后排
const lastStart = new Map<NoiseSynth, number>();
function noise(synth: NoiseSynth, durationS: number, timeS: number) {
  const at = Math.max(timeS, (lastStart.get(synth) ?? -1) + 0.002);
  synth.triggerAttackRelease(durationS, at);
  lastStart.set(synth, Math.max(at, getContext().currentTime));
  return at;
}
const vary = (center: number, spread: number) => center * (1 + (Math.random() * 2 - 1) * spread);
const pick = <T,>(items: readonly T[]) => items[Math.floor(Math.random() * items.length)];

type Sound = { hear: string; seen: string; play: (now: number, i: Instruments) => void };
// 一张表:事件 id、玩家应当听到什么、对应的画面、合成方法
export const SOUNDS: Record<SoundId, Sound> = {
  'nib-down': {
    hear: 'A small dry tap as the nib touches the paper.', seen: 'Nib position reads "down"; the keyboard cursor ring turns solid; ink appears under the pointer.',
    play: (now, i) => i.tick.triggerAttackRelease(pick(['A3', 'B3', 'C#4']), 0.04, now),
  },
  'nib-scratch': {
    hear: 'A faint high scratch, one grain for every 40 px of ink drawn; each grain a little different.', seen: 'Ink drawn under the pointer or keyboard cursor.',
    play: (now, i) => { const at = noise(i.scratch, 0.025, now); i.scratchFilter.frequency.setValueAtTime(vary(3000, 0.25), at); },
  },
  'nib-lift': {
    hear: 'A lighter, higher tap as the nib leaves the paper.', seen: 'Nib position reads "up"; the cursor ring turns dashed.',
    play: (now, i) => i.pluck.triggerAttackRelease(pick(['E6', 'F#6']), 0.03, now),
  },
  'ink-settle': {
    hear: 'A soft low drop as a new ink stroke settles into the page.', seen: 'The mark count rises by one; the line "Your revision is on the page."',
    play: (now, i) => i.drop.triggerAttackRelease(pick(['F3', 'G3', 'A3']), 0.12, now + 0.03),
  },
  'eraser-down': {
    hear: 'A muffled rub as the eraser presses onto the paper.', seen: 'Paper clears under the pointer.',
    play: (now, i) => { const at = noise(i.rub, 0.05, now); i.rubFilter.frequency.setValueAtTime(700, at); },
  },
  'eraser-rub': {
    hear: 'A dull, low rubbing grain for every 40 px erased; each grain a little different.', seen: 'Paper clears under the pointer or keyboard cursor.',
    play: (now, i) => { const at = noise(i.rub, 0.06, now); i.rubFilter.frequency.setValueAtTime(vary(900, 0.2), at); },
  },
  'undo': {
    hear: 'Two quiet notes stepping down: the last mark is taken back.', seen: 'The mark disappears; the mark count falls by one.',
    play: (now, i) => { i.pluck.triggerAttackRelease('E5', 0.05, now); i.pluck.triggerAttackRelease('B4', 0.06, now + 0.06); },
  },
  'tool-pick': {
    hear: 'One very quiet click when Ink or Eraser is chosen.', seen: 'The chosen tool button is shown pressed.',
    play: (now, i) => i.tick.triggerAttackRelease('E4', 0.03, now),
  },
  'page-restore': {
    hear: 'One longer low brush: the page is wiped back to its start.', seen: 'All player marks on the page vanish; the line "The page is waiting for your mark."',
    play: (now, i) => { const at = noise(i.rub, 0.25, now); i.rubFilter.frequency.setValueAtTime(600, at); i.rubFilter.frequency.linearRampToValueAtTime(1200, at + 0.25); },
  },
  'water-pass': {
    hear: 'Three bright water drops rising: the water reaches the seed.', seen: 'A dark trail inside the line; the seed becomes a leaf; the success sentence.',
    play: (now, i) => ['C5', 'E5', 'G5'].forEach((note, k) => i.bell.triggerAttackRelease(note, 0.08, now + k * 0.08)),
  },
  'water-fail': {
    hear: 'A falling gulp, then a low note: the water stops or the blot drinks it.', seen: 'A dark trail inside the line where the water went; the sentence that says what to change.',
    play: (now, i) => { i.gulp.triggerAttackRelease('G2', 0.3, now); i.groan.triggerAttackRelease('D3', 0.18, now + 0.2); },
  },
  'ash-pass': {
    hear: 'A soft breath of ash passing outside, then two warm notes: the shoots are safe.', seen: 'Both shoots grow taller; the success sentence.',
    play: (now, i) => { const at = noise(i.air, 0.2, now); i.airFilter.frequency.setValueAtTime(700, at); i.pluck.triggerAttackRelease(['G4', 'D5'], 0.12, now + 0.2); },
  },
  'ash-fail': {
    hear: 'A gritty, brighter hiss, then a rough falling pair of notes: ash gets in.', seen: 'A dashed trail through the gap; the sentence that says what to change.',
    play: (now, i) => { const at = noise(i.air, 0.25, now); i.airFilter.frequency.setValueAtTime(2600, at); i.groan.triggerAttackRelease('A3', 0.14, now + 0.12); i.groan.triggerAttackRelease('F3', 0.2, now + 0.26); },
  },
  'moth-pass': {
    hear: 'Quick wing flutters, then three notes rising: the moth flies through.', seen: 'The moth moves to the flower, which blooms; the success sentence.',
    play: (now, i) => {
      for (let k = 0; k < 4; k++) { const at = noise(i.air, 0.03, now + k * 0.05); i.airFilter.frequency.setValueAtTime(vary(1500 + k * 300, 0.1), at); }
      ['E5', 'G5', 'B5'].forEach((note, k) => i.pluck.triggerAttackRelease(note, 0.07, now + 0.22 + k * 0.07));
    },
  },
  'moth-fail': {
    hear: 'Wing flutters, a dull bump, then a low rough note: the moth is stopped.', seen: 'The moth bumps in place; the sentence that says what to change.',
    play: (now, i) => {
      for (let k = 0; k < 3; k++) { const at = noise(i.air, 0.03, now + k * 0.05); i.airFilter.frequency.setValueAtTime(vary(1400, 0.1), at); }
      i.drop.triggerAttackRelease('C2', 0.15, now + 0.17); i.groan.triggerAttackRelease('D3', 0.22, now + 0.24);
    },
  },
  'folio-done': {
    hear: 'One clear high bell after the test sound: this folio is complete.', seen: 'The tick (✓) on the folio tab; the "Turn the page" button.',
    play: (now, i) => i.bell.triggerAttackRelease('C6', 0.14, now + 0.42),
  },
  'page-turn': {
    hear: 'A short papery swish sweeping upward.', seen: 'The next folio with its story and task.',
    play: (now, i) => { const at = noise(i.air, 0.18, now); i.airFilter.frequency.setValueAtTime(600, at); i.airFilter.frequency.exponentialRampToValueAtTime(2400, at + 0.18); },
  },
  'garden-reached': {
    hear: 'Four notes rising to an octave, the fullest sound in the game: the garden is finished.', seen: 'The gallery "A garden in your own hand" with all three folios.',
    play: (now, i) => ['C5', 'E5', 'G5', 'C6'].forEach((note, k) => i.bell.triggerAttackRelease(note, k === 3 ? 0.3 : 0.1, now + k * 0.12)),
  },
};

export function playSound(id: SoundId) {
  if (muted) return;
  if (!instruments) {
    // Tone.start() 必须在用户手势里调用;它的 Promise 失败时作为 unhandledrejection 报出
    void start();
    getContext().lookAhead = 0;
    getContext().destination.volume.value = MASTER_DB;
    instruments = createInstruments();
  }
  SOUNDS[id].play(getContext().now(), instruments);
}

export const isMuted = () => muted;
export function setMuted(value: boolean) {
  muted = value;
  // 静音时也截断正在响的尾音;AudioContext 还没创建时不去创建它
  if (instruments) getContext().destination.mute = value;
}
