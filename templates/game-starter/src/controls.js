import * as Phaser from 'phaser';
import { SIZES } from './art.js';
import { isMuted, toggleMuted } from './sounds.js';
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
