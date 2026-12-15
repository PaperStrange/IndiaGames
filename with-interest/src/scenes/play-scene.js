import * as Phaser from 'phaser';
import { PALETTE, TEXT_COLORS, textStyle } from '../art.js';
import { t } from '../i18n.js';
import {
  chooseLender,
  comboMultiplier,
  isTap,
  pickupScore,
  playerAcceleration,
  playerMaxSpeed,
  shadeSpawnDelay,
  shadeSpeed,
} from '../rules.js';
import { playSound, toggleMuted } from '../sounds.js';
import { TUNING } from '../tuning.js';

const HUD_DEPTH = 10;
// loan 圆环、interest 记号与飘起的文字的摆放尺寸，单位是 world 像素；角度单位是度，-90 是正上方
const LOAN_RING_RADIUS = TUNING.player.radius + 12;
const LOAN_RING_START_DEGREES = -90;
const LOAN_RING_WIDTH = 5;
// 到期警告期间圆环的线宽加大；每响一声 tick，圆环从 LOAN_RING_PULSE_SCALE 倍缩回原来的大小
const LOAN_RING_WARNING_WIDTH = 10;
const LOAN_RING_PULSE_SCALE = 1.45;
const LOAN_RING_PULSE_MILLISECONDS = 160;
// interest 记号每行 MARKS_PER_ROW 个，一行以内一眼就能数清，更多的记号另起一行
const MARKS_PER_ROW = 5;
const MARK_SPACING = 28;
const MARK_ROW_SPACING = 26;
const MARK_LIFT = TUNING.shade.radius + 18;
const FLOATING_TEXT_RISE = 48;
// lender 的新速度：从记号上方 PRICE_LIFT 处升起 PRICE_RISE，一共显示 PRICE_MILLISECONDS
const PRICE_FONT_SIZE = 44;
const PRICE_LIFT = MARK_LIFT + 34;
const PRICE_RISE = 96;
const PRICE_MILLISECONDS = 1400;
const PRICE_FADE_MILLISECONDS = 450;
const PRICE_POP_SCALE = 1.5;
const PRICE_POP_MILLISECONDS = 180;
// trail 的长度是 lender 借出过的 loan 次数乘以 TRAIL_LENGTH_PER_LOAN；从头到尾线宽越来越小、颜色越来越淡
const TRAIL_LENGTH_PER_LOAN = 44;
const TRAIL_HEAD_WIDTH = TUNING.shade.radius * 1.4;
const TRAIL_HEAD_ALPHA = 0.75;
const TRAIL_STREAK_SEGMENTS = 8;

// 收集 mote，躲开 shade，坚持到时间结束。
// player 唯一的动作是向最近的 shade 借速度；loan 到期后，那个 shade 带着 interest 追得更快。
export class PlayScene extends Phaser.Scene {
  constructor() {
    super('play');
  }

