// House lights：玩家站在音量那一行的底板上面时的对比度，用 starter 自己的 measureFigure，光取 0、0.05 与 0.1。
// 底板用同一种 grey 放大，所以图形与它四周的一圈都在底板上。用法：STARTER=<templates/game-starter 的绝对路径> node over-volume.mjs
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const { STARTER } = process.env;
const fromStarter = (file) => import(pathToFileURL(join(STARTER, file)).href);
const { LARGEST_REACH, measureFigure } = await fromStarter('tests/look-measures.mjs');
const { openStepped, watch } = await fromStarter('tests/page.mjs');
const { builtFileUrl, startRound } = await fromStarter('tests/play.mjs');
const { chromium } = createRequire(join(STARTER, 'package.json'))('playwright');

function readOverPlate({ index, texture, alpha, reach }) {
  const play = window.game.scene.getScene('play');
  const camera = play.cameras.main;
  play.scene.pause();
  const sprite = play.playerSprites[index];
  window.plate ??= play.add.rectangle(640, 360, 400, 300, 0x424b72).setDepth(100);
  for (const object of play.children.list) if (object !== window.plate) camera.ignore(object);
  sprite.setPosition(640, 360).setTexture(texture).setAlpha(alpha).setDepth(101);
  const bounds = sprite.getBounds();
  const left = Math.floor(bounds.left) - reach;
  const top = Math.floor(bounds.top) - reach;
  const width = Math.ceil(bounds.right) + reach - left;
  const height = Math.ceil(bounds.bottom) + reach - top;
  const context = new OffscreenCanvas(1280, 720).getContext('2d', { willReadFrequently: true });
  const read = () => {
    window.game.step(window.game.loop.time, 0);
    context.drawImage(window.game.canvas, 0, 0);
    return { width, height, data: new Uint8Array(context.getImageData(left, top, width, height).data.buffer) };
  };
  const ground = read();
  sprite.cameraFilter &= ~camera.id;
  const shown = read();
  return { shown, ground, box: { x: bounds.left - left, y: bounds.top - top, width: bounds.width, height: bounds.height } };
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
await watch(page, 'house-lights');
const stepper = await openStepped(page, builtFileUrl('dist', { look: 'house-lights', lang: 'en', seed: 1 }));
await startRound(page, stepper);
await stepper.step(6);
for (const [index, textures] of [['player', 'player-cooling'], ['player-two', 'player-two-cooling']].entries()) {
  for (const texture of textures) {
    for (const alpha of [1, 0.7]) {
      const { shown, ground, box } = await page.evaluate(readOverPlate, { index, texture, alpha, reach: LARGEST_REACH });
      console.log(texture.padEnd(20), `alpha ${alpha}`, [0, 0.05, 0.1].map((light) => measureFigure(shown, ground, box, light).toFixed(2)).join('  '));
    }
  }
}
await browser.close();
