// Wiring only. Engine pieces in, scenes registered, loop started.
import { createLoop } from './engine/loop.js';
import { createScreen, text } from './engine/screen.js';
import { createInput } from './engine/input.js';
import { createFx } from './engine/fx.js';
import { createScenes } from './engine/scenes.js';
import { audio } from './engine/audio.js';
import { createRng, store } from './engine/util.js';
import { t, locale } from './game/strings.js';
import { SOUNDS, MUSIC } from './game/sounds.js';
import { PALETTE } from './game/art.js';
import { createTitle } from './game/title.js';
import { createPlay } from './game/play.js';
import { createOver } from './game/over.js';

const GAME_ID = 'game-starter'; // change per game: it namespaces saved data
const params = new URLSearchParams(location.search);
const errors = [];
window.addEventListener('error', (e) => errors.push(String(e.message)));
window.addEventListener('unhandledrejection', (e) => errors.push(String(e.reason)));

document.documentElement.lang = locale;
const screen = createScreen(document.getElementById('game'));
const fx = createFx();
const scenes = createScenes();
const input = createInput(screen, { onFirstGesture: () => audio.unlock() });
const seed = Number(params.get('seed')) || Math.floor(Math.random() * 1e9);

const g = {
  screen, input, audio, fx, scenes, t, MUSIC, seed,
  rng: createRng(seed),
  debug: params.has('debug'),
  bestKey: `${GAME_ID}.best`,
  best: store.get(`${GAME_ID}.best`, 0),
  sfx: (name, opts) => audio.play(name, SOUNDS[name] || [], opts),
  hitstop: (seconds) => loop.hitstop(seconds),
};

scenes.add('title', createTitle(g));
scenes.add('play', createPlay(g));
scenes.add('over', createOver(g));

let paused = false;
const setPaused = (value) => {
  paused = value && scenes.name === 'play';
};
document.addEventListener('visibilitychange', () => document.hidden && setPaused(true));

function update(dt) {
  input.beginFrame();
  if (input.pressed('mute')) audio.toggleMute();
  if (input.pressed('pause')) setPaused(!paused);
  if (!paused) {
    scenes.update(dt);
    fx.update(dt);
  }
  input.endFrame();
}

let fps = 60;
let lastRender = performance.now();
function render(clock) {
  const { ctx, W, H } = screen;
  screen.begin(PALETTE.bg);
  scenes.draw(ctx, W, H);
  fx.drawFlash(ctx, W, H);
  if (paused) {
    ctx.fillStyle = 'rgba(8,10,16,0.7)';
    ctx.fillRect(0, 0, W, H);
    text(ctx, t('paused'), W / 2, H / 2 - 6, { size: 32, align: 'center', color: PALETTE.ink });
    text(ctx, t('resume'), W / 2, H / 2 + 24, { size: 14, align: 'center', color: PALETTE.dim });
  }
  if (audio.muted) text(ctx, 'M', W - 12, H - 10, { size: 11, align: 'right', color: PALETTE.dim });
  if (g.debug) {
    const now = performance.now();
    fps += (1000 / Math.max(1, now - lastRender) - fps) * 0.1;
    lastRender = now;
    text(ctx, `${scenes.name} f${clock.frame} ${fps.toFixed(0)}fps p${fx.particles.length} seed ${seed}`, 8, H - 8, { size: 10, color: '#9f9', weight: 400 });
  }
}

const loop = createLoop({ update, render });
scenes.go(params.get('scene') || 'title');
loop.start();

// The contract with tests, bots and the playtester agent. Keep it working.
window.__jam = {
  seed,
  errors,
  scene: () => scenes.name,
  state: () => scenes.current?.snapshot?.() ?? {},
  frame: () => loop.clock.frame,
  paused: () => paused,
  advance: (frames) => loop.advance(frames),
  press: (action) => input.sim.press(action),
  release: (action) => input.sim.release(action),
  sounds: () => [...audio.played],
};
