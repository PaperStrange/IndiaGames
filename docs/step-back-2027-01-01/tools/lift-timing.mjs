// Lift Your End!：两个人只相信画面的时候会怎样。玻璃画在手的高度，规则用的是两个人脚下的那条线。
// 试一（向下开的车道）：两个人举着玻璃，车在画面上完全离开玻璃之后 0.05 秒他们一起放下。
// 试二（向上开的车道）：玻璃低着，两个人等车头离画出来的玻璃还有 40 像素的时候一起举起。
// 每一试三次，不同的 seed。按键是真实的键盘事件。
import { layOutCarrying } from '../src/lift-your-end/src/sign-figures.js';
import { pullInput } from '../src/lift-your-end/src/bots.js';
import { chromium, createKeyHolder, openGame, save, shoot, takeOverTime } from './lib.mjs';

const KEYS = [{ left: 'KeyA', right: 'KeyD', lift: 'Space' }, { left: 'ArrowLeft', right: 'ArrowRight', lift: 'Enter' }];
const PANE_HALF = 26;
const browser = await chromium.launch();

async function tryOnce({ name, lane, seed }) {
  const { context, page } = await openGame(browser, 'lift', { parameters: { lang: 'en', seed } });
  const { step } = await takeOverTime(page);
  const hold = createKeyHolder(page);
  await step(30);
  for (const code of ['Space', 'Enter']) {
    await page.keyboard.press(code);
    await step(12);
  }
  const read = () => page.evaluate(() => {
    const play = window.game.scene.getScene('play');
    return play === null || !window.game.scene.isActive('play') ? null : { state: play.state, intro: play.introSecondsLeft };
  });
  const codesOf = (inputs) => new Set(inputs.flatMap(({ x, lift }, player) => [...(x === 0 ? [] : [x > 0 ? KEYS[player].right : KEYS[player].left]), ...(lift ? [KEYS[player].lift] : [])]));
  let released = null;
  let lifted = null;
  let isPlaced = false;
  for (let count = 0; count < 70 * 60; count += 1) {
    const view = await read();
    if (view === null) break;
    const { state, intro } = view;
    if (intro > 0) {
      await step(1);
      continue;
    }
    if (state.closedLane !== null) {
      await hold(codesOf([0, 1].map((player) => pullInput(state, player))));
      await step(1);
      continue;
    }
    if (state.phase !== 'carry') {
      const { lastSmash, elapsedSeconds } = state;
      if (!isPlaced || (released === null && lifted === null)) {
        await step(1);
        continue;
      }
      const frame = await shoot(page, `lift-timing-${name}-seed-${seed}-smash`);
      await context.close();
      return { name, seed, smash: lastSmash?.cause ?? state.phase, atSecond: elapsedSeconds.toFixed(2), released, lifted, frame };
    }
    const { workers, lanes, vehicles, tuning } = state;
    const islandLeft = lane === 0 ? 270 : (lanes[0].right + lanes[1].left) / 2;
    const islandRight = lane === 0 ? (lanes[0].right + lanes[1].left) / 2 : (lanes[1].right + lanes[2].left) / 2;
    const goal = islandRight - workers[1].x;
    isPlaced = Math.abs(goal) < 14;
    const shape = tuning.vehicles.car;
    const own = vehicles.filter((vehicle) => vehicle.lane === lane);
    const handsAbove = (player) => -layOutCarrying(player, workers[player].height, 1).hands.y;
    const paneY = state.pose.y - (handsAbove(0) + handsAbove(1)) / 2;
    const near = vehicles.filter((vehicle) => lanes[vehicle.lane].center > workers[0].x - 60 && lanes[vehicle.lane].center < workers[1].x + 60);
    if (!isPlaced) {
      // 走到安全岛的路上，车近的时候举着
      const isDanger = near.some((vehicle) => Math.abs(vehicle.y - state.pose.y) < 330);
      await hold(codesOf([0, 1].map(() => ({ x: Math.sign(goal), lift: isDanger }))));
      await step(1);
      continue;
    }
    if (islandLeft > workers[0].x + 200) throw new Error('not across the lane');
    let lift;
    if (name === 'lower-when-clear') {
      // 车在画面上离开了玻璃：车尾在玻璃的下边缘以下
      const isComing = own.some((vehicle) => vehicle.y + shape.length / 2 > paneY - 260 && vehicle.y - shape.length / 2 < paneY + PANE_HALF);
      const justCleared = own.find((vehicle) => vehicle.y - shape.length / 2 >= paneY + PANE_HALF && vehicle.y - shape.length / 2 < state.pose.y);
      lift = isComing || (released === null && justCleared === undefined && workers[0].lifting);
      if (justCleared !== undefined && workers[0].height > 0.9 && released === null) {
        lift = false;
        released = { atSecond: state.elapsedSeconds.toFixed(2), gapInPicture: Math.round(justCleared.y - shape.length / 2 - (paneY + PANE_HALF)), rearToLine: Math.round(state.pose.y - (justCleared.y - shape.length / 2)), frame: await shoot(page, `lift-timing-${name}-seed-${seed}-released`) };
      }
      if (released !== null) lift = false;
    } else {
      const coming = own.filter((vehicle) => vehicle.y - shape.length / 2 > state.pose.y - 10).sort((one, other) => one.y - other.y)[0];
      const gap = coming === undefined ? Infinity : coming.y - shape.length / 2 - (paneY + PANE_HALF);
      lift = lifted !== null || gap <= 40;
      if (gap <= 40 && lifted === null) lifted = { atSecond: state.elapsedSeconds.toFixed(2), gapInPicture: Math.round(gap), frontToLine: Math.round(coming.y - shape.length / 2 - state.pose.y), frame: await shoot(page, `lift-timing-${name}-seed-${seed}-lifted`) };
    }
    await hold(codesOf([0, 1].map(() => ({ x: 0, lift }))));
    await step(1);
  }
  await context.close();
  return { name, seed, smash: null, released, lifted };
}

const results = [];
const onlyNear = process.argv[2] === 'near';
for (const seed of onlyNear ? ['2', '3', '4', '7', '8', '11', '13'] : ['5', '9', '21']) {
  if (!onlyNear) results.push(await tryOnce({ name: 'lower-when-clear', lane: 0, seed }));
  results.push(await tryOnce({ name: 'lift-when-near', lane: 1, seed }));
}
for (const result of results) console.log(JSON.stringify(result));
save(onlyNear ? 'lift-timing-near' : 'lift-timing', results);
await browser.close();
