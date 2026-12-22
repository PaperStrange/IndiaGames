import { TUNING } from './tuning.js';

// 全部颜色、字体、尺寸与图形。图形在启动时用 Phaser Graphics 绘制成 texture，项目里没有图片文件。
// 每种角色的轮廓都不同（玩家 1 的圆形、玩家 2 的三角形、菱形、带眼睛的方块），识别角色不依赖颜色。
export const PALETTE = {
  background: 0x0d0f14,
  player: 0xffd166,
  playerCore: 0xfff3b0,
  playerTwo: 0x8ac926,
  playerTwoCore: 0xe3f9b8,
  mote: 0x7bdff2,
  shade: 0x9b5de5,
  shadeEye: 0x0d0f14,
  spark: 0xfff3b0,
  heart: 0xef476f,
  control: 0xf4f1de,
  dim: 0x000000,
};

// 每个玩家的 texture，按玩家编号排列：可以 dash 时的样子、dash 冷却中的样子，以及减少动态效果时 dash 的样子
export const PLAYER_LOOKS = [
  { normal: 'player', cooling: 'player-cooling', dash: 'player-dash' },
  { normal: 'player-two', cooling: 'player-two-cooling', dash: 'player-two-dash' },
];

export const TEXT_COLORS = { main: '#f4f1de', dim: '#9aa0b4', accent: '#ffd166', danger: '#ef476f', onAccent: '#0d0f14' };

// 可以选择的按钮：选中的一个用强调色填满，其余的用暗色底
export const CHOICE_COLORS = { chosen: '#ffd166', other: '#262b3a' };

// 文字与触摸目标的尺寸下限，单位是 world 像素。
// 在 844×390 的横屏手机上 canvas 缩放到 0.54 倍：smallestText 显示为 15 CSS 像素，touchTarget 显示为 47 CSS 像素。
export const SIZES = { smallestText: 28, touchTarget: 88 };

const FONT_FAMILY = "system-ui, 'Hiragino Sans', 'Noto Sans JP', 'PingFang SC', 'Noto Sans SC', 'Microsoft YaHei', sans-serif";

// padding 给日文与中文字形留出上下余量
export function textStyle(size, color = TEXT_COLORS.main) {
  return { fontFamily: FONT_FAMILY, fontSize: `${size}px`, color, padding: { top: 8, bottom: 8 } };
}

