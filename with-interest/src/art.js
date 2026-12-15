import { TUNING } from './tuning.js';

// 全部颜色、字体与图形。图形在启动时用 Phaser Graphics 画成 texture，项目里没有图片文件。
// 每种角色的轮廓都不同（圆、菱形、带眼睛的方块），识别角色不依赖颜色。
export const PALETTE = {
  background: 0x0d0f14,
  player: 0xffd166,
  playerCore: 0xfff3b0,
  mote: 0x7bdff2,
  shade: 0x9b5de5,
  shadeEye: 0x0d0f14,
  interestMark: 0xef476f,
  interestMarkEdge: 0xffffff,
  trail: 0xef476f,
  tether: 0xfff3b0,
  loanTimer: 0xffd166,
  loanWarning: 0xef476f,
  spark: 0xfff3b0,
  heart: 0xef476f,
  dim: 0x000000,
};

export const TEXT_COLORS = { main: '#f4f1de', dim: '#9aa0b4', accent: '#ffd166', danger: '#ef476f', outline: '#0d0f14' };

// interest 记号的半径，单位是 world 像素
const INTEREST_MARK_RADIUS = 11;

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

  // 正在出借速度的 shade 只剩轮廓
  graphics.lineStyle(3, PALETTE.shade).strokeRoundedRect(1.5, 1.5, shadeRadius * 2 - 3, shadeRadius * 2 - 3, 6);
  graphics.fillStyle(PALETTE.shade);
  graphics.fillCircle(shadeRadius * 0.6, shadeRadius * 0.8, 3.5);
  graphics.fillCircle(shadeRadius * 1.4, shadeRadius * 0.8, 3.5);
  graphics.generateTexture('shade-lending', shadeRadius * 2, shadeRadius * 2);
  graphics.clear();

  // 收过 interest 的 shade 头顶的记号，每借出一次 loan 多一个。
  // 填满颜色的圆配白色的边，白边与深色背景的亮度差最大，隔着两米也数得清。
  graphics.fillStyle(PALETTE.interestMarkEdge).fillCircle(INTEREST_MARK_RADIUS, INTEREST_MARK_RADIUS, INTEREST_MARK_RADIUS);
  graphics.fillStyle(PALETTE.interestMark).fillCircle(INTEREST_MARK_RADIUS, INTEREST_MARK_RADIUS, INTEREST_MARK_RADIUS - 4);
  graphics.generateTexture('interest-mark', INTEREST_MARK_RADIUS * 2, INTEREST_MARK_RADIUS * 2);
  graphics.clear();

  graphics.fillStyle(PALETTE.spark).fillCircle(4, 4, 4);
  graphics.generateTexture('spark', 8, 8);
  graphics.clear();

  graphics.fillStyle(PALETTE.heart);
  graphics.fillCircle(8, 9, 8).fillCircle(22, 9, 8).fillTriangle(0, 12, 30, 12, 15, 30);
  graphics.generateTexture('heart', 30, 30);

  graphics.destroy();
}
