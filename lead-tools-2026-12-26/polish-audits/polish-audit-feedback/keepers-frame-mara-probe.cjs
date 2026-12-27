// Keeper's Frame 0.3.1：读取 Mara 工作室图在选择和移动工作台前后的文字，确认“移到入口”是否改变了布局。
const { startServer, openPage } = require('./harness.cjs');

const BUILD_ROOT = '/home/user/IndiaGames/.scratch/main-builds/development/keepers-frame/0.3.1';
const PORT = 8142;

async function main() {
  const server = await startServer(BUILD_ROOT, PORT);
  const session = await openPage();
  const { page } = session;
  await page.goto(`http://127.0.0.1:${PORT}/#mara`);
  const act = name => page.locator('#actions').getByRole('button', { name }).first().click();
  for (const name of ['Look at the workbench', 'The cancelled timetable', 'A postcard with paint on its edge', 'Two architectural sketches', 'Increase align', 'Increase align', 'Increase align', 'Read the completed picture']) {
    await act(name);
    await page.waitForTimeout(300);
  }
  const read = async label => {
    const info = await page.evaluate(() => ({
      tableau: document.querySelector('#tableau').innerText.replace(/\n+/g, ' | '),
      nodes: [...document.querySelectorAll('#tableau button')].map(node => `${node.textContent.trim()} [${node.className}] pressed=${node.getAttribute('aria-pressed')} label=${node.getAttribute('aria-label')}`),
      actions: [...document.querySelectorAll('#actions button')].map(node => `${node.textContent.trim()} [${node.className}] pressed=${node.getAttribute('aria-pressed')} disabled=${node.disabled}`),
      status: document.querySelector('#interaction-status').textContent,
    }));
    console.log(`\n=== ${label}\n${JSON.stringify(info, null, 1)}`);
  };
  await read('after reading the completed picture');
  await act('Worktable');
  await page.waitForTimeout(300);
  await read('after selecting the worktable');
  await act('In the entrance');
  await page.waitForTimeout(300);
  await read('after moving into the entrance');
  await session.browser.close();
  server.kill();
}

main().catch(error => { console.error(error); process.exit(1); });
