// 量出 scene.js 在软件绘制里每一帧的毫秒数。用法：node measure.mjs <结果文件>
import { writeFileSync } from 'node:fs';
import { loadavg } from 'node:os';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('/opt/node-tools/node_modules/playwright');
const WARM_UP_FRAMES = 10;
const MEASURED_FRAMES = 40;
const ROUNDS = 3;
const FULL = { triangles: 20000, shadow: true, antialias: true, isLit: true, width: 1280, height: 720 };
const SCENES = {
  '2,000 triangles': { ...FULL, triangles: 2000 },
  '20,000 triangles': FULL,
  '200,000 triangles': { ...FULL, triangles: 200000 },
  'no antialiasing': { ...FULL, antialias: false },
  'no shadow map': { ...FULL, shadow: false },
  'no shadow map, no antialiasing': { ...FULL, shadow: false, antialias: false },
  'one flat colour, no shadow map, no antialiasing': { ...FULL, shadow: false, antialias: false, isLit: false },
  '640 by 360': { ...FULL, width: 640, height: 360 },
};

const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
page.on('pageerror', (error) => {
  throw error;
});
await page.goto(new URL('dist/index.html', import.meta.url).href);
await page.waitForFunction(() => window.buildScene);
const rendererName = await page.evaluate(() => {
  const gl = document.createElement('canvas').getContext('webgl2');
  return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL);
});

const medians = Object.fromEntries(Object.keys(SCENES).map((name) => [name, []]));
const trianglesDrawn = {};
const loads = [];
for (let round = 0; round < ROUNDS; round += 1) {
  for (const [name, options] of Object.entries(SCENES)) {
    loads.push(loadavg()[0]);
    const reading = await page.evaluate(
      ([sceneOptions, warmUp, measured]) => {
        const scene = window.buildScene(sceneOptions);
        for (let frame = 0; frame < warmUp; frame += 1) scene.drawOnce();
        const times = Array.from({ length: measured }, () => scene.drawOnce()).sort((one, other) => one - other);
        const triangles = scene.trianglesDrawn();
        scene.dispose();
        return { median: (times[measured / 2 - 1] + times[measured / 2]) / 2, triangles };
      },
      [options, WARM_UP_FRAMES, MEASURED_FRAMES],
    );
    medians[name].push(Number(reading.median.toFixed(1)));
    trianglesDrawn[name] = reading.triangles;
  }
}
await browser.close();

const result = { rendererName, load: [Math.min(...loads), Math.max(...loads)], medians, trianglesDrawn };
writeFileSync(process.argv[2], `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify(result, null, 1));
