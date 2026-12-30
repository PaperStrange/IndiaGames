import * as Phaser from 'phaser';
import { addText, lookNameKey, SIZES, switchLook } from './art.js';
import { happen } from './feel.js';
import { t } from './i18n.js';
import { changeVolume, HIGHEST_VOLUME_LEVEL, isMuted, toggleMuted } from './sounds.js';
import { TUNING } from './tuning.js';

// 全部 scene 共用的控件：一次性的按键动作，以及屏幕上可以点按的控件。
// 右上角从右到左依次是暂停、静音，数值是控件中心的 world 坐标。
const EDGE_MARGIN = 8;
const CONTROL_GAP = 8;
const cornerX = TUNING.view.width - EDGE_MARGIN - SIZES.touchTarget / 2;
const cornerY = EDGE_MARGIN + SIZES.touchTarget / 2;

export const CONTROL_POSITIONS = {
  pause: { x: cornerX, y: cornerY },
  mute: { x: cornerX - SIZES.touchTarget - CONTROL_GAP, y: cornerY },
};

// 静音状态改变时在 game.events 上发送的事件
const MUTE_CHANGED_EVENT = 'mutechanged';

// 按下 keyName 一次，action 执行一次。keyName 是 Phaser 的 key code 名称，例如 'M'、'SPACE'。
// event.repeat 为 true 表示按住不放产生的重复事件。
// event.stopPropagation() 由 Phaser 提供，它把这个键盘事件标记为已经处理。
// Phaser 每收到一个键盘事件，就把两次 game step 之间积累的事件队列从头遍历一遍；
// 队列里有三个或更多事件时，较早的 keydown 会再次发送，标记为已经处理的事件在那时被跳过。
export function onKeyPress(scene, keyName, action) {
  scene.input.keyboard.on(`keydown-${keyName}`, (event) => {
    event.stopPropagation();
    if (!event.repeat) action();
  });
}

// 每个键属于哪个玩家，session log 用它读懂一次游玩：KEY_OWNERS[一局的玩家人数][玩家编号] 是 { steer: [code], act: [code] }
export const KEY_OWNERS = {
  1: [{ steer: ['ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD'], act: ['Space'] }],
};

// 每个动作的控件显示给玩家的名称，值是 locales.js 里的 key。input 是玩家按下开始时使用的输入方式：'keys'（键盘或鼠标）、'touch' 或 'pad'
export const CONTROL_LABELS = {
  keys: { cut: 'keySpace', turn: 'keyTurn', answer: 'keyAnswer', sign: 'keyTurn', tool: 'keyAnswer' },
  touch: { cut: 'fingerCut', turn: 'fingerTurn', answer: 'fingerAnswer', sign: 'fingerAnswer', tool: 'fingerAnswer' },
  pad: { cut: 'padCut', turn: 'padTurn', answer: 'padAnswer', sign: 'padSign', tool: 'padTool' },
};

// 四个方向的按键：箭头键与 WASD。action 收到 { x, y }，其中一个是 -1 或 1，另一个是 0
const DIRECTION_KEYS = {
  LEFT: { x: -1, y: 0 },
  A: { x: -1, y: 0 },
  RIGHT: { x: 1, y: 0 },
  D: { x: 1, y: 0 },
  UP: { x: 0, y: -1 },
  W: { x: 0, y: -1 },
  DOWN: { x: 0, y: 1 },
  S: { x: 0, y: 1 },
};
export function onDirectionPress(scene, action) {
  for (const [keyName, direction] of Object.entries(DIRECTION_KEYS)) onKeyPress(scene, keyName, () => action(direction));
}

// scene 每一次从暂停里继续，action 执行一次。scene.events 在 scene 重新开始之后仍然存在，所以结束的时候移走
function onResume(scene, action) {
  scene.events.on(Phaser.Scenes.Events.RESUME, action);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off(Phaser.Scenes.Events.RESUME, action));
}

// gamepad 标准布局的按钮编号：cut 是 A（Xbox）或 ×（PlayStation），pause 是 Menu 或 Options
export const PAD_BUTTONS = { cut: 0, pause: 9 };

