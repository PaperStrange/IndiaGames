import * as Phaser from 'phaser';
import {
  addFigure,
  addGround,
  addHead,
  addShadow,
  addShelf,
  addText,
  BUTLER_TEXTURES,
  CAT_END_TEXTURES,
  CAT_TEXTURES,
  CHINA_TEXTURES,
  fitHeight,
  fitWidth,
  MARK_TEXTURES,
  poseArm,
  posePaw,
  poseStand,
  poseWalk,
  PUSHING_TEXTURES,
  REACHING_TEXTURES,
  ROLE_TEXTS,
  setTextRole,
  SIZES,
  TRAY_TEXTURES,
} from '../art.js';
import { createSeatComputer } from '../bots.js';
import {
  addMuteControl,
  addVolumeKeys,
  CONTROL_POSITIONS,
  KEY_LABEL_KEYS,
  makeTouchTarget,
  MODE_KEYS,
  onCodePress,
  onKeyPress,
  trackHeldCodes,
  VOLUME_TEXT_POSITIONS,
} from '../controls.js';
import { addSparks, happen } from '../feel.js';
import { CAT_WALK_HEAD_X, TRAY_HEIGHT } from '../figures.js';
import { t } from '../i18n.js';
import { addLessons } from '../lessons.js';
import { isComputer, PLAYER_ROLES, ROLE_GOAL_KEYS, roleOf, shortNameOf } from '../modes.js';
import { prefersReducedMotion } from '../motion.js';
import { breakValue, createRoundState, kindOf, roundResult, slotX, step } from '../rules.js';
import { roundNameOf, ROUNDS, TUNING } from '../tuning.js';
import { tuningOfRound } from './round-tuning.js';

// 画面里的高度（world 像素），从上到下：一行 HUD、猫的名字、架子上的猫与她前面的瓷器、惊叹号、管家、
// 管家的名字、教学或者通知。文字有自己的高度，所以它不碰到脸。
// EDGE_Y 在架子的白边之外，所以摇晃的瓷器伸出边缘
const CAT_Y = 300;
const BACK_Y = 330;
const EDGE_Y = 356;
const SHELF = { left: 60, right: 1220, top: 298, bottom: 354, bracketCount: 3 };
const FLOOR_Y = 590;
const CUSHION_TOP_Y = FLOOR_Y - 10;
const FEET_Y = 610;
const TRAY_Y = FEET_Y - TRAY_HEIGHT;
const CAT_TAG_Y = 108;
const BUTLER_TAG_Y = 637;
const TAG_HEIGHT = 36;
const WARNING_Y = 387;
const WARNING_SIZE = 28;
const WARNING_HEIGHT = 34;

// HUD 的一行，从左到右：猫与她的一排杯子，碎一件算几件，管家与时钟，音量，静音与暂停。
// 每一个目标的旁边是它属于的角色
const HUD_Y = CONTROL_POSITIONS.mute.y;
const CAT_HEAD = { x: 38, height: 58 };
const MARKS = { x: 90, y: 60, spacing: 38, scale: 0.85 };
const RUSH_SIGN_OFFSET_X = 62;
const BUTLER_HEAD = { x: 646, height: 62 };
const TIME_X = 682;

// 一局开始的时候：名称在瓷器的上方，两个目标在管家的两侧，这一局有什么不同写在右边的目标的下面
const ROUND_NAME = { x: 700, y: 150 };
const ROUND_LINE = { x: 955, y: 530, width: 600 };
const GOALS = { x: [240, 1040], y: 470, width: 440 };
// 时钟开始走的时候，GO 出现在名称的右边，猫在它消失之前走不到那里。它上升，到离时钟 clockGap 的地方停下
const GO = { x: 900, bottom: 222, clockGap: 6 };
// 一件瓷器的事件的文字在它的空位的下面，管家的头的上方，所以他跑到哪里都不碰到文字。bottom 是底板的下边缘。
// 它最宽到旁边的位置的文字之前，离那里 gap，所以几件瓷器同时出事，文字也互相不碰到
const WORDS = { bottom: 394, height: 50, gap: 8 };
// 胜负已定的时候写着谁赢了，在猫的另一侧，离她的中央至少 catDistance
const WINNER_TEXT = { x: [370, 910], y: 174, size: 60, catDistance: 76 };
// 胜负已定之后，还在半空的瓷器在 CLEARING_SECONDS 里变小离开，摇晃的站稳；然后写出谁赢了
const CLEARING_SECONDS = 0.15;
const WINNER_SECONDS = 0.18;
// 最后几秒的通知使用教学的位置
const RUSH_NOTICE = { y: 690, width: 1000 };

