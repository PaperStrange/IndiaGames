import { mothTexture } from './effects-art.js';
import { WINDOW } from './looks/street.js';

// 街上自己在动的东西：绕着光飞的飞蛾，与在亮着的窗户里走过的人。它们的位置只由 scene 的时间算出。
// scene 在背景之后、人之前加入它们，所以它们从人的后面经过

const TURN_SECONDS = 2.4;
const WING_SECONDS = 0.1;
// 离光的中心的距离，一近一远
const RADII = [56, 72];

// 一个人（art.js 的 addNeighbourFigure 返回的图形）的机器部分的中心
export function partCentre(figure) {
  const part = figure.getData('part');
  return { x: figure.x + part.x, y: figure.y + part.y };
}

// 最多 count 只飞蛾。返回的函数的参数是 scene 的秒数，与它们绕着飞的中心 [{ x, y }]，每一只一个，没有中心的飞蛾不显示
export function addMoths(scene, count) {
  const moths = Array.from({ length: count }, () => scene.add.image(0, 0, mothTexture(0)).setVisible(false));
  return (seconds, centres) =>
    moths.forEach((moth, index) => {
      moth.setVisible(index < centres.length);
      if (!moth.visible) return;
      const angle = (seconds / TURN_SECONDS + index * 0.4) * Math.PI * 2;
      const radius = RADII[index % RADII.length];
      const { x, y } = centres[index];
      moth.setPosition(x + radius * Math.cos(angle), y + radius * Math.sin(angle)).setTexture(mothTexture(Math.floor(seconds / WING_SECONDS + index) % 2));
    });
}

const WALK_SECONDS = 1.2;
const WALK_INTERVAL_SECONDS = 1.6;
const HEAD_WIDTH = 12;
const FRAME_WIDTH = 4;

// 家里的人的头从窗户的一边走到另一边，一次一扇窗。返回的函数的参数是 scene 的秒数，与亮着的窗户的左上角 [{ left, top }]
export function addWalkerAtHome(scene) {
  const head = scene.add.image(0, 0, 'head-at-home').setOrigin(0, 1).setVisible(false);
  const travel = WINDOW.width - 2 * FRAME_WIDTH - HEAD_WIDTH;
  return (seconds, windows) => {
    const share = (seconds % WALK_INTERVAL_SECONDS) / WALK_SECONDS;
    head.setVisible(windows.length > 0 && share < 1);
    if (!head.visible) return;
    // 一扇窗在熄灭片刻之后，别的窗里才有人走过，所以从中间的一扇数起
    const walk = Math.floor(seconds / WALK_INTERVAL_SECONDS);
    const { left, top } = windows[(walk + Math.floor(windows.length / 2)) % windows.length];
    head.setPosition(left + FRAME_WIDTH + travel * share, top + WINDOW.height - FRAME_WIDTH);
  };
}
