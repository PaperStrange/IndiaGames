import { addGround, drawArms, drawPane, drawShards, paneEnd, PLAYER_FIGURE, poseTexture, vehicleTexture } from '../art.js';
import { prefersReducedMotion } from '../motion.js';
import { NO_INPUT } from '../rules.js';
import { strainPoses } from '../sign-figures.js';
import { HINTS } from '../tuning.js';
import { addLaneSigns, WaySigns } from './way-signs.js';

// 把 rules.js 的一个 round 画出来：车、玻璃、两个人、手臂的力气、车道的箭头。play scene 与标题画面的试搬都使用它。
// 车身的图形与规则里的车身一样大，人不会与车身重叠，所以人画在全部车的上面；玻璃在车与人之间，从不遮住头。
// 裂纹在地上，车从它的上面开过
export const STREET_DEPTHS = { building: 1, lesson: 2, arrow: 3, crack: 3.5, vehicle: 4, pane: 10, figure: 20, arms: 30, mark: 40, notice: 45 };

const WALK_FRAME_DISTANCE = 26;
const STILL_DISTANCE = 0.2;
const FACING_DISTANCE = 24;
const ARROW_DISTANCE = 32;
const TRUCK_SIGN_DISTANCE = { lane: 50, edge: 48 };
const SMASH_POSES = { worker: 'smashWorker', low: 'smashLow', tall: 'smashTall', slide: 'smashSlide' };
// head 是图标的中心到脚的距离，edge 是它到 HUD 的距离
const PARTNER_SIGN_DISTANCE = { head: 185, edge: 22 };
const PARTNER_SIGN_SCALE = 0.6;
// 警告的中心到脚的距离，它放大的一刻的一半大小，以及它在头的旁边时离人的中线的距离
const MARK_PLACE = { aboveFeet: 208, halfSize: 40, aside: 54 };

// 举着的手臂快要没有力气的时候，身体左右抖动
const TREMBLE = { distance: 4, stepSeconds: 0.05 };
const isFailing = ({ lifting, armSecondsLeft, tiredSecondsLeft }) => tiredSecondsLeft > 0 || (lifting && armSecondsLeft <= HINTS.failingSeconds);

const middle = ([first, second]) => ({ x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 });

// 打碎发生在哪里：某一端，或者玻璃的中间
export const smashPlace = ({ player, ends }) => (player === null ? middle(ends) : ends[player]);

export class StreetView {
  // hudHeight 是画面上边缘 HUD 的高度，向下开的车道的箭头在它的下面。hasStreet 为 false 时只有两个人与玻璃
  // hasPartnerSign 为 true 时玩家 2 由电脑担任，他的头顶一直有 partner-sign
  constructor(scene, round, { hasStreet, hudHeight, hasPartnerSign = false }) {
    this.scene = scene;
    this.reducedMotion = prefersReducedMotion();
    this.signal = null;
    this.signalSecondsLeft = 0;
    this.signalX = 0;
    this.vehicleImages = new Map();
    this.walkedDistances = [0, 0];
    this.partnerSign = hasPartnerSign ? scene.add.image(0, 0, 'partner-sign').setScale(PARTNER_SIGN_SCALE).setDepth(STREET_DEPTHS.mark) : null;
    this.highestSignY = hudHeight + PARTNER_SIGN_DISTANCE.edge;
    this.places = round.workers.map(({ x, y }) => ({ x, y }));

    if (hasStreet) {
      this.updateGround = addGround(scene, 'play');
      const shop = scene.add.image(150, hudHeight + 76, 'shop').setDepth(STREET_DEPTHS.building);
      const van = scene.add.image(round.tuning.view.width - 110, hudHeight + 96, 'van').setDepth(STREET_DEPTHS.building);
      this.waySigns = new WaySigns(scene, { left: shop, right: van });
      addLaneSigns(scene, round, hudHeight, STREET_DEPTHS.building);
    }
    this.hudHeight = hudHeight;
    this.truckSigns = hasStreet ? this.addTruckSigns(round, hudHeight) : [];
    this.arrows = hasStreet
      ? round.lanes.map(({ center, heading }) =>
          scene.add
            .image(center, heading > 0 ? hudHeight + ARROW_DISTANCE : round.tuning.view.height - ARROW_DISTANCE, 'arrow')
            .setFlipY(heading < 0)
            .setDepth(STREET_DEPTHS.arrow),
        )
      : [];
    this.paneGraphics = scene.add.graphics().setDepth(STREET_DEPTHS.pane);
    this.crack = scene.add.image(0, 0, 'crack').setDepth(STREET_DEPTHS.crack).setVisible(false);
    const { width, height, centre } = PLAYER_FIGURE;
    this.figures = round.workers.map((worker, player) =>
      scene.add.image(worker.x, worker.y, poseTexture(player, 'stand')).setOrigin(centre.x / width, centre.y / height).setFlipX(player === 1),
    );
    this.armsGraphics = scene.add.graphics().setDepth(STREET_DEPTHS.arms);
    // marks[player] 是头顶的警告标记，由 happen 的 mark 显示片刻
    this.marks = round.workers.map(() => scene.add.image(0, 0, 'warning').setDepth(STREET_DEPTHS.mark).setVisible(false));
    this.update(round, 0, [NO_INPUT, NO_INPUT]);
  }

