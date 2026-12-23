// 样张对照判断书第 3 节的表逐行检查（线边的宽度在 rim-check.mjs，光在 light-check.mjs）。
// 用法：NOTEBOOK_ENGINE=<游戏的 game/src/ink/engine.ts 的完整路径> node sample-check.mjs [部分的名称 ...]；不给名称时全部运行
import { launch, serve } from './serve.mjs';
import { openSample } from './open.mjs';

const { evaluate, point } = await import(process.env.NOTEBOOK_ENGINE);

const [WATER, MOTH] = [0, 2];
const mark = (tool, ...places) => ({ tool, points: places.map(([x, y]) => point(x, y)) });
const draw = (...places) => mark('draw', ...places);
const erase = (...places) => mark('erase', ...places);
const along = (count, place) => Array.from({ length: count }, (_, index) => place(index / (count - 1)));
const ROUND = [[80, 260], [300, 120], [540, 120], [750, 260]];
const DRAWINGS = [
  [WATER, 'over the blot', [draw(...ROUND)]],
  [WATER, 'under the blot', [draw([80, 260], [300, 420], [540, 420], [750, 260])]],
  [WATER, 'through the blot', [draw([80, 260], [750, 260])]],
  [WATER, 'nothing', []],
  [WATER, 'stops half way', [draw([80, 260], [300, 120], [540, 120])]],
  [WATER, 'gap erased', [draw(...ROUND), erase([420, 90], [420, 150])]],
  [WATER, 'gap repaired', [draw(...ROUND), erase([420, 90], [420, 150]), draw([360, 120], [480, 120])]],
  [WATER, 'crossing', [draw([80, 260], [420, 60], [750, 260]), draw([80, 130], [700, 130])]],
  [WATER, 'loop', [draw(...along(200, (s) => [80 + 670 * s + 60 * Math.sin(s * 4 * Math.PI), 260 - 170 * Math.sin(Math.PI * s)]))]],
  [WATER, 'blot and a way round', [draw(...ROUND), draw([200, 184], [420, 260])]],
  [WATER, 'starts beside the drop', [draw([140, 200], [300, 120], [540, 120], [750, 260])]],
  [WATER, 'two lines that touch', [draw([80, 260], [300, 120], [430, 110]), draw([440, 118], [540, 120], [750, 260])]],
  [MOTH, 'nothing', []],
  [MOTH, 'both walls open', [erase([300, 230]), erase([550, 230])]],
  [MOTH, 'one wall open', [erase([300, 230])]],
  [MOTH, 'gaps at different heights', [erase([300, 80]), erase([550, 440])]],
  [MOTH, 'gap closed again', [erase([300, 230]), erase([550, 230]), draw([550, 180], [550, 280])]],
  [MOTH, 'seed bank open', [erase([300, 230]), erase([550, 230]), erase([720, 350], [720, 470])]],
  [MOTH, 'a new wall', [erase([300, 230]), erase([550, 230]), draw([420, 0], [420, 519])]],
  [MOTH, 'a new wall with a gap', [erase([300, 230]), erase([550, 230]), draw([420, 0], [420, 180]), draw([420, 260], [420, 519])]],
];
const failures = [];
const lines = [];
const need = (passes, name, value) => {
  lines.push(`${passes ? 'pass' : 'FAIL'}  ${name}: ${value}`);
  if (!passes) failures.push(name);
};
const site = await serve(import.meta.dirname);
const browser = await launch();
const settled = (page) => page.waitForFunction(() => window.sample.tweens.size === 0);
const furrow = async (page) => {
  await page.click('#showFurrow');
  await settled(page);
};
const goTo = (page, folio) =>
  page.evaluate((wanted) => {
    if (window.sample.state.page !== wanted) document.getElementById('turn').click();
  }, folio);
