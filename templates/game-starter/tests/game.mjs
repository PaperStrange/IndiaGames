// 快速检查通过这个文件认识游戏：每个玩家的按键、一局的样子、代替玩家操作的 bot。
// 换成新游戏时，改写 readRound 与 BOTS，按键改变时改写 PLAYER_KEYS；tests/quick.mjs 保持原样。
import { collectMotes, huntShades } from '../src/bots.js';

const WASD_KEYS = { up: 'KeyW', left: 'KeyA', down: 'KeyS', right: 'KeyD' };
const ARROW_KEYS = { up: 'ArrowUp', left: 'ArrowLeft', down: 'ArrowDown', right: 'ArrowRight' };

// 每个 mode 里每个玩家的按键（KeyboardEvent.code），按玩家编号排列。act 是动作键，在这个游戏里是 dash
export const PLAYER_KEYS = {
  solo: [{ ...ARROW_KEYS, act: 'Space' }],
  duo: [
    { ...WASD_KEYS, act: 'Space' },
    { ...ARROW_KEYS, act: 'Enter' },
  ],
};

// 代替每个玩家操作的 bot，按玩家编号排列。每个 bot 是 (field, index) => { x, y, act }，说明见 src/bots.js
export const BOTS = [collectMotes, huntShades];

// 读取正在进行的一局，play scene 必须在运行。返回值里：
// secondsLeft 是剩余时间；players 按玩家编号排列，每项有位置 x 与 y、isIn 是否还在场上、canAct 动作键现在是否有作用、
// actCount 动作发生过的次数、score 得分；motes 与 shades 是场地上的对象，bot 根据它们决定操作
export const readRound = (page) =>
  page.evaluate(() => {
    const play = window.game.scene.getScene('play');
    const position = ({ x, y }) => ({ x, y });
    return {
      secondsLeft: play.state.secondsLeft,
      players: play.state.players.map((player, index) => ({
        ...position(play.playerSprites[index]),
        isIn: player.lives > 0,
        canAct: player.lives > 0 && player.dashCooldownSecondsLeft === 0,
        actCount: player.dashes,
        score: player.score,
      })),
      motes: play.motes.getChildren().map(position),
      shades: play.shades.getChildren().map(position),
    };
  });

// 结算画面上每个玩家的得分，按玩家编号排列
export const readResultScores = (page) =>
  page.evaluate(() => window.game.scene.getScene('over').result.players.map((player) => player.score));
