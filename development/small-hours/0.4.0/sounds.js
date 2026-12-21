// Small Hours 的声音层，用 Tone.js 15.1.22 的 UMD build（同目录的 Tone.js，执行后设置 self.Tone）。
// Tone.js 一载入就创建 AudioContext 与 Transport，Transport 会 start 一个 ConstantSourceNode，
// 所以第一次发声时（玩家的第一次操作里）才 import 它。静音时不载入、不创建、不发声。规则与计时与声音无关。
let toneLoad = null;
function loadTone() {
  toneLoad ??= import('./Tone.js').then(() => {
    if (!globalThis.Tone) throw new Error('Tone.js did not define self.Tone');
    return globalThis.Tone;
  });
  return toneLoad;
}

export const SOUND_KEY = 'small-hours.sound.v1';
export function readMuted(storage) { try { return storage().getItem(SOUND_KEY) === 'muted'; } catch { return false; } }
export function saveMuted(storage, muted) { try { storage().setItem(SOUND_KEY, muted ? 'muted' : 'on'); return true; } catch { return false; } }

// 声音表与试听清单：每个事件、它应该是什么样的声音、主人试听时听什么。
// 音量：Destination -16 dB；velocity 0.25–0.85，越少见、越重要的事件越大声。
// 太大声改 velocity，太长改 release 或 decay，太刺耳改 oscillator type 或 filter 的 frequency。
export const SOUND_TABLE = Object.freeze([
  { name:'start', event:'Start for two (or solo rehearsal)', design:'two soft triangle notes C5 → G5, rising, 0.08 s apart', listen:'a small "let us begin" lift, quieter than the reveal' },
  { name:'object-a', event:'A adds an object', design:'low wooden knock (membrane C3/D3) under one triangle note C5/D5', listen:'an object set down on a table; A sits lower than B' },
  { name:'object-b', event:'B adds an object', design:'membrane G3/A3 under triangle note G5/A5', listen:'the same knock as A, a fifth higher, so the pair hear two voices' },
  { name:'move', event:'B’s piece moved (drag, tap or arrow key)', design:'40 ms pink-noise tick through a band-pass filter, 2800 / 2200 / 1600 Hz for over / beside / under, ±8 % each time', listen:'a paper slide; higher when B goes over, lower when B goes under; never louder than speech' },
  { name:'invalidated', event:'A tested invention changes, so it needs a new test', design:'the move tick, then A4 → F4 falling, triangle, longer release', listen:'a gentle "undone", lower and slower than a test; not a buzzer' },
  { name:'test-over', event:'Test the invention: B over A', design:'triangle arpeggio C5 E5 G5, 0.09 s steps', listen:'rising three notes' },
  { name:'test-beside', event:'Test the invention: B beside A', design:'triangle E5 G5 E5, 0.09 s steps', listen:'a sideways lilt, clearly different from the other two' },
  { name:'test-under', event:'Test the invention: B under A', design:'triangle G4 C5 E5, 0.09 s steps, lower', listen:'rising from below; the three tests are told apart by ear' },
  { name:'kept', event:'Agree and keep the invention', design:'sine chord C4 E4 G4 C5, 1.2 s decay, with a low knock', listen:'a warm settled chord; the "we agreed" moment' },
  { name:'seal', event:'A private choice and guess sealed', design:'low knock, C2 for A and E2 for B, ±1 semitone', listen:'a soft stamp; it must not hint at what was chosen' },
  { name:'reveal', event:'Reveal together', design:'sine arpeggio C5 E5 G5 C6, 0.12 s steps, 1.2 s decay, the loudest sound', listen:'the brightest moment of the session; still not startling' },
  { name:'timer-start', event:'Start the 45 s timer', design:'noise tick then one short triangle A5', listen:'a clock being wound; very short' },
  { name:'timer-end', event:'The timer reaches 0:00', design:'sine E5 then C5, 1.2 s decay each', listen:'a kind "time" chime, heard over people talking but not alarming' },
  { name:'line', event:'A memory line sealed', design:'two noise ticks 70 ms apart (a pen), then triangle D5', listen:'writing, then a small dot at the end' },
  { name:'keepsake', event:'The keepsake is made', design:'sine G4 C5 E5 G5 C6, 0.1 s steps, 1.2 s decay', listen:'the session’s gift; as loud as the reveal, longer' },
  { name:'download', event:'Download the keepsake', design:'triangle G5 → C6, quick', listen:'a quick "saved" blip' },
  { name:'again', event:'Make another moment (new round)', design:'triangle C5 → E5', listen:'a fresh start, softer than the first start' },
  { name:'end', event:'End & forget (end of session)', design:'triangle G4 E4 C4 falling, 0.14 s steps, longer release, quiet', listen:'a soft closing; longer and lower than every good sound' },
]);

