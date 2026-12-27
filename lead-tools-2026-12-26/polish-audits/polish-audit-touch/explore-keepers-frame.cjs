// Keeper's Frame 0.3.1：在 Mara 的布置步骤读取 place-control 的结构，找出触摸拖动的起点与落点。
const { startServer, launch, newSession } = require('./lib.cjs');

const BUILD_ROOT = '/home/user/IndiaGames/.scratch/main-builds/development/keepers-frame/0.3.1';
const PORT = 8152;

async function main() {
  const server = await startServer(BUILD_ROOT, PORT);
  const browser = await launch();
  const { page } = await newSession(browser, { device: 'phonePortrait' });
  await page.goto(`http://127.0.0.1:${PORT}/`);
  console.log('story cards', JSON.stringify(await page.locator('#story-cards button, #story-cards a').allInnerTexts()));
  await page.locator('#story-cards button, #story-cards a').nth(1).click();
  const act = name => page.locator('#actions').getByRole('button', { name }).first().click();
  for (const name of ['Look at the workbench', 'The cancelled timetable', 'A postcard with paint on its edge', 'Two architectural sketches']) {
    await act(name);
    await page.waitForTimeout(300);
  }
  console.log('adjust html', (await page.locator('#actions').innerHTML()).slice(0, 1500));
  for (const name of ['Increase align', 'Increase align', 'Increase align', 'Read the completed picture']) {
    await act(name);
    await page.waitForTimeout(300);
  }
  console.log('place html', (await page.locator('#actions').innerHTML()).slice(0, 3000));
  console.log('tableau buttons', JSON.stringify(await page.locator('#tableau button').allInnerTexts()));
  console.log('world', await page.locator('#world').evaluate(node => `${node.tagName} ${getComputedStyle(node).touchAction} ${JSON.stringify(node.getBoundingClientRect())}`));
  await browser.close();
  server.kill();
}

main().catch(error => { console.error(error); process.exit(1); });
