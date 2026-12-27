// Keeper's Frame 0.3.1：比较鼠标与触摸两种拖动——3D 视图横向拖动（拖动中视图截图是否变化、游戏 rAF 次数）
// 与 Mara 图上把 Worktable 拖到 "In the entrance"（拖动中与松手后的位置、状态文字、图上文字）。
// 截图只做字节比较并保存给负责人，本代理不查看图片。
const fs = require('node:fs');
const path = require('node:path');
const { startServer, launch, newSession } = require('./lib.cjs');

const BUILD_ROOT = '/home/user/IndiaGames/.scratch/main-builds/development/keepers-frame/0.3.1';
const PORT = 8152;
const OUT_DIR = path.join(__dirname, 'captures', 'keepers-frame-drag');

async function dragPath(page, touch, points, { onMid } = {}) {
  if (touch) {
    const cdp = await page.context().newCDPSession(page);
    const send = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
    await send('touchStart', ...points[0]);
    const [[fx, fy], [tx, ty]] = points;
    for (let part = 1; part <= 20; part += 1) {
      await send('touchMove', fx + (tx - fx) * part / 20, fy + (ty - fy) * part / 20);
      await page.waitForTimeout(16);
    }
    if (onMid) await onMid();
    await send('touchEnd', tx, ty);
  } else {
    await page.mouse.move(...points[0]);
    await page.mouse.down();
    await page.mouse.move(...points[1], { steps: 20 });
    if (onMid) await onMid();
    await page.mouse.up();
  }
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const server = await startServer(BUILD_ROOT, PORT);
  const browser = await launch();
  for (const device of ['desktop', 'phonePortrait']) {
    const touch = device !== 'desktop';
    const { page } = await newSession(browser, { device });
    await page.goto(`http://127.0.0.1:${PORT}/#iona`);
    const act = async name => { await page.locator('#actions').getByRole('button', { name }).first().click(); await page.waitForTimeout(600); };
    await act('Step closer to the frame');
    const world = page.locator('#world');
    await world.scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    const box = await world.boundingBox();
    const y = box.y + box.height / 2;
    const shot = name => world.screenshot({ path: path.join(OUT_DIR, `${device}-${name}.png`) });
    const before = await shot('world-before');
    const rafBefore = await page.evaluate(() => window.__touchAudit.gameRafTimes.length);
    let mid = null, rafMid = null;
    await dragPath(page, touch, [[box.x + box.width / 2 - 100, y], [box.x + box.width / 2 + 100, y]], {
      onMid: async () => { mid = await shot('world-mid-drag'); rafMid = await page.evaluate(() => window.__touchAudit.gameRafTimes.length); },
    });
    await page.waitForTimeout(800);
    const after = await shot('world-after');
    const hint = await page.locator('#motion-hint').textContent();
    console.log(device, 'world drag', JSON.stringify({ hint, motionChecked: await page.locator('#motion').isChecked(), midDiffersFromBefore: !before.equals(mid), afterDiffersFromBefore: !before.equals(after), gameRafDuringDrag: rafMid - rafBefore }));

    // Mara：到布置步骤
    await page.goto(`http://127.0.0.1:${PORT}/#mara`);
    await page.waitForTimeout(800);
    for (const name of ['Look at the workbench', 'The cancelled timetable', 'A postcard with paint on its edge', 'Two architectural sketches', 'Increase align', 'Increase align', 'Increase align', 'Read the completed picture']) await act(name);
    const tableau = page.locator('#tableau button');
    const token = tableau.nth(4), entrance = tableau.nth(2);
    await token.scrollIntoViewIfNeeded();
    const read = () => page.evaluate(() => ({
      status: document.querySelector('#interaction-status').textContent,
      tableau: document.querySelector('#tableau').innerText.replace(/\s+/g, ' '),
      tokenRect: (() => { const rect = [...document.querySelectorAll('#tableau button')][4].getBoundingClientRect(); return `${Math.round(rect.x)},${Math.round(rect.y)}`; })(),
      tokenClass: [...document.querySelectorAll('#tableau button')][4].getAttribute('class'),
      pressed: [...document.querySelectorAll('#actions button')].filter(node => node.getAttribute('aria-pressed') === 'true' || node.classList.contains('selected')).map(node => node.textContent.trim()),
      scrollY: Math.round(scrollY),
    }));
    const from = await token.boundingBox(), to = await entrance.boundingBox();
    const start = await read();
    let during = null;
    await dragPath(page, touch, [[from.x + from.width / 2, from.y + from.height / 2], [to.x + to.width / 2, to.y + to.height / 2]], { onMid: async () => { during = await read(); } });
    await page.waitForTimeout(500);
    const end = await read();
    console.log(device, 'token drag', JSON.stringify({ start, during, end }, null, 1));
    await page.context().close();
  }
  await browser.close();
  server.kill();
}

main().catch(error => { console.error(error); process.exit(1); });