// 爪子在瓷器的侧面，离它的中央 PAW_OFFSET_X；爪子与手套在瓷器底部的上方这么远。肩膀从猫与管家的脚算起
const PAW_OFFSET_X = 27;
const PAW_LIFT = 28;
const GLOVE_LIFT = 10;
const CAT_SHOULDER = { x: 26, height: 62 };
// 推的时候，猫向瓷器倾斜
const PUSHING_DEGREES = 5;
// 猫站在瓷器的正后方、离它的中央不到这么远的时候，她用左边的前爪推：尾巴在右边
const BEHIND_DISTANCE = 14;
// 接住或者放回一件之后管家得意，碎了一件之后他惊慌，都是这么多秒
const FEELING_SECONDS = 1;
const BUTLER_SHOULDER = { x: 26, height: 124 };
// 按下没有作用的标记在猫的脚边，她的脸的下面、事件的文字的上面；也在管家的胸前
const REFUSAL_Y = { cat: 292, butler: 525 };
// 瓷器落在托盘的哪一侧就滑到那一侧，离中央这么远：它的底部整个站在托盘上，管家露在外面
const TRAY_OFFSET = 43;
// 管家赢了的时候，又高又宽的瓷器在托盘上再向外滑一点，他的脸整个露出来
const WINNING_TRAY_OFFSETS = { teapot: 57, jug: 57, plate: 47 };
// 接住的时候，光点从托盘的上面、管家的后面向上散开
const CATCH_BURST_Y = TRAY_Y - 5;
const SETTLING_SECONDS = 0.2;
// 管家走向掉落的瓷器或者离开的时候，瓷器落向托盘还是落向地面，在这么多秒里换过来
const AIMING_SECONDS = 0.15;
// 管家够不着的瓷器从他的旁边落下来，离他的头、手套与托盘至少 PASSING_GAP。它的图形从中央向左与向右这么宽，
// 掉落的时间过了 SIDESTEP_SHARE 的时候，它已经完全让到旁边
const CHINA_EXTENT = { left: 41, right: 49 };
const PASSING_GAP = 6;
const SIDESTEP_SHARE = 0.43;
// 掉落的时间过了 TRAY_SHARE 的时候，它到了托盘的高度，从那时起它离托盘至少 PASSING_GAP。
// 管家越晚离开，它让开得越快，在这两个速度之间（每秒的 world 像素）。落向垫子的瓷器让开得少，所以它仍然落在垫子上
const TRAY_SHARE = 0.84;
const SIDESTEP_SPEED = { slowest: 390, fastest: 960 };
const LARGEST_SIDESTEP_ON_CUSHION = 56;
// 托盘向上一抬，接住的瓷器在这么多秒里飞回架子上。它先到离管家的中央 TOSS_OFFSET 的外侧，从他的头的旁边经过；
// TOSS_SPEED 大于 2，所以它飞得比架子高一点再落下来
const RETURNING_SECONDS = 0.35;
const TOSS_OFFSET = 85;
const TOSS_SPEED = 2.7;
const TOSS_DEGREES = 25;
const TRAY_KICK = 10;

// 掉落的与托盘上的瓷器在管家的前面，onCushion 是垫子上的瓷器：它与垫子都在他的后面
const DEPTHS = { cushion: 0.5, shelf: 2, cat: 2.5, china: 3, paw: 4, sparks: 4.1, onCushion: 4.2, arm: 4.5, butler: 5, tray: 6, falling: 7, hud: 10 };
const ROCKING_DEGREES = 15;
const ROCKING_SWINGS_PER_SECOND = 2.6;
// 掉落的瓷器在半路上倾斜得最多，落下来的时候底部朝下
const FALLING_DEGREES = 40;
// 新的瓷器出现之前的这么多秒里，它从小变大
const ARRIVING_SECONDS = 0.3;
// 猫与管家的距离超过它的时候，猫的眼睛转向管家那一侧
const GAZE_DISTANCE = 70;

const isLoose = ({ state }) => state === 'rocking' || state === 'falling';
const mix = (from, to, share) => from + (to - from) * share;
const clampShare = (share) => Math.min(1, Math.max(0, share));
// 开始与结束都慢
const easeInOut = (share) => share * share * (3 - 2 * share);

// 一局。规则在 rules.js 里计算，这里读取按键、画出 this.state，并且用 happen 说明发生了什么。
// 每一件事的声音与画面写在 src/events.js 里。
export class PlayScene extends Phaser.Scene {
  constructor() {
    super('play');
  }

