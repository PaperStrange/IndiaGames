import * as Phaser from 'phaser';
import { addGameName, addGround, addPlayerMark, addText, PLAYER_LOOKS, SIZES } from '../art.js';
import { MODE_GOAL_KEYS } from '../modes.js';
import { addMuteControl, addVolumeKeys, onKeyPress, onTap } from '../controls.js';
import { happen } from '../feel.js';
import { t } from '../i18n.js';
import { addLawnPicture } from '../lawn.js';
import { prefersReducedMotion } from '../motion.js';
import { TUNING } from '../tuning.js';

const WAIT_DOT_COUNT = 3;
const WAIT_DOT_SPACING = 44;
// 草坪的图的中心的高度与大小。靠近边缘的园丁高出草坪大约 20 个 world 像素，图的上下为他们留出空间
const LAWN_PICTURE = { heightFraction: 0.381, scale: 0.48 };

// 结算画面，最上面是游戏的名称。result 由 play scene 传入，形状见 rules.js 的 roundResult，再加上每个玩家的输入方式 inputs：
// { reason, mode, players: [{ score, share, rips, tosses, wonCells }], leader, lawn: { owner, gardeners }, inputs }
export class OverScene extends Phaser.Scene {
  constructor() {
    super('over');
  }

  create(result) {
    const { width, height } = TUNING.view;
    this.result = result;

    addGround(this, 'over');
    // 一局结束时的草坪。获胜的园丁举着手，另一个摔倒；平局的时候两个人都站着
    const poses = PLAYER_LOOKS.map((looks, index) => {
      if (result.leader === null) return looks.normal;
      return result.leader === index ? looks.acting : looks.tumbling;
    });
    addLawnPicture(this, result.lawn, { x: width / 2, y: height * LAWN_PICTURE.heightFraction, scale: LAWN_PICTURE.scale, poses });
    const addLine = (heightFraction, content, size, role) =>
      addText(this, width / 2, height * heightFraction, content, size, role).setOrigin(0.5);
    addGameName(this, width / 2, height * 0.062, 36);
    addLine(0.158, t(result.reason), 42, 'title');
    // 每个玩家一行成绩，玩家的标记在这一行的左边
    result.players.forEach((player, index) => {
      const lineText = addLine(0.598 + index * 0.078, t('resultPlayer', { number: index + 1, ...player }), 30);
      lineText.setX(width / 2 + 24);
      addPlayerMark(this, lineText.getLeftCenter().x - 28, lineText.y, index);
    });
    const verdict = result.leader === null ? t('resultTie') : t('resultLeader', { number: result.leader + 1 });
    addLine(0.763, verdict, 44, 'gain');
    // 成绩的下面写着怎样才算赢，平局的时候也是这样
    addLine(0.848, t(MODE_GOAL_KEYS[result.mode]), SIZES.smallestText);
    // 停留时间里，开始下一局的提示还没有出现，它的位置上是一排圆点
    this.againText = addLine(0.924, t('again'), 32).setVisible(false);
    this.waitDots = Array.from({ length: WAIT_DOT_COUNT }, (unused, index) =>
      this.add.image(width / 2 + (index - (WAIT_DOT_COUNT - 1) / 2) * WAIT_DOT_SPACING, this.againText.y, 'wait-dot'),
    );
    this.reducedMotion = prefersReducedMotion();

    this.muteControl = addMuteControl(this);
    addVolumeKeys(this);
    // 结算画面停留 resultHoldSeconds 之后，新的一次按下才开始下一局
    this.holdTimer = this.time.delayedCall(TUNING.input.resultHoldSeconds * 1000, () => this.acceptRestart());
  }

  // 圆点在停留时间里一个接一个亮起；玩家要求减少动态效果时，它们保持静止
  update() {
    if (this.reducedMotion) return;
    const litCount = 1 + Math.floor(this.holdTimer.getProgress() * WAIT_DOT_COUNT);
    this.waitDots.forEach((dot, index) => dot.setTexture(index < litCount ? 'wait-dot-lit' : 'wait-dot'));
  }

  // 从这一刻起，新的一次按下开始下一局，提示同时出现。停留时间里已经按住的键与手指不起作用。
  // 下一局沿用这一局的 mode 与每个玩家的输入方式
  acceptRestart() {
    for (const dot of this.waitDots) dot.setVisible(false);
    this.againText.setVisible(true);
    // 与标题画面的开始提示相同：玩家要求减少动态效果时，这行文字保持静止
    if (!this.reducedMotion) {
      this.tweens.add({ targets: this.againText, alpha: 0.35, duration: 700, yoyo: true, repeat: -1 });
    }

    let starting = false;
    const nextRound = () => {
      if (starting) return;
      starting = true;
      const { mode, inputs } = this.result;
      happen(this, 'start', { data: { mode, inputs } });
    };
    onKeyPress(this, 'SPACE', nextRound);
    onKeyPress(this, 'ENTER', nextRound);
    onTap(this, nextRound);
    this.input.gamepad.on('down', nextRound);
  }
}
