// 在 build 出来的 starter 里只用 Phaser 量四种 depth：normal map 上的光、不同速度的图层、固定角度的方块、几何做的暗边。
// 用法：node probe-depth.mjs <结果文件>
import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { openStepped, watch } from './tests/page.mjs';
import { builtFileUrl } from './tests/play.mjs';

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
await watch(page, 'probe');
await openStepped(page, builtFileUrl('dist', { lang: 'en', seed: '7' }), 1);

const result = await page.evaluate(() => {
  const { game } = window;
  const { width, height } = game.canvas;
  game.scene.stop('title');
  const scene = game.scene.add('probe', { create() {} }, true);
  window.stepGame();
  const middleY = height / 2;

  const makeCanvas = (size, draw) => {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    draw(canvas.getContext('2d'));
    return canvas;
  };
  const drawAndRead = () => {
    const { gl } = game.renderer;
    game.step(game.loop.time, 0);
    const data = new Uint8Array(width * height * 4);
    gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, data);
    // WebGL 从最下面的一行开始数
    return (x, y) => [...data.subarray(((height - 1 - y) * width + x) * 4, ((height - 1 - y) * width + x) * 4 + 3)];
  };
  const countColours = (read, left, top, right, bottom) => {
    const counts = {};
    for (let y = top; y < bottom; y += 1) for (let x = left; x < right; x += 1) counts[read(x, y)] = (counts[read(x, y)] ?? 0) + 1;
    return counts;
  };
  const clear = () => scene.children.removeAll(true);
  const answer = { view: [width, height], renderer: game.renderer.gl.constructor.name, maxTextureUnits: game.renderer.renderNodes.maxParallelTextureUnits };

  // 1. 白色方块，左半边朝左，右半边朝右；normal map 由代码画出
  const slope = Math.SQRT1_2;
  const toByte = (value) => Math.round((value * 0.5 + 0.5) * 255);
  const white = makeCanvas(200, (context) => {
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, 200, 200);
  });
  const normals = makeCanvas(200, (context) => {
    context.fillStyle = `rgb(${toByte(-slope)}, 128, ${toByte(slope)})`;
    context.fillRect(0, 0, 100, 200);
    context.fillStyle = `rgb(${toByte(slope)}, 128, ${toByte(slope)})`;
    context.fillRect(100, 0, 100, 200);
  });
  const texture = scene.textures.addCanvas('relief', white);
  texture.setDataSource(normals);
  scene.add.image(width / 2, middleY, 'relief').setLighting(true);
  scene.lights.enable().setAmbientColor(0x202020);
  const light = scene.lights.addLight(0, middleY, 2000, 0xffffff, 2, 100);
  answer.light = [width / 2 - 400, width / 2 + 400].map((x) => {
    light.x = x;
    const read = drawAndRead();
    return { lightX: x, left: read(width / 2 - 50, middleY), right: read(width / 2 + 50, middleY) };
  });
  clear();

  // 2. 三个图层，速度由一个距离得出：scrollFactor = 1 / distance
  const distances = [1, 2, 4];
  distances.forEach((distance, index) => scene.add.rectangle(width / 2, 100 + index * 150, 40, 40, 0xffffff).setScrollFactor(1 / distance, 1));
  const leftEdges = () => {
    const read = drawAndRead();
    return distances.map((distance, index) => {
      for (let x = 0; x < width; x += 1) if (read(x, 100 + index * 150)[0] === 255 && read(x, 100 + index * 150)[2] === 255) return x;
      throw new Error(`layer ${distance} is outside the picture`);
    });
  };
  const before = leftEdges();
  const camera = scene.cameras.main;
  const start = camera.scrollX;
  // scrollFactor 小于 1 的图层在 scrollX 改变时移动得少
  camera.scrollX = start + 100;
  answer.layers = leftEdges().map((edge, index) => ({ distance: distances[index], moved: before[index] - edge }));
  camera.scrollX = start;
  clear();

  // 3. 固定角度的方块：三个面，三种颜色
  scene.add.isobox(width / 2, middleY, 200, 120, 0xeeeeee, 0x999999, 0x444444);
  answer.box = countColours(drawAndRead(), width / 2 - 150, middleY - 200, width / 2 + 150, middleY + 200);
  clear();

  // 4a. 放大的暗色副本垫在图画后面。图画是一个没有 antialias 的方形
  const picture = makeCanvas(100, (context) => {
    context.fillStyle = '#ff8000';
    context.fillRect(0, 0, 100, 100);
  });
  scene.textures.addCanvas('picture', picture);
  scene.add.image(width / 2, middleY, 'picture').setDisplaySize(112, 112).setTint(0x101010).setTintMode(1);
  scene.add.image(width / 2, middleY, 'picture');
  answer.darkCopy = countColours(drawAndRead(), width / 2 - 100, middleY - 100, width / 2 + 100, middleY + 100);
  clear();

  // 4b. 一条线的侧面：线向下移动 12 个像素的暗色四边形，线在它的上面
  const ends = [width / 2 - 150, width / 2 + 150];
  const graphics = scene.add.graphics();
  graphics.fillStyle(0x101010).fillRect(ends[0], middleY, 300, 32);
  graphics.fillStyle(0xff8000).fillRect(ends[0], middleY, 300, 20);
  answer.sideWall = countColours(drawAndRead(), ends[0] - 50, middleY - 50, ends[1] + 50, middleY + 80);
  return answer;
});

writeFileSync(process.argv[2], `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify(result, null, 1));
await browser.close();