  // data 来自标题画面或结算画面：
  //   mode         MODE_PLAYER_COUNTS 里的 id
  //   inputs       每个人使用的输入方式，session log 读取它
  //   roundNumber  这是第几局，从 1 开始
  //   catIndex     这一局做猫的玩家编号，另一个玩家是管家
  create(data) {
    this.round = data;
    this.roundName = roundNameOf(data.roundNumber);
    this.tuning = tuningOfRound(data.roundNumber);
    // 一局的全部可变状态，形状见 rules.js 的 createRoundState。每一步都换成 step 返回的新的 round
    this.state = createRoundState(this.tuning, Phaser.Math.RND.integer());
    this.roles = [0, 1].map((index) => roleOf(data.catIndex, index));
    // pressed[index] 表示玩家 index 在上一步之后按下了动作键
    this.pressed = [false, false];
    // 两个角色想走的方向：-1、0 或 1。走路的图形朝着它
    this.directions = { cat: 0, butler: 0 };
    // 刚刚发生的事留给管家的心情，以及它还有多少秒
    this.feeling = { mood: 'calm', secondsLeft: 0 };
    // 这一局里开始摇晃过几次
    this.rockCount = 0;
    this.reducedMotion = prefersReducedMotion();
    // 胜负已定之后，瓷器已经收拾好了多少，从 0 到 1
    this.clearedShare = 0;

    this.updateGround = addGround(this, 'play');
    this.createRoom();
    this.createChina();
    this.createPeople();
    this.sparks = addSparks(this).setDepth(DEPTHS.sparks);
    this.createHud();
    this.createIntro();
    this.lessons = addLessons(this, data.mode, KEY_LABEL_KEYS[data.mode], this.roles);
    this.createInput();
    this.drawRound();
  }

  createRoom() {
    this.shelf = addShelf(this, SHELF).setDepth(DEPTHS.shelf);
    this.cushions = this.tuning.cushionSlots.map((slot) => addFigure(this, 'cushion', 'cushion', slotX(slot, this.tuning), FLOOR_Y).setDepth(DEPTHS.cushion));
  }

  createChina() {
    this.chinaImages = this.state.china.map((piece, slot) => addFigure(this, 'china', CHINA_TEXTURES[kindOf(slot)].steady, slotX(slot, this.tuning), BACK_Y));
    // 摇晃的瓷器下面的惊叹号，两个玩家都要看到它
    this.warnings = this.state.china.map((piece, slot) =>
      fitHeight(addText(this, slotX(slot, this.tuning), WARNING_Y, '!', WARNING_SIZE, 'other').setPadding(11, 0), WARNING_HEIGHT).setOrigin(0.5).setAngle(0).setDepth(DEPTHS.china).setVisible(false),
    );
    // 掉落的瓷器落到地上的位置
    this.shadows = this.state.china.map((piece, slot) => addShadow(this, slotX(slot, this.tuning), FLOOR_Y + 8).setVisible(false));
    // 瓷器离开架子时的样子，掉落从这里开始：{ y, angle }
    this.fallStarts = this.state.china.map(() => ({ y: EDGE_Y, angle: 0 }));
    // 瓷器落下来的时候，它的位置与角度，offset 是它在托盘中央的右边多远：{ x, offset, y, angle }
    this.landings = this.state.china.map(() => ({ x: 0, offset: 0, y: FLOOR_Y, angle: 0 }));
    // 掉落的瓷器落向哪里：0 是地面，1 是托盘
    this.trayShares = this.state.china.map(() => 0);
    // 掉落的瓷器为了从管家的旁边经过，向右让开多远，负数是向左
    this.sidesteps = this.state.china.map(() => 0);
    // 每碎一件，地上多一堆碎片
    this.shards = [];
  }

  // people[role] 是 { index, figure, tag, refusal }，tag 写着这个角色现在由谁操作
  createPeople() {
    const { cat, butler } = this.state;
    const figures = {
      cat: addFigure(this, 'cat', CAT_TEXTURES.right, cat.x, CAT_Y).setDepth(DEPTHS.cat),
      butler: addFigure(this, 'butler', BUTLER_TEXTURES.calm, butler.x, FEET_Y).setDepth(DEPTHS.butler),
    };
    this.paw = addFigure(this, 'paw', 'paw', cat.x, BACK_Y).setDepth(DEPTHS.paw).setVisible(false);
    this.tray = addFigure(this, 'tray', 'tray', butler.x, TRAY_Y).setDepth(DEPTHS.tray);
    this.arm = addFigure(this, 'arm', 'arm', butler.x, EDGE_Y).setDepth(DEPTHS.arm).setVisible(false);
    this.people = Object.fromEntries(
      PLAYER_ROLES.map((role) => {
        const index = this.roles.indexOf(role);
        const tagY = role === 'cat' ? CAT_TAG_Y : BUTLER_TAG_Y;
        const tag = fitHeight(addText(this, figures[role].x, tagY, shortNameOf(t, this.round.mode, index), SIZES.smallestText, ROLE_TEXTS[role]).setPadding(12, 0), TAG_HEIGHT)
          .setOrigin(0.5)
          .setAngle(0)
          .setDepth(DEPTHS.hud);
        // refusal 在这个角色的按下没有作用时显示片刻
        const refusal = this.add.image(0, 0, 'refused').setDepth(DEPTHS.hud).setVisible(false);
        return [role, { index, figure: figures[role], tag, refusal }];
      }),
    );
  }

