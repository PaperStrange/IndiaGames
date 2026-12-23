// 每个 look 用同一个 seed 玩完一局，由两个 bot 用真实的按键操作：比较得分，数出画面亮度大幅变化的次数，量出背景每一步的计算时间。
// 用法：STARTER=<templates/game-starter 的绝对路径> node whole-rounds.mjs <look id> ...
// 运行之前在 STARTER 里执行 npm ci 与 npm run build。
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const { STARTER } = process.env;
const fromStarter = (file) => import(pathToFileURL(join(STARTER, file)).href);
const { readResult } = await fromStarter('tests/game.mjs');
const { openStepped, watch } = await fromStarter('tests/page.mjs');
const { builtFileUrl, playToEnd, startRound } = await fromStarter('tests/play.mjs');
const { chromium } = createRequire(join(STARTER, 'package.json'))('playwright');

const SEEDS = ['1', '2', '3'];
// 亮度每 6 步（0.1 秒）读取一次。整个画面的平均亮度改变这么多，算作一次大幅变化
const STEPS_PER_READING = 6;
const LARGE_CHANGE = 0.1;

function installLightReader() {
  const copy = document.createElement('canvas');
  copy.width = 64;
  copy.height = 36;
  const context = copy.getContext('2d', { willReadFrequently: true });
  const toLinear = (value) => (value / 255 <= 0.04045 ? value / 255 / 12.92 : ((value / 255 + 0.055) / 1.055) ** 2.4);
  window.lightLog = [];
  window.updateLog = [];
  window.readLight = () => {
    const { game } = window;
    game.step(game.loop.time, 0);
    context.drawImage(game.canvas, 0, 0, 64, 36);
    const { data } = context.getImageData(0, 0, 64, 36);
    let sum = 0;
    for (let at = 0; at < data.length; at += 4) sum += 0.2126 * toLinear(data[at]) + 0.7152 * toLinear(data[at + 1]) + 0.0722 * toLinear(data[at + 2]);
    window.lightLog.push(sum / (64 * 36));
  };
}

function timeGround() {
  const play = window.game.scene.getScene('play');
  const { updateGround } = play;
  play.updateGround = (details) => {
    const startedAt = performance.now();
    updateGround(details);
    window.updateLog.push(performance.now() - startedAt);
  };
}

// 每次大幅变化的时刻（秒）：亮度从上一个转折点起改变超过 LARGE_CHANGE 时记录一次，朝同一个方向继续改变时不再记录
function findLargeChanges(light) {
  const changes = [];
  let anchor = light[0];
  let direction = 0;
  light.forEach((value, index) => {
    const change = value - anchor;
    if (direction !== 0 && Math.sign(change) === direction) anchor = value;
    else if (Math.abs(change) > LARGE_CHANGE) {
      changes.push(index / 10);
      direction = Math.sign(change);
      anchor = value;
    }
  });
  return changes;
}

const browser = await chromium.launch();
const scoresBySeed = new Map();
for (const id of process.argv.slice(2)) {
  for (const seed of SEEDS) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await watch(page, `${id} seed ${seed}`);
    const stepper = await openStepped(page, builtFileUrl('dist', { lang: 'en', seed, look: id }));
    await page.evaluate(installLightReader);
    await startRound(page, stepper);
    await page.evaluate(timeGround);
    let sinceReading = 0;
    await playToEnd(page, async (count) => {
      await stepper.step(count);
      sinceReading += count;
      if (sinceReading < STEPS_PER_READING) return;
      sinceReading = 0;
      await page.evaluate(() => window.readLight());
    });
    const scores = (await readResult(page)).players.map(({ score }) => score).join('/');
    const { light, updates } = await page.evaluate(() => ({ light: window.lightLog, updates: window.updateLog }));
    const changes = findLargeChanges(light);
    const mostInOneSecond = changes.reduce((most, start) => Math.max(most, changes.filter((time) => time >= start && time < start + 1).length), 0);
    const sorted = updates.toSorted((first, second) => first - second);
    console.log(
      `${id} seed ${seed}: scores ${scores}, light ${Math.min(...light).toFixed(3)} to ${Math.max(...light).toFixed(3)}, ${changes.length} large changes, at most ${mostInOneSecond} in one second, ground update ${sorted[Math.floor(sorted.length * 0.99)].toFixed(2)} ms at the 99th percentile`,
    );
    if (!scoresBySeed.has(seed)) scoresBySeed.set(seed, scores);
    if (scoresBySeed.get(seed) !== scores) throw new Error(`seed ${seed}: ${id} scores ${scores}, expected ${scoresBySeed.get(seed)}`);
    await page.close();
  }
}
await browser.close();
