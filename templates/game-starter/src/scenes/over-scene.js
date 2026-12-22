import * as Phaser from 'phaser';
import { PLAYER_LOOKS, SIZES, TEXT_COLORS, textStyle } from '../art.js';
import { MODE_LABEL_KEYS } from '../modes.js';
import { addMuteControl, onKeyPress } from '../controls.js';
import { t } from '../i18n.js';
import { prefersReducedMotion } from '../motion.js';
import { TUNING } from '../tuning.js';

const WAIT_DOT_COUNT = 3;
const WAIT_DOT_SPACING = 44;

// 结算画面。result 由 play scene 传入，形状见 rules.js 的 roundResult：
// { reason, mode, players: [{ score, collected, smashed }], total, leader }
export class OverScene extends Phaser.Scene {
  constructor() {
    super('over');
  }

  create(result) {
    const { width, height } = TUNING.view;
    this.result = result;

    const headlineColor = result.reason === 'caught' ? TEXT_COLORS.danger : TEXT_COLORS.accent;
    const solo = result.players.length === 1;
    const modeStyle = textStyle(SIZES.smallestText, TEXT_COLORS.dim);
    if (solo) {
      this.add.text(width / 2, height * 0.3, t(result.reason), textStyle(84, headlineColor)).setOrigin(0.5);
      this.add.text(width / 2, height * 0.41, t(MODE_LABEL_KEYS[result.mode]), modeStyle).setOrigin(0.5);
      this.add.text(width / 2, height * 0.5, t('result', result.players[0]), textStyle(34)).setOrigin(0.5);
    } else {
      this.add.text(width / 2, height * 0.18, t(result.reason), textStyle(84, headlineColor)).setOrigin(0.5);
      this.add.text(width / 2, height * 0.3, t(MODE_LABEL_KEYS[result.mode]), modeStyle).setOrigin(0.5);
      // 每个玩家一行成绩，玩家的标记在这一行的左边
      result.players.forEach((player, index) => {
        const line = t('resultPlayer', { number: index + 1, ...player });
        const lineText = this.add.text(width / 2 + 24, height * (0.41 + index * 0.09), line, textStyle(30)).setOrigin(0.5);
        this.add.image(lineText.getLeftCenter().x - 28, lineText.y, PLAYER_LOOKS[index].normal);
      });
      this.add.text(width / 2, height * 0.6, t('resultTotal', { total: result.total }), textStyle(30)).setOrigin(0.5);
      const verdict = result.leader === null ? t('resultTie') : t('resultLeader', { number: result.leader + 1 });
      this.add.text(width / 2, height * 0.69, verdict, textStyle(36, TEXT_COLORS.accent)).setOrigin(0.5);
    }
    // 停留时间里，开始下一局的提示还没有出现，它的位置上是一排圆点
    const againY = height * (solo ? 0.7 : 0.84);
    this.againText = this.add.text(width / 2, againY, t('again'), textStyle(32)).setOrigin(0.5).setVisible(false);
    this.waitDots = Array.from({ length: WAIT_DOT_COUNT }, (unused, index) =>
      this.add.image(width / 2 + (index - (WAIT_DOT_COUNT - 1) / 2) * WAIT_DOT_SPACING, againY, 'wait-dot'),
    );
    this.reducedMotion = prefersReducedMotion();

    this.muteControl = addMuteControl(this);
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
  // 下一局沿用这一局的 mode
  acceptRestart() {
    for (const dot of this.waitDots) dot.setVisible(false);
    this.againText.setVisible(true);
    // 与标题画面的开始提示相同：玩家要求减少动态效果时，这行文字保持静止
    if (!this.reducedMotion) {
      this.tweens.add({ targets: this.againText, alpha: 0.35, duration: 700, yoyo: true, repeat: -1 });
    }

    const nextRound = () => this.scene.start('play', { mode: this.result.mode });
    onKeyPress(this, 'SPACE', nextRound);
    onKeyPress(this, 'ENTER', nextRound);
    const newPointers = new Set();
    this.input.on('pointerdown', (pointer) => newPointers.add(pointer));
    // currentlyOver 里有对象，表示这次点按的位置在静音控件上，它只切换静音
    this.input.on('pointerup', (pointer, currentlyOver) => {
      if (newPointers.has(pointer) && currentlyOver.length === 0) nextRound();
    });
    this.input.gamepad.on('down', nextRound);
  }
}
