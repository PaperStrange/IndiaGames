import { drawBackground, PALETTE } from './art.js';
import { text } from '../engine/screen.js';
import { store } from '../engine/util.js';

export function createOver(g) {
  const { W, H } = g.screen;
  let time = 0;
  let result = { score: 0, survived: false };
  let isBest = false;
  const shown = { score: 0 };
  return {
    enter(data) {
      time = 0;
      result = data || result;
      isBest = result.score > g.best;
      if (isBest) {
        g.best = result.score;
        store.set(g.bestKey, g.best);
      }
      shown.score = 0;
      g.fx.tween(shown, 'score', result.score, 0.8, 'outQuad'); // count up: cheap drama
    },
    update(dt) {
      time += dt;
      if (time > 0.6 && (g.input.pressed('a') || g.input.pressed('restart'))) {
        g.sfx('start');
        g.scenes.go('play');
      }
    },
    draw(ctx) {
      drawBackground(ctx, W, H, time);
      g.fx.drawParticles(ctx);
      text(ctx, g.t(result.survived ? 'survived' : 'faded'), W / 2, 120, { size: 30, align: 'center', color: result.survived ? PALETTE.spark : PALETTE.hurt, weight: 700 });
      text(ctx, `${g.t('score')} ${Math.round(shown.score)}`, W / 2, 175, { size: 26, align: 'center', color: PALETTE.ink });
      text(ctx, isBest ? g.t('newBest') : `${g.t('best')} ${g.best}`, W / 2, 205, { size: 15, align: 'center', color: PALETTE.mote });
      if (time > 0.6) text(ctx, g.t('again'), W / 2, 270, { size: 16, align: 'center', color: PALETTE.ink, alpha: 0.55 + 0.45 * Math.sin(time * 4) });
    },
    snapshot: () => ({ ...result, isBest, time }),
  };
}
