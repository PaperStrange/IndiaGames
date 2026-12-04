// Every sound in the game, by name. Rule of thumb: one sound per player verb
// and one per consequence. Nobody can hear these in CI: a human ear must
// sign off on the mix.
export const SOUNDS = {
  start: [{ type: 'triangle', freq: 392, dur: 0.1, vol: 0.25 }, { type: 'triangle', freq: 587, dur: 0.18, vol: 0.25, delay: 0.09 }],
  pickup: [{ type: 'square', freq: 660, slide: 500, dur: 0.09, vol: 0.14 }],
  dash: [{ noise: true, dur: 0.14, vol: 0.18, cutoff: 3200 }, { type: 'sawtooth', freq: 240, slide: 380, dur: 0.12, vol: 0.08 }],
  smash: [{ noise: true, dur: 0.22, vol: 0.3, cutoff: 2400 }, { type: 'square', freq: 200, slide: -140, dur: 0.2, vol: 0.2 }],
  hurt: [{ type: 'sawtooth', freq: 220, slide: -170, dur: 0.32, vol: 0.28 }, { noise: true, dur: 0.25, vol: 0.2, cutoff: 900 }],
  win: [0, 4, 7, 12].map((n, i) => ({ type: 'triangle', freq: 392 * Math.pow(2, n / 12), dur: 0.2, vol: 0.22, delay: i * 0.1 })),
  lose: [0, -3, -7].map((n, i) => ({ type: 'triangle', freq: 330 * Math.pow(2, n / 12), dur: 0.3, vol: 0.22, delay: i * 0.16 })),
};

// MIDI note numbers; null = rest. 16 steps = one bar.
export const MUSIC = {
  play: {
    bpm: 112,
    tracks: [
      { type: 'triangle', vol: 0.12, len: 1.6, notes: [45, null, null, 45, null, null, 52, null, 41, null, null, 41, null, null, 48, null] },
      { type: 'square', vol: 0.035, notes: [69, null, 72, null, 76, null, 72, null, 69, null, 72, null, 77, null, 76, null] },
      { noise: true, vol: 0.05, notes: [null, null, 1, null, null, null, 1, null, null, null, 1, null, null, null, 1, 1] },
    ],
  },
};