  // 玻璃过不去的车道，两端各有一块牌子，立在旁边的安全岛上，紧靠着这条车道
  addTruckSigns({ lanes, tuning }, hudHeight) {
    const { width, height } = tuning.view;
    return lanes
      .filter(({ kind }) => !tuning.vehicles[kind].fitsUnder)
      .flatMap(({ center, left, right }) => {
        const x = center < width / 2 ? right + TRUCK_SIGN_DISTANCE.lane : left - TRUCK_SIGN_DISTANCE.lane;
        return [hudHeight + TRUCK_SIGN_DISTANCE.edge, height - TRUCK_SIGN_DISTANCE.edge].map((y) => this.scene.add.image(x, y, 'truck-sign').setDepth(STREET_DEPTHS.building));
      });
  }

  // signalX 是这件事发生的 x
  showSignal(kind, seconds, signalX) {
    this.signal = kind;
    this.signalSecondsLeft = seconds;
    this.signalX = signalX;
    this.updateGround({ signal: kind, signalX });
  }

  // inputs 是得到这个 round 的那一步的操作，形状与 rules.js 的 step 相同。showsWay 为 true 时出现指路的箭头
  update(round, seconds, inputs, showsWay = false) {
    const strains = round.phase === 'carry' ? strainPoses(round.workers, inputs) : [null, null];
    // 手臂快要没有力气的样子代替别的样子，直到力气用完之后的休息结束
    this.strains = strains.map((strain, player) => (round.phase === 'carry' && isFailing(round.workers[player]) ? 'tired' : strain));
    this.poses = this.strains.map((strain) => strain ?? 'stand');
    if (this.updateGround !== undefined) {
      this.updateStreet(round, seconds);
      this.waySigns.update(round, showsWay, seconds);
    }
    this.updatePane(round);
    round.workers.forEach((worker, player) => this.updateFigure(round, worker, player));
    // 玻璃碎了的时候没有手臂
    drawArms(this.armsGraphics, round.phase === 'smashed' ? [] : round.workers, round.tuning.lift.armSeconds, this.poses);
  }

  updateStreet({ vehicles, lanes, tuning }, seconds) {
    this.signalSecondsLeft -= seconds;
    if (this.signalSecondsLeft <= 0) this.signal = null;
    this.updateGround({ signal: this.signal, signalX: this.signalX });

    const seen = new Set();
    for (const { id, kind, lane, y } of vehicles) {
      seen.add(id);
      if (!this.vehicleImages.has(id)) {
        this.vehicleImages.set(id, this.scene.add.image(lanes[lane].center, y, vehicleTexture(kind, lanes[lane].heading)).setDepth(STREET_DEPTHS.vehicle));
      }
      this.vehicleImages.get(id).setY(y);
    }
    for (const [id, image] of this.vehicleImages) {
      if (seen.has(id)) continue;
      image.destroy();
      this.vehicleImages.delete(id);
    }
    // 箭头亮着：这条车道有一辆车已经出发，车头还没有开进画面
    this.arrows.forEach((arrow, lane) => {
      const isComing = vehicles.some((vehicle) => {
        if (vehicle.lane !== lane) return false;
        const front = vehicle.y + (vehicle.heading * tuning.vehicles[vehicle.kind].length) / 2;
        return vehicle.heading > 0 ? front < 0 : front > tuning.view.height;
      });
      arrow.setTexture(isComing ? 'arrow-lit' : 'arrow');
    });
  }

