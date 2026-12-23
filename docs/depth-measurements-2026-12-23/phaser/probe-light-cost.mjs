// 在 build 出来的 starter 里量：同样的图画有光与没有光时，画一帧要多少毫秒（软件绘制）。
// 用法：node probe-light-cost.mjs <结果文件>
import { writeFileSync } from 'node:fs';
import { loadavg } from 'node:os';
import { chromium } from 'playwright';
import { openStepped, watch } from './tests/page.mjs';
import { builtFileUrl } from './tests/play.mjs';

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
await watch(page, 'probe');
await openStepped(page, builtFileUrl('dist', { lang: 'en', seed: '7' }), 1);

const loadBefore = loadavg()[0];
const medians = await page.evaluate(() => {
  const { game } = window;
  const { width, height } = game.canvas;
  game.scene.stop('title');
  const scene = game.scene.add('probe', { create() {} }, true);
  window.stepGame();

  const makeTexture = (key, textureWidth, textureHeight) => {
    const makeCanvas = (colour) => {
      const canvas = document.createElement('canvas');
      canvas.width = textureWidth;
      canvas.height = textureHeight;
      const context = canvas.getContext('2d');
      context.fillStyle = colour;
      context.fillRect(0, 0, textureWidth, textureHeight);
      return canvas;
    };
    scene.textures.addCanvas(key, makeCanvas('#ffffff')).setDataSource(makeCanvas('rgb(38, 128, 218)'));
  };
  makeTexture('full', width, height);
  makeTexture('figure', 96, 96);
  scene.lights.enable().setAmbientColor(0x202020);
  const light = scene.lights.addLight(240, height / 2, 2000, 0xffffff, 2, 100);

  const { gl } = game.renderer;
  const pixel = new Uint8Array(4);
  const medianOf = (images, isLit) => {
    for (const image of images) image.setLighting(isLit);
    const times = [];
    for (let frame = 0; frame < 70; frame += 1) {
      light.x = 240 + frame * 10;
      const startedAt = performance.now();
      game.step(game.loop.time, 0);
      gl.readPixels(width / 2, height / 2, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      if (frame >= 10) times.push(performance.now() - startedAt);
    }
    times.sort((one, other) => one - other);
    return Number(((times[29] + times[30]) / 2).toFixed(1));
  };

  const nothing = [];
  const result = { nothing: [], fullFlat: [], fullLit: [], figuresFlat: [], figuresLit: [] };
  for (let round = 0; round < 3; round += 1) {
    result.nothing.push(medianOf(nothing, false));
    const full = [scene.add.image(width / 2, height / 2, 'full')];
    result.fullFlat.push(medianOf(full, false));
    result.fullLit.push(medianOf(full, true));
    full[0].destroy();
    const figures = Array.from({ length: 40 }, (_, index) => scene.add.image(100 + (index % 10) * 118, 100 + Math.floor(index / 10) * 150, 'figure'));
    result.figuresFlat.push(medianOf(figures, false));
    result.figuresLit.push(medianOf(figures, true));
    for (const figure of figures) figure.destroy();
  }
  return result;
});
const result = { load: [loadBefore, loadavg()[0]], medians };
writeFileSync(process.argv[2], `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify(result));
await browser.close();
