import * as Phaser from 'phaser';
import { DEMO_BOTS } from '../bots.js';
import { DEFAULT_MODE, MODE_PLAYER_COUNTS } from '../modes.js';
import { roundEndReason } from '../rules.js';
import { TUNING } from '../tuning.js';
import { PlayScene } from './play-scene.js';

// 标题画面后面的演示：bot 玩着真实的一局，规则与画面都来自 PlayScene，没有声音、目标的那一行、HUD 与教学，也不接收玩家的输入。
// 标题画面打开它，也关闭它。每一局的随机序列相同，所以两个玩家第一次相遇的样子每次都一样（见 TUNING.demo）
export class DemoScene extends PlayScene {
  constructor() {
    super('demo');
    this.isSilent = true;
  }

  create() {
    this.input.enabled = false;
    this.input.keyboard.enabled = false;
    super.create({ mode: DEFAULT_MODE, inputs: Array.from({ length: MODE_PLAYER_COUNTS[DEFAULT_MODE] }, () => 'keys') });
  }

  createRound(mode) {
    return { ...super.createRound(mode), spawnSecondsLeft: TUNING.demo.firstSpawnSeconds };
  }

  // 一局的位置来自自己的随机序列，?seed 的序列完整地留给玩家的一局
  createRandom() {
    return new Phaser.Math.RandomDataGenerator([TUNING.demo.seed]);
  }

  createGoal() {}

  createHud() {}

  refreshHud() {}

  createLessons() {
    return { learn() {}, end() {} };
  }

  createInput() {}

  update(time, delta) {
    if (this.state.finished) return;
    const field = this.describeField();
    // decisions[index] 是 bot 给玩家 index 的操作：{ x, y, act }
    this.decisions = DEMO_BOTS.slice(0, field.players.length).map((bot, index) => bot(field, index));
    this.decisions.forEach(({ act }, index) => {
      if (act) this.dash(index);
    });
    super.update(time, delta);
  }

  readMove(index) {
    const { x, y } = this.decisions[index];
    return new Phaser.Math.Vector2(x, y).limit(1);
  }

  finishIfOver() {
    if (this.state.finished) return;
    if (this.state.elapsedSeconds < TUNING.demo.seconds && roundEndReason(this.state) === null) return;
    this.finish();
  }

  finish() {
    this.state = { ...this.state, finished: true };
    this.scene.restart();
  }
}