  updatePane(round) {
    const isBroken = round.phase === 'smashed';
    this.crack.setVisible(isBroken);
    if (isBroken) {
      // 碎了的玻璃留在地上，裂纹在打碎它的那一端
      const place = smashPlace(round.lastSmash);
      drawShards(this.paneGraphics, round.lastSmash.ends, place);
      this.crack.setPosition(place.x, place.y);
      return;
    }
    drawPane(this.paneGraphics, round.workers.map(paneEnd), round.workers, Math.min(2, round.pane.vehiclesUnder));
  }

  // 警告在头的上面。头顶的地方不够高的时候，它在头的旁边：离最近的卡车牌远的一侧；没有卡车牌的街上是背向同伴的一侧
  placeMark({ workers, tuning }, worker, player) {
    const { aboveFeet, halfSize, aside } = MARK_PLACE;
    const highestY = this.hudHeight + halfSize;
    const y = worker.y - aboveFeet;
    if (y >= highestY) {
      this.marks[player].setPosition(worker.x, y);
      return;
    }
    const nearestSign = this.truckSigns.toSorted((first, second) => Math.abs(first.x - worker.x) - Math.abs(second.x - worker.x))[0];
    const side = worker.x < (nearestSign ?? workers[1 - player]).x ? -1 : 1;
    const x = Math.min(Math.max(worker.x + side * aside, halfSize), tuning.view.width - halfSize);
    this.marks[player].setPosition(x, highestY);
  }

  updateFigure(round, worker, player) {
    const figure = this.figures[player];
    const before = this.places[player];
    const moved = Math.hypot(worker.x - before.x, worker.y - before.y);
    this.places[player] = { x: worker.x, y: worker.y };
    figure.setPosition(worker.x, worker.y).setDepth(STREET_DEPTHS.figure + worker.y / 1000);
    this.placeMark(round, worker, player);
    // 警告标记与 partner-sign 靠得很近，警告显示的片刻里只有警告
    if (player === 1 && this.partnerSign !== null) {
      this.partnerSign.setPosition(worker.x, Math.max(worker.y - PARTNER_SIGN_DISTANCE.head, this.highestSignY)).setVisible(!this.marks[player].visible);
    }
    // 两个人面向对方；玻璃接近竖直时保持原来的方向
    const side = round.workers[1 - player].x - worker.x;
    if (Math.abs(side) > FACING_DISTANCE) figure.setFlipX(side < 0);
    if (round.phase === 'smashed') {
      // 被车碰到的人倒下，搭档双手抱头；其他原因里两个人的姿势相同
      const { cause, player: hitPlayer } = round.lastSmash;
      figure.setTexture(poseTexture(player, SMASH_POSES[cause === 'worker' && player !== hitPlayer ? 'low' : cause]));
      return;
    }
    if (this.strains[player] !== null) {
      figure.setTexture(poseTexture(player, this.strains[player]));
      if (worker.lifting && this.strains[player] === 'tired' && !this.reducedMotion) {
        figure.x += Math.floor(worker.armSecondsLeft / TREMBLE.stepSeconds) % 2 === 0 ? TREMBLE.distance : -TREMBLE.distance;
      }
      return;
    }
    const isUp = worker.height >= 0.5;
    if (moved < STILL_DISTANCE || this.reducedMotion) {
      figure.setTexture(poseTexture(player, isUp ? 'liftStand' : 'stand'));
      return;
    }
    this.walkedDistances[player] += moved;
    const frame = Math.floor(this.walkedDistances[player] / WALK_FRAME_DISTANCE) % 2 === 0 ? 'One' : 'Two';
    figure.setTexture(poseTexture(player, `${isUp ? 'liftWalk' : 'walk'}${frame}`));
  }
}