// gamepad 的按钮按下一次，action(button 的编号) 执行一次。
// 暂停着的 scene 不读取按钮，让它继续的那一次按下在继续的时候还没有抬起；它只属于暂停画面，所以在这里读过并且略过
export function onPadPress(scene, action) {
  let isCatchingUp = false;
  scene.input.gamepad.on('down', (pad, button) => {
    if (!isCatchingUp) action(button.index);
  });
  onResume(scene, () => {
    // 浏览器没有提供 gamepad 的接口时，enabled 是 false
    if (!scene.input.gamepad.enabled) return;
    isCatchingUp = true;
    scene.input.gamepad.refreshPads();
    isCatchingUp = false;
  });
}

// gamepad 的 stick 与十字键：每一次离开中间，action 执行一次。返回的函数在每一帧调用。
// 十字键是标准布局的按钮 12 到 15，依次是上、下、左、右
const PAD_DIRECTIONS = [{ x: 0, y: -1 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 1, y: 0 }];
const FIRST_DIRECTION_BUTTON = 12;
export function followPadDirections(scene, action) {
  // 从前一个画面，或者从暂停画面一直推到现在的 stick 不算，它回到中间之后才算下一次
  let wasPushed = true;
  onResume(scene, () => (wasPushed = true));
  return () => {
    const pads = scene.input.gamepad.getAll();
    const pushes = pads.flatMap(({ axes, buttons }) => {
      const pressed = PAD_DIRECTIONS.filter((direction, index) => buttons[FIRST_DIRECTION_BUTTON + index]?.pressed);
      const [x, y] = axes.map((axis) => axis.getValue());
      if (Math.hypot(x, y) <= 2 * TUNING.input.stickDeadZone) return pressed;
      return [...pressed, Math.abs(x) > Math.abs(y) ? { x: Math.sign(x), y: 0 } : { x: 0, y: Math.sign(y) }];
    });
    if (pushes.length > 0 && !wasPushed) action(pushes[0]);
    wasPushed = pushes.length > 0;
  };
}

// 与 onKeyPress 相同，按键由物理位置 code 指定，action 收到这个键盘事件
export function onCodePress(scene, code, action) {
  scene.input.keyboard.on('keydown', (event) => {
    if (event.code !== code) return;
    event.stopPropagation();
    if (!event.repeat) action(event);
  });
}

// 在这个画面上、控件之外点按一次，action 执行一次。pressedHere 里是调用之后按下、还没有抬起的 pointer：
// 从前一个画面一直按到现在的手指或鼠标按钮不在里面，所以它抬起时 action 不执行。
// currentlyOver 里有对象，表示点按的位置在一个控件上，这次点按只操作那个控件
export function onTap(scene, action) {
  const pressedHere = new Set();
  scene.input.on('pointerdown', (pointer) => pressedHere.add(pointer));
  scene.input.on('pointerup', (pointer, currentlyOver) => {
    if (pressedHere.delete(pointer) && currentlyOver.length === 0) action();
  });
}

// 把 gameObject 变成可以点按的控件。hit area 以 gameObject 为中心，宽和高都不小于 SIZES.touchTarget
export function makeTouchTarget(gameObject) {
  const width = Math.max(gameObject.width, SIZES.touchTarget);
  const height = Math.max(gameObject.height, SIZES.touchTarget);
  const hitArea = new Phaser.Geom.Rectangle((gameObject.width - width) / 2, (gameObject.height - height) / 2, width, height);
  return gameObject.setInteractive({ hitArea, hitAreaCallback: Phaser.Geom.Rectangle.Contains, useHandCursor: true });
}

const muteTexture = (muted) => (muted ? 'sound-off' : 'sound-on');

// 静音控件：图标显示当前状态，点按它或按下 M 键切换。每个 scene 都把它放在同一个位置。
// 暂停画面显示时，它的静音控件正好覆盖在 play scene 的静音控件上面，
// 所以任何一个控件切换之后，全部控件都通过 MUTE_CHANGED_EVENT 换成新状态的图标
export function addMuteControl(scene) {
  const { x, y } = CONTROL_POSITIONS.mute;
  const control = makeTouchTarget(scene.add.image(x, y, muteTexture(isMuted())));
  const showState = () => control.setTexture(muteTexture(isMuted()));
  scene.game.events.on(MUTE_CHANGED_EVENT, showState);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.game.events.off(MUTE_CHANGED_EVENT, showState));

  const toggle = () => {
    toggleMuted();
    scene.game.events.emit(MUTE_CHANGED_EVENT);
  };
  control.on('pointerup', toggle);
  onKeyPress(scene, 'M', toggle);
  return control;
}

