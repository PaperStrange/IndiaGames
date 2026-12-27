// The Thirteenth Bell 0.4.0：找出空闲时周期性 DOM 变化的来源，并检查“Revise this plan”前后计划面板与按钮的状态。
const { startServer, openPage } = require('./harness.cjs');

const BUILD_ROOT = '/home/user/IndiaGames/.scratch/main-builds/development/thirteenth-bell/0.4.0';
const PORT = 8143;

async function main() {
  const server = await startServer(BUILD_ROOT, PORT);
  const session = await openPage();
  const { page } = session;
  await page.goto(`http://127.0.0.1:${PORT}/?mode=contrast`);
  await page.locator('#startBtn').click();
  await page.waitForTimeout(500);
  const t0 = await page.evaluate(() => performance.now());
  await page.waitForTimeout(4000);
  const idle = await page.evaluate(t0 => window.__qa.mutations.filter(m => m.t >= t0).map(m => `${Math.round(m.t - t0)} ${m.type} ${m.target} ${m.attr}`), t0);
  console.log('idle mutations over 4 s:', JSON.stringify(idle, null, 1));
  console.log('timer text:', await page.locator('#timer').innerText().catch(() => 'n/a'));
  await page.locator('#followMina').click();
  await page.waitForTimeout(500);
  await page.locator('#choices').getByRole('button', { name: 'Read Brann’s delivery marks' }).click();
  await page.waitForTimeout(500);
  const state = async label => console.log(label, JSON.stringify(await page.evaluate(() => ({
    plan: document.querySelector('#visitPlan').innerText.replace(/\s+/g, ' '),
    planHidden: document.querySelector('#visitPlan').hidden || getComputedStyle(document.querySelector('#visitPlan')).display === 'none',
    continueVisible: !!document.querySelector('#continueBtn').offsetParent,
    reviseVisible: !!document.querySelector('#revisePlan').offsetParent,
    selected: [...document.querySelectorAll('#choices button')].map(b => `${b.textContent.trim().slice(0, 30)} class=${b.className} pressed=${b.getAttribute('aria-pressed')}`),
  }))));
  await state('after drafting');
  await page.locator('#revisePlan').click();
  await page.waitForTimeout(500);
  await state('after revise');
  await session.browser.close();
  server.kill();
}

main().catch(error => { console.error(error); process.exit(1); });
