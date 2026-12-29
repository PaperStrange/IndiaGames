// 两个玩家的按键，不依赖 Phaser，Node 里的检查也读取它。

// 每个玩家的按键，按玩家编号排列，用物理位置 code 给出。
// 玩家 1 的左手放在 W A S D 上，拇指按空格键；玩家 2 的右手放在方向键上，按 Enter 键。
// 两组按键没有共用的键，也不用修饰键（Shift、Ctrl、Alt、Meta）与浏览器自己使用的键
export const DUO_KEYS = [
  { up: 'KeyW', left: 'KeyA', down: 'KeyS', right: 'KeyD', lift: 'Space' },
  { up: 'ArrowUp', left: 'ArrowLeft', down: 'ArrowDown', right: 'ArrowRight', lift: 'Enter' },
];

// 每个键属于哪个玩家，session log 用它读懂一次游玩：KEY_OWNERS[一局的玩家人数][玩家编号] 是 { steer: [code], act: [code] }
export const KEY_OWNERS = {
  2: DUO_KEYS.map(({ up, left, down, right, lift }) => ({ steer: [up, left, down, right], act: [lift] })),
};

// 每个玩家的控件显示给玩家的名称，按玩家编号排列，值是 locales.js 里的 key
export const CONTROL_LABEL_KEYS = [
  { steer: 'keysSteerPlayerOne', lift: 'keySpace' },
  { steer: 'keysSteerPlayerTwo', lift: 'keyEnter' },
];
