// 直接引用 Tone.js 的各个 ES module：入口 tone/build/esm/index.js 在载入时就创建 AudioContext，
// 而这些 module 只在第一次用到 getContext() 时创建，那时已经在用户手势里
import { getContext, start } from 'tone/build/esm/core/Global.js';
import { Filter } from 'tone/build/esm/component/filter/Filter.js';
import { FeedbackDelay } from 'tone/build/esm/effect/FeedbackDelay.js';
import { MembraneSynth } from 'tone/build/esm/instrument/MembraneSynth.js';
import { NoiseSynth } from 'tone/build/esm/instrument/NoiseSynth.js';
import { PolySynth } from 'tone/build/esm/instrument/PolySynth.js';
import { Synth } from 'tone/build/esm/instrument/Synth.js';

// 全部声音用 Tone.js 合成，游戏里没有音频文件，也没有音乐。
// app.js 只调用 playSound(id, step)；step 是音高的级数（第几个线索、对齐到第几格）。
// 音量单位是 dB，时长与时间单位是秒，velocity 是 0 到 1。
// 第一次 playSound 发生在用户手势里，这时才创建 AudioContext 与乐器。

// 整体音量：嫌全部声音太响或太轻时只改这一个数
const MASTER_DB = -10;
// 声音的角色决定 velocity：界面操作最轻，发现其次，结果再响一些，两个结局最响
const ROLE = { ui: 0.35, find: 0.6, outcome: 0.8, ending: 1 };

export const MUTE_KEY = 'vivid:sound';

let instruments = null;
let muted = false;

function createInstruments() {
  // 港口的空气：亮的声音经过一个很轻的回声
  const echo = new FeedbackDelay({ delayTime: 0.23, feedback: 0.25, wet: 0.2 }).toDestination();
  const chime = new PolySynth(Synth, { oscillator: { type: 'sine' }, envelope: { attack: 0.004, decay: 0.5, sustain: 0, release: 0.4 } }).connect(echo);
  chime.volume.value = -16;
  const glint = new PolySynth(Synth, { oscillator: { type: 'triangle' }, envelope: { attack: 0.002, decay: 0.09, sustain: 0, release: 0.05 } }).toDestination();
  glint.volume.value = -20;
  const wood = new PolySynth(MembraneSynth, { pitchDecay: 0.02, octaves: 2.5, oscillator: { type: 'sine' }, envelope: { attack: 0.001, decay: 0.14, sustain: 0, release: 0.05 } }).toDestination();
  wood.volume.value = -14;
  // 下降而粗糙：坏结果用 lowpass 之后的 sawtooth
  const murkFilter = new Filter({ type: 'lowpass', frequency: 650, Q: 0.7 }).toDestination();
  const murk = new PolySynth(Synth, { oscillator: { type: 'sawtooth' }, envelope: { attack: 0.02, decay: 0.45, sustain: 0, release: 0.2 } }).connect(murkFilter);
  murk.volume.value = -20;
  // 渡船的汽笛：低而圆，起音慢
  const horn = new PolySynth(Synth, { oscillator: { type: 'sine' }, envelope: { attack: 0.08, decay: 0.6, sustain: 0.3, release: 0.5 } }).connect(echo);
  horn.volume.value = -14;
  // 翻纸、视线移动、回忆都用同一个 pink noise，用 bandpass 的频率区分
  const breathFilter = new Filter({ type: 'bandpass', frequency: 900, Q: 0.8 }).toDestination();
  const breath = new NoiseSynth({ noise: { type: 'pink' }, envelope: { attack: 0.05, decay: 0.3, sustain: 0, release: 0.1 } }).connect(breathFilter);
  breath.volume.value = -20;
  return { chime, glint, wood, murk, horn, breath, breathFilter };
}

