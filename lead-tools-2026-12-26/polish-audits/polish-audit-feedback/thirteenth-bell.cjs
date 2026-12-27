// The Thirteenth Bell 0.4.0（Contrast）：按 handover 的可见路线游玩到第二个黎明 Mina 抵达水井，测量每个动作的反馈与声音调用。
const path = require('node:path');
const { startServer, openPage, measure, newRecord, finish } = require('./harness.cjs');

const BUILD_ROOT = '/home/user/IndiaGames/.scratch/main-builds/development/thirteenth-bell/0.4.0';
const PORT = 8143;
const RECEIPT_CHARS = 3000;

async function main() {
  const server = await startServer(BUILD_ROOT, PORT);
  const session = await openPage();
  const { page } = session;
  const record = newRecord('thirteenth-bell', path.basename(__filename));
  record.url = `http://127.0.0.1:${PORT}/?mode=contrast`;
  const tLoad = Date.now();
  await page.goto(record.url);
  await page.locator('#startBtn').waitFor();
  record.notes.push(`load to start button visible: ${Date.now() - tLoad} ms`);
  record.notes.push('strong#timer rewrites its text every 250 ms while the map is shown; it is the background mutation in every step');
  const step = (label, run, options) => measure(page, record, label, run, options);
  const click = selector => () => page.locator(selector).first().click();
  const choice = name => () => page.locator('#choices').getByRole('button', { name }).first().click();
  const place = name => () => page.locator('#mapPlaces').getByRole('button', { name }).first().click();
  const receipt = async label => record.notes.push(`${label}: ${(await page.locator('#batchModal').innerText()).replace(/\s+/g, ' ').slice(0, RECEIPT_CHARS)}`);

  await step('baseline: no input', () => page.waitForTimeout(1));
  await step('begin Contrast run', click('#startBtn'), { settleMs: 2000 });
  await step('baseline on the town: no input', () => page.waitForTimeout(1));
  await step('open the optional forecast', click('#forecastSummary'));
  await step('declare a forecast: "Bell Square draws a masked crowd"', () => page.locator('#predictionChoices button').first().click());
  await step('visit Bell Square', click('#followMina'), { settleMs: 2000 });
  await step('draft a plan: read Brann’s delivery marks', choice('Read Brann’s delivery marks'));
  await step('revise this plan', click('#revisePlan'));
  await step('draft a plan: help Mina sort the crate', choice('Help Mina sort the crate'));
  await step('consequence: commit and ring Noon (forecast resolves)', click('#continueBtn'), { settleMs: 3000, kind: 'consequence' });
  await receipt('receipt after first Noon');
  await step('enter Noon', click('#batchContinue'), { settleMs: 2000 });
  record.notes.push(`momentum after first Noon: ${(await page.locator('#momentum').innerText()).replace(/\s+/g, ' ')}`);
  await step('inspect North Gate', place('North Gate'), { settleMs: 1500 });
  await step('draft a plan: wait beside the traveler', choice('Wait beside the traveler'));
  await step('consequence: commit and ring Dusk (memory anchored)', click('#continueBtn'), { settleMs: 3000, kind: 'consequence' });
  await step('enter Dusk', click('#batchContinue'), { settleMs: 2000 });
  await step('inspect Glassworks', place('Glassworks'), { settleMs: 1500 });
  await step('draft a plan: release the ember moth (+2 fracture)', choice('Release the ember moth'));
  await step('consequence: commit, fracture reaches 4, midnight', click('#continueBtn'), { settleMs: 3000, kind: 'consequence' });
  await receipt('receipt at midnight catastrophe');
  await step('face the thirteenth bell', click('#batchContinue'), { settleMs: 2000 });
  await step('wrong turn: press disabled wake button with nothing chosen', () => page.locator('#wakeBtn').click({ force: true }));
  await step('choose a bond: Mina', () => page.locator('#bondOptions button').first().click());
  record.notes.push(`bond option attributes after selection: ${await page.locator('#bondOptions button').first().evaluate(node => [...node.attributes].map(a => `${a.name}=${a.value}`).join(' '))}`);
  await step('choose an object: redflower', () => page.locator('#objectOptions button').first().click());
  await step('consequence: wake into the next Dawn', click('#wakeBtn'), { settleMs: 3000, kind: 'consequence' });
  await step('visit Bell Square at the second Dawn', click('#followMina'), { settleMs: 2000 });
  await step('draft a plan: prepare the side passage', choice('Prepare the side passage'));
  await step('consequence: commit with Enter key, Mina crosses', async () => {
    await page.locator('#continueBtn').focus();
    await page.keyboard.press('Enter');
  }, { settleMs: 3000, kind: 'consequence' });
  await receipt('receipt after second Noon');
  await step('enter Noon after the crossing', click('#batchContinue'), { settleMs: 2500 });
  record.notes.push(`square status at the end: ${(await page.locator('#squareStatus').innerText()).replace(/\s+/g, ' ')}`);
  record.notes.push(`objective at the end: ${(await page.locator('#objectiveTitle').innerText())} / ${(await page.locator('#objectiveText').innerText())}`);
  await step('open "How to play"', click('#rulesBtn'));
  await step('close "How to play"', click('#closeRules'));
  record.reachedEnd = true;
  await finish(record, session, server);
}

main().catch(error => { console.error(error); process.exit(1); });
