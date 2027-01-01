import * as Phaser from 'phaser';
import { addText, SIZES } from './art.js';
import { happen } from './feel.js';
import { t } from './i18n.js';
import { changeVolume, HIGHEST_VOLUME_LEVEL, isMuted, toggleMuted } from './sounds.js';
import { TUNING } from './tuning.js';

// 全部 scene 共用的控件：一次性的按键动作，以及屏幕上可以点按的控件。
// 右上角从右到左依次是暂停、静音，数值是控件中心的 world 坐标。
const EDGE_MARGIN = 0;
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
// 玩家 1 用 A 与 D 走路，拇指按空格键；玩家 2 用左右方向键走路，按 Enter 键。dash 是动作键：猫用它推，管家用它扶。
// 两组按键没有共用的键，也不用修饰键（Shift、Ctrl、Alt、Meta）与浏览器自己使用的键
export const DUO_KEYS = [
  { left: 'KeyA', right: 'KeyD', dash: 'Space' },
  { left: 'ArrowLeft', right: 'ArrowRight', dash: 'Enter' },
];

// 每个键属于哪个玩家，session log 用它读懂一次游玩：KEY_OWNERS[一局的玩家人数][玩家编号] 是 { steer: [code], act: [code] }
const ownKeys = ({ left, right, dash }) => ({ steer: [left, right], act: [dash] });
export const KEY_OWNERS = {
  1: [{ steer: DUO_KEYS.flatMap((keys) => ownKeys(keys).steer), act: DUO_KEYS.map(({ dash }) => dash) }],
  2: DUO_KEYS.map(ownKeys),
};

// 每个 mode 里每个人的按键，按玩家编号排列：一个人玩的时候，两组键都操作他
export const MODE_KEYS = { solo: [DUO_KEYS], duo: DUO_KEYS.map((keys) => [keys]) };

// 每个动作的按键显示给玩家的名称，值是 locales.js 里的 key。第一层是 mode，第二层按玩家编号排列
export const KEY_LABEL_KEYS = {
  solo: [{ steer: 'keysSteerSolo', dash: 'keysActSolo' }],
  duo: [
    { steer: 'keysSteerPlayerOne', dash: 'keySpace' },
    { steer: 'keysSteerPlayerTwo', dash: 'keyEnter' },
  ],
};

// 按键盘上的物理位置（KeyboardEvent.code，例如 'KeyW'、'ArrowLeft'）读取按键，AZERTY 与 JIS 键盘上按键的位置保持不变。
// 返回一个 Set，里面是当前按住的 code。Phaser 停用这个 scene 的 Key（失去焦点、暂停、休眠）时，Set 同时清空
export function trackHeldCodes(scene) {
  const held = new Set();
  const keyboard = scene.input.keyboard;
  // 同一帧里有几个键盘事件时，Phaser 会把前面的事件再发送一次，每个事件只在第一次起作用
  const seenEvents = new WeakSet();
  const onFirst = (type, act) =>
    keyboard.on(type, (event) => {
      if (seenEvents.has(event)) return;
      seenEvents.add(event);
      act(event.code);
    });
  onFirst('keydown', (code) => held.add(code));
  onFirst('keyup', (code) => held.delete(code));
  const release = () => held.clear();
  scene.game.events.on(Phaser.Core.Events.BLUR, release);
  scene.events.on(Phaser.Scenes.Events.PAUSE, release);
  scene.events.on(Phaser.Scenes.Events.SLEEP, release);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.game.events.off(Phaser.Core.Events.BLUR, release));
  return held;
}

// 标题画面的左半边属于玩家 1，右半边属于玩家 2。返回这个 pointer 所在一侧的玩家编号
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

// 音量的按键：主键盘上数字键 0 右边的两个键，左边的降低一级，右边的升高一级，每个 scene 都有。
// 新的一级显示片刻之后消失，position 是它的底板右边的中点。这个位置的背景每个画面都不同，所以它使用一定有底板的 other。
// underControls 在静音控件的下面，靠着画面的右边；besideMute 在静音控件的左边，一局进行的时候猫的头与名字不经过那里
const VOLUME_KEYS = { Minus: -1, Equal: 1 };
export const VOLUME_TEXT_POSITIONS = {
  underControls: { x: TUNING.view.width, y: cornerY + SIZES.touchTarget / 2 + 28 },
  besideMute: { x: CONTROL_POSITIONS.mute.x - 38, y: cornerY },
};

// 返回显示音量的 text
export function addVolumeKeys(scene, position = VOLUME_TEXT_POSITIONS.underControls) {
  const { x, y } = position;
  const text = addText(scene, x, y, '', SIZES.smallestText, 'other').setOrigin(1, 0.5).setVisible(false);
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
  return text;
}
