// 动图录制时代替两个玩家操作的模块：scripts/capture-play.mjs clip <game-folder> <build-folder> <clip.mp4> --player <这个文件>。
// 录制的脚本已经开始了一局，它反复调用 takeTurn，直到录制结束。每一次调用是一次决定，两个玩家都用真实的按键。
// 为了在十秒里看见吹哨、鸟换帽子与照片，两个玩家轮流吹哨：每张照片由一个玩家在灯亮起之后把鸟叫走
import { playAct } from '../src/bots.js';
import { canWhistle, isLampOn } from '../src/rules.js';
import { createKeyHolder, directionKeys } from './play.mjs';
import { PLAYER_KEYS } from './game.mjs';

const DECISION_MILLISECONDS = 50;
// 灯亮起之后吹哨的时刻，鸟在照片之前飞到帽子上
const WHISTLE_SECONDS = 0.6;

const keyHolders = new WeakMap();

export default async function takeTurn(page, mode) {
  if (!keyHolders.has(page)) keyHolders.set(page, createKeyHolder(page));
  const hold = keyHolders.get(page);
  const round = await page.evaluate(() => (window.game.scene.isActive('play') ? window.game.scene.getScene('play').state : null));
  if (round === null || round.finished) {
    await hold(new Set());
    await page.waitForTimeout(DECISION_MILLISECONDS);
    return;
  }

  const wanted = new Set();
  const lampSeconds = isLampOn(round) ? round.elapsedSeconds - round.chance.photos[round.photoIndex].lampAt : -Infinity;
  for (const [index, keys] of PLAYER_KEYS[mode].entries()) {
    for (const code of directionKeys(keys, playAct(round, index))) wanted.add(code);
    const isDue = round.photoIndex % 2 === index && lampSeconds >= WHISTLE_SECONDS;
    const isWaiting = round.players[index].lastWhistlePhotoIndex !== round.photoIndex;
    if (isDue && isWaiting && canWhistle(round, index)) await page.keyboard.press(keys.act);
  }
  await hold(wanted);
  await page.waitForTimeout(DECISION_MILLISECONDS);
}