// 换 look 的控件：C 键，或者点按写着此刻的 look 的文字。标题画面与一夜（早上在里面）各有一个位置。
// right 与 bottom 是文字的右边缘与下边缘。area 是点按的范围 { left, top, right, bottom }，标题画面上它跟着文字的宽度，高 SIZES.touchTarget
const LOOK_CONTROLS = {
  title: { textKey: 'look', role: 'gain', right: 1150, bottom: 696, area: null },
  corner: { textKey: 'lookShort', role: 'quiet', right: 1272, bottom: 712, area: { left: 1040, top: 632, right: 1280, bottom: 720 } },
};

// place 是 LOOK_CONTROLS 的一项。返回 { text, takeTaps }，takeTaps(false) 让点按从文字上经过，C 键仍然有效
export function addLookControl(scene, place) {
  const { textKey, role, right, bottom, area } = LOOK_CONTROLS[place];
  const text = addText(scene, right, bottom, '', SIZES.smallestText, role).setOrigin(1, 1);
  const hitArea = new Phaser.Geom.Rectangle();
  const write = () => {
    text.setText(t(textKey, { name: t(lookNameKey()) }));
    const { left, top } = { left: right - text.width, top: bottom - text.height };
    const middle = top + text.height / 2;
    const taps = area ?? { left, right, top: middle - SIZES.touchTarget / 2, bottom: middle + SIZES.touchTarget / 2 };
    // hit area 从文字的左上角算起
    hitArea.setTo(taps.left - left, taps.top - top, taps.right - taps.left, taps.bottom - taps.top);
  };
  write();
  text.setInteractive({ hitArea, hitAreaCallback: Phaser.Geom.Rectangle.Contains, useHandCursor: true });

  const change = () => {
    switchLook(scene.game);
    write();
    happen(scene, 'look', { target: text });
  };
  text.on('pointerup', change);
  onKeyPress(scene, 'C', change);
  return {
    text,
    takeTaps: (isTaking) => {
      text.input.enabled = isTaking;
    },
  };
}

// 音量的按键：主键盘上数字键 0 右边的两个键，左边的降低一级，右边的升高一级，每个 scene 都有。
// 新的一级写在静音控件的下面，底板靠着画面的右边，片刻之后消失。这个位置的背景每个画面都不同，所以它使用一定有底板的 other
const VOLUME_KEYS = { Minus: -1, Equal: 1 };
const VOLUME_TEXT_POSITION = { x: TUNING.view.width, y: cornerY + SIZES.touchTarget / 2 + 4 };

// 这一行画在调用之前创建的对象上面，之后创建的对象下面：play scene 在背景之后、场地上的图形之前调用它，
// 所以它从不遮住邻居与果子；其他 scene 最后调用它
export function addVolumeKeys(scene) {
  const { x, y } = VOLUME_TEXT_POSITION;
  const text = addText(scene, x, y, '', SIZES.smallestText, 'other').setPadding(14, 4).setOrigin(1, 0).setVisible(false);
  for (const [code, steps] of Object.entries(VOLUME_KEYS)) {
    onCodePress(scene, code, ({ ctrlKey, metaKey }) => {
      // 与 Ctrl 或 Command 一起按下的时候，这两个键是浏览器自己的缩放
      if (ctrlKey || metaKey) return;
      const level = changeVolume(steps);
      // 改变音量会解除静音
      scene.game.events.emit(MUTE_CHANGED_EVENT);
      happen(scene, 'volume', { notice: text, words: t('volume', { level, highest: HIGHEST_VOLUME_LEVEL }) });
      // look 可以让 other 倾斜，倾斜之后底板的一个角超出 x，所以向左移动超出的宽度
      text.setX(x);
      text.setX(x - (text.getBounds().right - x));
    });
  }
  // 暂停画面在同一个位置显示它自己的文字
  const hide = () => text.setVisible(false);
  scene.events.on(Phaser.Scenes.Events.PAUSE, hide);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off(Phaser.Scenes.Events.PAUSE, hide));
}