let instruments = null;
function build(Tone) {
  Tone.getDestination().volume.value = -16;
  // PolySynth：同一事件里的几个音会同时响
  const tone = new Tone.PolySynth(Tone.Synth, { oscillator:{type:'triangle'}, envelope:{attack:0.005, decay:0.25, sustain:0, release:0.3}, volume:-8 }).toDestination();
  const bell = new Tone.PolySynth(Tone.Synth, { oscillator:{type:'sine'}, envelope:{attack:0.01, decay:1.2, sustain:0, release:1.2}, volume:-6 }).toDestination();
  const knock = new Tone.PolySynth(Tone.MembraneSynth, { pitchDecay:0.03, octaves:3, envelope:{attack:0.001, decay:0.25, sustain:0, release:0.1}, volume:-12 }).toDestination();
  const filter = new Tone.Filter(2200, 'bandpass').toDestination();
  const tick = new Tone.NoiseSynth({ noise:{type:'pink'}, envelope:{attack:0.001, decay:0.04, sustain:0, release:0.02}, volume:-10 }).connect(filter);
  return { Tone, tone, bell, knock, filter, tick };
}
const pick = list => list[Math.floor(Math.random() * list.length)];
const arpeggio = (synth, notes, at, step, velocity, length = '16n') => notes.forEach((note, i) => synth.triggerAttackRelease(note, length, at + i * step, velocity));
const TICK_HZ = { over:2800, beside:2200, under:1600 };
// tick 是单音的 NoiseSynth，Tone 要求它的开始时间严格递增，同一时间的第二次触发顺延 2 ms。
// Source.start() 会把过去的时间推到 context.currentTime，而 Chromium 的 currentTime 在一个 task 之内也会前进，
// 所以触发之后再读一次 currentTime：它不早于 Tone 实际采用的开始时间，下一次触发从它往后排
let lastTickS = -1;
export function tickAt({ Tone, tick, filter }, at, hz, velocity = 0.3) {
  const startS = Math.max(at, lastTickS + 0.002);
  filter.frequency.setValueAtTime(hz * (0.92 + Math.random() * 0.16), startS);
  tick.triggerAttackRelease(0.04, startS, velocity);
  lastTickS = Math.max(startS, Tone.getContext().currentTime);
}
const PLAYERS = {
  start: (s, at) => arpeggio(s.tone, ['C5', 'G5'], at, 0.08, 0.5),
  'object-a': (s, at) => { s.knock.triggerAttackRelease(pick(['C3', 'D3']), '16n', at, 0.4); s.tone.triggerAttackRelease(pick(['C5', 'D5']), '16n', at + 0.02, 0.35); },
  'object-b': (s, at) => { s.knock.triggerAttackRelease(pick(['G3', 'A3']), '16n', at, 0.4); s.tone.triggerAttackRelease(pick(['G5', 'A5']), '16n', at + 0.02, 0.35); },
  move: (s, at, position) => tickAt(s, at, TICK_HZ[position], 0.3),
  invalidated: (s, at, position) => { tickAt(s, at, TICK_HZ[position], 0.3); arpeggio(s.tone, ['A4', 'F4'], at + 0.06, 0.12, 0.3, '8n'); },
  'test-over': (s, at) => arpeggio(s.tone, ['C5', 'E5', 'G5'], at, 0.09, 0.5),
  'test-beside': (s, at) => arpeggio(s.tone, ['E5', 'G5', 'E5'], at, 0.09, 0.5),
  'test-under': (s, at) => arpeggio(s.tone, ['G4', 'C5', 'E5'], at, 0.09, 0.5),
  kept: (s, at) => { s.knock.triggerAttackRelease('C3', '16n', at, 0.35); s.bell.triggerAttackRelease(['C4', 'E4', 'G4', 'C5'], '4n', at, 0.45); },
  seal: (s, at, person) => s.knock.triggerAttackRelease(s.Tone.Frequency(person ? 'E2' : 'C2').transpose(pick([-1, 0, 1])).toNote(), '16n', at, 0.5),
  reveal: (s, at) => arpeggio(s.bell, ['C5', 'E5', 'G5', 'C6'], at, 0.12, 0.85, '8n'),
  'timer-start': (s, at) => { tickAt(s, at, 2600, 0.3); s.tone.triggerAttackRelease('A5', '32n', at + 0.05, 0.3); },
  'timer-end': (s, at) => arpeggio(s.bell, ['E5', 'C5'], at, 0.35, 0.6, '8n'),
  line: (s, at) => { tickAt(s, at, 3200, 0.25); tickAt(s, at + 0.07, 3200, 0.25); s.tone.triggerAttackRelease(pick(['D5', 'E5']), '32n', at + 0.16, 0.3); },
  keepsake: (s, at) => arpeggio(s.bell, ['G4', 'C5', 'E5', 'G5', 'C6'], at, 0.1, 0.8, '8n'),
  download: (s, at) => arpeggio(s.tone, ['G5', 'C6'], at, 0.07, 0.35, '32n'),
  again: (s, at) => arpeggio(s.tone, ['C5', 'E5'], at, 0.08, 0.4),
  end: (s, at) => arpeggio(s.tone, ['G4', 'E4', 'C4'], at, 0.14, 0.3, '4n'),
};
if (SOUND_TABLE.some(row => !PLAYERS[row.name]) || Object.keys(PLAYERS).length !== SOUND_TABLE.length) throw new Error('Every sound needs one row in SOUND_TABLE');

let muted = false;
export const isMuted = () => muted;
export function setMuted(value) { muted = value; }
// 调用都在玩家操作的处理函数里（计时结束除外，那时开始计时的点按已经激活了页面）。
// 第一次调用要等 Tone.js 载入；Chromium 的 sticky user activation 让之后的 Tone.start() 仍然可以开启声音
export function playSound(name, detail) {
  if (muted) return;
  const player = PLAYERS[name];
  if (!player) throw new Error(`Unknown sound: ${name}`);
  loadTone().then(Tone => {
    if (muted) return;
    player(ready(Tone), Tone.now() + 0.01, detail);
  });
}
function ready(Tone) {
  Tone.start();
  return instruments ??= build(Tone);
}
// sound-browser 的同时触发用例用它拿到页面自己的乐器，再直接调用 tickAt
export const instrumentsReady = () => loadTone().then(ready);
