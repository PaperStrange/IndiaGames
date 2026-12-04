// Procedural audio: no files to make, load or licence. Browsers only allow
// sound after a user gesture, so call audio.unlock() from the first input.
import { store } from './util.js';

let ctx = null;
let master = null;
let muted = store.get('jam.muted', false) || new URLSearchParams(location.search).has('mute');
let musicTimer = 0;
const played = []; // names of recent sfx, so tests can assert a sound was requested

function ensure() {
  if (ctx) return true;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  return true;
}

function tone({ type = 'square', freq = 440, slide = 0, dur = 0.12, vol = 0.3, attack = 0.005, delay = 0 }) {
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noise({ dur = 0.2, vol = 0.3, cutoff = 1800, delay = 0 }) {
  const t = ctx.currentTime + delay;
  const len = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(cutoff, t);
  filter.frequency.exponentialRampToValueAtTime(120, t + dur);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(gain).connect(master);
  src.start(t);
}

const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);

export const audio = {
  get muted() {
    return muted;
  },
  get played() {
    return played;
  },
  unlock() {
    if (ensure() && ctx.state === 'suspended') ctx.resume().catch(() => {});
  },
  toggleMute() {
    muted = !muted;
    store.set('jam.muted', muted);
    if (master) master.gain.value = muted ? 0 : 0.5;
    return muted;
  },
  // A sound is a list of layers: [{ tone... }] or [{ noise: true, ... }].
  // Define the game's sounds in src/game/sounds.js and play them by name.
  play(name, layers, { pitch = 1 } = {}) {
    played.push(name);
    if (played.length > 50) played.shift();
    if (!ctx || muted || ctx.state !== 'running') return;
    for (const layer of layers) {
      if (layer.noise) noise(layer);
      else tone({ ...layer, freq: (layer.freq || 440) * pitch });
    }
  },
  // Tiny step sequencer. pattern = { bpm, steps: 16, tracks: [{ type, vol, notes: [midi|null,...] }] }
  music(pattern) {
    this.stopMusic();
    if (!pattern || !ensure()) return;
    const stepDur = 60 / pattern.bpm / 4;
    let step = 0;
    let nextTime = ctx.currentTime + 0.05;
    musicTimer = setInterval(() => {
      if (ctx.state !== 'running') {
        nextTime = ctx.currentTime + 0.05;
        return;
      }
      while (nextTime < ctx.currentTime + 0.12) {
        const delay = Math.max(0, nextTime - ctx.currentTime);
        for (const track of pattern.tracks) {
          const note = track.notes[step % track.notes.length];
          if (note == null) continue;
          if (track.noise) noise({ dur: 0.05, vol: track.vol ?? 0.08, cutoff: 6000, delay });
          else tone({ type: track.type || 'triangle', freq: midi(note), dur: stepDur * (track.len || 0.9), vol: track.vol ?? 0.1, delay });
        }
        step += 1;
        nextTime += stepDur;
      }
    }, 25);
  },
  stopMusic() {
    clearInterval(musicTimer);
    musicTimer = 0;
  },
};
