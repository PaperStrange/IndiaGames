// 量出两件事：叶背上看得见多少浮雕；规则认为相连而沟没有相连的比例。用法：node check.mjs
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { evaluate } from '../../toms-notebook-read/game/src/ink/engine.ts';

const { chromium } = createRequire(import.meta.url)('/opt/node-tools/node_modules/playwright');
const here = import.meta.dirname;
const threeBuild = path.join(here, '../engines-run/node_modules/three/build');
const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, 'http://localhost');
  const file = pathname.startsWith('/three/') ? path.join(threeBuild, path.basename(pathname)) : path.join(here, pathname === '/' ? 'index.html' : path.basename(pathname));
  response.writeHead(200, { 'Content-Type': file.endsWith('.html') ? 'text/html' : 'text/javascript' });
  response.end(await readFile(file));
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(`http://127.0.0.1:${server.address().port}/?width=630&height=390`);
await page.waitForFunction(() => window.isReady);
const curve = Array.from({ length: 240 }, (_, index) => ({ x: 80 + (index / 239) * 670, y: 260 + 160 * Math.sin((index / 239) * Math.PI), pressure: 0.5 }));
for (const curl of [420, 340, 280, 220]) {
  const changed = await page.evaluate(([points, at]) => {
    const gl = document.querySelector('canvas').getContext('webgl2');
    const read = () => {
      window.readColours();
      const pixels = new Uint8Array(630 * 390 * 4);
      gl.readPixels(0, 0, 630, 390, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
      return pixels;
    };
    window.pose({ tilt: 22, curl: at, front: 0 });
    window.clearPage();
    const bare = read();
    window.layMarks([{ tool: 'draw', points }]);
    const inked = read();
    let relief = 0;
    let printed = 0;
    for (let index = 0; index < bare.length; index += 4) {
      if (Math.abs(bare[index] - inked[index]) < 12) continue;
      if (Math.abs(inked[index] - inked[index + 1]) < 6) relief += 1;
      else printed += 1;
    }
    return { curl: at, relief, printed };
  }, [curve, curl]);
  console.log('page 1, line below the blot', JSON.stringify(changed));
}
await browser.close();
server.close();

// 两段线首尾相对，端点相距 gap；半径 7 的沟在 gap 大于 14 时断开，规则按格子判断
for (let gap = 14; gap <= 40; gap += 2) {
  let joined = 0;
  const total = 2000;
  for (let index = 0; index < total; index += 1) {
    const x = 200 + ((index * 7.3) % 40);
    const y = 60 + ((index * 3.7) % 40);
    const marks = [
      { tool: 'draw', points: [{ x: 80, y: 260 }, { x: 80, y }, { x, y }].map((point) => ({ ...point, pressure: 0.5 })) },
      { tool: 'draw', points: [{ x: x + gap, y }, { x: 750, y }, { x: 750, y: 260 }].map((point) => ({ ...point, pressure: 0.5 })) },
    ];
    joined += evaluate(0, marks).ok ? 1 : 0;
  }
  console.log(`gap ${gap}: the rule joins ${Math.round((joined / total) * 100)}%`);
}
