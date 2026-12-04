// The rules of the sample game. Replace this file first in a jam.
// It reads input, changes state and asks for sounds/effects; it never draws
// shapes itself (see art.js) and never hard-codes tuning (see config.js).
import { CONFIG } from './config.js';
import { clamp, circlesOverlap, dist, TAU } from '../engine/util.js';
import { drawBackground, drawHud, drawMote, drawPlayer, drawPopups, drawShade, PALETTE } from './art.js';
import { text } from '../engine/screen.js';

export function createPlay(g) {
  const { W, H } = g.screen;
  let s; // all mutable round state lives in one object: easy to snapshot and reset

  function reset() {
    const P = CONFIG.player;
    s = {
      time: 0,
      timeLeft: CONFIG.roundSeconds,
      score: 0,
      combo: 0,
      comboTimer: 0,
      lives: P.lives,
      maxLives: P.lives,
      spawnTimer: CONFIG.shade.firstSpawn,
      smashed: 0,
      collected: 0,
      dashes: 0,
      done: false,
      player: { x: W / 2, y: H / 2, vx: 0, vy: 0, r: P.r, scale: 1, invuln: 0, dashing: false, dashTime: 0, dashCooldown: 0, dashCooldownMax: CONFIG.dash.cooldown, faceX: 1, faceY: 0 },
      motes: [],
      shades: [],
      popups: [],
    };
    for (let i = 0; i < CONFIG.mote.count; i++) spawnMote();
  }

  function spawnMote() {
    const m = { x: 0, y: 0, r: CONFIG.mote.r, scale: 0, phase: g.rng.range(0, TAU) };
    do {
      m.x = g.rng.range(30, W - 30);
      m.y = g.rng.range(50, H - 30);
    } while (dist(m.x, m.y, s.player.x, s.player.y) < 70);
    s.motes.push(m);
    g.fx.tween(m, 'scale', 1, 0.3, 'outBack');
  }

  function spawnShade() {
    const side = g.rng.int(0, 3);
    const sh = { x: 0, y: 0, r: CONFIG.shade.r, scale: 0, spin: g.rng.chance(0.5) ? 1 : -1, speed: CONFIG.shade.speed + s.time * CONFIG.shade.speedGain };
    if (side === 0) Object.assign(sh, { x: g.rng.range(0, W), y: -20 });
    if (side === 1) Object.assign(sh, { x: W + 20, y: g.rng.range(0, H) });
    if (side === 2) Object.assign(sh, { x: g.rng.range(0, W), y: H + 20 });
    if (side === 3) Object.assign(sh, { x: -20, y: g.rng.range(0, H) });
    s.shades.push(sh);
    g.fx.tween(sh, 'scale', 1, 0.4, 'outBack');
  }

  function popup(x, y, label, color) {
    s.popups.push({ x, y, label, color, life: 0.8 });
  }

  function addScore(points, x, y, color) {
    const gained = points * Math.max(1, s.combo);
    s.score += gained;
    popup(x, y - 12, `+${gained}`, color);
  }

  function finish(survived) {
    if (s.done) return;
    s.done = true;
    g.audio.stopMusic();
    g.sfx(survived ? 'win' : 'lose');
    g.scenes.go('over', { score: s.score, survived, smashed: s.smashed, collected: s.collected });
  }

  function update(dt) {
    const p = s.player;
    const P = CONFIG.player;
    s.time += dt;
    s.timeLeft -= dt;

    // --- move
    const axis = g.input.axis();
    if (axis.x || axis.y) {
      const len = Math.hypot(axis.x, axis.y);
      p.faceX = axis.x / len;
      p.faceY = axis.y / len;
    }
    if (p.dashing) {
      p.dashTime -= dt;
      if (p.dashTime <= 0) {
        p.dashing = false;
        p.vx *= 0.35;
        p.vy *= 0.35;
      }
    } else {
      p.vx += axis.x * P.accel * dt;
      p.vy += axis.y * P.accel * dt;
      p.vx -= p.vx * P.friction * dt;
      p.vy -= p.vy * P.friction * dt;
      const speed = Math.hypot(p.vx, p.vy);
      if (speed > P.maxSpeed) {
        p.vx *= P.maxSpeed / speed;
        p.vy *= P.maxSpeed / speed;
      }
    }

    // --- dash: the one verb. Brief, invulnerable, breaks shades.
    p.dashCooldown = Math.max(0, p.dashCooldown - dt);
    if (g.input.pressed('a') && p.dashCooldown <= 0) {
      let dx = p.faceX;
      let dy = p.faceY;
      if (g.input.pointer.pressed && g.input.pointer.type === 'mouse') {
        const d = dist(p.x, p.y, g.input.pointer.x, g.input.pointer.y) || 1;
        dx = (g.input.pointer.x - p.x) / d;
        dy = (g.input.pointer.y - p.y) / d;
      }
      p.dashing = true;
      p.dashTime = CONFIG.dash.time;
      p.dashCooldown = CONFIG.dash.cooldown;
      p.vx = dx * CONFIG.dash.speed;
      p.vy = dy * CONFIG.dash.speed;
      s.dashes += 1;
      g.sfx('dash');
      g.fx.burst(p.x, p.y, { n: 10, color: PALETTE.spark, speed: 160, life: 0.3, angle: Math.atan2(-dy, -dx), spread: 1.2 });
    }
    p.x = clamp(p.x + p.vx * dt, p.r, W - p.r);
    p.y = clamp(p.y + p.vy * dt, p.r + 30, H - p.r);
    p.invuln = Math.max(0, p.invuln - dt);
    if (p.dashing) g.fx.burst(p.x, p.y, { n: 1, color: PALETTE.spark, speed: 20, life: 0.25, size: 4 });

    // --- motes
    s.comboTimer -= dt;
    if (s.comboTimer <= 0) s.combo = 0;
    for (let i = s.motes.length - 1; i >= 0; i--) {
      const m = s.motes[i];
      if (!circlesOverlap(p, { x: m.x, y: m.y, r: m.r + 4 })) continue;
      s.motes.splice(i, 1);
      s.collected += 1;
      s.combo = Math.min(CONFIG.mote.comboMax, s.combo + 1);
      s.comboTimer = CONFIG.mote.comboWindow;
      addScore(CONFIG.mote.points, m.x, m.y, PALETTE.mote);
      g.sfx('pickup', { pitch: 1 + s.combo * 0.06 });
      g.fx.burst(m.x, m.y, { n: 10, color: PALETTE.mote, speed: 130, life: 0.4 });
      p.scale = 1.35;
      g.fx.tween(p, 'scale', 1, 0.25, 'outBack');
      spawnMote();
    }

    // --- shades
    s.spawnTimer -= dt;
    if (s.spawnTimer <= 0) {
      spawnShade();
      s.spawnTimer = Math.max(CONFIG.shade.spawnFloor, CONFIG.shade.spawnEvery - s.time * CONFIG.shade.spawnRamp);
    }
    for (let i = s.shades.length - 1; i >= 0; i--) {
      const sh = s.shades[i];
      const d = dist(sh.x, sh.y, p.x, p.y) || 1;
      sh.x += ((p.x - sh.x) / d) * sh.speed * dt;
      sh.y += ((p.y - sh.y) / d) * sh.speed * dt;
      if (!circlesOverlap(p, sh)) continue;
      if (p.dashing) {
        s.shades.splice(i, 1);
        s.smashed += 1;
        addScore(CONFIG.shade.points, sh.x, sh.y, PALETTE.shade);
        g.sfx('smash');
        g.fx.burst(sh.x, sh.y, { n: 22, color: PALETTE.shade, speed: 240, life: 0.55, size: 4 });
        g.fx.shake(7, 0.18);
        g.hitstop(0.05);
        p.dashCooldown = 0; // reward: a smash refunds the dash, so chains are possible
      } else if (p.invuln <= 0) {
        s.lives -= 1;
        s.combo = 0;
        p.invuln = P.hurtInvuln;
        p.vx = ((p.x - sh.x) / d) * 320;
        p.vy = ((p.y - sh.y) / d) * 320;
        g.sfx('hurt');
        g.fx.burst(p.x, p.y, { n: 18, color: PALETTE.hurt, speed: 200, life: 0.5 });
        g.fx.shake(12, 0.3);
        g.fx.flash(PALETTE.hurt, 0.15);
        g.hitstop(0.09);
        if (s.lives <= 0) return finish(false);
      }
    }

    for (let i = s.popups.length - 1; i >= 0; i--) {
      s.popups[i].life -= dt;
      s.popups[i].y -= 28 * dt;
      if (s.popups[i].life <= 0) s.popups.splice(i, 1);
    }
    if (s.timeLeft <= 0) finish(true);
  }

  function draw(ctx) {
    g.fx.camera(ctx, () => {
      drawBackground(ctx, W, H, s.time);
      for (const m of s.motes) drawMote(ctx, m, s.time);
      for (const sh of s.shades) drawShade(ctx, sh, s.time);
      g.fx.drawParticles(ctx);
      drawPlayer(ctx, s.player, s.time);
      drawPopups(ctx, s.popups);
    });
    drawHud(ctx, W, s, { score: g.t('score'), time: g.t('time'), combo: g.t('combo', { n: s.combo }) });
    // Teach by doing: one line, only until the player has done the thing.
    if (s.collected === 0) text(ctx, g.t('hintMove'), W / 2, H - 18, { size: 14, align: 'center', color: PALETTE.dim });
    else if (s.smashed === 0 && s.shades.length > 0) text(ctx, g.t('hintDash'), W / 2, H - 18, { size: 14, align: 'center', color: PALETTE.dim });
  }

  return {
    enter() {
      reset();
      g.audio.music(g.MUSIC.play);
    },
    exit() {
      g.audio.stopMusic();
    },
    update,
    draw,
    // What tests, bots and the playtester agent may read.
    snapshot: () => ({
      time: s.time, timeLeft: s.timeLeft, score: s.score, lives: s.lives, combo: s.combo,
      collected: s.collected, smashed: s.smashed, dashes: s.dashes,
      player: { x: s.player.x, y: s.player.y, dashing: s.player.dashing, dashCooldown: s.player.dashCooldown },
      motes: s.motes.map((m) => ({ x: m.x, y: m.y })),
      shades: s.shades.map((sh) => ({ x: sh.x, y: sh.y })),
    }),
  };
}