  create() {
    const { width, height } = TUNING.view;

    // 一局的全部可变状态。scene 每次 start 都会重新执行 create，状态随之重建。
    this.state = {
      score: 0,
      combo: 0,
      comboSecondsLeft: 0,
      lives: TUNING.player.lives,
      secondsLeft: TUNING.roundSeconds,
      elapsedSeconds: 0,
      collected: 0,
      loans: 0,
      loanSecondsLeft: 0,
      // loanWarning 在 loan 的最后 warningSeconds 秒里为 true；loanWarningTicks 是这笔 loan 已经响过的 tick 数
      loanWarning: false,
      loanWarningTicks: 0,
      safeSecondsLeft: 0,
      spawnSecondsLeft: TUNING.shade.firstSpawnSeconds,
      moved: false,
      finished: false,
    };
    // 正在出借速度的 shade；没有 loan 时是 null
    this.lender = null;
    this.steerPointer = null;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // 全部 shade 的 trail 画在同一个 Graphics 上，每一帧重画；它最先创建，所以在 shade 的下面
    this.trails = this.add.graphics();

    // tether 连接 lender 与 player，圆环显示 loan 的剩余时间；两者只在 loan 期间显示
    this.tether = this.add.line(0, 0, 0, 0, 0, 0, PALETTE.tether).setOrigin(0).setLineWidth(3).setVisible(false);
    this.loanRing = this.add
      .arc(0, 0, LOAN_RING_RADIUS, LOAN_RING_START_DEGREES, LOAN_RING_START_DEGREES + 360)
      .setStrokeStyle(LOAN_RING_WIDTH, PALETTE.loanTimer)
      .setClosePath(false)
      .setVisible(false);

    this.player = this.physics.add.image(width / 2, height / 2, 'player');
    this.player.body.setCircle(TUNING.player.radius);
    this.player.body.setMaxSpeed(TUNING.player.maxSpeed);
    this.player.setCollideWorldBounds(true).setDamping(true).setDrag(TUNING.player.damping);

    this.motes = this.physics.add.group();
    this.shades = this.physics.add.group();
    for (let index = 0; index < TUNING.mote.count; index += 1) this.spawnMote();
    this.physics.add.overlap(this.player, this.motes, (player, mote) => this.collectMote(mote));
    this.physics.add.overlap(this.player, this.shades, (player, shade) => this.touchShade(shade));

    this.sparks = this.add.particles(0, 0, 'spark', {
      speed: { min: 80, max: 360 },
      lifespan: 350,
      scale: { start: 1, end: 0 },
      emitting: false,
    });

    this.createHud(width, height);
    this.createInput();
  }

  createHud(width, height) {
    this.scoreText = this.add.text(24, 12, '', textStyle(30)).setDepth(HUD_DEPTH);
    this.comboText = this.add.text(24, 58, '', textStyle(24, TEXT_COLORS.accent)).setDepth(HUD_DEPTH);
    this.timeText = this.add.text(width / 2, 12, '', textStyle(30)).setOrigin(0.5, 0).setDepth(HUD_DEPTH);
    this.hearts = [];
    for (let index = 0; index < TUNING.player.lives; index += 1) {
      this.hearts.push(this.add.image(width - 120 - index * 38, 36, 'heart').setDepth(HUD_DEPTH));
    }
    this.hintText = this.add
      .text(width / 2, height - 24, t('hintMove'), textStyle(26, TEXT_COLORS.dim))
      .setOrigin(0.5, 1)
      .setDepth(HUD_DEPTH);

    // 触屏设备没有 P 键，用这个按钮暂停
    const pauseButton = this.add
      .text(width - 24, 8, 'II', textStyle(36))
      .setOrigin(1, 0)
      .setDepth(HUD_DEPTH)
      .setInteractive({ useHandCursor: true });
    pauseButton.on('pointerup', () => this.pauseRound());
  }

  createInput() {
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('W,A,S,D');
    // 一次性的动作用 keydown 事件触发；event.repeat 为 true 表示按住不放产生的重复事件
    this.input.keyboard.on('keydown-SPACE', (event) => {
      if (!event.repeat) this.borrow();
    });
    this.input.keyboard.on('keydown-P', (event) => {
      if (!event.repeat) this.pauseRound();
    });
    this.input.keyboard.on('keydown-M', (event) => {
      if (!event.repeat) toggleMuted();
    });
    this.input.on('pointerdown', (pointer, currentlyOver) => this.onPointerDown(pointer, currentlyOver));
    this.input.on('pointerup', (pointer) => this.onPointerUp(pointer));
    // gamepad 的 0 号按钮是 A（Xbox）或 ×（PlayStation）
    this.input.gamepad.on('down', (pad, button) => {
      if (button.index === 0) this.borrow();
    });
  }

  // 第一个按下的 pointer 负责转向；它按住期间，其他 pointer 按下就是 borrow
  onPointerDown(pointer, currentlyOver) {
    if (currentlyOver.length > 0) return;
    if (this.steerPointer && this.steerPointer.isDown && pointer !== this.steerPointer) {
      this.borrow();
      return;
    }
    this.steerPointer = pointer;
  }

  // 转向的 pointer 如果只是一次 tap，这次 tap 就是 borrow
  onPointerUp(pointer) {
    if (pointer !== this.steerPointer) return;
    this.steerPointer = null;
    if (isTap(pointer.getDuration(), pointer.getDistance(), TUNING)) this.borrow();
  }

