// Juice: screenshake, particles, flash, tweens. Cheap to call, big payoff.
import { ease as easings, TAU } from './util.js';

const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export function createFx() {
  const particles = [];
  const tweens = [];
  const shake = { amount: 0, time: 0, dur: 0, x: 0, y: 0 };
  const flash = { color: '#fff', time: 0, dur: 0 };

  return {
    particles,
    shake(amount = 6, dur = 0.2) {
      shake.amount = Math.max(shake.amount, calm ? amount * 0.2 : amount);
      shake.time = shake.dur = dur;
    },
    flash(color = '#fff', dur = 0.12) {
      if (calm) return;
      flash.color = color;
      flash.time = flash.dur = dur;
    },
    burst(x, y, { n = 12, color = '#fff', speed = 120, life = 0.5, size = 3, gravity = 0, spread = TAU, angle = 0 } = {}) {
      for (let i = 0; i < n; i++) {
        const a = angle + (Math.random() - 0.5) * spread;
        const v = speed * (0.4 + Math.random() * 0.6);
        particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life, max: life, size: size * (0.6 + Math.random() * 0.8), color, gravity });
      }
      if (particles.length > 600) particles.splice(0, particles.length - 600);
    },
    // tween(obj, 'scale', 1, 0.3, 'outBack') -> animates obj.scale to 1.
    tween(obj, prop, to, dur = 0.3, easing = 'outQuad', onDone) {
      tweens.push({ obj, prop, from: obj[prop], to, dur, t: 0, fn: easings[easing] || easings.linear, onDone });
    },
    update(dt) {
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        p.vy += p.gravity * dt;
        p.vx *= 1 - 2 * dt;
        p.vy *= 1 - 2 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
      for (let i = tweens.length - 1; i >= 0; i--) {
        const tw = tweens[i];
        tw.t = Math.min(1, tw.t + dt / tw.dur);
        tw.obj[tw.prop] = tw.from + (tw.to - tw.from) * tw.fn(tw.t);
        if (tw.t >= 1) {
          tweens.splice(i, 1);
          tw.onDone?.();
        }
      }
      if (shake.time > 0) {
        shake.time -= dt;
        const k = shake.amount * Math.max(0, shake.time / shake.dur);
        shake.x = (Math.random() * 2 - 1) * k;
        shake.y = (Math.random() * 2 - 1) * k;
        if (shake.time <= 0) shake.amount = shake.x = shake.y = 0;
      }
      if (flash.time > 0) flash.time -= dt;
    },
    // Wrap world drawing: fx.camera(ctx, () => { ...draw world... })
    camera(ctx, drawWorld) {
      ctx.save();
      ctx.translate(shake.x, shake.y);
      drawWorld();
      ctx.restore();
    },
    drawParticles(ctx) {
      for (const p of particles) {
        ctx.globalAlpha = Math.max(0, p.life / p.max);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.4 + 0.6 * (p.life / p.max)), 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    },
    drawFlash(ctx, W, H) {
      if (flash.time <= 0) return;
      ctx.globalAlpha = 0.6 * (flash.time / flash.dur);
      ctx.fillStyle = flash.color;
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
    },
  };
}
