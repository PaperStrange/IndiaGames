import * as Phaser from 'phaser';
import { addGround, addPlayerMark, addText, FIELD_SIZES, fitWidth, PLAYER_FIGURE, PLAYER_LOOKS, SIZES } from '../art.js';
import {
  addMuteControl,
  addVolumeKeys,
  CONTROL_POSITIONS,
  controlLabelKeys,
  DUO_KEYS,
  makeTouchTarget,
  onCodePress,
  onKeyPress,
  sideOfPointer,
  trackHeldCodes,
} from '../controls.js';
import { addSparks, happen } from '../feel.js';
import { t } from '../i18n.js';
import { addLessons } from '../lessons.js';
import { MODE_GOAL_KEYS } from '../modes.js';
import { prefersReducedMotion } from '../motion.js';
import { canHear, canWhistle, createRoundState, isLampOn, isLanded, isRefusing, isTap, isWhistling, roundEndReason, roundResult, stepRound } from '../rules.js';
import { TUNING } from '../tuning.js';

const HUD_DEPTH = 10;
// 每个玩家那一组 HUD 的左边缘（world 像素）
const HUD_LEFT_X = [24, 804];
const CAMERA_PLACE = { x: 556, y: 40 };
const CLOCK_LEFT_X = 604;
const GOAL_LINE_Y = 78;
const GOAL_LINE_WIDTH = 800;

// 鸟在帽子上的位置：每一排 ROW_LENGTH 只，相邻两只的距离是 COLUMN_GAP，相邻两排的距离是 ROW_GAP（world 像素）
const ROW_LENGTH = 6;
const COLUMN_GAP = 19;
const ROW_GAP = 18;
// 帽子的中心不高于这个 y，两排鸟因此留在画面里
const HIGHEST_HAT_Y = 52;
const BELIEF_GAP = 22;
const SCREEN_MARGIN = 14;
// 飞行的路线比直线高出的最大距离
const FLIGHT_RISE = 90;
// 一局开始时鸟站在这些格子里，每只在自己的格子里随机移动一点
const SQUARE = { left: 190, top: 210, columns: 6, columnWidth: 180, rowHeight: 300, spread: 50 };

const HALF_FIGURE_WIDTH = PLAYER_FIGURE.width / 2;
const HALF_FIGURE_HEIGHT = PLAYER_FIGURE.height / 2;

// 两个玩家争夺广场上的鸟。规则在 rules.js，这个 scene 读取输入、每一步调用一次 stepRound，再把新的 round 画出来。
// 每一件事的声音与画面写在 src/events.js 里，这里用 happen 说明发生了什么
export class PlayScene extends Phaser.Scene {
  constructor() {
    super('play');
  }

  // data 来自标题画面或结算画面：mode 是 MODE_PLAYER_COUNTS 里的 id，
  // inputs[index] 是玩家 index 按下开始时使用的输入方式，见 controls.js 的 controlLabelKeys
  create(data) {
    const { width } = TUNING.view;
    this.inputs = data.inputs;

    // 一局的全部可变状态，形状见 rules.js 的 createRoundState。scene 每次 start 都会重新执行 create，状态随之重建
    this.state = createRoundState(data.mode, () => Phaser.Math.RND.frac(), TUNING);
    // steerPointers[index] 是正在为玩家 index 转向的 pointer
    this.steerPointers = this.state.players.map(() => null);
    // whistlePresses[index] 表示玩家 index 按下了动作键，下一步的规则处理它
    this.whistlePresses = this.state.players.map(() => false);
    this.reducedMotion = prefersReducedMotion();
    this.updateGround = addGround(this, 'play');
    // 音量的那一行与目标在场地上的图形之前创建，图形从它们的上面经过。目标在整局里都写在时钟的下面
    addVolumeKeys(this);
    const goalText = addText(this, width / 2, GOAL_LINE_Y, t(MODE_GOAL_KEYS[data.mode]), SIZES.smallestText).setOrigin(0.5, 0);
    fitWidth(goalText, SIZES.smallestText, GOAL_LINE_WIDTH);

    this.createField();
    this.sparks = addSparks(this);
    // refusalMarks[index] 在玩家 index 的动作键没有作用时显示片刻；photoFrame 围住得到照片的玩家；emptyMark 盖住相机，表示没有人得到照片
    this.refusalMarks = this.playerSprites.map((sprite) => this.add.image(sprite.x, sprite.y, 'refused').setVisible(false));
    this.photoFrame = this.add.image(0, 0, 'photo-frame').setVisible(false);
    this.createHud();
    this.lessons = addLessons(this, controlLabelKeys(this.inputs));
    this.createInput();
    this.showRound();
  }