  createHud() {
    const { width } = TUNING.view;
    addHead(this, CAT_HEAD.x, HUD_Y, 'cat', CAT_HEAD.height).setDepth(DEPTHS.hud);
    // 一排小杯子：猫每打碎一件，最左边的一只完整的杯子碎掉。全部碎掉的时候猫赢
    this.marks = Array.from({ length: this.tuning.goalBroken }, (unused, index) =>
      addFigure(this, 'mark', MARK_TEXTURES.whole, MARKS.x + index * MARKS.spacing, MARKS.y).setScale(MARKS.scale).setDepth(DEPTHS.hud),
    );
    addHead(this, BUTLER_HEAD.x, HUD_Y, 'butler', BUTLER_HEAD.height).setDepth(DEPTHS.hud);
    this.timeText = addText(this, TIME_X, HUD_Y, '', 40).setOrigin(0, 0.5).setDepth(DEPTHS.hud);
    // 最后几秒里碎一件算几件。开始的时候说一遍，标记留到一局结束
    const { seconds, breakValue: value } = this.tuning.rush;
    this.rushSign = addText(this, this.marks.at(-1).x + RUSH_SIGN_OFFSET_X, HUD_Y, `×${value}`, 32, 'gain').setOrigin(0.5).setAngle(0).setDepth(DEPTHS.hud).setVisible(false);
    this.rushNotice = addText(this, width / 2, RUSH_NOTICE.y, t('rush', { seconds, value }), 34, 'gain').setOrigin(0.5).setAngle(0).setDepth(DEPTHS.hud).setVisible(false);
    fitWidth(this.rushNotice, 34, RUSH_NOTICE.width);
    this.winnerText = addText(this, 0, WINNER_TEXT.y, '', WINNER_TEXT.size, 'gain').setOrigin(0.5).setDepth(DEPTHS.hud).setVisible(false);
    // 点按这个控件也能暂停
    const { x, y } = CONTROL_POSITIONS.pause;
    this.pauseControl = makeTouchTarget(addText(this, x, y, 'II', 36).setOrigin(0.5).setDepth(DEPTHS.hud));
    this.pauseControl.on('pointerup', () => this.pauseRound());
    this.muteControl = addMuteControl(this).setDepth(DEPTHS.hud);
    this.volumeText = addVolumeKeys(this, VOLUME_TEXT_POSITIONS.besideMute);
  }

  // 时钟开始之前：这一局的名称，这一局有什么不同，以及每个玩家怎样才算赢
  createIntro() {
    const { nameKey, lineKey } = ROUNDS[this.roundName];
    const goals = this.roles.map((role, index) => {
      const words = `${shortNameOf(t, this.round.mode, index)}  ${t(ROLE_GOAL_KEYS[role], { count: this.tuning.goalBroken })}`;
      return fitWidth(addText(this, GOALS.x[index], GOALS.y, words, 38, ROLE_TEXTS[role]), 38, GOALS.width);
    });
    const name = addText(this, ROUND_NAME.x, ROUND_NAME.y, t(nameKey), 60, 'title');
    const line = lineKey === null ? [] : [fitWidth(addText(this, ROUND_LINE.x, ROUND_LINE.y, t(lineKey), 34), 34, ROUND_LINE.width)];
    this.introTexts = [name, ...line, ...goals].map((text) => text.setOrigin(0.5).setAngle(0).setDepth(DEPTHS.hud));
  }