// NoiseSynth 是单音乐器，Tone.js 要求它的开始时间严格递增；同一帧里的第二次触发顺延到上一次之后 2 ms
let lastBreathS = -1;
function breath(i, durationS, timeS, fromHz, toHz, velocity) {
  const at = Math.max(timeS, lastBreathS + 0.002);
  lastBreathS = at;
  i.breathFilter.frequency.setValueAtTime(fromHz, at);
  if (toHz) i.breathFilter.frequency.exponentialRampToValueAtTime(toHz, at + durationS);
  i.breath.triggerAttackRelease(durationS, at, velocity);
}
const notes = (synth, list, gapS, durationS, timeS, velocity) =>
  list.forEach((note, k) => synth.triggerAttackRelease(note, durationS, timeS + k * gapS, velocity));
const pick = items => items[Math.floor(Math.random() * items.length)];
const vary = (center, spread) => center * (1 + (Math.random() * 2 - 1) * spread);
// 灯的一次闪光：信号发出时的短促高音
const lamp = (i, now) => i.glint.triggerAttackRelease(pick(['B5', 'C6']), 0.05, now, ROLE.outcome);
// 节奏 s 是短、l 是长；按钮上选的节奏原样闪一遍
function rhythm(i, now, pattern) {
  let at = now;
  for (const mark of pattern) {
    const lengthS = mark === 's' ? 0.06 : 0.2;
    i.glint.triggerAttackRelease('B5', lengthS, at, ROLE.ui);
    at += lengthS + 0.08;
  }
}

