// One input model for keyboard, pointer/touch and gamepad.
// Game code asks about ACTIONS ("a", "left"), never about raw keys.
const KEYMAP = {
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'up', KeyW: 'up',
  ArrowDown: 'down', KeyS: 'down',
  Space: 'a', KeyZ: 'a', KeyJ: 'a', Enter: 'a',
  KeyX: 'b', KeyK: 'b', ShiftLeft: 'b',
  Escape: 'pause', KeyP: 'pause',
  KeyM: 'mute', KeyR: 'restart',
};

export function createInput(screen, { onFirstGesture } = {}) {
  const held = new Set();
  const pressed = new Set();
  const released = new Set();
  const pointer = { x: screen.W / 2, y: screen.H / 2, down: false, pressed: false, type: 'mouse' };
  const stick = { active: false, ox: 0, oy: 0, x: 0, y: 0 }; // touch drag = virtual stick
  let gestured = false;

  const gesture = () => {
    if (!gestured) {
      gestured = true;
      onFirstGesture?.();
    }
  };
  const press = (action) => {
    if (!held.has(action)) pressed.add(action);
    held.add(action);
  };
  const release = (action) => {
    if (held.has(action)) released.add(action);
    held.delete(action);
  };

  window.addEventListener('keydown', (e) => {
    const action = KEYMAP[e.code];
    if (!action) return;
    e.preventDefault();
    gesture();
    if (!e.repeat) press(action);
  });
  window.addEventListener('keyup', (e) => {
    const action = KEYMAP[e.code];
    if (action) release(action);
  });
  window.addEventListener('blur', () => {
    for (const action of [...held]) release(action);
    pointer.down = false;
    stick.active = false;
  });

  const c = screen.canvas;
  c.addEventListener('pointerdown', (e) => {
    gesture();
    c.setPointerCapture?.(e.pointerId);
    Object.assign(pointer, screen.toLogical(e.clientX, e.clientY), { down: true, pressed: true, type: e.pointerType });
    if (e.pointerType === 'touch') Object.assign(stick, { active: true, ox: pointer.x, oy: pointer.y, x: 0, y: 0 });
    press('a');
  });
  c.addEventListener('pointermove', (e) => {
    Object.assign(pointer, screen.toLogical(e.clientX, e.clientY));
    if (stick.active) {
      const dx = pointer.x - stick.ox;
      const dy = pointer.y - stick.oy;
      const len = Math.hypot(dx, dy);
      const max = 40;
      const k = len > max ? max / len : 1;
      stick.x = (dx * k) / max;
      stick.y = (dy * k) / max;
    }
  });
  const up = () => {
    pointer.down = false;
    stick.active = false;
    stick.x = stick.y = 0;
    release('a');
  };
  c.addEventListener('pointerup', up);
  c.addEventListener('pointercancel', up);
  c.addEventListener('contextmenu', (e) => e.preventDefault());

  const pad = { x: 0, y: 0, buttons: new Set() };
  const PADMAP = { 0: 'a', 1: 'b', 2: 'b', 9: 'pause', 12: 'up', 13: 'down', 14: 'left', 15: 'right' };
  function pollGamepad() {
    const gp = navigator.getGamepads?.().find(Boolean);
    pad.x = pad.y = 0;
    if (!gp) return;
    const dead = (v) => (Math.abs(v) < 0.25 ? 0 : v);
    pad.x = dead(gp.axes[0] || 0);
    pad.y = dead(gp.axes[1] || 0);
    for (const [index, action] of Object.entries(PADMAP)) {
      const isDown = !!gp.buttons[index]?.pressed;
      const key = `pad:${action}`;
      if (isDown && !pad.buttons.has(key)) {
        pad.buttons.add(key);
        gesture();
        press(action);
      } else if (!isDown && pad.buttons.has(key)) {
        pad.buttons.delete(key);
        release(action);
      }
    }
  }

  return {
    pointer,
    stick,
    held: (a) => held.has(a),
    pressed: (a) => pressed.has(a),
    released: (a) => released.has(a),
    anyPressed: () => pressed.size > 0,
    // Movement vector with length <= 1, merged from keys, gamepad and touch.
    axis() {
      let x = (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0) + pad.x + stick.x;
      let y = (held.has('down') ? 1 : 0) - (held.has('up') ? 1 : 0) + pad.y + stick.y;
      const len = Math.hypot(x, y);
      if (len > 1) {
        x /= len;
        y /= len;
      }
      return { x, y };
    },
    beginFrame: pollGamepad,
    // Edge flags last exactly one update step.
    endFrame() {
      pressed.clear();
      released.clear();
      pointer.pressed = false;
    },
    // For tests and bots.
    sim: { press, release },
  };
}