  // 把键盘、gamepad 摇杆、转向 pointer 合成一个长度不超过 1 的移动向量
  readMove() {
    const { cursors, keys } = this;
    const move = new Phaser.Math.Vector2(
      (cursors.right.isDown || keys.D.isDown ? 1 : 0) - (cursors.left.isDown || keys.A.isDown ? 1 : 0),
      (cursors.down.isDown || keys.S.isDown ? 1 : 0) - (cursors.up.isDown || keys.W.isDown ? 1 : 0),
    );
    const pad = this.input.gamepad.getPad(0);
    if (pad && pad.leftStick.length() > TUNING.input.stickDeadZone) move.add(pad.leftStick);
    if (this.steerPointer && this.steerPointer.isDown) {
      const toPointer = new Phaser.Math.Vector2(
        this.steerPointer.worldX - this.player.x,
        this.steerPointer.worldY - this.player.y,
      );
      if (toPointer.length() > TUNING.input.steerDeadZone) move.add(toPointer.normalize());
    }
    return move.limit(1);
  }

  update(time, delta) {
    const state = this.state;
    if (state.finished) return;

    const seconds = delta / 1000;
    state.elapsedSeconds += seconds;
    state.secondsLeft = Math.max(0, state.secondsLeft - seconds);
    state.safeSecondsLeft = Math.max(0, state.safeSecondsLeft - seconds);
    if (this.lender) {
      state.loanSecondsLeft = Math.max(0, state.loanSecondsLeft - seconds);
      if (state.loanSecondsLeft === 0) this.repay();
      else this.warnOfLoanEnd();
    }

    const move = this.readMove();
    if (move.lengthSq() > 0 && !state.moved) {
      state.moved = true;
      this.hintText.setText(t('hintBorrow'));
    }
    const acceleration = playerAcceleration(this.lender !== null, TUNING);
    this.player.setAcceleration(move.x * acceleration, move.y * acceleration);

    state.spawnSecondsLeft -= seconds;
    if (state.spawnSecondsLeft <= 0) {
      this.spawnShade();
      state.spawnSecondsLeft = shadeSpawnDelay(state.elapsedSeconds, TUNING);
    }
    this.trails.clear();
    for (const shade of this.shades.getChildren()) {
      if (shade !== this.lender) {
        this.physics.moveToObject(shade, this.player, shadeSpeed(shade.getData('loansGiven'), TUNING));
      }
      this.placeInterestMarks(shade);
      this.drawTrail(shade);
    }

    if (state.combo > 0) {
      state.comboSecondsLeft -= seconds;
      if (state.comboSecondsLeft <= 0) state.combo = 0;
    }

    this.player.setAlpha(state.safeSecondsLeft > 0 ? 0.5 : 1);
    this.refreshLoanDisplay();
    this.refreshHud();
    if (state.secondsLeft === 0) this.finishRound('timeUp');
  }

  // 同一时间只有一笔 loan。loan 还没到期，或者场上没有 shade 时，请求被拒绝，局面不变。
  borrow() {
    const state = this.state;
    if (state.finished) return;
    if (this.lender) {
      this.refuseLoan('refusedOnLoan');
      return;
    }
    const lender = chooseLender(this.player, this.shades.getChildren());
    if (!lender) {
      this.refuseLoan('refusedNoShade');
      return;
    }

    this.lender = lender;
    state.loans += 1;
    state.loanSecondsLeft = TUNING.loan.seconds;
    this.hintText.setVisible(false);
    lender.setTexture('shade-lending').setVelocity(0, 0);
    this.player.body.setMaxSpeed(playerMaxSpeed(true, TUNING));
    this.tether.setVisible(true);
    this.loanRing.setVisible(true);
    this.refreshLoanDisplay();
    playSound('borrow');
    this.sparks.explode(12, this.player.x, this.player.y);
  }

  refuseLoan(reasonKey) {
    playSound('refuse');
    this.showFloatingText(this.player.x, this.player.y - LOAN_RING_RADIUS, t(reasonKey), TEXT_COLORS.dim);
  }

