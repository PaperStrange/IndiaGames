import * as Phaser from 'phaser';
import { addGameName, addGround, addText, fitWidth, SIZES } from '../art.js';
import { addMuteControl, addSecondVersionKeys, addVolumeKeys, makeTouchTarget, onKeyPress, onTap } from '../controls.js';
import { happen } from '../feel.js';
import { t } from '../i18n.js';
import { prefersReducedMotion } from '../motion.js';
import { roundNameWords } from '../round-words.js';
import { seedAfter } from '../sitting.js';
import { TUNING } from '../tuning.js';

const WAIT_DOT_COUNT = 3;
const WAIT_DOT_SPACING = 44;
// 居中的标题停在右边那一行音量的左边
const HEADLINE_WIDTH = 760;
const OUTLINE_SCALE = 1.8;
const OUTLINE_SPACING = 110;

// 结算画面：两个人一起赢了这条街，或者街赢了。result 由 play scene 传入，形状见 play-scene.js 的 createResult
export class OverScene extends Phaser.Scene {
  constructor() {
    super('over');
  }

  create(result) {
    const { width, height } = TUNING.view;
    this.result = result;
    const { delivered, panesNeeded, sitting } = result;
    this.registry.set('sittings', { ...this.registry.get('sittings'), [result.partner]: sitting });
    this.registry.set('nextSeed', seedAfter(result.seed));

    addGround(this, 'over', result);
    const addLine = (heightFraction, content, size, role) => addText(this, width / 2, height * heightFraction, content, size, role).setOrigin(0.5);
    addGameName(this, width / 2, height * 0.06, 40);
    fitWidth(addLine(0.2, t(result.reason), 72, result.won ? 'gain' : 'loss'), 72, HEADLINE_WIDTH);
    for (let index = 0; index < panesNeeded; index += 1) {
      const x = width / 2 + (index - (panesNeeded - 1) / 2) * OUTLINE_SPACING;
      this.add.image(x, height * 0.355, index < delivered ? 'outline-full' : 'outline').setScale(OUTLINE_SCALE);
    }
    addLine(0.458, t('resultPanes', { delivered, needed: panesNeeded }), 36);
    fitWidth(addLine(0.56, t('sittingCount', { street: sitting.streetWins, pair: sitting.pairWins }), 52, 'chosen'), 52, HEADLINE_WIDTH);
    addLine(0.655, roundNameWords(result.roundName), SIZES.smallestText, 'quiet');
    this.readSecondVersion = addSecondVersionKeys(this, width / 2, height * 0.725, result.secondVersion);

    // 停留时间里，开始下一局的提示还没有出现，它的位置上是一排圆点
    this.againText = addLine(0.86, t('again'), 32).setVisible(false);
    this.waitDots = Array.from({ length: WAIT_DOT_COUNT }, (unused, index) =>
      this.add.image(width / 2 + (index - (WAIT_DOT_COUNT - 1) / 2) * WAIT_DOT_SPACING, this.againText.y, 'wait-dot'),
    );
    this.titleText = makeTouchTarget(addText(this, 24, height - 24, t('toTitle'), SIZES.smallestText, 'other').setOrigin(0, 1)).setVisible(false);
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

  // 从这一刻起，新的一次按下开始下一局，提示同时出现。停留时间里已经按住的键与手指不起作用
  acceptRestart() {
    for (const dot of this.waitDots) dot.setVisible(false);
    this.againText.setVisible(true);
    // 与标题画面的开始提示相同：玩家要求减少动态效果时，这行文字保持静止
    if (!this.reducedMotion) {
      this.tweens.add({ targets: this.againText, alpha: 0.35, duration: 700, yoyo: true, repeat: -1 });
    }

    this.titleText.setVisible(true);

    let leaving = false;
    const leave = (eventName, readData) => {
      if (leaving) return;
      leaving = true;
      happen(this, eventName, { data: readData() });
    };
    const nextRound = () =>
      leave('start', () => {
        const { mode, partner, inputs, sitting, seed } = this.result;
        return { mode, partner, inputs, sitting, seed: seedAfter(seed), secondVersion: this.readSecondVersion() };
      });
    const backToTitle = () => leave('backToTitle', () => ({ partner: this.result.partner, secondVersion: this.readSecondVersion() }));
    onKeyPress(this, 'SPACE', nextRound);
    onKeyPress(this, 'ENTER', nextRound);
    onTap(this, nextRound);
    onKeyPress(this, 'T', backToTitle);
    this.titleText.on('pointerup', backToTitle);
  }
}
