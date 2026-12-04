// Browser smoke test: boots the real game, plays it with a simple bot and
// fails on any error. Run: node tests/smoke.mjs [--shots] [--seconds=20]
// This proves "it runs and can be finished", not "it is fun".
import http from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = fileURLToPath(new URL('..', import.meta.url));
const args = process.argv.slice(2);
const shots = args.includes('--shots');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };

const server = http.createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
  try {
    const body = await readFile(join(root, path.endsWith('/') ? path + 'index.html' : path));
    res.writeHead(200, { 'content-type': TYPES[extname(path)] || (path.endsWith('/') ? 'text/html' : 'application/octet-stream') });
    res.end(body);
  } catch {
    res.writeHead(404).end('not found');
  }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}/`;

const failures = [];
const check = (ok, label) => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`);
  if (!ok) failures.push(label);
};

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
const problems = [];
page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
page.on('console', (m) => m.type() === 'error' && problems.push(`console: ${m.text()}`));
page.on('requestfailed', (r) => problems.push(`request failed: ${r.url()}`));
page.on('response', (r) => r.status() >= 400 && problems.push(`${r.status()}: ${r.url()}`));
const shot = async (name) => {
  if (!shots) return;
  await mkdir(join(root, 'tests/out'), { recursive: true });
  await page.screenshot({ path: join(root, `tests/out/${name}.png`) });
};
const jam = (fn, arg) => page.evaluate(([f, a]) => new Function('a', `return (${f})(a)`)(a), [fn.toString(), arg]);

await page.goto(`${base}?seed=7&mute`);
await page.waitForFunction(() => window.__jam && window.__jam.frame() > 5, null, { timeout: 5000 }).catch(() => {});
check(await jam(() => !!window.__jam), 'game exposes window.__jam');
check((await jam(() => window.__jam.scene())) === 'title', 'boots to the title scene');
await shot('1-title');

// A real key press must start the game: this is the path a player takes.
await page.waitForTimeout(350);
await page.keyboard.press('Space');
await page.waitForFunction(() => window.__jam.scene() === 'play', null, { timeout: 3000 }).catch(() => {});
check((await jam(() => window.__jam.scene())) === 'play', 'a key press starts play');

const before = await jam(() => window.__jam.state().player.x);
await page.keyboard.down('ArrowRight');
await page.waitForTimeout(400);
await page.keyboard.up('ArrowRight');
check((await jam(() => window.__jam.state().player.x)) > before + 20, 'holding right moves the player right');

await page.keyboard.press('KeyP');
await page.waitForTimeout(100);
const frozen = await jam(() => window.__jam.state().time);
await page.waitForTimeout(250);
check((await jam(() => window.__jam.paused())) && (await jam(() => window.__jam.state().time)) === frozen, 'P pauses the simulation');
await page.keyboard.press('KeyP');

// Bot: chase the nearest mote and dash when a shade is close. Stepped with
// advance() so the run is deterministic and takes moments, not a full round.
const result = await jam(() => {
  const J = window.__jam;
  const all = ['left', 'right', 'up', 'down'];
  let guard = 0;
  while (J.scene() === 'play' && guard++ < 60 * 120) {
    const s = J.state();
    if (!s.player) break;
    const near = (list) => list.reduce((best, o) => {
      const d = Math.hypot(o.x - s.player.x, o.y - s.player.y);
      return !best || d < best.d ? { ...o, d } : best;
    }, null);
    const mote = near(s.motes);
    const shade = near(s.shades);
    all.forEach((a) => J.release(a));
    const target = shade && shade.d < 60 ? shade : mote;
    if (target) {
      if (target.x > s.player.x + 4) J.press('right');
      if (target.x < s.player.x - 4) J.press('left');
      if (target.y > s.player.y + 4) J.press('down');
      if (target.y < s.player.y - 4) J.press('up');
    }
    J.release('a');
    J.advance(1);
    if (shade && shade.d < 55 && s.player.dashCooldown <= 0) J.press('a');
    J.advance(1);
  }
  all.concat('a').forEach((a) => J.release(a));
  J.advance(30);
  return { scene: J.scene(), state: J.state(), sounds: J.sounds(), frame: J.frame() };
});
check(result.scene === 'over', `a full round reaches the end screen (scene: ${result.scene})`);
check(result.state.score > 0, `the bot scored (${result.state.score})`);
check(result.sounds.includes('pickup') && result.sounds.includes('dash'), 'sounds were requested for pickup and dash');
await shot('3-over');

