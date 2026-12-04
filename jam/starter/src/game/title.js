import { drawBackground, PALETTE } from './art.js';
import { text } from '../engine/screen.js';

export function createTitle(g) {
  const { W, H } = g.screen;
  let time = 0;
  return {
    enter() {
      time = 0;
    },
    update(dt) {
      time += dt;
      if (time > 0.2 && g.input.pressed('a')) {
        g.sfx('start');
        g.scenes.go('play');
      }
    },
    draw(ctx) {
      drawBackground(ctx, W, H, time);
      const bob = Math.sin(time * 2) * 4;
      ctx.save();
      ctx.shadowColor = PALETTE.spark;
      ctx.shadowBlur = 24;
      text(ctx, g.t('title'), W / 2, 140 + bob, { size: 64, align: 'center', color: PALETTE.spark, weight: 800 });
      ctx.restore();
      text(ctx, g.t('tagline'), W / 2, 180, { size: 17, align: 'center', color: PALETTE.ink, weight: 500 });
      text(ctx, g.t('start'), W / 2, 250, { size: 16, align: 'center', color: PALETTE.ink, alpha: 0.55 + 0.45 * Math.sin(time * 4) });
      text(ctx, g.t('controls'), W / 2, H - 22, { size: 11, align: 'center', color: PALETTE.dim, weight: 500 });
      if (g.best > 0) text(ctx, `${g.t('best')} ${g.best}`, W / 2, 285, { size: 14, align: 'center', color: PALETTE.mote });
    },
    snapshot: () => ({ time }),
  };
}
