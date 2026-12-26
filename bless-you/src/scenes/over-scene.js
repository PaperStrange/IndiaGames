import * as Phaser from 'phaser';
import { addGameName, addGround, addPlayerMark, addText, fitWidth, SIZES } from '../art.js';
import { MODE_LABEL_KEYS } from '../modes.js';
import { addMuteControl, addVolumeKeys, onKeyPress, onTap } from '../controls.js';
import { happen } from '../feel.js';
import { addResultFigure } from '../figure.js';
import { t } from '../i18n.js';
import { PLAYER_NAME_KEYS } from '../locales.js';
import { prefersReducedMotion } from '../motion.js';
import { TUNING } from '../tuning.js';

const WAIT_DOT_COUNT = 3;
const WAIT_DOT_SPACING = 44;
// 两个玩家在结算画面上的位置，玩家 1 在左边
const RESULT_PLACES = [{ x: 160, y: 560 }, { x: 1120, y: 560 }];
// 两个图形之间的文字的最大宽度：躺下的图形从中心向外延伸，文字与它相隔至少 24，左边还容得下胜者的帽子
const VERDICT_WIDTH = 640;

// 结算画面，最上面是游戏的名称。result 由 play scene 传入，形状见 rules.js 的 roundResult，再加上每个玩家的输入方式 inputs：
// { reason, mode, players: [{ germs, sneezes, fullSneezes, fullHits }], winner, inputs }
export class OverScene extends Phaser.Scene {
  constructor() {
    super('over');
  }

  create(result) {
    const { width, height } = TUNING.view;
    this.result = result;

    addGround(this, 'over');
    const addLine = (heightFraction, content, size, role) =>
      addText(this, width / 2, height * heightFraction, content, size, role).setOrigin(0.5);
    addGameName(this, width / 2, height * 0.06, 40);
    addLine(0.19, t(result.reason), 76, 'title');
    addLine(0.31, t(MODE_LABEL_KEYS[result.mode]), SIZES.smallestText, 'quiet');
    // 每个玩家一行成绩，玩家的标记在这一行的左边
    result.players.forEach((player, index) => {
      const lineText = addLine(0.415 + index * 0.09, t('resultPlayer', { name: t(PLAYER_NAME_KEYS[index]), ...player }), 30);
      lineText.setX(width / 2 + 24);
      addPlayerMark(this, lineText.getLeftCenter().x - 28, lineText.y, index);
    });
    const verdict = fitWidth(addLine(0.65, this.describeVerdict(result), 40, 'gain').setAlign('center'), 40, VERDICT_WIDTH);
    if (result.winner !== null) addPlayerMark(this, verdict.getLeftCenter().x - 28, verdict.y, result.winner);
    result.players.forEach(({ germs }, index) => {
      const pose = result.winner === null ? 'draw' : result.winner === index ? 'winner' : 'loser';
      addResultFigure(this, index, { ...RESULT_PLACES[index], germs, pose });
    });
    // 停留时间里，开始下一局的提示还没有出现，它的位置上是一排圆点
    this.againText = addLine(0.84, t('again'), 32).setVisible(false);
    this.waitDots = Array.from({ length: WAIT_DOT_COUNT }, (unused, index) =>
      this.add.image(width / 2 + (index - (WAIT_DOT_COUNT - 1) / 2) * WAIT_DOT_SPACING, this.againText.y, 'wait-dot'),
    );
    this.reducedMotion = prefersReducedMotion();

    this.muteControl = addMuteControl(this);
    addVolumeKeys(this);
    // 结算画面停留 resultHoldSeconds 之后，新的一次按下才开始下一局
    this.holdTimer = this.time.delayedCall(TUNING.input.resultHoldSeconds * 1000, () => this.acceptRestart());
  }

  // 谁获胜，以及为什么。germ 一样多时由最后一次打中决定
  describeVerdict({ winner, players: [first, second] }) {
    if (winner === null) return t('resultDraw');
    return t(first.germs === second.germs ? 'resultLastHit' : 'resultWinner', { name: t(PLAYER_NAME_KEYS[winner]) });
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