  createField() {
    const { left, top, columns, columnWidth, rowHeight, spread } = SQUARE;
    const { players, birds } = this.state;
    const jitter = () => Phaser.Math.RND.between(-spread, spread);
    this.breadImage = this.add.image(0, 0, 'bread');
    this.hats = players.map(() => this.add.image(0, 0, 'hat'));
    this.playerSprites = players.map(({ x, y }, index) => this.add.image(x, y, PLAYER_LOOKS[index].normal));
    this.pocketBreads = players.map(() => this.add.image(0, 0, 'bread'));
    // beliefMarks[index][step] 亮着，表示玩家 index 的 belief 大于 step
    this.beliefMarks = players.map(() => Array.from({ length: TUNING.belief.full }, () => this.add.image(0, 0, 'belief')));
    // flightStarts[position] 是编号 position 的鸟最近一次起飞的地方，还没有飞过的鸟站在那里
    this.flightStarts = birds.map((bird, position) => ({
      x: left + (position % columns) * columnWidth + jitter(),
      y: top + Math.floor(position / columns) * rowHeight + jitter(),
    }));
    this.birdImages = this.flightStarts.map(({ x, y }) => this.add.image(x, y, 'bird'));
  }

  createHud() {
    // 相机在上边缘的中央，时钟在它的右边
    this.cameraImage = this.add.image(CAMERA_PLACE.x, CAMERA_PLACE.y, 'camera').setDepth(HUD_DEPTH);
    this.emptyMark = this.add.image(CAMERA_PLACE.x, CAMERA_PLACE.y, 'photo-nobody').setDepth(HUD_DEPTH).setVisible(false);
    this.timeText = addText(this, CLOCK_LEFT_X, 12, '', 30).setDepth(HUD_DEPTH);
    // 每个玩家的标记与照片的数量在自己那一侧
    this.photoTexts = HUD_LEFT_X.map((left, index) => {
      addPlayerMark(this, left + 20, 36, index).setDepth(HUD_DEPTH);
      return addText(this, left + 52, 12, '', 30).setDepth(HUD_DEPTH);
    });

    // 触屏设备没有 P 键与 M 键，用这两个控件暂停与静音
    const { x, y } = CONTROL_POSITIONS.pause;
    this.pauseControl = makeTouchTarget(addText(this, x, y, 'II', 36).setOrigin(0.5).setDepth(HUD_DEPTH));
    this.pauseControl.on('pointerup', () => this.pauseRound());
    this.muteControl = addMuteControl(this).setDepth(HUD_DEPTH);
  }

