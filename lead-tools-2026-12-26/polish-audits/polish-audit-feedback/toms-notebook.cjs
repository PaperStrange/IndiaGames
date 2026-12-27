// Tom's Notebook 0.2.1：用真实鼠标和键盘在画布上完成三页（含每页一次错误尝试），测量每个动作的反馈与声音调用。
const path = require('node:path');
const { startServer, openPage, measure, newRecord, finish } = require('./harness.cjs');

const BUILD_ROOT = '/home/user/IndiaGames/.scratch/main-builds/development/toms-notebook/0.2.1';
const PORT = 8144;
// 画布内部坐标系是 840×520，按元素实际大小换算
const PAGE_WIDTH = 840;
const PAGE_HEIGHT = 520;

async function main() {
  const server = await startServer(BUILD_ROOT, PORT);
  const session = await openPage();
  const { page } = session;
  const record = newRecord('toms-notebook', path.basename(__filename));
  record.url = `http://127.0.0.1:${PORT}/`;
  const tLoad = Date.now();
  await page.goto(record.url);
  await page.locator('canvas#ink').waitFor();
  record.notes.push(`load to canvas visible: ${Date.now() - tLoad} ms`);
  const step = (label, run, options) => measure(page, record, label, run, options);
  const button = name => () => page.getByRole('button', { name, exact: false }).first().click();

  // 按页面坐标折线用鼠标画一笔
  const stroke = points => async () => {
    await page.locator('canvas#ink').scrollIntoViewIfNeeded();
    const box = await page.locator('canvas#ink').boundingBox();
    const toScreen = ([x, y]) => [box.x + x * box.width / PAGE_WIDTH, box.y + y * box.height / PAGE_HEIGHT];
    const [sx, sy] = toScreen(points[0]);
    await page.mouse.move(sx, sy);
    await page.mouse.down();
    for (const point of points.slice(1)) {
      const [x, y] = toScreen(point);
      await page.mouse.move(x, y, { steps: 20 });
    }
    await page.mouse.up();
  };
  const readResult = async () => (await page.locator('.result').innerText()).replace(/\s+/g, ' ');

  await step('baseline: no input', () => page.waitForTimeout(1));
  await step('open "How the ink works"', () => page.locator('summary').first().click());
  // 第一页：水路
  await step('keyboard: focus page, Space lowers nib, 5× ArrowRight, Space lifts', async () => {
    await page.locator('canvas#ink').focus();
    await page.keyboard.press('Space');
    for (let i = 0; i < 5; i += 1) await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Space');
  });
  await step('draw a straight line from the drop through the blot to the seed (mouse)', stroke([[80, 260], [750, 260]]));
  await step('consequence: release water, the blot drinks it (failure)', button('Release water'), { settleMs: 2500, kind: 'consequence' });
  record.notes.push(`folio 1 failure text: ${await readResult()}`);
  await step('undo last mark', button('Undo last mark'));
  await step('draw a route around the blot (mouse)', stroke([[80, 260], [80, 110], [420, 110], [750, 110], [750, 260]]));
  await step('consequence: release water, the seed drinks (success)', button('Release water'), { settleMs: 2500, kind: 'consequence' });
  record.notes.push(`folio 1 success text: ${await readResult()}`);
  await step('turn the page', button('Turn the page'), { settleMs: 2000 });
  // 第二页：庇护所，先留一个缺口
  await step('draw a shelter with an open top-right gap (mouse)', stroke([[600, 180], [300, 180], [300, 360], [560, 360], [560, 260]]));
  await step('consequence: send the ash, it leaks through the gap (failure)', button('Send the ash'), { settleMs: 2500, kind: 'consequence' });
  record.notes.push(`folio 2 failure text: ${await readResult()}`);
  await step('close the gap (mouse)', stroke([[560, 290], [560, 170], [610, 170]]));
  await step('consequence: send the ash, both shoots sheltered (success)', button('Send the ash'), { settleMs: 2500, kind: 'consequence' });
  record.notes.push(`folio 2 result text: ${await readResult()}`);
  await step('turn the page', button('Turn the page'), { settleMs: 2000 });
  // 第三页：擦出通道
  await step('wrong turn: let it fly before erasing (failure)', button('Let it fly'), { settleMs: 2500, kind: 'consequence' });
  record.notes.push(`folio 3 failure text: ${await readResult()}`);
  await step('erase a horizontal passage across both walls (mouse, eraser)', stroke([[100, 230], [700, 230]]));
  await step('consequence: let it fly, the moth crosses (success)', button('Let it fly'), { settleMs: 2500, kind: 'consequence' });
  record.notes.push(`folio 3 result text: ${await readResult()}`);
  await step('see your garden (ending)', button('See your garden'), { settleMs: 2500 });
  record.notes.push(`controls at the end: ${JSON.stringify(await page.locator('button').allInnerTexts())}`);
  record.reachedEnd = true;
  await finish(record, session, server);
}

main().catch(error => { console.error(error); process.exit(1); });
