import * as Phaser from 'phaser';
import { addGameName, addGround, addPlayerMark, addText, SIZES } from '../art.js';
import { fullNameOf, isComputer, MODE_GOAL_KEYS } from '../modes.js';
import { addMuteControl, addVolumeKeys, MODE_KEYS, onKeyPress, onTap } from '../controls.js';
import { happen } from '../feel.js';
import { t } from '../i18n.js';
import { prefersReducedMotion } from '../motion.js';
import { nextRoundOf, readTally, recordRound, writeTally } from '../tally.js';
import { TUNING } from '../tuning.js';
import { addTally, listenForLeave } from './tally-line.js';

// 开始下一局的键：Phaser 的 key code 名称，与它在 MODE_KEYS 里的物理位置 code
const POUNCE_KEYS = { SPACE: 'Space', ENTER: 'Enter' };
const WAIT_DOT_COUNT = 3;
const WAIT_DOT_SPACING = 44;

// 结算画面，最上面是游戏的名称。result 由 play scene 传入，形状见 rules.js 的 roundResult，再加上这一局自己收到的数据：
// { reason, mode, players: [{ score, catches, cheeses, turns }], leader, inputs, roundNumber, firstHunter }
export class OverScene extends Phaser.Scene {
  constructor() {
    super('over');
  }

  create(result) {
    const { width, height } = TUNING.view;
    const { mode, leader } = result;
    this.result = result;
    this.tally = recordRound(readTally(this.registry, mode), leader);
    writeTally(this.registry, mode, this.tally);

    addGround(this, 'over', leader);
    const addLine = (heightFraction, content, size, role) =>
      addText(this, width / 2, height * heightFraction, content, size, role).setOrigin(0.5);
    addGameName(this, width / 2, height * 0.06, 40);
    addLine(0.18, t(result.reason), 60, 'title');
    addLine(0.31, leader === null ? t('resultTie') : t('resultLeader', { name: fullNameOf(t, mode, leader) }), 48, 'gain');
    // 每个玩家一行成绩，玩家的标记在这一行的左边
    this.marks = result.players.map((player, index) => {
      const lineText = addLine(0.42 + index * 0.08, t('resultPlayer', { name: fullNameOf(t, mode, index), ...player }), 30);
      lineText.setX(width / 2 + 24);
      return addPlayerMark(this, lineText.getLeftCenter().x - 28, lineText.y, index);
    });
    this.tallyText = addTally(this, width / 2, height * 0.605, mode, this.tally);
    // 成绩的下面写着怎样才算赢，平局的时候也是这样
    addLine(0.69, t(MODE_GOAL_KEYS[mode]), SIZES.smallestText);
    // 停留时间里，开始下一局的提示还没有出现，它的位置上是一排圆点。输的玩家先追，这一行一直在
    const { firstHunter } = nextRoundOf(this.tally);
    if (firstHunter !== null) addLine(0.765, t('huntsNext', { name: fullNameOf(t, mode, firstHunter) }), SIZES.smallestText);
    this.againText = addLine(0.85, t('again'), 32).setVisible(false);
    // 只有 session build 保存记录，见 src/session-log.js
    const leaveWords = __SESSION_BUILD__ ? `${t('leave')}   ${t('saveLog')}` : t('leave');
    this.leaveText = addLine(0.94, leaveWords, SIZES.smallestText, 'quiet').setVisible(false);
    this.waitDots = Array.from({ length: WAIT_DOT_COUNT }, (unused, index) =>
      this.add.image(width / 2 + (index - (WAIT_DOT_COUNT - 1) / 2) * WAIT_DOT_SPACING, this.againText.y, 'wait-dot'),
    );
    this.reducedMotion = prefersReducedMotion();

    this.muteControl = addMuteControl(this);
    addVolumeKeys(this);
    // 停留时间里能让自己的动物跳起来的玩家：输的那个人。平局或者电脑输的时候是 null
    this.hopper = firstHunter !== null && !isComputer(mode, firstHunter) ? firstHunter : null;
    this.hopperY = this.hopper === null ? null : this.marks[this.hopper].y;
    this.starting = false;
    // 前一次按下任何一个 pounce 键的时刻（毫秒）
    this.lastPressAt = -Infinity;
    for (const [keyName, code] of Object.entries(POUNCE_KEYS)) onKeyPress(this, keyName, () => this.pressPounce(code));
    // 结算画面停留 resultHoldSeconds 之后，新的一次按下才开始下一局
    this.holdTimer = this.time.delayedCall(TUNING.input.resultHoldSeconds * 1000, () => this.acceptRestart());
  }

  // 停留时间里，输的玩家每按一次自己的 pounce 键，他的动物跳一下。提示出现之后，pounce 键开始下一局。
  // 一直连续按键的手留在结算画面上：与前一次按下相隔 pressRestSeconds 之后的一次按下才算数
  pressPounce(code) {
    const hasRested = this.time.now - this.lastPressAt >= TUNING.input.pressRestSeconds * 1000;
    this.lastPressAt = this.time.now;
    if (this.againText.visible) {
      if (hasRested) this.startNextRound();
      return;
    }
    if (this.hopper === null || !MODE_KEYS[this.result.mode][this.hopper].some(({ dash }) => dash === code)) return;
    const figure = this.marks[this.hopper];
    happen(this, 'hop', { player: this.hopper, y: this.hopperY, figure });
  }

  // 下一局沿用这一局的 mode 与每个玩家的输入方式，输的玩家先追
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
    this.againText.setVisible(true);
    this.leaveText.setVisible(true);
    // 与标题画面的开始提示相同：玩家要求减少动态效果时，这行文字保持静止
    if (!this.reducedMotion) {
      this.tweens.add({ targets: this.againText, alpha: 0.35, duration: 700, yoyo: true, repeat: -1 });
    }
    onTap(this, () => this.startNextRound());
    listenForLeave(this, () => this.result.mode);
  }
}
