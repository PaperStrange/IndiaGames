// Everything that is drawn. Rules never draw; art never changes rules.
// All art is code: no image files to make, load or licence.
import { TAU } from '../engine/util.js';
import { text } from '../engine/screen.js';

export const PALETTE = {
  bg: '#10131c',
  bgGlow: '#1b2233',
  grid: 'rgba(255,255,255,0.035)',
  spark: '#ffd166',
  sparkCore: '#fff6dc',
  mote: '#7ee8c7',
  shade: '#8b5cf6',
  shadeCore: '#2a1458',
  hurt: '#ff5d73',
  ink: '#f4f1e8',
  dim: 'rgba(244,241,232,0.6)',
};

export function drawBackground(ctx, W, H, time) {
  const glow = ctx.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, W * 0.6);
  glow.addColorStop(0, PALETTE.bgGlow);
  glow.addColorStop(1, PALETTE.bg);
  ctx.fillStyle = glow;
  ctx.fillRect(-20, -20, W + 40, H + 40);
  ctx.strokeStyle = PALETTE.grid;
  ctx.lineWidth = 1;
  const offset = (time * 6) % 32;
  ctx.beginPath();
  for (let x = -32 + offset; x < W + 32; x += 32) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
  }
  for (let y = -32 + offset; y < H + 32; y += 32) {
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
  }
  ctx.stroke();
}

export function drawPlayer(ctx, p, time) {
  if (p.invuln > 0 && !p.dashing && Math.floor(time * 20) % 2 === 0) return; // hurt blink
  const stretch = p.dashing ? 1.7 : 1 + Math.min(0.25, Math.hypot(p.vx, p.vy) / 1200);
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(Math.atan2(p.vy, p.vx) || 0);
  ctx.scale(stretch * p.scale, (1 / stretch) * p.scale);
  ctx.shadowColor = PALETTE.spark;
  ctx.shadowBlur = p.dashing ? 28 : 16;
  ctx.fillStyle = PALETTE.spark;
  ctx.beginPath();
  ctx.arc(0, 0, p.r, 0, TAU);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = PALETTE.sparkCore;
  ctx.beginPath();
  ctx.arc(0, 0, p.r * 0.5, 0, TAU);
  ctx.fill();
  ctx.restore();
  if (p.dashCooldown > 0) {
    // Cooldown ring: the player can always see when the dash is back.
    ctx.strokeStyle = 'rgba(255,209,102,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r + 6, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - p.dashCooldown / p.dashCooldownMax));
    ctx.stroke();
  }
}

export function drawMote(ctx, m, time) {
  const pulse = 1 + Math.sin(time * 5 + m.phase) * 0.15;
  ctx.save();
  ctx.translate(m.x, m.y);
  ctx.rotate(time * 1.5 + m.phase);
  ctx.scale(m.scale * pulse, m.scale * pulse);
  ctx.shadowColor = PALETTE.mote;
  ctx.shadowBlur = 12;
  ctx.fillStyle = PALETTE.mote;
  ctx.fillRect(-m.r * 0.7, -m.r * 0.7, m.r * 1.4, m.r * 1.4);
  ctx.restore();
}

export function drawShade(ctx, s, time) {
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.scale(s.scale, s.scale);
  ctx.fillStyle = PALETTE.shade;
  ctx.beginPath();
  const spikes = 9;
  for (let i = 0; i <= spikes * 2; i++) {
    const a = (i / (spikes * 2)) * TAU + time * 1.2 * s.spin;
    const r = s.r * (i % 2 ? 0.72 : 1.12 + Math.sin(time * 6 + i) * 0.08);
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.fill();
  ctx.fillStyle = PALETTE.shadeCore;
  ctx.beginPath();
  ctx.arc(0, 0, s.r * 0.45, 0, TAU);
  ctx.fill();
  ctx.restore();
}

export function drawHud(ctx, W, state, labels) {
  text(ctx, `${labels.score} ${state.score}`, 14, 24, { size: 16, color: PALETTE.ink });
  const secs = Math.max(0, Math.ceil(state.timeLeft));
  text(ctx, `${labels.time} ${secs}`, W / 2, 24, { size: 16, align: 'center', color: secs <= 10 ? PALETTE.hurt : PALETTE.ink });
  for (let i = 0; i < state.maxLives; i++) {
    ctx.globalAlpha = i < state.lives ? 1 : 0.2;
    ctx.fillStyle = PALETTE.spark;
    ctx.beginPath();
    ctx.arc(W - 18 - i * 20, 18, 6, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (state.combo > 1) {
    text(ctx, labels.combo, 14, 46, { size: 14 + Math.min(10, state.combo), color: PALETTE.mote });
  }
}

export function drawPopups(ctx, popups) {
  for (const p of popups) {
    text(ctx, p.label, p.x, p.y, { size: 13, align: 'center', color: p.color, alpha: Math.min(1, p.life * 2.5) });
  }
}
