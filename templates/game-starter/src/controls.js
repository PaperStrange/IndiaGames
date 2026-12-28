import * as Phaser from 'phaser';
import { addText, SIZES } from './art.js';
import { happen } from './feel.js';
import { t } from './i18n.js';
import { PAD_ACTIONS, padButtonName } from './pad-buttons.js';
import { changeVolume, HIGHEST_VOLUME_LEVEL, isMuted, toggleMuted } from './sounds.js';
import { bySize } from './text-size.js';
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

// 两个玩家时每个玩家的按键，按玩家编号排列，用物理位置 code 给出。
// 玩家 1 的左手放在 W A S D 上，拇指按空格键；玩家 2 的右手放在方向键上，按 Enter 键。
// 两组按键没有共用的键，也不用修饰键（Shift、Ctrl、Alt、Meta）与浏览器自己使用的键
export const DUO_KEYS = [
  { up: 'KeyW', left: 'KeyA', down: 'KeyS', right: 'KeyD', dash: 'Space' },
  { up: 'ArrowUp', left: 'ArrowLeft', down: 'ArrowDown', right: 'ArrowRight', dash: 'Enter' },
];

// 每个键属于哪个玩家，session log 用它读懂一次游玩：KEY_OWNERS[一局的玩家人数][玩家编号] 是 { steer: [code], act: [code] }
const ownKeys = ({ up, left, down, right, dash }) => ({ steer: [up, left, down, right], act: [dash] });
export const KEY_OWNERS = {
  1: [{ steer: DUO_KEYS.flatMap((keys) => ownKeys(keys).steer), act: ['Space'] }],
  2: DUO_KEYS.map(ownKeys),
};

// 每个动作的控件显示给玩家的名称，值是 locales.js 里的 key。KEY_LABELS 的第一层是一局的玩家人数，第二层是玩家编号
const KEY_LABELS = {
  1: [{ steer: 'keysSteerSolo', dash: 'keySpace' }],
  2: [
    { steer: 'keysSteerPlayerOne', dash: 'keySpace' },
    { steer: 'keysSteerPlayerTwo', dash: 'keyEnter' },
  ],
};
const TOUCH_LABELS = { steer: 'fingerSteer', dash: 'fingerDash' };
const PAD_LABELS = { steer: 'padSteer', dash: 'padDash' };

// inputs[index] 是玩家 index 按下开始时使用的输入方式：'keys'（键盘或鼠标）、'touch' 或 'pad'。
// 返回每个玩家的 { steer, dash }
export function controlLabelKeys(inputs) {
  return inputs.map((input, index) => ({ keys: KEY_LABELS[inputs.length][index], touch: TOUCH_LABELS, pad: PAD_LABELS })[input]);
}

// 按键盘上的物理位置（KeyboardEvent.code，例如 'KeyW'、'ArrowLeft'）读取按键，AZERTY 与 JIS 键盘上按键的位置保持不变。
// 返回一个 Set，里面是当前按住的 code。Phaser 停用这个 scene 的 Key（失去焦点、暂停、休眠）时，Set 同时清空
export function trackHeldCodes(scene) {
  const held = new Set();
  const keyboard = scene.input.keyboard;
  keyboard.on('keydown', (event) => held.add(event.code));
  keyboard.on('keyup', (event) => held.delete(event.code));
  const release = () => held.clear();
  scene.game.events.on(Phaser.Core.Events.BLUR, release);
  scene.events.on(Phaser.Scenes.Events.PAUSE, release);
  scene.events.on(Phaser.Scenes.Events.SLEEP, release);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.game.events.off(Phaser.Core.Events.BLUR, release));
  return held;
}

// 两个玩家时，画面的左半边属于玩家 1，右半边属于玩家 2。返回这个 pointer 所在一侧的玩家编号
export function sideOfPointer(pointer) {
  return pointer.worldX < TUNING.view.width / 2 ? 0 : 1;
}

// 与 onKeyPress 相同，按键由物理位置 code 指定，action 收到这个键盘事件
export function onCodePress(scene, code, action) {
  scene.input.keyboard.on('keydown', (event) => {
    if (event.code !== code) return;
    event.stopPropagation();
    if (!event.repeat) action(event);
  });
}

