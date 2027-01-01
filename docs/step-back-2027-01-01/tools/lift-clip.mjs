// Lift Your End!：每一步比较画出来的东西与规则里的东西，找出画面上互相穿过的时刻。
// 玩家是 bot，按键是真实的键盘事件。用法：node lift-clip.mjs <driver> [rounds]
// 手的位置由游戏自己的 sign-figures.js 算出，所以玻璃的四个角与画面上的相同。
import { layOutCarrying } from '../src/lift-your-end/src/sign-figures.js';
import { overlapsVehicle, paneCrossesVehicle } from '../src/lift-your-end/src/rules.js';
import { DRIVERS } from './drivers.mjs';
import { chromium, createKeyHolder, openGame, save, shoot, takeOverTime } from './lib.mjs';

const [driverName, roundWords = '3', seed = '5'] = process.argv.slice(2);
const driver = DRIVERS[driverName];
const PANE_HALF_WIDTH = 26;
const CLEAR_HEIGHT = 0.7;

const turnOf = (workers, player) => {
  const [worker, partner] = [workers[player], workers[1 - player]];
  return (partner.x - worker.x) / Math.hypot(partner.x - worker.x, partner.y - worker.y);
};
const paneEnds = (workers) => workers.map((worker, player) => {
  const { hands } = layOutCarrying(player, worker.height, turnOf(workers, player));
  return { x: worker.x + hands.x, y: worker.y + hands.y };
});
function paneCorners(ends) {
  const length = Math.hypot(ends[1].x - ends[0].x, ends[1].y - ends[0].y);
  const along = { x: (ends[1].x - ends[0].x) / length, y: (ends[1].y - ends[0].y) / length };
  const at = (share, side) => ({ x: ends[0].x + along.x * length * share - along.y * side, y: ends[0].y + along.y * length * share + along.x * side });
  return [at(0, -PANE_HALF_WIDTH), at(1, -PANE_HALF_WIDTH), at(1, PANE_HALF_WIDTH), at(0, PANE_HALF_WIDTH)];
}
// 多边形被矩形裁剪之后的面积（Sutherland-Hodgman）
function areaInside(polygon, { left, right, top, bottom }) {
  const sides = [[({ x }) => x - left], [({ x }) => right - x], [({ y }) => y - top], [({ y }) => bottom - y]];
  let points = polygon;
  for (const [inside] of sides) {
    const next = [];
    points.forEach((point, index) => {
      const after = points[(index + 1) % points.length];
      const [one, other] = [inside(point), inside(after)];
      if (one >= 0) next.push(point);
      if (one * other < 0) next.push({ x: point.x + ((after.x - point.x) * one) / (one - other), y: point.y + ((after.y - point.y) * one) / (one - other) });
    });
    points = next;
    if (points.length === 0) return 0;
  }
  return Math.abs(points.reduce((sum, point, index) => sum + point.x * points[(index + 1) % points.length].y - points[(index + 1) % points.length].x * point.y, 0)) / 2;
}
const rectOf = (vehicle, round) => {
  const { width, length } = round.tuning.vehicles[vehicle.kind];
  const { center } = round.lanes[vehicle.lane];
  return { left: center - width / 2, right: center + width / 2, top: vehicle.y - length / 2, bottom: vehicle.y + length / 2 };
};

const browser = await chromium.launch();
const { page } = await openGame(browser, driver.game, { parameters: { lang: 'en', seed } });
const { step } = await takeOverTime(page);
await page.evaluate((source) => { window.readDriver = new Function(`return (${source})`)(); }, driver.read.toString());
const hold = createKeyHolder(page);
await step(30);
for (const code of driver.start) {
  await page.keyboard.press(code);
  await step(12);
}

