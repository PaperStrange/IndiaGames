// 探索工具：打开一个已运行的构建，按顺序点击给出的按钮文字或选择器，并打印每一步后的可见按钮与文字。
// 用法：node explore.cjs <url> <step>...；step 以 "css:" 开头时按选择器点击，以 "key:" 开头时按键，否则按按钮可见名称点击。
const { openPage } = require('./harness.cjs');

async function main() {
  const [url, ...steps] = process.argv.slice(2);
  const session = await openPage();
  const { page } = session;
  await page.goto(url);
  await page.waitForTimeout(1500);
  const show = async label => {
    const info = await page.evaluate(() => {
      const visible = node => { const r = node.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(node).visibility !== 'hidden'; };
      const buttons = [...document.querySelectorAll('button, [role=button], a[href], input, select, summary')].filter(visible)
        .map(node => `${node.tagName.toLowerCase()}${node.id ? '#' + node.id : ''}${node.disabled ? '[disabled]' : ''} "${(node.getAttribute('aria-label') || node.textContent || node.value || '').replace(/\s+/g, ' ').trim().slice(0, 70)}"`);
      const live = [...document.querySelectorAll('[aria-live], [role=status], [role=alert]')].map(node => `${node.id || node.className}: ${node.textContent.replace(/\s+/g, ' ').trim().slice(0, 200)}`).filter(line => !line.endsWith(': '));
      return { buttons, live, headline: document.querySelector('h1:not([hidden])')?.textContent.trim() };
    });
    console.log(`\n=== ${label}\nH1: ${info.headline}\nLIVE: ${info.live.join(' | ')}\nCONTROLS:\n  ${info.buttons.join('\n  ')}`);
  };
  await show('loaded');
  for (const step of steps) {
    if (step.startsWith('css:')) await page.locator(step.slice(4)).first().click();
    else if (step.startsWith('key:')) await page.keyboard.press(step.slice(4));
    else await page.getByRole('button', { name: step }).first().click();
    await page.waitForTimeout(800);
    await show(step);
  }
  const errors = session.consoleLog.filter(entry => entry.type === 'error' || entry.type === 'pageerror');
  console.log('\nconsole errors:', JSON.stringify(errors));
  await session.browser.close();
}

main().catch(error => { console.error(error); process.exit(1); });
