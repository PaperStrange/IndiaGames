// Small Hours 0.3.1 在跨来源 iframe 中：读取框架 URL、正文、控制台与请求，找出开始按钮不出现的原因。
const path = require('node:path');
const { startServer, launch } = require('./lib.cjs');

const ROOT = '/home/user/IndiaGames/.scratch/main-builds/development/small-hours/0.3.1';
const PORT = 8151;

async function main() {
  const server = await startServer(ROOT, PORT);
  const browser = await launch();
  for (const sandbox of [false, true]) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, locale: 'en-US' });
    await context.addInitScript({ path: path.join(__dirname, 'probe.js') });
    const page = await context.newPage();
    const log = [];
    page.on('console', message => log.push(`${message.type()}: ${message.text().slice(0, 300)}`));
    page.on('pageerror', error => log.push(`pageerror: ${String(error).slice(0, 300)}`));
    page.on('response', response => log.push(`${response.status()} ${response.url()}`));
    page.on('requestfailed', request => log.push(`failed ${request.url()} ${request.failure()?.errorText}`));
    const body = `<!doctype html><body><iframe id="game" src="http://127.0.0.1:${PORT}/" width="1100" height="680" ${sandbox ? 'sandbox="allow-scripts allow-same-origin"' : ''}></iframe></body>`;
    const hostUrl = `http://localhost:${PORT}/__host.html`;
    await page.route(hostUrl, route => route.fulfill({ contentType: 'text/html', body }));
    await page.goto(hostUrl);
    await page.waitForTimeout(4000);
    console.log(`sandbox=${sandbox} frames`, JSON.stringify(page.frames().map(item => item.url())));
    const frame = page.frames().find(item => item.url().startsWith(`http://127.0.0.1:${PORT}`));
    if (frame) {
      const info = await frame.evaluate(() => ({
        text: document.body.innerText.slice(0, 400),
        startButtons: [...document.querySelectorAll('[data-action]')].slice(0, 5).map(node => `${node.outerHTML.slice(0, 100)} visible=${node.checkVisibility()}`),
        errors: window.__touchAudit.errors,
        callErrors: window.__touchAudit.callErrors,
      }));
      console.log(JSON.stringify(info, null, 1));
    }
    console.log(log.join('\n'));
    await context.close();
  }
  await browser.close();
  server.kill();
}

main().catch(error => { console.error(error); process.exit(1); });
