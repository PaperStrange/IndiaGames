import * as Phaser from 'phaser';
import { PALETTE } from './art.js';
import { initI18n } from './i18n.js';
import { BootScene } from './scenes/boot-scene.js';
import { OverScene } from './scenes/over-scene.js';
import { PauseScene } from './scenes/pause-scene.js';
import { PlayScene } from './scenes/play-scene.js';
import { TitleScene } from './scenes/title-scene.js';
import { TUNING } from './tuning.js';

// URL 开关：?lang=en|ja|zh-Hans 指定语言，?seed=7 让随机序列可以重现，?debug 显示 physics body
const params = new URLSearchParams(window.location.search);

await initI18n();

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: TUNING.view.width,
  height: TUNING.view.height,
  backgroundColor: PALETTE.background,
  // autoFocus 为 false：游戏在任何时候都没有 window.focus() 调用
  autoFocus: false,
  seed: [params.get('seed') ?? String(Date.now())],
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  physics: { default: 'arcade', arcade: { debug: params.has('debug') } },
  // preventDefaultDown 为 false：canvas 上的 mousedown 保留浏览器的默认行为。
  // 游戏嵌在别的页面的 frame 里时，玩家在 canvas 上的一次点击让这个 frame 获得键盘焦点。
  // 拖动鼠标时页面文字保持未选中，由 index.html 里的 user-select: none 负责
  input: { gamepad: true, activePointers: 2, mouse: { preventDefaultDown: false } },
  // 声音全部由 Tone.js 负责（见 sounds.js），Phaser 自带的 sound manager 不启动
  audio: { noAudio: true },
  scene: [BootScene, TitleScene, PlayScene, PauseScene, OverScene],
});

// 调试与浏览器测试都通过这个实例读取 scene 与状态
window.game = game;
