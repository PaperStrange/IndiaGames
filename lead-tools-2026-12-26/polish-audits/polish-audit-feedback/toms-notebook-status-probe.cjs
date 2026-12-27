// Tom's Notebook 0.2.1：检查两处状态文字（div.result 与 p#save-status）在翻页前后的可见性与内容。
const { startServer, openPage } = require('./harness.cjs');

const BUILD_ROOT = '/home/user/IndiaGames/.scratch/main-builds/development/toms-notebook/0.2.1';
const PORT = 8144;

async function main() {
  const server = await startServer(BUILD_ROOT, PORT);
  const session = await openPage();
  const { page } = session;
  await page.goto(`http://127.0.0.1:${PORT}/`);
  const report = async label => console.log(label, JSON.stringify(await page.evaluate(() => {
    const read = selector => {
      const node = document.querySelector(selector);
      const box = node.getBoundingClientRect();
      return { text: node.textContent.replace(/\s+/g, ' ').trim(), top: Math.round(box.top), height: Math.round(box.height), visible: box.height > 0 && getComputedStyle(node).visibility !== 'hidden', fontPx: getComputedStyle(node).fontSize, attrs: [...node.attributes].map(a => `${a.name}=${a.value}`).join(' ') };
    };
    return { result: read('.result'), saveStatus: read('#save-status') };
  }), null, 1));
  await report('on load');
  const box = await page.locator('canvas#ink').boundingBox();
  const at = (x, y) => [box.x + x * box.width / 840, box.y + y * box.height / 520];
  await page.mouse.move(...at(80, 260));
  await page.mouse.down();
  for (const [x, y] of [[80, 110], [750, 110], [750, 260]]) await page.mouse.move(...at(x, y), { steps: 20 });
  await page.mouse.up();
  await page.getByRole('button', { name: 'Release water' }).click();
  await page.waitForTimeout(400);
  await report('after the folio 1 success');
  await page.getByRole('button', { name: 'Turn the page' }).click();
  await page.waitForTimeout(400);
  await report('after turning the page');
  await session.browser.close();
  server.kill();
}

main().catch(error => { console.error(error); process.exit(1); });
