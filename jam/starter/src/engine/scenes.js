// Scenes are plain objects: { enter(data), update(dt), draw(ctx), exit() }.
// go() cross-fades through black so every transition feels deliberate.
export function createScenes() {
  const registry = new Map();
  let current = null;
  let currentName = '';
  let pending = null;
  let fade = 0; // 0 = clear, 1 = black
  const FADE = 0.18;

  return {
    get name() {
      return currentName;
    },
    get current() {
      return current;
    },
    add(name, scene) {
      registry.set(name, scene);
    },
    go(name, data) {
      if (!registry.has(name)) throw new Error(`Unknown scene: ${name}`);
      if (!current) {
        current = registry.get(name);
        currentName = name;
        current.enter?.(data);
        return;
      }
      if (!pending) pending = { name, data };
    },
    update(dt) {
      if (pending) {
        fade = Math.min(1, fade + dt / FADE);
        if (fade >= 1) {
          current.exit?.();
          current = registry.get(pending.name);
          currentName = pending.name;
          current.enter?.(pending.data);
          pending = null;
        }
        return;
      }
      if (fade > 0) fade = Math.max(0, fade - dt / FADE);
      current?.update?.(dt);
    },
    draw(ctx, W, H) {
      current?.draw?.(ctx);
      if (fade > 0) {
        ctx.globalAlpha = fade;
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, W, H);
        ctx.globalAlpha = 1;
      }
    },
  };
}