  // loan 的最后 warningSeconds 秒：圆环换成警告的样子，每隔 warningTickSeconds 秒响一声 tick，圆环随之跳动一下。
  // reduced motion 时圆环不跳动，警告由颜色与线宽表示。
  warnOfLoanEnd() {
    const state = this.state;
    const warningSecondsGone = TUNING.loan.warningSeconds - state.loanSecondsLeft;
    if (warningSecondsGone < 0) return;

    state.loanWarning = true;
    const ticksDue = Math.floor(warningSecondsGone / TUNING.loan.warningTickSeconds) + 1;
    if (ticksDue === state.loanWarningTicks) return;
    state.loanWarningTicks = ticksDue;
    playSound('warning');
    if (!this.reducedMotion) {
      this.tweens.add({
        targets: this.loanRing,
        scale: { from: LOAN_RING_PULSE_SCALE, to: 1 },
        duration: LOAN_RING_PULSE_MILLISECONDS,
      });
    }
  }

  // loan 到期：player 的速度复原，lender 多收一份 interest，带着新的记号继续追，它的新速度当场显示出来
  repay() {
    const state = this.state;
    const lender = this.lender;
    this.lender = null;
    state.loanWarning = false;
    state.loanWarningTicks = 0;
    lender.incData('loansGiven');
    lender.setTexture('shade');
    lender.getData('marks').push(this.add.image(lender.x, lender.y, 'interest-mark'));
    this.player.body.setMaxSpeed(playerMaxSpeed(false, TUNING));
    this.tether.setVisible(false);
    this.loanRing.setVisible(false);
    const loansGiven = lender.getData('loansGiven');
    playSound('repay');
    playSound('interest', loansGiven);
    this.sparks.explode(10, lender.x, lender.y);
    this.showPrice(lender, shadeSpeed(loansGiven, TUNING));
    if (!this.reducedMotion) this.cameras.main.shake(100, 0.004);
  }

  // lender 的新速度是这笔 loan 的价钱：数字在 lender 的头顶出现并向上升起，最后淡出。
  // reduced motion 时数字停在原处，显示同样长的时间。
  showPrice(lender, speed) {
    const style = {
      ...textStyle(PRICE_FONT_SIZE, TEXT_COLORS.danger),
      fontStyle: 'bold',
      stroke: TEXT_COLORS.outline,
      strokeThickness: 8,
    };
    const price = this.add.text(0, 0, t('lenderSpeed', { speed }), style).setOrigin(0.5).setDepth(HUD_DEPTH);
    this.keepRiseInView(price, lender.x, lender.y - PRICE_LIFT, PRICE_RISE);
    if (this.reducedMotion) {
      this.time.delayedCall(PRICE_MILLISECONDS, () => price.destroy());
      return;
    }
    this.tweens.add({
      targets: price,
      scale: { from: PRICE_POP_SCALE, to: 1 },
      duration: PRICE_POP_MILLISECONDS,
      ease: 'Back.easeOut',
    });
    this.tweens.add({ targets: price, y: price.y - PRICE_RISE, duration: PRICE_MILLISECONDS, ease: 'Cubic.easeOut' });
    this.tweens.add({
      targets: price,
      alpha: 0,
      delay: PRICE_MILLISECONDS - PRICE_FADE_MILLISECONDS,
      duration: PRICE_FADE_MILLISECONDS,
      onComplete: () => price.destroy(),
    });
  }

  // physics 在 scene 的 update 之前已经推进了这一帧，body.center 是这一帧要显示的位置
  refreshLoanDisplay() {
    if (!this.lender) return;
    const playerCenter = this.player.body.center;
    const lenderCenter = this.lender.body.center;
    this.tether.setTo(lenderCenter.x, lenderCenter.y, playerCenter.x, playerCenter.y);
    this.loanRing.setPosition(playerCenter.x, playerCenter.y);
    const fractionLeft = this.state.loanSecondsLeft / TUNING.loan.seconds;
    this.loanRing.setEndAngle(LOAN_RING_START_DEGREES + 360 * fractionLeft);
    if (this.state.loanWarning) this.loanRing.setStrokeStyle(LOAN_RING_WARNING_WIDTH, PALETTE.loanWarning);
    else this.loanRing.setStrokeStyle(LOAN_RING_WIDTH, PALETTE.loanTimer);
  }