// 按下 gamepad 的一个按钮，PAD_ACTIONS（见 src/pad-buttons.js）里这个 scene 的一项决定执行 actions 里的哪一个，
// 它收到 gamepad 的编号。进入这个 scene 或者从暂停回到这个 scene 时已经按住的按钮，抬起来再按下才算。
// scene.pressPad(gamepad 的编号, 按钮的编号) 是每一次按下执行的函数，浏览器检查也调用它
export function listenToPads(scene, actions) {
  const buttons = bySize(PAD_ACTIONS)[scene.sys.settings.key];
  scene.pressPad = (pad, button) => {
    const action = buttons[padButtonName(button)];
    if (action !== null) actions[action](pad);
  };
  scene.input.gamepad.on('down', (pad, button) => scene.pressPad(pad.index, button.index));

  // 暂停期间 Phaser 不读取这个 scene 的 gamepad，它记得的是暂停那一刻的按钮。继续的那一刻换成按钮现在的样子，
  // 所以在暂停画面上用来继续的那一次按下，不会在一局里再算一次
  const readHeldButtons = () => {
    for (const pad of scene.input.gamepad.getAll()) {
      // 暂停期间断开的 gamepad 在这里是 null
      const livePad = navigator.getGamepads()[pad.index];
      if (livePad) for (const button of pad.buttons) button.pressed = livePad.buttons[button.index].pressed;
    }
  };
  scene.events.on(Phaser.Scenes.Events.RESUME, readHeldButtons);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off(Phaser.Scenes.Events.RESUME, readHeldButtons));
}

// 在这个画面上、控件之外点按一次，action 执行一次，它收到这个 pointer。pressedHere 里是调用之后按下、还没有抬起的 pointer：
// 从前一个画面一直按到现在的手指或鼠标按钮不在里面，所以它抬起时 action 不执行。
// currentlyOver 里有对象，表示点按的位置在一个控件上，这次点按只操作那个控件
export function onTap(scene, action) {
  const pressedHere = new Set();
  scene.input.on('pointerdown', (pointer) => pressedHere.add(pointer));
  scene.input.on('pointerup', (pointer, currentlyOver) => {
    if (pressedHere.delete(pointer) && currentlyOver.length === 0) action(pointer);
  });
}

// 把 gameObject 变成可以点按的控件。hit area 以 gameObject 为中心，宽和高都不小于 SIZES.touchTarget
export function makeTouchTarget(gameObject) {
  const width = Math.max(gameObject.width, SIZES.touchTarget);
  const height = Math.max(gameObject.height, SIZES.touchTarget);
  const hitArea = new Phaser.Geom.Rectangle((gameObject.width - width) / 2, (gameObject.height - height) / 2, width, height);
  return gameObject.setInteractive({ hitArea, hitAreaCallback: Phaser.Geom.Rectangle.Contains, useHandCursor: true });
}

// 浏览器允许这个页面进入全屏。别的页面用 frame 嵌入游戏而没有允许全屏时，以及 iPhone 上，返回 false
export const canFillScreen = () => (document.fullscreenEnabled ?? document.webkitFullscreenEnabled) === true;

// 靠着画面左边的一行控件，每个控件是一段可以点按的文字，bottom 是这一行的下边缘（world 像素）。
// 返回的函数在这一行的右边加入一个控件。
// 一局的画面可能在这一行的下面，所以文字的 role 是 gain：它在每个 look 里都有底板。
// 点按要在这个控件上按下，也在它上面抬起：从一局里按住到现在的手指在这里抬起时，不起作用
const ROW_CONTROL_GAP = 28;
export const LOWEST_ROW_BOTTOM = TUNING.view.height - 24;
export function createControlRow(scene, bottom) {
  let left = 24;
  return (label, action) => {
    const text = addText(scene, left, bottom, label, bySize(SIZES.smallestText), 'gain').setOrigin(0, 1);
    const control = makeTouchTarget(text);
    let pressedBy = null;
    control.on('pointerdown', (pointer) => {
      pressedBy = pointer;
    });
    control.on('pointerout', () => {
      pressedBy = null;
    });
    control.on('pointerup', (pointer) => {
      if (pointer === pressedBy) action();
    });
    left = control.getRightCenter().x + ROW_CONTROL_GAP;
    return control;
  };
}

// 回到标题画面的控件，单独在左边的一行里；T 键与 gamepad 的 back 按钮执行同一个 leave
export function addTitleControl(scene, bottom, leave) {
  onKeyPress(scene, 'T', leave);
  return createControlRow(scene, bottom)(t('toTitle'), leave);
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

// 音量的按键：主键盘上数字键 0 右边的两个键，左边的降低一级，右边的升高一级，每个 scene 都有。
// 新的一级写在静音控件的下面，底板靠着画面的右边，片刻之后消失。这个位置的背景每个画面都不同，所以它使用一定有底板的 other
const VOLUME_KEYS = { Minus: -1, Equal: 1 };
const VOLUME_TEXT_POSITION = { x: TUNING.view.width, y: cornerY + SIZES.touchTarget / 2 + 4 };

// 这一行画在调用之前创建的对象上面，之后创建的对象下面：play scene 在背景之后、场地上的图形之前调用它，
// 所以它从不遮住玩家、mote 与 shade；其他 scene 最后调用它
export function addVolumeKeys(scene) {
  const { x, y } = VOLUME_TEXT_POSITION;
  const text = addText(scene, x, y, '', bySize(SIZES.smallestText), 'other').setOrigin(1, 0).setVisible(false);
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