async function placeOnPage(page) {
  const box = await page.locator('#stage').boundingBox();
  return (x, y) => [box.x + (x * box.width) / 840, box.y + (y * box.height) / 520];
}
async function mouseStroke(page, places, steps = 1) {
  const at = await placeOnPage(page);
  await page.mouse.move(...at(...places[0]));
  await page.mouse.down();
  for (const place of places.slice(1)) await page.mouse.move(...at(...place), { steps });
  await page.mouse.up();
}
async function touchStroke(page, places) {
  const client = await page.context().newCDPSession(page);
  const send = (type, touchPoints) => client.send('Input.dispatchTouchEvent', { type, touchPoints });
  await send('touchStart', [{ x: places[0][0], y: places[0][1] }]);
  for (const [x, y] of places.slice(1)) await send('touchMove', [{ x, y }]);
  return () => send('touchEnd', []);
}

const parts = {
  async rule() {
    const page = await openSample(browser, site);
    const wrong = [];
    for (const [folio, name, marks] of DRAWINGS) {
      const wanted = evaluate(folio, marks);
      const given = await page.evaluate(([where, drawn]) => window.sample.evaluate(where, drawn), [folio, marks]);
      if (given.ok !== wanted.ok || given.reason !== wanted.reason || given.path.join() !== wanted.path.join()) wrong.push(name);
    }
    need(wrong.length === 0, 'rule, 20 stored drawings', wrong.join(', ') || 'verdict, reason and path equal');
  },
  async joins() {
    const page = await openSample(browser, site);
    await furrow(page);
    const cases = [];
    for (const slant of [0, 0.35, 1])
      for (const shift of [0, 5]) {
        const [ux, uy] = [1 / Math.hypot(1, slant), slant / Math.hypot(1, slant)];
        const move = (x, y, forward, aside) => [x + ux * forward - uy * aside, y + uy * forward + ux * aside];
        const [x, y] = [420 + shift, 260 + shift];
        for (let apart = 14; apart <= 40; apart += 2) {
          const [first, second] = [-apart / 2, apart / 2];
          cases.push({ name: `two strokes ${apart} apart, slant ${slant}, shift ${shift}`, marks: [draw(move(x, y, -120, first), move(x, y, 120, first)), draw(move(x, y, -120, second), move(x, y, 120, second))], ends: [move(x, y, -60, first), move(x, y, -60, second)] });
        }
        for (let gap = 4; gap <= 30; gap += 2) {
          const half = gap / 2 + 13;
          cases.push({ name: `gap of ${gap}, slant ${slant}, shift ${shift}`, marks: [draw(move(x, y, -140, 0), move(x, y, 140, 0)), erase(move(x, y, 0, -30), move(x, y, 0, 30)), draw(move(x, y, -140, 0), move(x, y, -half, 0)), draw(move(x, y, half, 0), move(x, y, 140, 0))], ends: [move(x, y, -100, 0), move(x, y, 100, 0)] });
        }
      }
    const differs = await page.evaluate((given) => {
      const { raster, labelCells, besides, WATER: water } = window.sample;
      return given.flatMap(({ name, marks, ends }) => {
        window.clearPage();
        window.layMarks(marks);
        window.pose({ tilt: 0, curl: 520, front: 0 });
        const labels = labelCells(raster(water, marks), besides);
        const [from, to] = ends.map(([x, y]) => ({ x, y }));
        const cell = ({ x, y }) => Math.floor(y / 10) * 84 + Math.floor(x / 10);
        const isJoined = labels[cell(from)] === labels[cell(to)];
        const isDrawnJoined = window.grooveJoins(from, to);
        return isJoined === isDrawnJoined ? [] : [`${name}: cells ${isJoined}, groove ${isDrawnJoined}`];
      });
    }, cases);
    need(differs.length === 0, `picture against rule, ${cases.length} pairs`, differs.slice(0, 6).join('; ') || 'joined or open in both alike');
  },
  async water() {
    const page = await openSample(browser, site);
    await furrow(page);
    for (const [folio, name, marks] of DRAWINGS.filter(([where, , drawn]) => where === WATER && drawn.length)) {
      const seen = await page.evaluate((drawn) => {
        const { sample } = window;
        window.clearPage();
        window.layMarks(drawn);
        const result = window.test();
        window.pose({ tilt: 0, curl: 520, front: 1, growth: 0 });
        const picture = window.readPicture();
        const last = result.path.length ? result.steps[result.path.at(-1)] : -1;
        const isWet = (cell) => result.steps[cell] >= 0 && result.steps[cell] <= last;
        let beyond = 0;
        // 格子边缘 1 个单位以内不读：屏幕像素在那里会跨过两格
        for (let y = 1.5; y < 520; y += 1)
          for (let x = 1.5; x < 840; x += 1) {
            if ([x % 10, y % 10].some((inside) => inside < 1 || inside > 9)) continue;
            const cell = Math.floor(y / 10) * 84 + Math.floor(x / 10);
            if (result.ok && x > 710 && y > 190 && y < 280) continue;
            if (window.nameOf(picture.at(x, y)) !== 'overprint') continue;
            if (!isWet(cell) && (result.steps[cell] >= 0 || !sample.aroundEight(cell).some(isWet))) beyond += 1;
          }
        const trail = sample.trailOf(result.path);
        const end = trail.at(-1);
        const places = trail.slice(1).flatMap((to, index) => [0, 0.25, 0.5, 0.75].map((part) => ({ x: trail[index].x + (to.x - trail[index].x) * part, y: trail[index].y + (to.y - trail[index].y) * part }))).filter(({ x, y }) => result.ok || Math.hypot(x - end.x, y - end.y) > 13);
        const share = (names) => places.filter(names).length / Math.max(1, places.length);
        // 规则的路线贴着格子走，沟比墨线窄：取离路线最近的沟，看它是不是水的颜色
        const ring = [0, 2, 4, 6, 8, 10, 12].flatMap((reach) => Array.from({ length: reach ? 16 : 1 }, (_, index) => [reach * Math.cos((index * Math.PI) / 8), reach * Math.sin((index * Math.PI) / 8)]));
        const deep = share(({ x, y }) => ring.map(([dx, dy]) => window.nameOf(picture.at(x + dx, y + dy))).find((name) => name === 'overprint' || name === 'pink') === 'overprint');
        document.getElementById('showPrint').click();
        window.pose({ front: 1, growth: 0 });
        return new Promise((resolve) => {
          sample.requestDraw();
          requestAnimationFrame(() => requestAnimationFrame(() => {
            const canvas = document.getElementById('flat');
            const { data } = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
            const isWater = ({ x, y }) => {
              const place = (Math.floor((y / 520) * canvas.height) * canvas.width + Math.floor((x / 840) * canvas.width)) * 4;
              return data[place] <= 40 && data[place + 2] >= 80;
            };
            resolve({ beyond, deep, print: share(isWater), count: places.length });
            document.getElementById('showFurrow').click();
          }));
        });
      }, marks);
      if (seen.count === 0) continue;
      need(seen.beyond === 0 && seen.deep >= 0.95 && seen.print >= 0.95, `water, ${name}`, `Furrow ${(seen.deep * 100).toFixed(1)}%, Print ${(seen.print * 100).toFixed(1)}% of ${seen.count} places; ${seen.beyond} overprint pixels beyond`);
    }
  },
  async colour() {
    const page = await openSample(browser, site);
    await furrow(page);
    for (const [folio, name, marks] of [DRAWINGS[0], DRAWINGS[5], DRAWINGS[13], DRAWINGS[14]]) {
      await goTo(page, folio);
      await settled(page);
      for (const pose of [{ tilt: 0, curl: 520 }, { tilt: 22, curl: 486 }, { tilt: 10, curl: 200 }]) {
        const counts = await page.evaluate(([drawn, given]) => {
          window.clearPage();
          window.layMarks(drawn);
          window.test();
          window.pose({ front: 1, growth: 1, flight: 1, ...given });
          return window.countColours();
        }, [marks, pose]);
        need(counts.other === 0 && counts.ink > 0 && counts.teal > 0 && counts.pink > 0, `colour, ${name}, tilt ${pose.tilt}, curl ${pose.curl}`, JSON.stringify(counts));
      }
    }
  },
  async pen() {
    const page = await openSample(browser, site, { ratio: 2 });
    await furrow(page);
    let worst = 0;
    for (const tipped of [false, true])
      for (const [x, y] of [[63.3, 61.7], [771.4, 70.2], [421.9, 262.6], [70.1, 451.3], [768.8, 449.9]]) {
        await page.evaluate(() => window.clearPage());
        if (tipped) await page.locator('#tip').fill('25');
        await mouseStroke(page, [[x, y]]);
        await settled(page);
        worst = Math.max(worst, await page.evaluate(([wantedX, wantedY]) => {
          const picture = window.readPicture();
          const found = [];
          for (let dy = -20; dy <= 20; dy += 0.25) for (let dx = -20; dx <= 20; dx += 0.25) if (window.nameOf(picture.at(wantedX + dx, wantedY + dy)) === 'pink') found.push([dx, dy]);
          if (!found.length) throw new Error('the pen left no groove');
          const box = document.getElementById('stage').getBoundingClientRect();
          const mean = (axis) => found.reduce((sum, place) => sum + place[axis], 0) / found.length;
          return Math.hypot((mean(0) * box.width) / 840, (mean(1) * box.height) / 520);
        }, [x, y]));
      }
    need(worst <= 1, 'pen, five places, flat and after touching the tipped pad', `at most ${worst.toFixed(2)} CSS px from the middle of the groove`);
  },
  async leaf() {
    const page = await openSample(browser, site, { ratio: 1, hasTouch: true });
    await furrow(page);
    const changed = await page.evaluate((marks) => {
      const back = (drawn) => {
        window.clearPage();
        window.layMarks(drawn);
        window.pose({ tilt: 0, curl: 200, front: 0 });
        return window.readPicture().pixels;
      };
      const [bare, lined] = [back([]), back(marks)];
      window.clearPage();
      window.pose({ tilt: 0, curl: 520 });
      let count = 0;
      for (let index = 0; index < bare.length; index += 4) if (Math.abs(bare[index] - lined[index]) > 5) count += 1;
      return count;
    }, [draw([200, 400], [640, 400])]);
    need(changed > 500, 'leaf, the line shows on the back', `${changed} pixels change`);
    const curl = () => page.evaluate(() => window.sample.moving.curl);
    const folio = () => page.evaluate(() => window.sample.state.page);
    const box = await page.locator('#pull').boundingBox();
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
    const steps = (from, to) => Array.from({ length: 9 }, (_, index) => [x, from + ((to - from) * index) / 8]);
    const hands = {
      mouse: { async start() { await page.mouse.move(x, y); await page.mouse.down(); }, move: (to) => page.mouse.move(x, to, { steps: 6 }), end: () => page.mouse.up() },
    };
    const client = await page.context().newCDPSession(page);
    const touch = (type, touchPoints) => client.send('Input.dispatchTouchEvent', { type, touchPoints });
    hands.touch = { start: () => touch('touchStart', [{ x, y }]), async move(to) { for (const [, place] of steps(y, to)) await touch('touchMove', [{ x, y: place }]); }, end: () => touch('touchEnd', []) };
    for (const [name, hand] of Object.entries(hands)) {
      await hand.start();
      await hand.move(y - 180);
      await page.waitForTimeout(100);
      const held = await curl();
      await page.waitForTimeout(150);
      const still = await curl();
      await hand.move(y);
      // 浏览器把触摸移动合并到下一帧才交给页面
      await page.waitForTimeout(100);
      const back = await curl();
      await hand.end();
      await settled(page);
      const stayed = await folio();
      await hand.start();
      await hand.move(y - 430);
      await hand.end();
      await settled(page);
      const turned = await folio();
      need(held < 480 && held === still && back > 515 && stayed !== turned, `leaf by ${name}`, `held at ${held.toFixed(0)}, pushed back to ${back.toFixed(0)}, page ${stayed} then ${turned}`);
    }
    const before = await folio();
    await page.focus('#pull');
    for (let press = 0; press < 4; press += 1) await page.keyboard.press('ArrowUp');
    const held = await curl();
    for (let press = 0; press < 4; press += 1) await page.keyboard.press('ArrowDown');
    const back = await curl();
    await page.keyboard.press('Enter');
    await settled(page);
    need(held === 360 && back === 520 && (await folio()) !== before, 'leaf by keys', `held at ${held}, pushed back to ${back}, then turned`);
  },
  async growth() {
    const page = await openSample(browser, site, { hasTouch: true });
    const stored = {
      'three straight pieces': [ROUND, 1],
      'one even arc': [along(300, (s) => [80 + 670 * s, 260 - 150 * Math.sin(Math.PI * s)]), 1],
      'arc with six small waves': [along(600, (s) => [80 + 670 * s, 260 - 150 * Math.sin(Math.PI * s) + 24 * Math.sin(s * 12 * Math.PI)]), 12],
      'arc with four loops': [along(900, (s) => [80 + 670 * s + 45 * Math.sin(s * 8 * Math.PI), 260 - 150 * Math.sin(Math.PI * s) + 45 * (Math.cos(s * 8 * Math.PI) - 1)]), 5],
    };
    const count = (marks) => page.evaluate((drawn) => window.sample.leavesOf(drawn).length, marks);
    const counts = [];
    for (const [places] of Object.values(stored)) counts.push(await count([draw(...places)]));
    need(counts.join() === Object.values(stored).map(([, wanted]) => wanted).join(), 'growth, four stored lines', `${counts.join(', ')}; expected 1, 1, 12 for the waves, 5 for the loops`);
    // 事件流的线与上面四条分开：颤动的手画平静的线，以及有意的波浪
    const shake = (index) => [2.2 * Math.sin(index * 2.1) + 1.1 * Math.sin(index * 5.3), 2.2 * Math.cos(index * 1.7) + 1.1 * Math.sin(index * 4.1)];
    const shaken = (count, place) => along(count, place).map(([x, y], index) => [x + shake(index)[0], y + shake(index)[1]]);
    const streams = {
      'calm line, shaking hand': [shaken(140, (s) => [90 + 650 * s, 265 + 130 * Math.sin(Math.PI * s)]), (n) => n === 1],
      'low calm line, shaking hand': [shaken(110, (s) => [90 + 650 * s, 250 - 110 * Math.sin(Math.PI * s) - 20 * s]), (n) => n === 1],
      'four wide waves, shaking hand': [shaken(180, (s) => [90 + 650 * s, 420 + 45 * Math.sin(s * 8 * Math.PI)]), (n) => n >= 5 && n <= 10],
    };
    const at = await placeOnPage(page);
    for (const hand of ['mouse', 'touch'])
      for (const [name, [places, accepts]] of Object.entries(streams)) {
        await page.evaluate(() => window.clearPage());
        if (hand === 'mouse') await mouseStroke(page, places);
        else await (await touchStroke(page, places.map((place) => at(...place))))();
        const marks = await page.evaluate(() => window.sample.drawings[0]);
        const found = await count(marks);
        need(marks.length === 1 && accepts(found), `growth by ${hand}, ${name}`, `${found} from ${marks[0]?.points.length} points`);
      }
  },
  async motion() {
    const page = await openSample(browser, site, { ratio: 1, reducedMotion: 'reduce' });
    await furrow(page);
    await page.waitForTimeout(200);
    await page.evaluate((marks) => window.layMarks(marks), [draw(...ROUND)]);
    const drawn = () => page.evaluate(() => window.sample.pace.drawn);
    const cost = async (selector) => {
      const before = await drawn();
      await page.click(selector);
      await page.waitForTimeout(400);
      return (await drawn()) - before;
    };
    const [test, turn] = [await cost('#test'), await cost('#turn')];
    need(test === 1 && turn === 1, 'reduced motion', `${test} frame for a test, ${turn} for a page turn`);
  },
  async cost() {
    const page = await openSample(browser, site, { ratio: 1 });
    await furrow(page);
    await mouseStroke(page, ROUND, 6);
    await page.click('#test');
    let most = { calls: 0, triangles: 0 };
    const info = () => page.evaluate(() => ({ ...window.sample.relief.renderer.info.render, ...window.sample.relief.renderer.info.memory, programs: window.sample.relief.renderer.info.programs.length }));
    const watch = async () => {
      while (await page.evaluate(() => window.sample.tweens.size > 0)) {
        const { calls, triangles } = await info();
        most = { calls: Math.max(most.calls, calls), triangles: Math.max(most.triangles, triangles) };
      }
    };
    await watch();
    const before = await page.evaluate(() => window.sample.pace.drawn);
    await page.waitForTimeout(800);
    const rest = (await page.evaluate(() => window.sample.pace.drawn)) - before;
    need(rest === 0, 'rest', `${rest} frames in 0.8 s after everything has settled`);
    const counts = [];
    for (let turn = 0; turn < 10; turn += 1) {
      await page.click('#turn');
      await watch();
      const { geometries, textures, programs } = await info();
      counts.push(`${geometries}/${textures}/${programs}`);
    }
    need(most.triangles <= 2000 && most.calls <= 12, 'cost', `at most ${most.triangles} triangles and ${most.calls} draw calls`);
    need(new Set(counts.slice(1)).size === 1, 'ten turns', `geometries/textures/programs ${counts[1]} to ${counts.at(-1)}`);
  },
  async page() {
    for (const [name, viewport, options] of [['390 x 844', { width: 390, height: 844 }, { hasTouch: true, isMobile: true, ratio: 3 }], ['1280 x 800', { width: 1280, height: 800 }, {}]]) {
      const requests = [];
      const context = await browser.newContext({ viewport, deviceScaleFactor: options.ratio ?? 1, hasTouch: Boolean(options.hasTouch), isMobile: Boolean(options.isMobile) });
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      page.on('request', (request) => requests.push(request.url()));
      await page.goto(`${site.address}furrow-sample.html`);
      await page.waitForFunction(() => window.isReady);
      const seen = await page.evaluate(() => {
        const measure = (part) => ({ id: part.id || part.textContent, ...part.getBoundingClientRect().toJSON() });
        const parts = [...document.querySelectorAll('button, #pull, #tip')].map(measure);
        const answers = [...document.querySelectorAll('#answers label')].map(measure);
        const texts = [...document.querySelectorAll('h1, h2, p, li, button, label, #pull, #words span')];
        const stage = document.getElementById('stage').getBoundingClientRect();
        return { small: [...parts, ...answers].filter(({ width, height }) => width < 44 || height < 44).map(({ id }) => id), lowest: Math.max(...parts.map(({ bottom }) => bottom)), left: stage.left, right: stage.right, width: stage.width, height: stage.height, text: Math.min(...texts.map((part) => parseFloat(getComputedStyle(part).fontSize))), wide: document.documentElement.scrollWidth };
      });
      const outside = requests.filter((url) => !url.startsWith(site.address) && !url.startsWith('data:'));
      const isExpected = outside.length === 2 && outside.every((url) => /^https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/three\.js\/0\.186\.1\/three\.(module|core)\.min\.js$/.test(url));
      need(seen.small.length === 0 && seen.lowest <= viewport.height && seen.wide <= viewport.width && seen.text >= 14, `page at ${name}`, `drawing ${seen.width.toFixed(0)} x ${seen.height.toFixed(0)}, lowest control ends at ${seen.lowest.toFixed(0)}, smallest text ${seen.text} px, small targets: ${seen.small.join(', ') || 'none'}, width ${seen.wide}`);
      need(errors.length === 0 && isExpected, `requests at ${name}`, `${outside.length} outside, both three.js from cdnjs: ${isExpected}; page errors: ${errors.join('; ') || 'none'}`);
      await context.close();
    }
    const luminance = (hex) => [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255).map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)).reduce((sum, value, channel) => sum + value * [0.2126, 0.7152, 0.0722][channel], 0);
    const contrast = (first, second) => {
      const [low, high] = [luminance(first), luminance(second)].toSorted((a, b) => a - b);
      return (high + 0.05) / (low + 0.05);
    };
    const pairs = [['#1C1C1C', '#E7E5DE'], ['#002A5B', '#E7E5DE'], ['#1C1C1C', '#FF4FA3'], ['#E7E5DE', '#1C1C1C']].map(([text, ground]) => contrast(text, ground));
    need(Math.min(...pairs) >= 4.5, 'words against their ground', pairs.map((value) => value.toFixed(1)).join(', '));
  },
  async print() {
    const bare = await launch({ args: ['--disable-gpu', '--disable-3d-apis', '--disable-software-rasterizer'] });
    const page = await bare.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(`${site.address}furrow-sample.html`);
    const sentence = await page.textContent('#pace');
    const isOff = await page.locator('#showFurrow').isDisabled();
    await mouseStroke(page, ROUND, 6);
    await page.click('#test');
    const first = await page.textContent('#says');
    await page.click('#turn');
    await mouseStroke(page, [[300, 230]]);
    await mouseStroke(page, [[550, 230]]);
    await page.click('#test');
    const second = await page.textContent('#says');
    await page.click('#turn');
    await bare.close();
    need(isOff && errors.length === 0 && first.startsWith('Water reaches') && second.startsWith('The moth follows'), 'no WebGL', `"${sentence}" / "${first}" / "${second}" ${errors.join('; ')}`);
  },
  async keys() {
    const page = await openSample(browser, site, { ratio: 1 });
    await furrow(page);
    await page.focus('#stage');
    const press = async (key, times = 1) => {
      for (let count = 0; count < times; count += 1) await page.keyboard.press(key);
    };
    await press('Space');
    await press('Shift+ArrowUp', 3);
    await press('Shift+ArrowRight', 13);
    await press('Shift+ArrowDown', 3);
    await press('ArrowRight', 2);
    await press('Space');
    await press('Enter');
    await settled(page);
    const first = await page.textContent('#says');
    await page.focus('#pull');
    await press('Enter');
    await settled(page);
    await page.focus('#stage');
    await press('Space', 2);
    await press('Shift+ArrowRight', 5);
    await press('Space', 2);
    await press('Enter');
    await settled(page);
    const second = await page.textContent('#says');
    need(first.startsWith('Water reaches') && second.startsWith('The moth follows'), 'keys alone, both pages in Furrow', `"${first}" / "${second}"`);
  },
};
const wanted = process.argv.slice(2);
await Promise.all(
  Object.entries(parts)
    .filter(([name]) => !wanted.length || wanted.includes(name))
    .map(async ([name, run]) => {
      try {
        await run();
      } catch (error) {
        need(false, name, error.stack);
      }
    }),
);
await browser.close();
site.close();
console.log(lines.join('\n'));
console.log(failures.length ? `${failures.length} of ${lines.length} fail` : `all ${lines.length} pass`);
process.exitCode = failures.length ? 1 : 0;