  // interest 记号每行 MARKS_PER_ROW 个，一行一行向上排在 shade 的头顶。
  // shade 贴着 world 上边缘、头顶放不下时，记号排在它的下方；每一行都留在 view 的左右边缘以内。
  placeInterestMarks(shade) {
    const marks = shade.getData('marks');
    if (marks.length === 0) return;
    const center = shade.body.center;
    const markSize = marks[0].width;
    const rowCount = Math.ceil(marks.length / MARKS_PER_ROW);
    const highestLift = MARK_LIFT + (rowCount - 1) * MARK_ROW_SPACING;
    const direction = center.y - highestLift < markSize / 2 ? 1 : -1;
    marks.forEach((mark, index) => {
      const row = Math.floor(index / MARKS_PER_ROW);
      const marksInRow = Math.min(MARKS_PER_ROW, marks.length - row * MARKS_PER_ROW);
      const rowWidth = (marksInRow - 1) * MARK_SPACING;
      const firstX = Phaser.Math.Clamp(center.x - rowWidth / 2, markSize / 2, TUNING.view.width - markSize / 2 - rowWidth);
      mark.setPosition(
        firstX + (index % MARKS_PER_ROW) * MARK_SPACING,
        center.y + direction * (MARK_LIFT + row * MARK_ROW_SPACING),
      );
    });
  }

  // 收过 interest 的 shade 在移动时身后拖着 trail，trail 的长度与它借出过的 loan 次数成正比。
  // 正在出借的 shade 停在原地，没有 trail。
  drawTrail(shade) {
    const trailLength = shade.getData('loansGiven') * TRAIL_LENGTH_PER_LOAN;
    const path = shade.getData('path');
    if (shade === this.lender) {
      path.length = 0;
      return;
    }
    if (trailLength === 0) return;

    const points = this.reducedMotion ? this.streakPoints(shade, trailLength) : this.pathPoints(shade, trailLength);
    let travelled = 0;
    for (let index = 1; index < points.length; index += 1) {
      const from = points[index - 1];
      const to = points[index];
      const step = from.distance(to);
      // 这一段的中点离 trail 的尾端还有多远，占 trail 全长的几分之几
      const fractionLeft = 1 - (travelled + step / 2) / trailLength;
      this.trails.lineStyle(TRAIL_HEAD_WIDTH * fractionLeft, PALETTE.trail, TRAIL_HEAD_ALPHA * fractionLeft);
      this.trails.lineBetween(from.x, from.y, to.x, to.y);
      travelled += step;
    }
  }

  // shade 走过的路线上最近的 trailLength 这一段，从 shade 所在的位置排到 trail 的尾端
  pathPoints(shade, trailLength) {
    const path = shade.getData('path');
    const center = shade.body.center;
    if (path.length === 0 || path[0].distance(center) > 0) path.unshift(center.clone());
    let travelled = 0;
    for (let index = 1; index < path.length; index += 1) {
      const step = path[index - 1].distance(path[index]);
      if (travelled + step >= trailLength) {
        // 路线在这一段里达到 trailLength：把尾端放在恰好达到的位置，更早的路线不再保留
        path[index] = path[index - 1].clone().lerp(path[index], (trailLength - travelled) / step);
        path.length = index + 1;
        break;
      }
      travelled += step;
    }
    return path;
  }

  // reduced motion 时的 trail：一条长度为 trailLength 的直线，从 shade 指向它移动方向的反方向
  streakPoints(shade, trailLength) {
    const center = shade.body.center;
    const velocity = shade.body.velocity;
    if (velocity.lengthSq() === 0) return [];
    const tail = velocity.clone().normalize().scale(-trailLength).add(center);
    const points = [];
    for (let index = 0; index <= TRAIL_STREAK_SEGMENTS; index += 1) {
      points.push(center.clone().lerp(tail, index / TRAIL_STREAK_SEGMENTS));
    }
    return points;
  }