const report = [];
for (let roundIndex = 0; roundIndex < Number(roundWords); roundIndex += 1) {
  const decide = driver.createPlayer(roundIndex);
  const counts = { steps: 0, carrySteps: 0, lowPaneOverVehicle: 0, raisedPaneOverVehicle: 0, turnedPaneInsideTruck: 0, turnedPaneInsideCar: 0, workerBodyOverVehicle: 0, smashWithoutPictureContact: 0, lyingInVehicle: 0, teleports: [] };
  const smashes = [];
  const episodes = [];
  let open = null;
  let before = null;
  let shots = 0;
  let round = null;
  let steps = 0;
  while (await page.evaluate(() => window.game.scene.isActive('play'))) {
    const view = await page.evaluate(() => window.readDriver());
    round = view.state;
    if (view.isReady) await hold(decide(view).held);
    const seconds = round.elapsedSeconds.toFixed(2);
    counts.steps += 1;
    if (round.phase === 'carry') {
      counts.carrySteps += 1;
      const ends = paneEnds(round.workers);
      const corners = paneCorners(ends);
      const isTurned = Math.abs(round.pose.along.y) > 0.7;
      const isHigh = Math.min(...round.workers.map(({ height }) => height)) >= CLEAR_HEIGHT;
      let worst = null;
      for (const vehicle of round.vehicles) {
        const area = areaInside(corners, rectOf(vehicle, round));
        if (area < 200) continue;
        const isCrossing = paneCrossesVehicle(round.workers, vehicle, round);
        const kind = isTurned ? `turned pane over ${vehicle.kind}` : isHigh ? `raised pane over ${vehicle.kind}` : `low pane over ${vehicle.kind}`;
        if (worst === null || area > worst.area) worst = { kind, area, isCrossing, lane: vehicle.lane };
      }
      if (worst !== null) {
        if (worst.kind.startsWith('low')) counts.lowPaneOverVehicle += 1;
        else if (worst.kind.startsWith('raised')) counts.raisedPaneOverVehicle += 1;
        else if (worst.kind.endsWith('truck')) counts.turnedPaneInsideTruck += 1;
        else counts.turnedPaneInsideCar += 1;
      }
      const isOdd = worst !== null && !worst.kind.startsWith('raised');
      if (isOdd && open?.kind !== worst.kind) {
        if (open !== null) episodes.push(open);
        open = { kind: worst.kind, from: seconds, steps: 0, area: 0, frame: null };
      }
      if (isOdd) {
        open.steps += 1;
        if (worst.area > open.area) Object.assign(open, { area: Math.round(worst.area), to: seconds });
        // 一段穿过的时间里，面积变大的第 8 步拍下
        if (open.steps === 8 && shots < 14) {
          open.frame = await shoot(page, `lift-clip-${driverName.slice(5)}-round-${roundIndex + 1}-second-${seconds}-${worst.kind.replaceAll(' ', '-')}`);
          shots += 1;
        }
      } else if (open !== null) {
        episodes.push(open);
        open = null;
      }
      // 人画出来的身体（大约 40 宽、150 高，脚底在 y）盖住一辆车
      for (const { x, y } of round.workers) {
        const body = [{ x: x - 20, y: y - 150 }, { x: x + 20, y: y - 150 }, { x: x + 20, y }, { x: x - 20, y }];
        if (round.vehicles.some((vehicle) => areaInside(body, rectOf(vehicle, round)) > 1200)) counts.workerBodyOverVehicle += 1;
      }
    } else if (round.phase === 'smashed') {
      for (const worker of round.workers) if (round.vehicles.some((vehicle) => overlapsVehicle(worker, vehicle, round))) counts.lyingInVehicle += 1;
    }
    if (before !== null && round.phase === 'smashed' && before.phase !== 'smashed') {
      const corners = paneCorners(paneEnds(before.workers));
      const areas = before.vehicles.map((vehicle) => areaInside(corners, rectOf(vehicle, before)));
      const contact = before.workers.some(({ x, y }) => before.vehicles.some((vehicle) => overlapsVehicle({ x, y }, vehicle, { ...before, tuning: { ...before.tuning, worker: { ...before.tuning.worker, radius: 30 } } })));
      const isTouching = Math.max(0, ...areas) > 0 || (round.lastSmash.cause === 'worker' && contact);
      if (!isTouching) counts.smashWithoutPictureContact += 1;
      smashes.push({ second: seconds, cause: round.lastSmash.cause, paneAreaOverVehicle: Math.round(Math.max(0, ...areas)), frame: await shoot(page, `lift-smash-${driverName.slice(5)}-round-${roundIndex + 1}-second-${seconds}-${round.lastSmash.cause}`) });
    }
    if (before !== null) round.workers.forEach(({ x, y }, player) => {
      const distance = Math.hypot(x - before.workers[player].x, y - before.workers[player].y);
      if (distance > 30) counts.teleports.push({ second: seconds, player: player + 1, distance: Math.round(distance) });
    });
    before = round;
    await step(1);
    steps += 1;
    if (steps > 100 * 60) throw new Error('the round did not end');
  }
  if (open !== null) episodes.push(open);
  await hold(new Set());
  report.push({ roundName: before.roundName, counts, smashes, episodes, delivered: before.delivered, panesNeeded: before.panesNeeded, smashed: before.smashed });
  const inSeconds = (count) => (count / 60).toFixed(1);
  console.log(`round ${roundIndex + 1}, ${before.roundName}: ${before.delivered} of ${before.panesNeeded} panes, ${before.smashed} smashed; carried ${inSeconds(counts.carrySteps)} s`);
  console.log(`  low pane drawn over a vehicle ${inSeconds(counts.lowPaneOverVehicle)} s; raised ${inSeconds(counts.raisedPaneOverVehicle)} s; turned pane drawn over a truck ${inSeconds(counts.turnedPaneInsideTruck)} s, over a car ${inSeconds(counts.turnedPaneInsideCar)} s; a body drawn over a vehicle ${inSeconds(counts.workerBodyOverVehicle)} s; a man inside a vehicle after a smash ${inSeconds(counts.lyingInVehicle)} s; smashes without contact in the picture ${counts.smashWithoutPictureContact}`);
  for (const { second, cause, paneAreaOverVehicle } of smashes) console.log(`  smash at ${second}: ${cause}, pane drawn over the vehicle one step before: ${paneAreaOverVehicle} px`);
  for (const { kind, from, steps: length, area, frame } of episodes.filter((episode) => episode.steps >= 6)) console.log(`  ${kind} from ${from} for ${inSeconds(length)} s, at most ${area} px ${frame ?? ''}`);
  for (const { second, player, distance } of counts.teleports) console.log(`  player ${player} jumps ${distance} px at ${second}`);
  await step(170);
  if (roundIndex + 1 < Number(roundWords)) {
    await page.keyboard.press(driver.again[0]);
    await step(12);
  }
}
save(`lift-clip-${driverName}`, report);
await browser.close();
