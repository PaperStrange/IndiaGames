import * as Phaser from 'phaser';
import { addFigure, addGameName, addGround, addHead, addPortrait, addText, CHINA_TEXTURES, fitHeight, fitWidth, ROLE_TEXTS, SIZES } from '../art.js';
import { addMuteControl, addVolumeKeys, MODE_KEYS, onCodePress, onKeyPress, onTap } from '../controls.js';
import { happen } from '../feel.js';
import { t } from '../i18n.js';
import { fullNameOf, ROLE_GOAL_KEYS, roleOf } from '../modes.js';
import { prefersReducedMotion } from '../motion.js';
import { nextRoundOf, readTally, recordRound, writeTally } from '../tally.js';
import { TUNING } from '../tuning.js';
import { tuningOfRound } from './round-tuning.js';
import { addTally, listenForLeave } from './tally-line.js';

// 开始下一局的键：它在 MODE_KEYS 里的物理位置 code，与 Phaser 的 key code 名称
const ACT_KEYS = { Space: 'SPACE', Enter: 'ENTER' };
const WAIT_DOT_COUNT = 3;
const WAIT_DOT_SPACING = 44;

// 每个玩家的图形站在自己那一侧的地面上，赢的更大
const PORTRAIT_X = [158, 1122];
const FEET_Y = 472;
const PORTRAIT_HEIGHTS = { won: 300, lost: 180 };
// 管家的旁边是这一局的瓷器：猫赢了的时候是碎片，管家赢了的时候是完好的茶壶。distance 是它离管家的中央多远
const CHINA_BESIDE = {
  cat: { figure: 'shards', texture: CHINA_TEXTURES.teapot.shards, distance: 154, scale: 1.3 },
  butler: { figure: 'china', texture: CHINA_TEXTURES.teapot.steady, distance: 202, scale: 1.3 },
};
// 下一局的角色的头，在每个玩家那一行字的左边
const NEXT_HEAD = { width: 56, height: 50 };
// 每一行的中央离画面的上边缘多远，world 像素
const LINES_Y = { name: 43, winner: 146, leader: 245, china: 313, tally: 384, swap: 452, goals: 528, again: 591, leave: 651 };
// 开始下一局的提示是结算画面上谁赢了以下最大的文字，它变大变小，颜色不变，所以一直看得清
const AGAIN = { size: 44, height: 60, largestScale: 1.05 };
// 回到标题画面的一行在下面的花边的上方
const LEAVE_HEIGHT = 44;

// 结算画面，最上面是游戏的名称。result 由 play scene 传入，形状见 rules.js 的 roundResult，再加上这一局自己收到的数据：
// { reason, leader, winnerRole, broken, saved, goalBroken, mode, inputs, roundNumber, catIndex }
export class OverScene extends Phaser.Scene {
  constructor() {
    super('over');
  }