  spawnMote() {
    const { width, height } = TUNING.view;
    const margin = TUNING.mote.edgeMargin;
    const mote = this.motes.create(
      Phaser.Math.RND.between(margin, width - margin),
      Phaser.Math.RND.between(margin, height - margin),
      'mote',
    );
    mote.body.setCircle(TUNING.mote.radius);
  }

  // shade 从 world 的四条边之一出现
  spawnShade() {
    const { width, height } = TUNING.view;
    const radius = TUNING.shade.radius;
    const side = Phaser.Math.RND.between(0, 3);
    const x = side === 0 ? radius : side === 1 ? width - radius : Phaser.Math.RND.between(radius, width - radius);
    const y = side === 2 ? radius : side === 3 ? height - radius : Phaser.Math.RND.between(radius, height - radius);
    const shade = this.shades.create(x, y, 'shade');
    shade.body.setCircle(radius);
    // loansGiven 是这个 shade 借出过的 loan 次数；marks 是它头顶的 interest 记号，每次 loan 一个；
    // path 是它最近走过的位置，最新的排在最前面，用来画 trail
    shade.setData({ loansGiven: 0, marks: [], path: [] });
  }

  collectMote(mote) {
    const state = this.state;
    state.combo += 1;
    state.comboSecondsLeft = TUNING.combo.windowSeconds;
    state.collected += 1;
    const gained = pickupScore(state.combo, this.lender !== null, TUNING);
    state.score += gained;
    playSound('pickup', state.combo);
    this.sparks.explode(8, mote.x, mote.y);
    this.showFloatingText(mote.x, mote.y, `+${gained}`);
    mote.destroy();
    this.spawnMote();
  }

  // 正在出借速度的 shade 伤不到 player。夺走一条 life 的 shade 带着它的速度与记号留在场上，
  // safeSeconds 是 player 逃开或者再借一次速度的时间。
  touchShade(shade) {
    const state = this.state;
    if (shade === this.lender || state.safeSecondsLeft > 0) return;

    state.lives -= 1;
    state.combo = 0;
    state.safeSecondsLeft = TUNING.player.safeSeconds;
    this.hearts[state.lives].setVisible(false);
    playSound('hurt');
    this.sparks.explode(14, shade.x, shade.y);
    if (!this.reducedMotion) {
      this.cameras.main.shake(200, 0.01);
      this.cameras.main.flash(120, 239, 71, 111);
    }
    if (state.lives === 0) this.finishRound('caught');
  }

  // 把要向上升起 rise 的文字放在 (x, y)。起点收在 view 以内，贴着边缘出现的文字从头到尾都能完整显示。
  keepRiseInView(text, x, y, rise) {
    text.setPosition(
      Phaser.Math.Clamp(x, text.width / 2, TUNING.view.width - text.width / 2),
      Math.max(y, rise + text.height / 2),
    );
  }

  // 文字从 (x, y) 向上飘走
  showFloatingText(x, y, content, color = TEXT_COLORS.accent) {
    const floating = this.add.text(x, y, content, textStyle(24, color)).setOrigin(0.5).setDepth(HUD_DEPTH);
    this.keepRiseInView(floating, x, y, FLOATING_TEXT_RISE);
    this.tweens.add({
      targets: floating,
      y: floating.y - FLOATING_TEXT_RISE,
      alpha: 0,
      duration: 600,
      onComplete: () => floating.destroy(),
    });
  }

  refreshHud() {
    const state = this.state;
    const multiplier = comboMultiplier(state.combo, TUNING);
    this.scoreText.setText(t('score', { score: state.score }));
    this.timeText.setText(t('time', { seconds: Math.ceil(state.secondsLeft) }));
    this.comboText.setText(multiplier > 1 ? t('combo', { multiplier }) : '');
  }

  pauseRound() {
    this.scene.pause();
    this.scene.launch('pause');
  }

  finishRound(reason) {
    const state = this.state;
    state.finished = true;
    this.physics.pause();
    playSound('over');
    const result = { reason, score: state.score, collected: state.collected, loans: state.loans };
    this.time.delayedCall(700, () => this.scene.start('over', result));
  }
}