  // 每个玩家用 MODE_KEYS 里自己的键，computers[index] 操作没有人的 seat
  createInput() {
    this.heldCodes = trackHeldCodes(this);
    MODE_KEYS[this.round.mode].forEach((sets, index) => {
      for (const { left, right, dash } of sets) {
        onCodePress(this, dash, () => {
          this.pressed[index] = true;
        });
        for (const code of [left, right, dash]) onCodePress(this, code, () => this.hopWhileClockRests(index));
      }
    });
    this.computers = this.roles.map((role, index) =>
      isComputer(this.round.mode, index) ? createSeatComputer(role, this.tuning, Phaser.Math.RND.integer()) : null,
    );
    onKeyPress(this, 'P', () => this.pauseRound());
    // 键盘离开游戏的时候一局暂停，时钟因此等玩家回来
    const pauseOnBlur = () => {
      if (this.scene.isActive()) this.pauseRound();
    };
    this.game.events.on(Phaser.Core.Events.BLUR, pauseOnBlur);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.game.events.off(Phaser.Core.Events.BLUR, pauseOnBlur));
  }

  // 一局的名称显示的时候，以及胜负已定之后，时钟没有走：玩家按下自己的键，他的图形跳一下
  hopWhileClockRests(index) {
    const { introSecondsLeft, winner } = this.state;
    if (introSecondsLeft === 0 && winner === null) return;
    const role = this.roles[index];
    happen(this, 'hop', { player: index, role, kind: 'cup', strength: 1, y: role === 'cat' ? CAT_Y : FEET_Y, figure: this.people[role].figure });
  }

  readInput(index) {
    if (this.computers[index] !== null) return this.computers[index](this.state);
    const sets = MODE_KEYS[this.round.mode][index];
    const held = (key) => sets.some((keys) => this.heldCodes.has(keys[key]));
    // 按下之后在同一步里就放开的键也算按住了一步
    return { x: Number(held('right')) - Number(held('left')), y: 0, act: held('dash') || this.pressed[index] };
  }

  update(time, delta) {
    // delta 是 0 的一步只重新画出同样的画面，按下的键留给下一步
    if (delta === 0) return;
    if (this.state.winner !== null) {
      this.clearedShare = this.reducedMotion ? 1 : clampShare(this.clearedShare + delta / (1000 * CLEARING_SECONDS));
      this.drawRound();
      return;
    }
    const inputs = Object.fromEntries(PLAYER_ROLES.map((role) => [role, this.readInput(this.people[role].index)]));
    const { round, events } = step(this.state, inputs, delta / 1000, this.tuning);
    this.state = round;
    this.feeling.secondsLeft -= delta / 1000;
    for (const { id } of events) {
      if (id === 'catch' || id === 'putBack') this.feeling = { mood: 'proud', secondsLeft: FEELING_SECONDS };
      if (id === 'break') this.feeling = { mood: 'alarm', secondsLeft: FEELING_SECONDS };
    }
    for (const role of PLAYER_ROLES) {
      const isWalking = round.introSecondsLeft === 0 && round.winner === null && round[role].slot === null;
      this.directions[role] = isWalking ? Math.sign(inputs[role].x) : 0;
    }
    round.china.forEach(({ state, secondsLeft }, slot) => {
      // 管家这样走下去，瓷器落下来的时候他站在哪里
      const { trayReach, speed } = this.tuning.butler;
      const distanceAfter = (seconds) => slotX(slot, this.tuning) - round.butler.x - this.directions.butler * speed * seconds;
      const distance = distanceAfter(state === 'falling' ? secondsLeft : 0);
      const isAboveTray = Math.abs(distance) <= trayReach;
      const change = delta / (1000 * AIMING_SECONDS);
      if (state !== 'falling') {
        this.trayShares[slot] = Number(isAboveTray);
        this.sidesteps[slot] = 0;
        return;
      }
      this.trayShares[slot] = clampShare(this.trayShares[slot] + (isAboveTray ? change : -change));
      // 从托盘的高度到地面，他离瓷器最近的时候是这一段的开始或者结束
      const secondsToTray = Math.max(0, secondsLeft - (1 - TRAY_SHARE) * this.tuning.fallingSeconds);
      const side = Math.sign(distance);
      const nearest = Math.min(side * distance, side * distanceAfter(secondsToTray));
      const clearDistance = trayReach + PASSING_GAP + (side < 0 ? CHINA_EXTENT.right : CHINA_EXTENT.left);
      const largest = this.tuning.cushionSlots.includes(slot) ? LARGEST_SIDESTEP_ON_CUSHION : clearDistance;
      const wanted = isAboveTray ? 0 : side * Phaser.Math.Clamp(clearDistance - nearest, 0, largest);
      const missing = wanted - this.sidesteps[slot];
      const neededSpeed = Math.abs(missing) / Math.max(secondsToTray, delta / 1000);
      const largestChange = (Phaser.Math.Clamp(neededSpeed, SIDESTEP_SPEED.slowest, SIDESTEP_SPEED.fastest) * delta) / 1000;
      this.sidesteps[slot] += Phaser.Math.Clamp(missing, -largestChange, largestChange);
    });
    this.drawRound();
    for (const event of events) this.show(event);
    if (round.introSecondsLeft === 0) this.showRefusals();
    this.lessons.setHidden(this.rushNotice.visible);
    this.pressed.fill(false);
    if (round.winner !== null) this.finish();
  }

  // 按下动作键的那一步里，手边没有可以推或者可以扶的瓷器
  showRefusals() {
    for (const role of PLAYER_ROLES) {
      const { index, figure, refusal } = this.people[role];
      if (!this.pressed[index] || this.state[role].slot !== null) continue;
      happen(this, 'refused', { player: index, x: figure.x, y: REFUSAL_Y[role], mark: refusal });
    }
  }

  drawRound() {
    const { cat, butler, china, broken, introSecondsLeft, secondsLeft, winner } = this.state;
    const gaze = Math.abs(butler.x - cat.x) < GAZE_DISTANCE ? 'ahead' : butler.x < cat.x ? 'left' : 'right';
    const isPushing = cat.slot !== null;
    const isPuttingBack = butler.slot !== null && winner === null;
    // 爪子从猫所在的一侧碰到瓷器，管家的手臂从瓷器所在的一侧伸上去：1 是右边，-1 是左边
    const pawSide = isPushing && cat.x - slotX(cat.slot, this.tuning) > BEHIND_DISTANCE ? 1 : -1;
    const armSide = isPuttingBack && slotX(butler.slot, this.tuning) < butler.x ? -1 : 1;
    const mood = this.butlerMood();
    if (winner !== null) this.drawPerson('cat', 'calm', CAT_END_TEXTURES[winner === 'cat' ? 'won' : 'lost']);
    else this.drawPerson('cat', 'calm', isPushing ? PUSHING_TEXTURES[gaze] : CAT_TEXTURES[gaze]);
    this.drawPerson('butler', mood, isPuttingBack ? REACHING_TEXTURES[mood] : BUTLER_TEXTURES[mood], isPuttingBack && armSide < 0);

    // 管家跳起来的时候，托盘跟着他。他用一只手扶瓷器的时候，另一只手端着托盘
    const kick = Math.max(0, ...china.map((piece) => (piece.holder === 'tray' ? Math.sin(Math.PI * clampShare(this.tossShare(piece) / 0.3)) : 0)));
    const trayTexture = isPuttingBack ? TRAY_TEXTURES.leftHand : TRAY_TEXTURES.bothHands;
    if (this.tray.texture.key !== trayTexture) this.tray.setTexture(trayTexture);
    this.tray.setPosition(butler.x, TRAY_Y + this.people.butler.figure.y - FEET_Y - kick * TRAY_KICK).setFlipX(isPuttingBack && armSide < 0);
    china.forEach((piece, slot) => this.drawChina(piece, slot));
    this.paw.setVisible(isPushing);
    this.people.cat.figure.setAngle(isPushing && winner === null ? -pawSide * PUSHING_DEGREES : 0);
    if (isPushing) {
      const tip = { x: slotX(cat.slot, this.tuning) + pawSide * PAW_OFFSET_X, y: this.chinaImages[cat.slot].y - PAW_LIFT };
      posePaw(this.paw, tip, { x: cat.x + pawSide * CAT_SHOULDER.x, y: CAT_Y - CAT_SHOULDER.height }, pawSide);
    }

    this.arm.setVisible(isPuttingBack);
    if (isPuttingBack) {
      const glove = { x: slotX(butler.slot, this.tuning), y: this.chinaImages[butler.slot].y - GLOVE_LIFT };
      poseArm(this.arm, glove, { x: butler.x + armSide * BUTLER_SHOULDER.x, y: FEET_Y - BUTLER_SHOULDER.height }, armSide);
    }

    this.marks.forEach((mark, index) => {
      const texture = index < broken ? MARK_TEXTURES.broken : MARK_TEXTURES.whole;
      if (mark.texture.key !== texture) mark.setTexture(texture);
    });
    for (const text of this.introTexts) text.setVisible(introSecondsLeft > 0);
    this.timeText.setText(t('time', { seconds: Math.ceil(secondsLeft) }));
    this.updateGround({ brokenShare: broken / this.tuning.goalBroken });
  }

  // 管家的心情，见 figures.js 的 BUTLER_MOODS
  butlerMood() {
    const { winner, china } = this.state;
    if (winner !== null) return winner === 'butler' ? 'proud' : 'alarm';
    if (this.feeling.secondsLeft > 0) return this.feeling.mood;
    return china.some(isLoose) ? 'alarm' : 'calm';
  }

  // 想走的人朝着他的方向走，架子的尽头也一样；其余的时候他停下来，standing 是停下来的图。名字在头的上方或者脚的下方
  drawPerson(role, mood, standing, isFlipped = false) {
    const { x } = this.state[role];
    const { figure, tag } = this.people[role];
    const direction = this.directions[role];
    if (direction === 0) poseStand(figure, role, standing, isFlipped);
    else poseWalk(figure, role, mood, x, direction);
    figure.setX(x);
    tag.setX(role === 'cat' ? x + direction * CAT_WALK_HEAD_X : x);
  }

  drawChina(piece, slot) {
    const image = this.chinaImages[slot];
    const { state, secondsLeft } = piece;
    // 新的瓷器在自己的位置上长大；玩家要求减少动态效果时，它直接出现
    const isArriving = !this.reducedMotion && state === 'empty' && secondsLeft < ARRIVING_SECONDS;
    // 胜负已定：半空的瓷器离开画面，摇晃的站稳，正在长大的长到原来的大小
    const isOver = this.state.winner !== null;
    const isLeaving = isOver && (state === 'falling' || this.tossShare(piece) > 0);
    const textures = CHINA_TEXTURES[kindOf(slot)];
    const texture = state === 'falling' || (state === 'rocking' && !isOver) ? textures.loose : textures.steady;
    if (image.texture.key !== texture) image.setTexture(texture);
    const isVisible = isLeaving ? this.clearedShare < 1 : state !== 'empty' || isArriving;
    const grownScale = isArriving ? mix(1 - secondsLeft / ARRIVING_SECONDS, 1, this.clearedShare) : 1;
    image.setVisible(isVisible).setScale(isLeaving ? 1 - this.clearedShare : grownScale);
    // 管家的手套扶住它的时候，惊叹号消失
    this.warnings[slot].setVisible(state === 'rocking' && this.state.butler.slot !== slot && !isOver);
    // 垫子盖住它下面的地面，那里没有影子
    this.shadows[slot].setVisible(state === 'falling' && !isOver && !this.tuning.cushionSlots.includes(slot)).setScale(1.4 - secondsLeft / this.tuning.fallingSeconds);

    const { x, y, angle, depth } = this.placeChina(piece, slot);
    image.setPosition(x, y).setAngle(angle).setDepth(depth);
    this.shadows[slot].setX(x);
  }

  // 接住的瓷器已经走完了回到架子的路的多少。玩家要求减少动态效果时，它直接出现在架子上
  tossShare({ state, secondsLeft }) {
    return state !== 'caught' || this.reducedMotion ? 0 : clampShare(1 - secondsLeft / RETURNING_SECONDS);
  }

  // 一件瓷器现在的位置、角度与前后次序：{ x, y, angle, depth }。
  // 站着的在架子的后半边；被推的滑向边缘；摇晃的在边缘左右倾斜；掉落的越来越快；接住的在托盘或者垫子上，然后回到架子上
  placeChina(piece, slot) {
    const { state, pushSeconds, putBackSeconds, secondsLeft, holder } = piece;
    const { push, fallingSeconds, rockingSeconds, caughtSeconds } = this.tuning;
    const { butler } = this.state;
    const x = slotX(slot, this.tuning);
    const shelfPlace = { x, y: BACK_Y, angle: 0, depth: DEPTHS.china };
    if (state === 'pushed') return { ...shelfPlace, y: mix(BACK_Y, EDGE_Y, pushSeconds / push.rockSeconds) };
    if (state === 'rocking') {
      const swing = this.reducedMotion ? 1 : Math.sin((rockingSeconds - secondsLeft) * ROCKING_SWINGS_PER_SECOND * Math.PI * 2);
      const lift = Math.max(putBackSeconds / this.tuning.putBackSeconds, this.clearedShare);
      const start = { y: mix(EDGE_Y, BACK_Y, lift), angle: swing * ROCKING_DEGREES * (1 - lift) };
      this.fallStarts[slot] = start;
      return { ...shelfPlace, ...start };
    }
    if (state === 'falling') {
      const share = 1 - secondsLeft / fallingSeconds;
      const start = this.fallStarts[slot];
      const angle = mix(start.angle, 0, share) + (slot % 2 === 0 ? 1 : -1) * FALLING_DEGREES * Math.sin(Math.PI * share);
      // 规则说它落下来的那一刻，它正好在托盘上或者地面上
      const y = mix(start.y, mix(FLOOR_Y, TRAY_Y, this.trayShares[slot]), share * share);
      const passingX = x + this.sidesteps[slot] * easeInOut(clampShare(share / SIDESTEP_SHARE));
      this.landings[slot] = { x: passingX, offset: passingX - butler.x, y, angle };
      return { x: passingX, y, angle, depth: DEPTHS.falling };
    }
    if (state === 'caught') {
      const landing = this.landings[slot];
      const settled = this.reducedMotion ? 1 : Math.max(clampShare((caughtSeconds - secondsLeft) / SETTLING_SECONDS), this.clearedShare);
      const tossed = this.tossShare(piece);
      const side = landing.offset < 0 ? -1 : 1;
      const trayOffset = mix(TRAY_OFFSET, WINNING_TRAY_OFFSETS[kindOf(slot)] ?? TRAY_OFFSET, this.clearedShare);
      const offset = mix(mix(landing.offset, side * trayOffset, easeInOut(settled)), side * TOSS_OFFSET, clampShare(tossed / 0.15));
      const held = holder === 'tray' ? { x: butler.x + offset, y: this.tray.y } : { x: mix(landing.x, x, easeInOut(settled)), y: CUSHION_TOP_Y };
      return {
        x: mix(held.x, x, easeInOut(clampShare((tossed - 0.3) / 0.7))),
        y: mix(mix(landing.y, held.y, settled), BACK_Y, TOSS_SPEED * tossed - (TOSS_SPEED - 1) * tossed * tossed),
        angle: mix(landing.angle, 0, settled) + side * TOSS_DEGREES * Math.sin(Math.PI * tossed),
        depth: holder === 'tray' ? DEPTHS.falling : DEPTHS.onCushion,
      };
    }
    return shelfPlace;
  }

  // 把规则报告的一件事交给 happen，details 是这件事的声音与画面需要的内容。事件的说明见 rules.js 的 step
  show({ id, slot }) {
    const { cat, butler } = this.people;
    if (id === 'go') {
      happen(this, 'go', { words: t('go'), wordsX: GO.x, wordsBottom: GO.bottom, wordsTop: this.timeText.getBounds().bottom + GO.clockGap });
      return;
    }
    if (id === 'rush') {
      setTextRole(this.timeText, 'gain');
      this.timeText.setAngle(0);
      this.rushSign.setVisible(true);
      happen(this, 'rush', { notice: this.rushNotice, words: this.rushNotice.text });
      return;
    }
    const x = slotX(slot, this.tuning);
    const kind = kindOf(slot);
    const strength = Math.min(3, 1 + Math.floor((3 * this.state.broken) / this.tuning.goalBroken));
    const ofCat = { role: 'cat', player: cat.index, kind, strength, x, y: EDGE_Y, shelf: this.shelf, sign: this.warnings[slot] };
    const wordsPlace = { wordsX: x, wordsBottom: WORDS.bottom, wordsSize: { width: this.tuning.shelf.gap - WORDS.gap, height: WORDS.height } };
    const ofButler = { ...ofCat, ...wordsPlace, role: 'butler', player: butler.index, y: CATCH_BURST_Y };
    if (id === 'push') happen(this, 'push', ofCat);
    if (id === 'rock') {
      happen(this, 'rock', ofCat);
      // 第一次摇晃表示学会了按住，第二次摇晃之前说明继续按住会怎样
      this.learn('cat', this.rockCount === 0 ? 'push' : 'rock');
      this.rockCount += 1;
    }
    if (id === 'fall') happen(this, 'fall', ofCat);
    if (id === 'break') {
      const landingX = this.landings[slot].x;
      this.shards.push(addFigure(this, 'shards', CHINA_TEXTURES[kind].shards, landingX + this.shardShift(), FLOOR_Y + 6));
      const value = breakValue(this.state, this.tuning);
      happen(this, 'smash', { ...ofCat, ...wordsPlace, x: landingX, y: FLOOR_Y, words: value === 1 ? t('smash') : t('smashMany', { value }) });
    }
    if (id === 'catch') {
      happen(this, 'catch', { ...ofButler, words: t('caught') });
      this.learn('butler', 'catch');
    }
    if (id === 'putBack') {
      happen(this, 'putBack', { ...ofButler, words: t('putBack') });
      this.learn('butler', 'putBack');
    }
    if (id === 'cushion') happen(this, 'cushion', { ...ofCat, ...wordsPlace, words: t('softLanding') });
  }

  // 同一个位置下面的几堆碎片左右错开
  shardShift() {
    return ((this.shards.length * 37) % 50) - 25;
  }

  // 电脑没有教学
  learn(role, id) {
    const { index } = this.people[role];
    if (this.computers[index] === null) this.lessons.learn(index, id);
  }

  pauseRound() {
    this.scene.pause();
    this.scene.launch('pause', { mode: this.round.mode, catIndex: this.round.catIndex, goalBroken: this.tuning.goalBroken });
  }

  // 胜负已定：先收拾半空的瓷器，再写出谁赢了
  finish() {
    this.rushNotice.setVisible(false);
    this.lessons.setHidden(true);
    for (const { tag } of Object.values(this.people)) tag.setVisible(false);
    this.time.delayedCall(WINNER_SECONDS * 1000, () => this.showWinner());
  }

  // 结算画面随后出现。round 是标题画面或结算画面交给这一局的数据，结算画面用它开始下一局
  showWinner() {
    const { winner, cat } = this.state;
    const words = t(winner === 'cat' ? 'catWins' : 'butlerWins');
    setTextRole(this.winnerText, ROLE_TEXTS[winner]);
    this.winnerText.setText(words).setAngle(0);
    const clearDistance = WINNER_TEXT.catDistance + this.winnerText.width / 2;
    const [left, right] = WINNER_TEXT.x;
    this.winnerText.setX(cat.x < TUNING.view.width / 2 ? Math.max(right, cat.x + clearDistance) : Math.min(left, cat.x - clearDistance));
    happen(this, 'over', { notice: this.winnerText, words, data: { ...roundResult(this.state, this.round.catIndex), goalBroken: this.tuning.goalBroken, ...this.round } });
  }
}
