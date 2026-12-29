// 一次游玩的记录：谁在什么时候按了什么，画面什么时候换，结果是什么，帧有没有停顿。
// 只有 session build 带有它（见 vite.config.js 的 __SESSION_BUILD__）。
// 记录只在内存里，页面关闭之后什么也不留下。按 0 键把它保存成一个 JSON 文件，由 tests/read-session-log.mjs 读出各项数值。
// 它监听 window，并且有自己的帧循环，所以游戏的循环停下之后，0 键仍然能保存记录。它不认识这个游戏的规则，换成新游戏时保持原样。
//
// entries 的每一项是 { at, type, ... }，at 是页面打开之后经过的毫秒数：
//   language                  locale: 页面打开时的语言，以及每一次换成的语言
//   scene                     scene: 开始运行的 scene，data: 传给它的数据（play 的 mode 与 inputs，over 的 result）
//   sceneend                  scene: 不再运行的 scene；暂停也算不再运行
//   keydown, keyup            code: KeyboardEvent.code
//   pointerdown, pointerup    pointer: 编号，kind: 'mouse'、'touch' 或 'pen'，x: 位置占页面宽度的比例，0 到 1；
//                             y: 位置占画面（canvas）高度的比例，画面之外小于 0 或大于 1
//   padbutton                 pad 与 button: 编号，pressed
//   padstick                  pad: 编号，moved: stick 是否离开了中间
//   blur                      页面失去焦点，按住的键与手指从这时起不再算数
//   hidden, visible           页面被遮住，重新显示
//   gap                       milliseconds: 两帧之间的时间，超过 LONG_FRAME_MILLISECONDS 时才记录
//   error                     message
import { currentLocale, onLocaleChange } from './i18n.js';

const LONG_FRAME_MILLISECONDS = 50;
const NOTE_MILLISECONDS = 4000;
const SAVE_CODES = ['Digit0', 'Numpad0'];

// 在 initI18n 之后调用。keyOwners 见 controls.js 的 KEY_OWNERS；input 是 tuning.js 的 TUNING.input
export function startSessionLog(game, keyOwners, input) {
  const entries = [];
  const add = (type, details = {}) => entries.push({ at: Math.round(performance.now()), type, ...details });
  const listen = (type, handle) => window.addEventListener(type, handle, { capture: true });

  const note = document.createElement('div');
  note.setAttribute('role', 'status');
  note.style.cssText = 'position: fixed; left: 8px; bottom: 8px; color: var(--words); font: 16px system-ui, sans-serif; pointer-events: none;';
  document.body.append(note);

  let frameCount = 0;
  const save = () => {
    const name = `session-${new Date().toISOString().replaceAll(/[:.]/g, '-')}.json`;
    const session = {
      game: __GAME_ID__,
      version: __GAME_VERSION__,
      commit: __GAME_COMMIT__,
      openedAt: new Date(performance.timeOrigin).toISOString(),
      savedAtMilliseconds: Math.round(performance.now()),
      browser: navigator.userAgent,
      window: { width: window.innerWidth, height: window.innerHeight, pixelRatio: window.devicePixelRatio },
      keyOwners,
      tapMilliseconds: input.tapMilliseconds,
      frameCount,
      entries,
    };
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([JSON.stringify(session, null, 1)], { type: 'application/json' }));
    link.download = name;
    link.click();
    // 文件的名称在左下角显示片刻，按下 0 的人看到记录已经保存
    note.textContent = name;
    setTimeout(() => {
      note.textContent = '';
    }, NOTE_MILLISECONDS);
  };

  // 与 Ctrl 或 Command 一起按下的 0 键属于浏览器的缩放
  listen('keydown', ({ code, repeat, ctrlKey, metaKey }) => {
    if (repeat) return;
    if (!SAVE_CODES.includes(code)) add('keydown', { code });
    else if (!ctrlKey && !metaKey) save();
  });
  listen('keyup', ({ code }) => {
    if (!SAVE_CODES.includes(code)) add('keyup', { code });
  });
  for (const type of ['pointerdown', 'pointerup', 'pointercancel']) {
    listen(type, ({ pointerId, pointerType, clientX, clientY }) => {
      const x = Number((clientX / window.innerWidth).toFixed(3));
      const { top, height } = game.canvas.getBoundingClientRect();
      const y = Number(((clientY - top) / height).toFixed(3));
      add(type === 'pointerdown' ? 'pointerdown' : 'pointerup', { pointer: pointerId, kind: pointerType, x, y });
    });
  }
  window.addEventListener('blur', () => add('blur'));
  window.addEventListener('error', (event) => add('error', { message: event.message }));
  window.addEventListener('unhandledrejection', (event) => add('error', { message: String(event.reason) }));

  add('language', { locale: currentLocale() });
  onLocaleChange((locale) => add('language', { locale }));

  let runningScenes = [];
  const followScenes = () => {
    const scenes = game.scene.getScenes(true);
    const keys = scenes.map(({ sys }) => sys.settings.key);
    for (const key of runningScenes) if (!keys.includes(key)) add('sceneend', { scene: key });
    for (const { sys } of scenes) {
      if (!runningScenes.includes(sys.settings.key)) add('scene', { scene: sys.settings.key, data: structuredClone(sys.settings.data) });
    }
    runningScenes = keys;
  };

  // padStates[pad] 是上一帧的 { buttons, moved }。gamepad 没有 DOM 事件，所以每一帧读取一次
  const padStates = new Map();
  const followPads = () => {
    for (const pad of navigator.getGamepads()) {
      if (pad === null) continue;
      const before = padStates.get(pad.index) ?? { buttons: [], moved: false };
      const buttons = pad.buttons.map(({ pressed }) => pressed);
      const moved = Math.hypot(pad.axes[0], pad.axes[1]) > input.stickDeadZone;
      buttons.forEach((pressed, button) => {
        if (pressed !== (before.buttons[button] ?? false)) add('padbutton', { pad: pad.index, button, pressed });
      });
      if (moved !== before.moved) add('padstick', { pad: pad.index, moved });
      padStates.set(pad.index, { buttons, moved });
    }
  };

  // 一帧的时刻是它真正开始运行的时刻。requestAnimationFrame 给出的参数是这一帧计划开始的时刻，页面忙碌之后它比真正的时刻早
  let lastFrameAt = null;
  const follow = () => {
    const frameAt = performance.now();
    frameCount += 1;
    if (lastFrameAt !== null && frameAt - lastFrameAt > LONG_FRAME_MILLISECONDS) add('gap', { milliseconds: Math.round(frameAt - lastFrameAt) });
    lastFrameAt = frameAt;
    followScenes();
    followPads();
    requestAnimationFrame(follow);
  };
  requestAnimationFrame(follow);
  // 页面被遮住时浏览器不产生帧，这段时间不算停顿
  document.addEventListener('visibilitychange', () => {
    add(document.hidden ? 'hidden' : 'visible');
    lastFrameAt = null;
  });
}
