// Small Hours 0.3.1：按 handover 的可见控件路径游玩一遍，并测量每个动作的反馈与声音调用。
const path = require('node:path');
const { startServer, openPage, measure, newRecord, finish } = require('./harness.cjs');

const BUILD_ROOT = '/home/user/IndiaGames/.scratch/main-builds/development/small-hours/0.3.1';
const PORT = 8141;

async function main() {
  const server = await startServer(BUILD_ROOT, PORT);
  const session = await openPage();
  const { page } = session;
  const record = newRecord('small-hours', path.basename(__filename));
  record.url = `http://127.0.0.1:${PORT}/`;
  const tLoad = Date.now();
  await page.goto(record.url);
  await page.locator('[data-action="start-pair"]').waitFor();
  record.notes.push(`load to start button visible: ${Date.now() - tLoad} ms`);
  const step = (label, run, options) => measure(page, record, label, run, options);
  const click = selector => () => page.locator(selector).first().click();

  await step('open "How it works"', click('#about-button'));
  await step('close "How it works" with its button', click('#about form[method=dialog] button.primary'));
  await step('start pair play', click('[data-action="start-pair"]'));
  await step('choose a scene card (second)', click('[data-action="scene"][data-index="1"]'));
  await step('start the scene', click('[data-action="start-scene"]'));
  // 空输入时 contribute 是 disabled：记录点击 disabled 按钮的反馈
  await step('wrong turn: press disabled "add" with an empty name', () => page.locator('[data-action="contribute"]').click({ force: true }));
  await step('type object name A (keyboard)', async () => {
    await page.locator('#object-name').click();
    await page.keyboard.type('a paper kite');
  });
  await step('contribute object A', click('[data-action="contribute"]'));
  await step('hand over: B is ready to build', click('[data-action="ready-build-b"]'));
  await step('use the example object for B', click('[data-action="example-object"]'));
  await step('contribute object B', click('[data-action="contribute"]'));
  // 1280×800 下 B 的棋子在首屏之外；玩家需要先滚动，这一步不计入测量
  const tokenTop = await page.locator('#moving-object').evaluate(node => Math.round(node.getBoundingClientRect().top));
  record.notes.push(`assemble screen on arrival: B token top at ${tokenTop} px in an 800 px viewport`);
  await page.locator('#moving-object').scrollIntoViewIfNeeded();
  await step('drag B onto the "beside" spot (mouse)', async () => {
    const from = await page.locator('#moving-object').boundingBox();
    const to = await page.locator('.drop-spot[data-position="beside"]').boundingBox();
    await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
    await page.mouse.down();
    await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 12 });
    await page.mouse.up();
  });
  await step('move B with ArrowDown (keyboard on token)', async () => {
    await page.locator('#moving-object').focus();
    await page.keyboard.press('ArrowDown');
  });
  await step('test the invention', click('[data-action="test-invention"]'), { settleMs: 2500 });
  await step('move B with ArrowUp after the test (invalidates test)', async () => {
    await page.locator('#moving-object').focus();
    await page.keyboard.press('ArrowUp');
  });
  await step('test again', click('[data-action="test-invention"]'), { settleMs: 2500 });
  await step('agree and keep the invention', click('[data-action="seal-invention"]'), { settleMs: 2500 });
  // 可选的私下选择与猜测路线
  await step('start the optional private choice', click('[data-action="start-mystery"]'));
  await step('hand over: A ready to choose', click('[data-action="ready-a"]'));
  await step('wrong turn: press disabled "seal" with nothing chosen', () => page.locator('[data-action="seal"]').click({ force: true }));
  await step('A chooses an option', click('[data-action="choose"]'));
  await step('A guesses B\'s option', click('[data-action="guess"]'));
  await step('A seals', click('[data-action="seal"]'));
  await step('hand over: B ready to choose', click('[data-action="ready-b"]'));
  await step('B chooses an option (different card)', () => page.locator('[data-action="choose"]').nth(1).click());
  await step('B guesses A\'s option', click('[data-action="guess"]'));
  await step('B seals', click('[data-action="seal"]'));
  await step('reveal together', click('[data-action="reveal"]'), { settleMs: 2500 });
  await step('continue to the shared action', click('[data-action="action"]'));
  await step('start the 45 s timer', click('[data-action="timer"]'), { settleMs: 1200 });
  // 计时结束是规则产生的结果：等到 45 s 结束后测量
  await page.waitForTimeout(42000);
  await step('consequence: timer reaches 0:00 (waited)', () => page.waitForTimeout(10), { settleMs: 3000, kind: 'consequence' });
  await step('go to writing', click('[data-action="write"]'));
  await step('hand over: A ready to write', click('[data-action="ready-write-a"]'));
  await step('type memory line A', async () => {
    await page.locator('#memory').click();
    await page.keyboard.type('The kite string tangled twice.');
  });
  await step('seal line A', click('[data-action="seal-line"]'));
  await step('hand over: B ready to write', click('[data-action="ready-write-b"]'));
  await step('seal line B empty (fallback text)', click('[data-action="seal-line"]'));
  await step('download keepsake', async () => {
    const download = page.waitForEvent('download');
    await page.locator('[data-action="download"]').click();
    await download;
  });
  await step('play again (next scene)', click('[data-action="again"]'));
  await step('open end dialog', click('[data-action="end"]'));
  await step('confirm end (back to home)', click('dialog [data-confirm]'));
  record.reachedEnd = true;
  await finish(record, session, server);
}

main().catch(error => { console.error(error); process.exit(1); });
