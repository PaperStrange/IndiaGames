// A fixed logical resolution, scaled to fit the window with letterboxing.
// Game code only ever thinks in logical units (default 640x360).
export function createScreen(canvas, W = 640, H = 360) {
  const ctx = canvas.getContext('2d');
  const screen = { canvas, ctx, W, H, scale: 1 };

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const fit = Math.min(window.innerWidth / W, window.innerHeight / H);
    canvas.style.width = `${Math.floor(W * fit)}px`;
    canvas.style.height = `${Math.floor(H * fit)}px`;
    canvas.width = Math.floor(W * fit * dpr);
    canvas.height = Math.floor(H * fit * dpr);
    screen.scale = fit * dpr;
  }

  // Call at the start of each frame; everything after draws in logical units.
  screen.begin = (clear = '#0d0f14') => {
    ctx.setTransform(screen.scale, 0, 0, screen.scale, 0, 0);
    ctx.fillStyle = clear;
    ctx.fillRect(0, 0, W, H);
  };

  screen.toLogical = (clientX, clientY) => {
    const r = canvas.getBoundingClientRect();
    return { x: ((clientX - r.left) / r.width) * W, y: ((clientY - r.top) / r.height) * H };
  };

  window.addEventListener('resize', resize);
  resize();
  return screen;
}

const FONT = 'system-ui, -apple-system, "Segoe UI", "Hiragino Sans", "Noto Sans CJK SC", sans-serif';

export function text(ctx, str, x, y, { size = 16, color = '#fff', align = 'left', weight = 600, alpha = 1, baseline = 'alphabetic' } = {}) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
  ctx.restore();
}
