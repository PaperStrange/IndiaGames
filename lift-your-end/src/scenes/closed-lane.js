import { addPlayerMark, addText, fitWidth, SIZES } from '../art.js';
import { t } from '../i18n.js';
import { prefersReducedMotion } from '../motion.js';
import { isFenced } from '../rules.js';

// 第一局开头关着的车道（见 rules.js 的 advanceClosedLane）在画面上的样子：车道两端的路障，第一座岛右边的围栏，
// 以及轮到哪个玩家、他做什么。路障与围栏从街名的画面起就在，文字在街名消失之后出现
const DEPTHS = { fence: 1.5, barrier: 3 };
const BARRIER_YS = [120, 676];
const BARRIER_SLIDE = { distance: 180, milliseconds: 300 };
const FENCE_Y = 392;
// 任务有两行：轮到的人走，搭档松开按键
const TASK = { x: 810, markY: 112, y: 202, size: 40, widest: 480 };
// 写在关着的车道上，两个路障之间
const CLOSED_WORDS = { y: 184, widest: 400 };
const TASK_KEYS = ['pullTaskOne', 'pullTaskTwo'];

export class ClosedLaneSigns {
  // round 是 startsClosed 的一局，depth 是文字的 depth
  constructor(scene, round, depth) {
    this.scene = scene;
    this.barriers = BARRIER_YS.map((y) => scene.add.image(round.lanes[0].center, y, 'lane-barrier').setDepth(DEPTHS.barrier));
    this.fence = scene.add.image(round.tuning.closedLane.fieldRight, FENCE_Y, 'lane-fence').setDepth(DEPTHS.fence);
    const addLine = ({ x, y, widest }, key, size, role) =>
      fitWidth(addText(scene, x, y, t(key), size, role).setOrigin(0.5).setAlign('center').setDepth(depth), size, widest).setVisible(false);
    // tasks[player] 在轮到这个玩家的时候显示
    this.tasks = TASK_KEYS.map((key, player) => [addLine(TASK, key, TASK.size, 'chosen'), addPlayerMark(scene, TASK.x, TASK.markY, player).setDepth(depth).setVisible(false)]);
    this.newLine = addLine({ x: round.lanes[0].center, ...CLOSED_WORDS }, 'newPulls', SIZES.smallestText, 'other');
    this.isOpen = false;
  }

  update(round) {
    const { closedLane } = round;
    this.newLine.setVisible(closedLane !== null);
    this.tasks.forEach((objects, player) => {
      for (const object of objects) object.setVisible(closedLane?.puller === player);
    });
    this.fence.setVisible(isFenced(round));
    if (closedLane === null && !this.isOpen) this.open();
  }

  // 两个路障向上与向下离开画面；减少动态效果时它们立刻消失
  open() {
    this.isOpen = true;
    if (prefersReducedMotion()) {
      for (const barrier of this.barriers) barrier.setVisible(false);
      return;
    }
    this.barriers.forEach((barrier, index) => {
      const y = barrier.y + (index === 0 ? -1 : 1) * BARRIER_SLIDE.distance;
      this.scene.tweens.add({ targets: barrier, y, duration: BARRIER_SLIDE.milliseconds, onComplete: () => barrier.setVisible(false) });
    });
  }
}