// 一张表：声音 id、事件、玩家应当听到什么（听音清单的一行）、合成方法 play(now, instruments, step)
export const SOUNDS = {
  'begin': { event: 'Step closer to the frame (Iona); look at the workbench (Mara)', hear: 'A soft breath of air rising, then one small high note.',
    play: (now, i) => { breath(i, 0.35, now, 500, 1500, ROLE.find); i.glint.triggerAttackRelease('G5', 0.08, now + 0.25, ROLE.ui); } },
  'view': { event: 'Lean left, look ahead, lean right', hear: 'A short airy swish, brighter when looking right; each a little different.',
    play: (now, i, step) => breath(i, 0.18, now, vary(600 + 400 * step, 0.12), 0, ROLE.ui) },
  'inspect': { event: 'Look again at something already found; read the offered letter', hear: 'One quiet, dry high note.',
    play: (now, i) => i.glint.triggerAttackRelease(pick(['D5', 'E5']), 0.07, now, ROLE.ui) },
  'mark-found': { event: 'Each harbour mark found (Iona); each object examined (Mara)', hear: 'Two bright bell notes rising; each new find starts a step higher.',
    play: (now, i, step) => { const scale = ['E5', 'G5', 'B5', 'D6']; notes(i.chime, [scale[step - 1], scale[step]], 0.09, 0.2, now, ROLE.find); } },
  'aim': { event: 'Aim the lamp west or east', hear: 'One quiet click-like note, lower for west, higher for east.',
    play: (now, i, step) => i.glint.triggerAttackRelease(step ? 'E5' : 'A4', 0.06, now, ROLE.ui) },
  'rhythm-sls': { event: 'Choose short-long-short', hear: 'Three quiet high pulses: short, long, short.', play: (now, i) => rhythm(i, now, 'sls') },
  'rhythm-sss': { event: 'Choose short-short-short', hear: 'Three quiet high pulses: short, short, short.', play: (now, i) => rhythm(i, now, 'sss') },
  'rhythm-lsl': { event: 'Choose long-short-long', hear: 'Three quiet high pulses: long, short, long.', play: (now, i) => rhythm(i, now, 'lsl') },
  'signal-shoals': { event: 'Signal sent west: the ferry turns to the shoals', hear: 'A lamp flash, then a low ship horn sliding down with a rough growl under it; the longest bad sound.',
    play: (now, i) => { lamp(i, now); notes(i.horn, ['D3', 'A2'], 0.35, 0.4, now + 0.12, ROLE.outcome); i.murk.triggerAttackRelease('D2', 0.6, now + 0.2, ROLE.outcome); } },
  'signal-buoy': { event: 'Signal sent east with the wrong rhythm: the ferry holds at the buoy', hear: 'A lamp flash, two dull low knocks like a buoy bell, then a rough note falling a half step.',
    play: (now, i) => { lamp(i, now); notes(i.wood, ['G2', 'G2'], 0.3, 0.12, now + 0.15, ROLE.outcome); notes(i.murk, ['E3', 'D#3'], 0.2, 0.25, now + 0.3, ROLE.find); } },
  'signal-home': { event: 'Correct signal sent: the ferry comes home', hear: 'A lamp flash, a ship horn rising a fifth, then three bright bell notes rising with a faint echo.',
    play: (now, i) => { lamp(i, now); notes(i.horn, ['G3', 'D4'], 0.2, 0.25, now + 0.1, ROLE.outcome); notes(i.chime, ['G5', 'B5', 'D6'], 0.1, 0.25, now + 0.4, ROLE.outcome); } },
  'not-yet': { event: 'An action the story refuses: signal before both marks, picture read too early', hear: 'One short low rough note: not yet.',
    play: (now, i) => i.murk.triggerAttackRelease(pick(['A2', 'G2']), 0.15, now, ROLE.ui) },
  'same-place': { event: 'Move a piece to where it already stands; choose a place before selecting', hear: 'One dull, very quiet low tap: nothing changed.',
    play: (now, i) => i.wood.triggerAttackRelease(pick(['A2', 'B2']), 0.08, now, ROLE.ui) },
  'recollection': { event: 'Remember an earlier watch (the recollection begins)', hear: 'A long breath of air sinking, with two slow bell notes and their echo.',
    play: (now, i) => { breath(i, 0.7, now, 2000, 500, ROLE.find); notes(i.chime, ['E5', 'A5'], 0.25, 0.4, now + 0.1, ROLE.find); } },
  'brace': { event: 'Brace the lamp shade', hear: 'Two quick wooden taps, the second higher: the catch holds.',
    play: (now, i) => notes(i.wood, ['D3', 'A3'], 0.09, 0.1, now, ROLE.outcome) },
  'wedge-placed': { event: 'Wooden wedge placed in the notch', hear: 'A low wooden knock, then two bell notes rising: the light steadies.',
    play: (now, i) => { i.wood.triggerAttackRelease('G2', 0.12, now, ROLE.outcome); notes(i.chime, ['D5', 'A5'], 0.12, 0.3, now + 0.1, ROLE.outcome); } },
  'present': { event: 'Return to the present', hear: 'A breath of air rising, then one clear high note.',
    play: (now, i) => { breath(i, 0.4, now, 400, 1800, ROLE.find); i.glint.triggerAttackRelease('A5', 0.1, now + 0.3, ROLE.find); } },
  'promise': { event: 'Letter decision (keep it between us, or share it)', hear: 'Three warm bell notes strummed upward: a promise made.',
    play: (now, i) => notes(i.chime, ['D5', 'F#5', 'A5'], 0.06, 0.4, now, ROLE.outcome) },
  'another-evening': { event: 'Visit the frame again', hear: 'A soft swish of air and one low bell note.',
    play: (now, i) => { breath(i, 0.3, now, 700, 0, ROLE.ui); i.chime.triggerAttackRelease('A4', 0.3, now + 0.1, ROLE.find); } },
  'memory-placed': { event: 'Letter (or keepsake) placed: the Iona ending', hear: 'A wooden knock, four bell notes rising to the octave over a long low horn; the fullest sound in Iona.',
    play: (now, i) => { i.wood.triggerAttackRelease('D3', 0.12, now, ROLE.ending); i.horn.triggerAttackRelease('D3', 0.9, now + 0.05, ROLE.find); notes(i.chime, ['D5', 'F#5', 'A5', 'D6'], 0.12, 0.45, now + 0.1, ROLE.ending); } },
  'select': { event: 'A piece, the wedge or the letter selected', hear: 'One very quiet short high note; each a little different.',
    play: (now, i) => i.glint.triggerAttackRelease(pick(['E5', 'F#5', 'G5']), 0.05, now, ROLE.ui) },
  'piece-moved': { event: 'A piece moved to a new place (Mara)', hear: 'A wooden knock and a short scrape; each a little different.',
    play: (now, i) => { i.wood.triggerAttackRelease(pick(['C3', 'D3', 'E3']), 0.1, now, ROLE.find); breath(i, 0.12, now + 0.03, vary(1200, 0.15), 0, ROLE.ui); } },
  'plan-changed': { event: 'A piece moved after a rehearsal: the plan changed', hear: 'A wooden knock and scrape, then two quiet notes stepping down: rehearse again.',
    play: (now, i) => { i.wood.triggerAttackRelease(pick(['C3', 'D3']), 0.1, now, ROLE.find); breath(i, 0.12, now + 0.03, vary(1200, 0.15), 0, ROLE.ui); notes(i.glint, ['A5', 'E5'], 0.1, 0.07, now + 0.15, ROLE.find); } },
  'align': { event: 'Each alignment step that is not yet the notch', hear: 'One quiet note; higher for each notch.',
    play: (now, i, step) => i.glint.triggerAttackRelease(['C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'B5'][step], 0.07, now, ROLE.ui) },
  'alignment-reached': { event: 'The sketches align (registration notch 3)', hear: 'Two bell notes together, a fifth apart, and a small high spark: they meet.',
    play: (now, i) => { i.chime.triggerAttackRelease(['E5', 'B5'], 0.35, now, ROLE.find); i.glint.triggerAttackRelease('E6', 0.06, now + 0.08, ROLE.find); } },
  'picture-revealed': { event: 'Read the completed picture', hear: 'A papery sweep, then four quick bell notes rising.',
    play: (now, i) => { breath(i, 0.3, now, 600, 2400, ROLE.find); notes(i.chime, ['C5', 'E5', 'G5', 'C6'], 0.08, 0.25, now + 0.2, ROLE.outcome); } },
  'rehearsal-blocked': { event: 'Rehearsal with the entrance blocked or the worktable stored', hear: 'Two low knocks like at a stuck door, then a rough note falling: the neighbour cannot get in.',
    play: (now, i) => { notes(i.wood, ['A2', 'A2'], 0.16, 0.1, now, ROLE.outcome); notes(i.murk, ['F3', 'D3'], 0.2, 0.3, now + 0.32, ROLE.outcome); } },
  'rehearsal-clear': { event: 'Rehearsal succeeds: the visitor finds a way in', hear: 'One light door knock, then three bell notes rising.',
    play: (now, i) => { i.wood.triggerAttackRelease('E3', 0.1, now, ROLE.outcome); notes(i.chime, ['C5', 'E5', 'G5'], 0.09, 0.25, now + 0.15, ROLE.outcome); } },
  'room-opened': { event: 'Open the room on Saturday: the Mara ending', hear: 'Two wooden knocks, five bell notes rising over a warm low horn; the fullest sound in Mara.',
    play: (now, i) => { notes(i.wood, ['C3', 'G3'], 0.1, 0.1, now, ROLE.ending); i.horn.triggerAttackRelease('C3', 0.9, now + 0.1, ROLE.find); notes(i.chime, ['C5', 'E5', 'G5', 'C6', 'E6'], 0.1, 0.45, now + 0.2, ROLE.ending); } },
  'rearrange': { event: 'Rearrange the room after opening', hear: 'A short swish and one low quiet note.',
    play: (now, i) => { breath(i, 0.2, now, 900, 0, ROLE.ui); i.glint.triggerAttackRelease('G4', 0.08, now + 0.05, ROLE.ui); } },
};

export function playSound(id, step = 0) {
  const sound = SOUNDS[id];
  if (!sound) throw new Error(`Unknown sound ${id}`);
  if (muted) return;
  if (!instruments) {
    // Tone.js 的 start() 必须在用户手势里调用；它的 Promise 失败时作为 unhandledrejection 报出
    void start();
    getContext().lookAhead = 0;
    getContext().destination.volume.value = MASTER_DB;
    instruments = createInstruments();
  }
  sound.play(getContext().now(), instruments, step);
}

export const isMuted = () => muted;
export function setMuted(value) {
  muted = value;
  // 静音时也截断正在响的尾音；AudioContext 还没创建时不去创建它
  if (instruments) getContext().destination.mute = value;
}