  createInput() {
    this.heldCodes = trackHeldCodes(this);
    DUO_KEYS.forEach((keys, index) => onCodePress(this, keys.whistle, () => this.pressWhistle(index)));
    onKeyPress(this, 'P', () => this.pauseRound());
    this.input.on('pointerdown', (pointer, currentlyOver) => this.onPointerDown(pointer, currentlyOver));
    this.input.on('pointerup', (pointer) => this.onPointerUp(pointer));
    // 暂停期间这个 scene 收不到 pointerup，所以每个玩家的转向手指在它停下的那一刻松开。pauseRound 之后的下一步才是那一刻，
    // 在这之前按下的手指也包括在内。Phaser 用同一个 pointer 对象表示先后按下的手指；继续之后，重新按下的手指才转向
    const releaseFingers = () => this.steerPointers.fill(null);
    this.events.on(Phaser.Scenes.Events.PAUSE, releaseFingers);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.events.off(Phaser.Scenes.Events.PAUSE, releaseFingers));
    // gamepad 的 0 号按钮是 A（Xbox）或 ×（PlayStation）。0 号 gamepad 属于玩家 1，1 号属于玩家 2
    this.input.gamepad.on('down', (pad, button) => {
      if (button.index === 0 && pad.index < this.state.players.length) this.pressWhistle(pad.index);
    });
  }

  pressWhistle(index) {
    this.whistlePresses[index] = true;
  }

  // 在画面左半边按下的 pointer 属于玩家 1，右半边的属于玩家 2。
  // 每个玩家第一个按下的 pointer 负责转向；它按住期间，同一个玩家的其他 pointer 按下就是吹哨
  onPointerDown(pointer, currentlyOver) {
    if (currentlyOver.length > 0) return;
    const index = sideOfPointer(pointer);
    const steerPointer = this.steerPointers[index];
    if (steerPointer && steerPointer.isDown && pointer !== steerPointer) {
      this.pressWhistle(index);
      return;
    }
    this.steerPointers[index] = pointer;
  }

  // 转向的 pointer 如果只是一次 tap，就是吹哨
  onPointerUp(pointer) {
    const index = this.steerPointers.indexOf(pointer);
    if (index === -1) return;
    this.steerPointers[index] = null;
    if (isTap(pointer.getDuration(), pointer.getDistance(), TUNING)) this.pressWhistle(index);
  }

  // 把玩家 index 的键盘、gamepad 摇杆、转向 pointer 合成一个长度不超过 1 的移动向量
  readMove(index) {
    const keys = DUO_KEYS[index];
    const held = (code) => (this.heldCodes.has(code) ? 1 : 0);
    const move = new Phaser.Math.Vector2(held(keys.right) - held(keys.left), held(keys.down) - held(keys.up));
    const pad = this.input.gamepad.getPad(index);
    if (pad && pad.leftStick.length() > TUNING.input.stickDeadZone) move.add(pad.leftStick);
    const steerPointer = this.steerPointers[index];
    if (steerPointer && steerPointer.isDown) {
      const { x, y } = this.state.players[index];
      const toPointer = new Phaser.Math.Vector2(steerPointer.worldX - x, steerPointer.worldY - y);
      if (toPointer.length() > TUNING.input.steerDeadZone) move.add(toPointer.normalize());
    }
    return move.limit(1);
  }

  update(time, delta) {
    if (this.state.finished) return;
    const inputs = this.whistlePresses.map((whistles, index) => ({ move: this.readMove(index), whistles }));
    this.whistlePresses.fill(false);
    const before = this.state;
    const { round, happenings } = stepRound(before, delta / 1000, inputs, TUNING);
    this.state = round;
    // 这一步里起飞的鸟从它们现在的位置出发
    round.birds.forEach(({ landsAt }, position) => {
      if (landsAt === before.birds[position].landsAt) return;
      const { x, y } = this.birdImages[position];
      this.flightStarts[position] = { x, y };
    });
    this.showRound();
    for (const happening of happenings) this.showHappening(happening);

    const reason = roundEndReason(round);
    if (reason !== null) this.finish(reason);
  }

  // happening 的形状见 rules.js 的 stepRound
  showHappening({ type, player, believers, winner }) {
    if (type === 'lamp') {
      happen(this, 'lamp', CAMERA_PLACE);
      return;
    }
    if (type === 'photo') {
      this.showPhoto(winner);
      return;
    }
    const { x, y } = this.state.players[player];
    if (type === 'resting') happen(this, 'refused', { x, y, player, mark: this.refusalMarks[player] });
    if (type === 'bread') {
      happen(this, 'bread', { x, y, player });
      this.lessons.learn(player, 'bread');
    }
    if (type === 'whistle') {
      const details = { x, y, player, words: `${believers}/${TUNING.bird.count}`, area: this.areaOf(player) };
      if (believers === TUNING.bird.count) happen(this, 'whistle', details);
      else happen(this, 'doubtedWhistle', details);
      this.lessons.learn(player, 'whistle');
    }
  }

  showPhoto(winner) {
    if (winner === null) {
      happen(this, 'emptyPhoto', { ...CAMERA_PLACE, mark: this.emptyMark });
      return;
    }
    const { x, y } = this.state.players[winner];
    happen(this, 'photo', { x, y, player: winner, words: '+1', mark: this.photoFrame, area: this.areaOf(winner) });
  }

  // 玩家 index 的图形、帽子、帽子上的鸟与 belief 标记一起占据的矩形
  areaOf(index) {
    const { x } = this.playerSprites[index];
    const top = this.hats[index].y - FIELD_SIZES.hat.height / 2 - 2 * ROW_GAP;
    const bottom = this.beliefMarks[index][0].y + FIELD_SIZES.belief / 2;
    return new Phaser.Geom.Rectangle(x - (ROW_LENGTH * COLUMN_GAP) / 2, top, ROW_LENGTH * COLUMN_GAP, bottom - top);
  }

  // 把 this.state 画出来。每一步调用一次，画面只取决于这一刻的状态
  showRound() {
    const { state } = this;
    const { width, height } = TUNING.view;
    this.timeText.setText(t('time', { seconds: Math.ceil(state.secondsLeft) }));
    this.cameraImage.setTexture(isLampOn(state) ? 'camera-lit' : 'camera');
    this.breadImage.setVisible(state.bread !== null);
    if (state.bread !== null) this.breadImage.setPosition(state.bread.x, state.bread.y);

    state.players.forEach((player, index) => {
      const { x, y, hasBread, belief, photos } = player;
      const looks = PLAYER_LOOKS[index];
      const look = isWhistling(player, TUNING) ? looks.whistle : canWhistle(state, index) ? looks.normal : looks.cooling;
      this.playerSprites[index].setTexture(look).setPosition(x, y);
      this.refusalMarks[index].setPosition(x, y);
      this.hats[index].setPosition(x, Math.max(HIGHEST_HAT_Y, y - HALF_FIGURE_HEIGHT - FIELD_SIZES.hat.height / 4));
      const pocketX = Math.min(x + HALF_FIGURE_WIDTH + FIELD_SIZES.bread / 2, width - SCREEN_MARGIN);
      this.pocketBreads[index].setVisible(hasBread).setPosition(pocketX, y);
      const beliefY = Math.min(y + HALF_FIGURE_HEIGHT + FIELD_SIZES.belief, height - SCREEN_MARGIN);
      this.beliefMarks[index].forEach((mark, step) => {
        mark.setTexture(step < belief ? 'belief' : 'belief-out').setPosition(x + (step - 1) * BELIEF_GAP, beliefY);
      });
      this.photoTexts[index].setText(t('photoCount', { number: index + 1, photos }));
    });
    this.showBirds();

    const { players, bread } = state;
    this.updateGround({
      players: players.map(({ x, y }) => ({ x, y, isIn: true })),
      things: [
        ...this.birdImages.map(({ x, y }) => ({ x, y })),
        ...this.hats.flatMap(({ x, y }) => [{ x: x - COLUMN_GAP, y }, { x: x + COLUMN_GAP, y }]),
        ...this.beliefMarks.flat().map(({ x, y }) => ({ x, y })),
        ...this.pocketBreads.filter(({ visible }) => visible).map(({ x, y }) => ({ x, y })),
        ...(bread === null ? [] : [bread]),
      ],
      secondsLeft: state.secondsLeft,
      reducedMotion: this.reducedMotion,
    });
  }

  // 鸟的样子说明它的状态：站着，飞着，低头吃（听不见哨声），或者转向它拒绝的玩家
  showBirds() {
    const { state } = this;
    const heldCounts = state.players.map(() => 0);
    state.birds.forEach((bird, position) => {
      const image = this.birdImages[position];
      const start = this.flightStarts[position];
      const place = { ...start };
      if (bird.owner !== null) {
        const seat = heldCounts[bird.owner];
        heldCounts[bird.owner] += 1;
        const hat = this.hats[bird.owner];
        const seatX = hat.x + ((seat % ROW_LENGTH) - (ROW_LENGTH - 1) / 2) * COLUMN_GAP;
        const seatY = hat.y - FIELD_SIZES.hat.height / 2 - Math.floor(seat / ROW_LENGTH) * ROW_GAP;
        const flown = isLanded(state, bird) ? 1 : 1 - (bird.landsAt - state.elapsedSeconds) / TUNING.bird.flightSeconds;
        place.x = Phaser.Math.Linear(start.x, seatX, flown);
        place.y = Phaser.Math.Linear(start.y, seatY, flown) - Math.sin(flown * Math.PI) * FLIGHT_RISE;
        if (!isLanded(state, bird)) image.setFlipX(seatX < start.x);
      }
      image.setPosition(place.x, Math.max(SCREEN_MARGIN, place.y));
      if (isRefusing(state, bird)) image.setTexture('bird-refusing').setFlipX(state.players[bird.refusedPlayer].x < place.x);
      else if (!isLanded(state, bird)) image.setTexture('bird-flying');
      else image.setTexture(canHear(state, bird) ? 'bird' : 'bird-pecking');
    });
  }

  pauseRound() {
    this.scene.pause();
    this.scene.launch('pause', { mode: this.state.mode });
  }

  // reason 是 roundEndReason 返回的原因，也是结算画面的标题在 locales.js 里的 key
  finish(reason) {
    this.state = { ...this.state, finished: true };
    happen(this, 'over', { data: { ...roundResult(this.state, reason), inputs: this.inputs } });
  }
}