  create(result) {
    const { width } = TUNING.view;
    const { mode, leader, winnerRole, goalBroken, broken, saved } = result;
    this.result = result;
    this.tally = recordRound(readTally(this.registry, mode), leader);
    writeTally(this.registry, mode, this.tally);
    const { catIndex: nextCatIndex, roundNumber: nextRoundNumber } = nextRoundOf(this.tally);
    const { goalBroken: nextGoalBroken } = tuningOfRound(nextRoundNumber);

    addGround(this, 'over');
    const addLine = (y, content, size, role) =>
      fitWidth(addText(this, width / 2, y, content, size, role).setOrigin(0.5).setAngle(0), size, width - 2 * 320);
    addGameName(this, width / 2, LINES_Y.name, 40);
    addLine(LINES_Y.winner, t(winnerRole === 'cat' ? 'catWins' : 'butlerWins'), 66, ROLE_TEXTS[winnerRole]);
    addLine(LINES_Y.leader, t('resultLeader', { name: fullNameOf(t, mode, leader) }), 40, ROLE_TEXTS[winnerRole]);
    addLine(LINES_Y.china, t('resultChina', { broken, goal: goalBroken, saved }), 32);
    this.tallyText = addTally(this, width / 2, LINES_Y.tally, mode, this.tally, 40);
    this.portraits = PORTRAIT_X.map((x, index) => {
      const outcome = index === leader ? 'won' : 'lost';
      return addPortrait(this, x, FEET_Y, roleOf(result.catIndex, index), PORTRAIT_HEIGHTS[outcome], outcome);
    });
    const { figure, texture, distance, scale } = CHINA_BESIDE[winnerRole];
    const butlerIndex = 1 - result.catIndex;
    addFigure(this, figure, texture, PORTRAIT_X[butlerIndex] + (butlerIndex === 0 ? distance : -distance), FEET_Y).setScale(scale);

    // 下一局每个玩家的角色与怎样才算赢，写在他自己那一侧
    addText(this, width / 2, LINES_Y.swap, t('swap'), 32).setOrigin(0.5);
    for (const index of [0, 1]) {
      const role = roleOf(nextCatIndex, index);
      const words = `${fullNameOf(t, mode, index)}  ${t(ROLE_GOAL_KEYS[role], { count: nextGoalBroken })}`;
      const textX = width * (0.25 + index * 0.5) + NEXT_HEAD.width / 2;
      const text = addText(this, textX, LINES_Y.goals, words, 32, ROLE_TEXTS[role]).setOrigin(0.5).setAngle(0);
      fitWidth(text, 32, width / 2 - 12 - NEXT_HEAD.width);
      addHead(this, textX - (text.displayWidth + NEXT_HEAD.width) / 2, text.y, role, NEXT_HEAD.height);
    }
    // 停留时间里，开始下一局的提示还没有出现，它的位置上是一排圆点
    this.againText = fitHeight(addText(this, width / 2, LINES_Y.again, t('again'), AGAIN.size, 'chosen'), AGAIN.height).setOrigin(0.5).setVisible(false);
    this.leaveText = fitHeight(addText(this, width / 2, LINES_Y.leave, t('leave'), SIZES.smallestText, 'quiet'), LEAVE_HEIGHT).setOrigin(0.5).setVisible(false);
    this.waitDots = Array.from({ length: WAIT_DOT_COUNT }, (unused, index) =>
      this.add.image(width / 2 + (index - (WAIT_DOT_COUNT - 1) / 2) * WAIT_DOT_SPACING, this.againText.y, 'wait-dot'),
    );
    this.reducedMotion = prefersReducedMotion();

    this.muteControl = addMuteControl(this);
    addVolumeKeys(this);
    this.starting = false;
    // 前一次按下任何一个动作键的时刻（毫秒）
    this.lastPressAt = -Infinity;
    // 提示出现的时刻（毫秒）
    this.promptAt = Infinity;
    MODE_KEYS[mode].forEach((sets, index) => {
      for (const { left, right, dash } of sets) {
        for (const code of [left, right]) onCodePress(this, code, () => this.hop(index));
        onKeyPress(this, ACT_KEYS[dash], () => this.pressAct(index));
      }
    });
    // 结算画面停留 resultHoldSeconds 之后，新的一次按下才开始下一局
    this.holdTimer = this.time.delayedCall(TUNING.input.resultHoldSeconds * 1000, () => this.acceptRestart());
  }

  // 提示出现之后，动作键开始下一局；其余的每一次按下让这个玩家自己的图形跳一下。
  // 提示刚刚出现的时候，一直连续按键的手还没有看到它：与前一次按下相隔 pressRestSeconds 的一次按下，
  // 或者提示显示了 promptReadSeconds 之后的任何一次按下才算数
  pressAct(index) {
    const { now } = this.time;
    const { pressRestSeconds, promptReadSeconds } = TUNING.input;
    const isMeant = now - this.lastPressAt >= pressRestSeconds * 1000 || now - this.promptAt >= promptReadSeconds * 1000;
    this.lastPressAt = now;
    if (this.againText.visible && isMeant) this.startNextRound();
    else this.hop(index);
  }

  hop(index) {
    const role = roleOf(this.result.catIndex, index);
    happen(this, 'hop', { player: index, role, kind: 'cup', strength: 1, y: FEET_Y, figure: this.portraits[index] });
  }

  // 下一局沿用这一局的 mode 与每个玩家的输入方式，两个玩家交换角色
  startNextRound() {
    if (this.starting) return;
    this.starting = true;
    const { mode, inputs } = this.result;
    happen(this, 'start', { data: { mode, inputs, ...nextRoundOf(this.tally) } });
  }

  // 圆点在停留时间里一个接一个亮起；玩家要求减少动态效果时，它们保持静止
  update() {
    if (this.reducedMotion) return;
    const litCount = 1 + Math.floor(this.holdTimer.getProgress() * WAIT_DOT_COUNT);
    this.waitDots.forEach((dot, index) => dot.setTexture(index < litCount ? 'wait-dot-lit' : 'wait-dot'));
  }

  // 从这一刻起，新的一次按下开始下一局，提示同时出现。停留时间里已经按住的键与手指不起作用
  acceptRestart() {
    for (const dot of this.waitDots) dot.setVisible(false);
    this.promptAt = this.time.now;
    this.againText.setVisible(true);
    this.leaveText.setVisible(true);
    // 玩家要求减少动态效果时，这行文字保持静止
    if (!this.reducedMotion) {
      this.tweens.add({ targets: this.againText, scale: AGAIN.largestScale, duration: 700, ease: 'Sine.easeInOut', yoyo: true, repeat: -1 });
    }
    onTap(this, () => this.startNextRound());
    listenForLeave(this, () => this.result.mode);
  }
}
