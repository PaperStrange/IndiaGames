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
    stick.x = stick.y = 0;
    touchReset();
  });

  // Pointer rules. Mouse and pen: button down = "a". Touch: the first finger is a
  // virtual stick and only counts as "a" if it turns out to be a quick tap; any
  // further finger is the "a" button. A finger that lands to steer never fires "a".
  const c = screen.canvas;
  const TAP_MS = 300;
  const TAP_TRAVEL = 12; // logical units
  const touch = { stickId: null, t0: 0, travel: 0, buttons: new Set() };
  const pulses = new Set(); // actions pressed by a tap; released after one update step
  function touchReset() {
    touch.stickId = null;
    touch.buttons.clear();
    pulses.clear();
  }

  c.addEventListener('pointerdown', (e) => {
    gesture();
    try {
      c.setPointerCapture(e.pointerId);
    } catch {
      // synthetic or already-released pointer: capture is a nicety, not a need
    }
    if (e.pointerType !== 'touch') {
      Object.assign(pointer, screen.toLogical(e.clientX, e.clientY), { down: true, pressed: true, type: e.pointerType });
      press('a');
      return;
    }
    if (touch.stickId === null) {
      Object.assign(pointer, screen.toLogical(e.clientX, e.clientY), { down: true, pressed: true, type: 'touch' });
      Object.assign(touch, { stickId: e.pointerId, t0: e.timeStamp, travel: 0 });
      Object.assign(stick, { active: true, ox: pointer.x, oy: pointer.y, x: 0, y: 0 });
    } else {
      touch.buttons.add(e.pointerId);
      press('a');
    }
  });
  c.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' && e.pointerId !== touch.stickId) return;
    Object.assign(pointer, screen.toLogical(e.clientX, e.clientY));
    if (stick.active) {
      const dx = pointer.x - stick.ox;
      const dy = pointer.y - stick.oy;
      const len = Math.hypot(dx, dy);
      touch.travel = Math.max(touch.travel, len);
      const max = 40;
      const k = len > max ? max / len : 1;
      stick.x = (dx * k) / max;
      stick.y = (dy * k) / max;
    }
  });
  const up = (e) => {
    if (e.pointerType !== 'touch') {
      pointer.down = false;
      release('a');
      return;
    }
    if (e.pointerId === touch.stickId) {
      const tap = e.type === 'pointerup' && e.timeStamp - touch.t0 <= TAP_MS && touch.travel <= TAP_TRAVEL;
      touch.stickId = null;
      pointer.down = false;
      stick.active = false;
      stick.x = stick.y = 0;
      if (tap && !held.has('a')) {
        press('a');
        pulses.add('a');
      }
    } else if (touch.buttons.delete(e.pointerId) && touch.buttons.size === 0) {
      release('a');
    }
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
      for (const action of pulses) release(action); // a tap lasts one update step
      pulses.clear();
    },
    // For tests and bots.
    sim: { press, release },
  };
}
