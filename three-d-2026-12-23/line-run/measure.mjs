// 量出 line.js 的画面：每帧毫秒数、颜色、平视时与墨的重合、斜视时被挡住的纸。用法：node measure.mjs
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { loadavg } from 'node:os';
import { join, normalize } from 'node:path';

const { chromium } = createRequire(import.meta.url)('/opt/node-tools/node_modules/playwright');
const PORT = 8437;
const FRAMES = 40;
const root = import.meta.dirname;
const threeBuild = join(root, '../engines-run/node_modules/three/build');
const TYPES = { html: 'text/html', js: 'text/javascript' };
const server = createServer(async (request, response) => {
  const name = normalize(new URL(request.url, 'http://x').pathname).slice(1) || 'index.html';
  const body = await readFile(name.startsWith('three.') ? join(threeBuild, name) : join(root, name));
  response.writeHead(200, { 'content-type': TYPES[name.split('.').at(-1)] }).end(body);
}).listen(PORT, '127.0.0.1');

const CASES = {
  'desktop page 630x390 at ratio 1, 16 layers': { layers: 16 },
  'desktop page 630x390 at ratio 2, 16 layers': { layers: 16, dpr: 2 },
  'desktop page 630x390 at ratio 2, 16 layers, no shade': { layers: 16, dpr: 2, shade: 0 },
  'phone page 354x219 at ratio 2, 16 layers': { width: 354, height: 219, dpr: 2 },
  'garden 904x560 at ratio 1, 24 layers': { width: 904, height: 560, layers: 24 },
};

const browser = await chromium.launch();
const results = [];
for (const [name, options] of Object.entries(CASES)) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.on('pageerror', (error) => {
    throw error;
  });
  page.on('console', (message) => console.log(name, message.type(), message.text()));
  await page.goto(`http://127.0.0.1:${PORT}/?${new URLSearchParams(options)}`);
  await page.waitForFunction(() => window.isReady);
  const values = await page.evaluate((frames) => {
    const tool = window.lineTool;
    const PALETTE = { paper: [231, 229, 222], pink: [255, 79, 163], teal: [0, 135, 143], overprint: [0, 42, 91] };
    const nameOf = (data, at) => Object.keys(PALETTE).find((key) => PALETTE[key].every((value, channel) => Math.abs(value - data[at + channel]) <= 1)) ?? 'other';
    const count = () => {
      const { data } = tool.pixels();
      const totals = {};
      for (let at = 0; at < data.length; at += 4) totals[nameOf(data, at)] = (totals[nameOf(data, at)] ?? 0) + 1;
      return Object.fromEntries(Object.entries(totals).map(([key, value]) => [key, Math.round((value / (data.length / 4)) * 10000) / 100]));
    };
    const median = (list) => Math.round(list.toSorted((first, second) => first - second)[Math.floor(list.length / 2)] * 10) / 10;
    // 一条绕过墨渍、自己交叉一次的线
    const wave = Array.from({ length: 300 }, (_, index) => {
      const share = index / 299;
      return [80 + 670 * share, 260 - 150 * Math.sin(Math.PI * share)];
    });
    const loop = Array.from({ length: 200 }, (_, index) => [260 + 70 * Math.cos(index / 30), 330 + 60 * Math.sin(index / 30)]);
    tool.draw(wave, 0.7);
    tool.draw(loop, 0.7);

    // 平视：画面里的线与 2D canvas 里的墨逐像素比较
    tool.view({ tilt: 0, rise: 0.3 });
    const flat = tool.pixels();
    const alpha = tool.inkAlpha();
    let same = 0;
    let onlyScene = 0;
    let onlyInk = 0;
    for (let y = 0; y < 520; y += 1) {
      for (let x = 0; x < 840; x += 1) {
        const column = Math.floor(((x + 0.5) / 840) * flat.columns);
        const row = flat.rows - 1 - Math.floor(((y + 0.5) / 520) * flat.rows);
        const isScene = nameOf(flat.data, (row * flat.columns + column) * 4) === 'pink';
        const isInk = alpha[(y * 840 + x) * 4 + 3] >= 128;
        if (isScene && isInk) same += 1;
        else if (isScene) onlyScene += 1;
        else if (isInk) onlyInk += 1;
      }
    }
    const flatColours = count();
    tool.view({ tilt: 25, rise: 1 });
    const tiltedDry = count();
    tool.setArrivals(Uint8Array.from({ length: 84 * 52 }, (_, index) => index % 84));
    tool.view({ tilt: 25, rise: 1, clock: 40 });
    const tiltedHalfWet = count();
    tool.erase([[420, 0], [420, 519]]);
    tool.view({ tilt: 0, rise: 1, clock: 40 });
    const erased = count();

    const time = (work) => {
      const list = [];
      for (let frame = 0; frame < frames + 8; frame += 1) {
        const startedAt = performance.now();
        work(frame);
        const gl = document.querySelector('canvas').getContext('webgl2');
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
        if (frame >= 8) list.push(performance.now() - startedAt);
      }
      return median(list);
    };
    const runFrame = time((frame) => tool.view({ tilt: 25, rise: 1, clock: frame }));
    const turnFrame = time((frame) => tool.view({ tilt: 50, turn: frame - 20, rise: 1, clock: 90 }));
    const drawFrame = time((frame) => {
      tool.draw([[100 + frame, 450], [104 + frame, 452]]);
      tool.view({ tilt: 0, rise: 0.3, clock: 0 });
    });
    const idleFrame = time(() => tool.view({ tilt: 0, rise: 0.3, clock: 0 }));
    return { flatMatch: { same, onlyScene, onlyInk }, flatColours, tiltedDry, tiltedHalfWet, erased, runFrameMs: runFrame, turnFrameMs: turnFrame, drawAndUploadMs: drawFrame, flatFrameMs: idleFrame, ...tool.stats() };
  }, FRAMES);
  results.push({ name, load: loadavg()[0], ...values });
  console.log(JSON.stringify(results.at(-1)));
  await page.close();
}
await writeFile(join(root, 'results.json'), `${JSON.stringify(results, null, 2)}\n`);
await browser.close();
server.close();
