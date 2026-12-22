import * as Phaser from 'phaser';
import { addText, SIZES } from './art.js';
import { happen } from './feel.js';
import { t } from './i18n.js';
import { playerOfPadButton } from './pads.js';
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

// 每个玩家唯一的键，按玩家编号排列，用键盘上的物理位置（KeyboardEvent.code）给出。
// PLAYER_KEY_LABELS 是它们显示给玩家的名称在 locales.js 里的 key
export const PLAYER_CODES = ['Space', 'Enter'];
export const PLAYER_KEY_LABELS = ['keySpace', 'keyEnter'];

// 每个键属于哪个玩家，session log 用它读懂一次游玩：KEY_OWNERS[一局的玩家人数][玩家编号] 是 { steer: [code], act: [code] }。
// 这个游戏没有移动，steer 里没有键
export const KEY_OWNERS = { 2: PLAYER_CODES.map((code) => ({ steer: [], act: [code] })) };

// 画面的左半边属于玩家 1，右半边属于玩家 2。返回这个 pointer 所在一侧的玩家编号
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

// gamepad 的动作按钮按下一次，action(玩家编号) 执行一次。哪个按钮属于哪个玩家见 src/pads.js。
// 返回的函数接收 gamepad 与按钮的编号，回答这一次按下；浏览器检查也调用它
export function onPadPress(scene, action) {
  const { gamepad } = scene.input;
  const pressPad = (padIndex, buttonIndex) => {
    const player = playerOfPadButton(padIndex, buttonIndex);
    if (player !== null) action(player);
  };
  const answerDown = (pad, button) => pressPad(pad.index, button.index);
  gamepad.on(Phaser.Input.Gamepad.Events.BUTTON_DOWN, answerDown);
  // 浏览器在玩家第一次按下按钮的时候才让页面看到这个 gamepad。Phaser 那时把按钮记为已经按着，没有 down 事件
  gamepad.on(Phaser.Input.Gamepad.Events.CONNECTED, (pad) => {
    for (const button of pad.buttons) if (button.pressed) answerDown(pad, button);
  });
  // scene 暂停时 Phaser 停止读取 gamepad。继续的那一刻先读取一次，暂停期间按下的按钮因此不算新的按下
  const readHeldButtons = () => {
    if (!gamepad.enabled) return;
    gamepad.off(Phaser.Input.Gamepad.Events.BUTTON_DOWN, answerDown);
    gamepad.refreshPads();
    gamepad.on(Phaser.Input.Gamepad.Events.BUTTON_DOWN, answerDown);
  };
  scene.events.on(Phaser.Scenes.Events.RESUME, readHeldButtons);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off(Phaser.Scenes.Events.RESUME, readHeldButtons));
  return pressPad;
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

// 音量的按键：主键盘上数字键 0 右边的两个键，左边的降低一级，右边的升高一级，每个 scene 都有。
// 新的一级写在静音控件的下面，片刻之后消失
const VOLUME_KEYS = { Minus: -1, Equal: 1 };
const VOLUME_TEXT_POSITION = { x: TUNING.view.width - 24, y: cornerY + SIZES.touchTarget / 2 + 4 };
const VOLUME_TEXT_DEPTH = 10;

// textRole 是 src/look.js 里 TEXT_ROLES 的一项，它的颜色要在这个 scene 的背景上看得清
export function addVolumeKeys(scene, textRole = 'main') {
  const { x, y } = VOLUME_TEXT_POSITION;
  const text = addText(scene, x, y, '', SIZES.smallestText, textRole).setOrigin(1, 0).setDepth(VOLUME_TEXT_DEPTH).setVisible(false);
  for (const [code, steps] of Object.entries(VOLUME_KEYS)) {
    onCodePress(scene, code, ({ ctrlKey, metaKey }) => {
      // 与 Ctrl 或 Command 一起按下的时候，这两个键是浏览器自己的缩放
      if (ctrlKey || metaKey) return;
      const level = changeVolume(steps);
      // 改变音量会解除静音
      scene.game.events.emit(MUTE_CHANGED_EVENT);
      happen(scene, 'volume', { notice: text, words: t('volume', { level, highest: HIGHEST_VOLUME_LEVEL }) });
    });
  }
  // 暂停画面在同一个位置显示它自己的文字
  const hide = () => text.setVisible(false);
  scene.events.on(Phaser.Scenes.Events.PAUSE, hide);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off(Phaser.Scenes.Events.PAUSE, hide));
}
