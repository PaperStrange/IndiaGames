import { PALETTE } from '../art.js';
import { prefersReducedMotion } from '../motion.js';

// 指路的图形：两个人前面地上的箭头，以及目标建筑四周的边框。箭头的 texture 指向右边
const WAY_DEPTHS = { frame: 1.5, arrow: 3.7 };
// ahead 是箭头的中心到前面的人的距离，edge 是它到画面边缘的最小距离
const ARROW_PLACE = { ahead: 110, edge: 80 };
const SWING = { distance: 10, periodSeconds: 0.6 };
const FRAME = { margin: 10, corner: 12, layers: [{ width: 14, role: 'edge' }, { width: 7, role: 'control' }] };

// 车道两端的地面上的牌子：过不去的车道画着顺着街的玻璃，过得去的车道画着横着的玻璃与它下面的车。只在有卡车道的街上
const LANE_SIGN_FROM_EDGE = 116;
export function addLaneSigns(scene, { lanes, tuning }, hudHeight, depth) {
  const fitsUnder = ({ kind }) => tuning.vehicles[kind].fitsUnder;
  if (lanes.every(fitsUnder)) return [];
  return lanes.flatMap((lane) =>
    [hudHeight + LANE_SIGN_FROM_EDGE, tuning.view.height - LANE_SIGN_FROM_EDGE].map((y) =>
      scene.add.image(lane.center, y, fitsUnder(lane) ? 'lane-sign-car' : 'lane-sign-truck').setDepth(depth),
    ),
  );
}

export class WaySigns {
  // goals 是 { left, right }，街两边的建筑的 image
  constructor(scene, goals) {
    this.reducedMotion = prefersReducedMotion();
    this.shownSeconds = 0;
    this.arrow = scene.add.image(0, 0, 'way-arrow').setDepth(WAY_DEPTHS.arrow).setVisible(false);
    this.frames = Object.fromEntries(Object.entries(goals).map(([side, building]) => [side, this.addFrame(scene, building)]));
  }

  addFrame(scene, building) {
    const { left, top, width, height } = building.getBounds();
    const frame = scene.add.graphics().setDepth(WAY_DEPTHS.frame).setVisible(false);
    const { margin, corner, layers } = FRAME;
    for (const { width: lineWidth, role } of layers) {
      frame.lineStyle(lineWidth, PALETTE[role]).strokeRoundedRect(left - margin, top - margin, width + margin * 2, height + margin * 2, corner);
    }
    return frame;
  }

  // 拿着玻璃的时候，目标建筑一直有边框；showsArrow 见 way-watch.js 的 showsWay
  update({ phase, direction, pose, workers, tuning }, showsArrow, seconds) {
    const isCarrying = phase === 'carry';
    this.frames.right.setVisible(isCarrying && direction > 0);
    this.frames.left.setVisible(isCarrying && direction < 0);
    this.arrow.setVisible(isCarrying && showsArrow);
    this.shownSeconds = this.arrow.visible ? this.shownSeconds + seconds : 0;
    if (!this.arrow.visible) return;
    const frontX = direction > 0 ? Math.max(...workers.map(({ x }) => x)) : Math.min(...workers.map(({ x }) => x));
    const swing = this.reducedMotion ? 0 : Math.sin((this.shownSeconds / SWING.periodSeconds) * 2 * Math.PI) * SWING.distance;
    const x = Math.min(Math.max(frontX + direction * ARROW_PLACE.ahead, ARROW_PLACE.edge), tuning.view.width - ARROW_PLACE.edge);
    this.arrow.setPosition(x + swing, pose.y).setFlipX(direction < 0);
  }
}