export function createTextures(scene) {
  const graphics = scene.make.graphics({ x: 0, y: 0 }, false);

  const playerRadius = TUNING.player.radius;
  graphics.fillStyle(PALETTE.player).fillCircle(playerRadius, playerRadius, playerRadius);
  graphics.fillStyle(PALETTE.playerCore).fillCircle(playerRadius, playerRadius, playerRadius * 0.45);
  graphics.generateTexture('player', playerRadius * 2, playerRadius * 2);
  graphics.clear();

  const moteRadius = TUNING.mote.radius;
  graphics.fillStyle(PALETTE.mote);
  graphics.fillTriangle(moteRadius, 0, moteRadius * 2, moteRadius, 0, moteRadius);
  graphics.fillTriangle(moteRadius, moteRadius * 2, moteRadius * 2, moteRadius, 0, moteRadius);
  graphics.generateTexture('mote', moteRadius * 2, moteRadius * 2);
  graphics.clear();

  const shadeRadius = TUNING.shade.radius;
  graphics.fillStyle(PALETTE.shade).fillRoundedRect(0, 0, shadeRadius * 2, shadeRadius * 2, 6);
  graphics.fillStyle(PALETTE.shadeEye);
  graphics.fillCircle(shadeRadius * 0.6, shadeRadius * 0.8, 3.5);
  graphics.fillCircle(shadeRadius * 1.4, shadeRadius * 0.8, 3.5);
  graphics.generateTexture('shade', shadeRadius * 2, shadeRadius * 2);
  graphics.clear();

  graphics.fillStyle(PALETTE.spark).fillCircle(4, 4, 4);
  graphics.generateTexture('spark', 8, 8);
  graphics.clear();

  graphics.fillStyle(PALETTE.heart);
  graphics.fillCircle(8, 9, 8).fillCircle(22, 9, 8).fillTriangle(0, 12, 30, 12, 15, 30);
  graphics.generateTexture('heart', 30, 30);
  graphics.clear();

  // 结算画面停留时间里的圆点：还没有亮的是一个圆环，亮起的是一个填满的圆
  const waitDotRadius = 9;
  graphics.lineStyle(3, PALETTE.control).strokeCircle(waitDotRadius, waitDotRadius, waitDotRadius - 1.5);
  graphics.generateTexture('wait-dot', waitDotRadius * 2, waitDotRadius * 2);
  graphics.fillStyle(PALETTE.control).fillCircle(waitDotRadius, waitDotRadius, waitDotRadius);
  graphics.generateTexture('wait-dot-lit', waitDotRadius * 2, waitDotRadius * 2);
  graphics.clear();

  // 静音控件的两个状态：喇叭加上两道声波表示有声音，喇叭加上叉号表示静音
  const drawSpeaker = () => {
    graphics.fillStyle(PALETTE.control).fillRect(4, 17, 10, 14);
    graphics.fillPoints([{ x: 14, y: 17 }, { x: 26, y: 6 }, { x: 26, y: 42 }, { x: 14, y: 31 }], true);
    graphics.lineStyle(4, PALETTE.control);
  };
  drawSpeaker();
  for (const waveRadius of [9, 17]) {
    graphics.beginPath().arc(26, 24, waveRadius, -Math.PI / 4, Math.PI / 4).strokePath();
  }
  graphics.generateTexture('sound-on', 48, 48);
  graphics.clear();

  drawSpeaker();
  graphics.lineBetween(31, 17, 45, 31).lineBetween(45, 17, 31, 31);
  graphics.generateTexture('sound-off', 48, 48);
  graphics.clear();

  // 以下两个 texture 在玩家要求减少动态效果时使用，各自代替一种动态效果。
  // 'player-dash' 代替 dash 时的放大效果：尺寸与 'player' 相同，核心更大，外面多一圈描边
  graphics.fillStyle(PALETTE.player).fillCircle(playerRadius, playerRadius, playerRadius);
  graphics.fillStyle(PALETTE.playerCore).fillCircle(playerRadius, playerRadius, playerRadius * 0.75);
  graphics.lineStyle(3, PALETTE.control).strokeCircle(playerRadius, playerRadius, playerRadius - 1.5);
  graphics.generateTexture('player-dash', playerRadius * 2, playerRadius * 2);
  graphics.clear();

  // 玩家 2 是尖端朝上的三角形，与玩家 1 的圆形、mote 的菱形、shade 的方块都不同；
  // 'player-two-dash' 与 'player-dash' 的做法相同：尺寸不变，核心更大，外面多一圈描边
  const size = playerRadius * 2;
  const triangle = (inset) => [
    { x: playerRadius, y: inset * 1.6 },
    { x: size - inset, y: size - inset },
    { x: inset, y: size - inset },
  ];
  graphics.fillStyle(PALETTE.playerTwo).fillPoints(triangle(0), true);
  graphics.fillStyle(PALETTE.playerTwoCore).fillPoints(triangle(11), true);
  graphics.generateTexture('player-two', size, size);
  graphics.clear();

  graphics.fillStyle(PALETTE.playerTwo).fillPoints(triangle(0), true);
  graphics.fillStyle(PALETTE.playerTwoCore).fillPoints(triangle(6), true);
  graphics.lineStyle(3, PALETTE.control).strokePoints(triangle(1.5), true);
  graphics.generateTexture('player-two-dash', size, size);
  graphics.clear();

  // dash 冷却中的玩家：轮廓与尺寸不变，里面是背景的颜色，只留下描边
  graphics.fillStyle(PALETTE.background).fillCircle(playerRadius, playerRadius, playerRadius);
  graphics.lineStyle(4, PALETTE.player).strokeCircle(playerRadius, playerRadius, playerRadius - 2);
  graphics.generateTexture('player-cooling', size, size);
  graphics.clear();

  graphics.fillStyle(PALETTE.background).fillPoints(triangle(0), true);
  graphics.lineStyle(4, PALETTE.playerTwo).strokePoints(triangle(3), true);
  graphics.generateTexture('player-two-cooling', size, size);
  graphics.clear();

  // 'refused' 显示在玩家身上，表示这次 dash 被拒绝：一个圆环，里面一条横线
  const refusedRadius = 30;
  graphics.lineStyle(5, PALETTE.control).strokeCircle(refusedRadius, refusedRadius, refusedRadius - 2.5);
  graphics.lineBetween(refusedRadius - 14, refusedRadius, refusedRadius + 14, refusedRadius);
  graphics.generateTexture('refused', refusedRadius * 2, refusedRadius * 2);
  graphics.clear();

  // 'burst' 代替粒子：八条从中心向外的短线
  const burstRadius = 24;
  graphics.lineStyle(4, PALETTE.spark);
  for (let ray = 0; ray < 8; ray += 1) {
    const angle = (ray * Math.PI) / 4;
    graphics.lineBetween(
      burstRadius + Math.cos(angle) * 8,
      burstRadius + Math.sin(angle) * 8,
      burstRadius + Math.cos(angle) * 22,
      burstRadius + Math.sin(angle) * 22,
    );
  }
  graphics.generateTexture('burst', burstRadius * 2, burstRadius * 2);

  graphics.destroy();
}
