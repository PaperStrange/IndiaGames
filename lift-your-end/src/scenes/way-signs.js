import { PALETTE } from '../art.js';
import { prefersReducedMotion } from '../motion.js';

// 指路的图形：前面的岛或岸上的箭头，以及目标建筑四周的边框。箭头的 texture 指向右边
const WAY_DEPTHS = { frame: 1.5, arrow: 2 };
// ahead 是箭头的中心到前面的人的最小距离
const ARROW_PLACE = { ahead: 80, scale: 0.85 };
// 箭头中心的上下范围：岛上在两块车道牌之间，岸上在建筑的边框与教学之间
const ARROW_HEIGHTS = { island: { highest: 215, lowest: 570 }, bank: { highest: 270, lowest: 455 } };
const SWING = { distance: 5, periodSeconds: 0.6 };
const FRAME = { margin: 10, corner: 12, layers: [{ width: 14, role: 'edge' }, { width: 7, role: 'control' }] };

// 前面的人 frontX 接下来要到的没有车的地方，返回 { x, kind }：最近的一座岛，后面没有岛的时候是目标那一边的岸
function nextStrip(lanes, direction, frontX, viewWidth) {
  const islands = lanes.slice(1).map((lane, index) => (lanes[index].right + lane.left) / 2);
  const ahead = islands.filter((x) => (x - frontX) * direction >= ARROW_PLACE.ahead);
  if (ahead.length > 0) return { x: direction > 0 ? Math.min(...ahead) : Math.max(...ahead), kind: 'island' };
  return { x: direction > 0 ? (lanes.at(-1).right + viewWidth) / 2 : lanes[0].left / 2, kind: 'bank' };
}

export class WaySigns {
  // goals 是 { left, right }，街两边的建筑的 image
  constructor(scene, goals) {
    this.reducedMotion = prefersReducedMotion();
    this.shownSeconds = 0;
    this.arrow = scene.add.image(0, 0, 'way-arrow').setScale(ARROW_PLACE.scale).setDepth(WAY_DEPTHS.arrow).setVisible(false);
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
  update({ phase, direction, pose, workers, lanes, tuning }, showsArrow, seconds) {
    const isCarrying = phase === 'carry';
    this.frames.right.setVisible(isCarrying && direction > 0);
    this.frames.left.setVisible(isCarrying && direction < 0);
    this.arrow.setVisible(isCarrying && showsArrow);
    this.shownSeconds = this.arrow.visible ? this.shownSeconds + seconds : 0;
    if (!this.arrow.visible) return;
    const frontX = direction > 0 ? Math.max(...workers.map(({ x }) => x)) : Math.min(...workers.map(({ x }) => x));
    const swing = this.reducedMotion ? 0 : Math.sin((this.shownSeconds / SWING.periodSeconds) * 2 * Math.PI) * SWING.distance;
    const { x, kind } = nextStrip(lanes, direction, frontX, tuning.view.width);
    const { highest, lowest } = ARROW_HEIGHTS[kind];
    this.arrow.setPosition(x + swing, Math.min(Math.max(pose.y, highest), lowest)).setFlipX(direction < 0);
  }
}
