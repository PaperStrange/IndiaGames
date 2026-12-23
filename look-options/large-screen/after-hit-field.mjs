// 玩家在场地各处的对比度，平时（alpha 1）与失去一条生命之后（alpha 0.7，与 play-scene.js 的 SAFE_ALPHA 相同）。
// 每个玩家用 usual 与 cooling 两种图形走过一个网格的全部位置，另一个玩家站在三个地方：自己那一侧、相距 90、相距 200。
// 游戏自己画出玩家的 sprite，生命与别的标记在它的上面，和一局里一样。
// 数值由 starter 自己的 measureFigure 给出，房间里的光取 0、0.05 与 0.1。没有图片被保存或打开。
// 用法：STARTER=<templates/game-starter 的绝对路径> [GRID=21x13] [SIZE=large] node after-hit-field.mjs <look id> ...
// 运行之前在 STARTER 里执行 npm ci 与 npm run build。
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const { STARTER, GRID = '21x13', SIZE = 'usual' } = process.env;
const fromStarter = (file) => import(pathToFileURL(join(STARTER, file)).href);
const { FLOORS, LARGEST_REACH, measureFigure } = await fromStarter('tests/look-measures.mjs');
const { openStepped, watch } = await fromStarter('tests/page.mjs');
const { builtFileUrl, startRound } = await fromStarter('tests/play.mjs');
const { chromium } = createRequire(join(STARTER, 'package.json'))('playwright');

const ALPHAS = [1, 0.7];
const STRAY_LIGHTS = [0, 0.05, 0.1];
const [columnCount, rowCount] = GRID.split('x').map(Number);
const COLUMNS = Array.from({ length: columnCount }, (unused, index) => Math.round(18 + (index * 1244) / (columnCount - 1)));
const ROWS = Array.from({ length: rowCount }, (unused, index) => Math.round(18 + (index * 684) / (rowCount - 1)));
const beside = (distance) => (x, y) => [x < 640 ? x + distance : x - distance, y];
const OTHERS = { 'on its own side': (x, y, index) => (index === 0 ? [1000, 520] : [280, 520]), 'at 90': beside(90), 'at 200': beside(200) };

function installReader(reach) {
  const play = window.game.scene.getScene('play');
  const camera = play.cameras.main;
  const context = new OffscreenCanvas(1280, 720).getContext('2d', { willReadFrequently: true });
  play.scene.pause();
  for (const object of play.children.list) {
    const isObject = object.type === 'Text' || play.motes.contains(object) || play.shades.contains(object) || play.playerSprites.includes(object) || play.refusalMarks.includes(object);
    if (isObject) camera.ignore(object);
  }
  const kinds = [['player', 'player-cooling'], ['player-two', 'player-two-cooling']];
  let secondsLeft = 1e6;
  window.readPoses = ({ index, x, y, other, alphas }) => {
    const players = [0, 1].map((player) => (player === index ? { x, y, isIn: true } : { x: other[0], y: other[1], isIn: true }));
    // 同一个位置更新两次，所以“上一帧的位置”就是这个位置。秒数每次减少很多，所以灯不会停在上一个位置的状态
    for (let update = 0; update < 2; update += 1) {
      secondsLeft -= 5;
      play.updateGround({ phase: 'playing', players, things: [], secondsLeft, reducedMotion: true });
    }
    const sprite = play.playerSprites[index].setPosition(x, y);
    const bounds = sprite.setTexture(kinds[index][0]).getBounds();
    const left = Math.max(0, Math.floor(bounds.left) - reach);
    const top = Math.max(0, Math.floor(bounds.top) - reach);
    const width = Math.min(1280, Math.ceil(bounds.right) + reach) - left;
    const height = Math.min(720, Math.ceil(bounds.bottom) + reach) - top;
    const box = { x: bounds.left - left, y: bounds.top - top, width: bounds.width, height: bounds.height };
    const read = () => {
      window.game.step(window.game.loop.time, 0);
      context.drawImage(window.game.canvas, 0, 0);
      return { width, height, data: new Uint8Array(context.getImageData(left, top, width, height).data.buffer) };
    };
    const ground = read();
    sprite.cameraFilter &= ~camera.id;
    const poses = kinds[index].flatMap((texture) =>
      alphas.map((alpha) => {
        sprite.setTexture(texture).setAlpha(alpha);
        return { texture, alpha, shown: read(), box };
      }),
    );
    camera.ignore(sprite);
    return { ground, poses };
  };
}

const browser = await chromium.launch();
for (const look of process.argv.slice(2)) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
  await watch(page, look);
  const stepper = await openStepped(page, builtFileUrl('dist', { look, lang: 'en', seed: 1, size: SIZE }));
  await startRound(page, stepper);
  await stepper.step(6);
  await page.evaluate(installReader, LARGEST_REACH);
  // readings 的 key 是 “玩家、alpha、光”，每一项是全部位置的读数
  const readings = new Map();
  for (const index of [0, 1]) {
    for (const [otherName, place] of Object.entries(OTHERS)) {
      for (const x of COLUMNS) {
        for (const y of ROWS) {
          const { ground, poses } = await page.evaluate((pose) => window.readPoses(pose), { index, x, y, other: place(x, y, index), alphas: ALPHAS });
          for (const { texture, alpha, shown, box } of poses) {
            for (const strayLight of STRAY_LIGHTS) {
              const key = `player ${index + 1}, alpha ${alpha}, stray light ${strayLight}`;
              if (!readings.has(key)) readings.set(key, []);
              readings.get(key).push({ x, y, otherName, texture, contrast: measureFigure(shown, ground, box, strayLight) });
            }
          }
        }
      }
    }
  }
  for (const [key, values] of readings) {
    const sorted = values.toSorted((first, second) => first.contrast - second.contrast);
    const below = sorted.filter(({ contrast }) => contrast < FLOORS.figureContrast);
    const name = ({ x, y, otherName, texture, contrast }) => `${contrast.toFixed(2)} at ${x},${y} (${texture}, the other ${otherName})`;
    console.log(`${look} ${SIZE}, ${key}: lowest ${name(sorted[0])}, ${below.length} of ${values.length} below ${FLOORS.figureContrast}`);
    for (const reading of below.slice(1, 8)) console.log(`    ${name(reading)}`);
  }
  await page.close();
}
await browser.close();