await page.waitForTimeout(800);
await page.keyboard.press('Space');
await page.waitForFunction(() => window.__jam.scene() === 'play', null, { timeout: 3000 }).catch(() => {});
check((await jam(() => window.__jam.scene())) === 'play', 'the end screen restarts into play');
await page.waitForTimeout(1500);
await shot('2-play');

// Touch-sized portrait window must still show the whole canvas.
await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(200);
const box = await page.locator('canvas').boundingBox();
check(box.width <= 390 && box.height <= 844 && box.width > 300, `canvas fits a phone viewport (${Math.round(box.width)}x${Math.round(box.height)})`);

// Touch: the first finger steers and must not fire the action; a second finger
// or a quick tap does. Real touch events through the browser, not the test hook.
const tctx = await browser.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
const tpage = await tctx.newPage();
tpage.on('pageerror', (e) => problems.push(`pageerror (touch): ${e.message}`));
tpage.on('console', (m) => m.type() === 'error' && problems.push(`console (touch): ${m.text()}`));
await tpage.goto(`${base}?seed=7&mute`);
await tpage.waitForFunction(() => window.__jam && window.__jam.frame() > 5, null, { timeout: 5000 }).catch(() => {});
const cdp = await tctx.newCDPSession(tpage);
const fingers = (type, points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points });
const tstate = () => tpage.evaluate(() => window.__jam.state());
await tpage.waitForTimeout(350);
await fingers('touchStart', [{ x: 420, y: 200, id: 1 }]);
await fingers('touchEnd', []);
await tpage.waitForFunction(() => window.__jam.scene() === 'play', null, { timeout: 3000 }).catch(() => {});
check((await tpage.evaluate(() => window.__jam.scene())) === 'play', 'a tap starts play');
await tpage.waitForTimeout(300);
const t0 = await tstate();
await fingers('touchStart', [{ x: 300, y: 200, id: 1 }]);
await fingers('touchMove', [{ x: 390, y: 200, id: 1 }]);
await tpage.waitForTimeout(500);
const t1 = await tstate();
check(t1.player.x > t0.player.x + 20 && t1.dashes === t0.dashes, `a touch drag steers without firing the action (dashes ${t0.dashes} -> ${t1.dashes})`);
await fingers('touchStart', [{ x: 390, y: 200, id: 1 }, { x: 700, y: 300, id: 2 }]);
await tpage.waitForTimeout(150);
const t2 = await tstate();
check(t2.dashes === t1.dashes + 1, 'a second finger fires the action while steering');
await fingers('touchEnd', []);
await tpage.waitForTimeout(900);
await fingers('touchStart', [{ x: 420, y: 200, id: 1 }]);
await fingers('touchEnd', []);
await tpage.waitForTimeout(150);
const t3 = await tstate();
check(t3.dashes === t2.dashes + 1, 'a quick tap fires the action');
check((await tpage.evaluate(() => window.__jam.errors.length)) === 0, 'no errors in the touch session');
await tctx.close();

check((await jam(() => window.__jam.errors.length)) === 0 && problems.length === 0, `no errors (${problems.join('; ') || 'none'})`);

await browser.close();
server.close();
console.log(failures.length ? `\n${failures.length} check(s) failed` : '\nsmoke test passed');
process.exit(failures.length ? 1 : 0);
