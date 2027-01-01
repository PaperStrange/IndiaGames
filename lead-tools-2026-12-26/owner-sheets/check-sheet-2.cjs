// 检查 30 日晚的说明页：三种宽度、十一款游戏、四个可解码的 code、字号，以及打印页数
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const TABLE_FOLDER = '/home/user/IndiaGames/.scratch/table';
const QR_LIBRARY = path.join(TABLE_FOLDER, 'qr/library/node_modules');
const jsQR = require(path.join(QR_LIBRARY, 'jsqr'));
const { PNG } = require(path.join(QR_LIBRARY, 'pngjs'));

const SHEET_URL = `file://${TABLE_FOLDER}/files/tonight-2-play-sheet.html`;
const VIEWPORT_WIDTHS = [360, 844, 1280];
const SMALLEST_FONT_PX = 14;
const SMALLEST_CODE_PX = 100;
const SMALLEST_PRINTED_CODE_MM = 28;
const MM_PER_CSS_PX = 25.4 / 96;
const MARKED_GAMES = ['Lift Your End!', "Don't You Dare!", 'Now YOU Run!', 'Same Potato', 'Open After Ten', 'Mind the Neighbours'];
const GAMES = [...MARKED_GAMES, 'Briar & Barter', 'Small Hours', "Keeper's Frame", 'The Thirteenth Bell', "Tom's Notebook"];
const SITE_ROOT = 'https://paperstrange.github.io/IndiaGames/development/';
const CODES = [
  ['Small Hours', 'small-hours', '0.4.0'],
  ["Keeper's Frame", 'keepers-frame', '0.4.0'],
  ['The Thirteenth Bell', 'thirteenth-bell', '0.5.0'],
  ["Tom's Notebook", 'toms-notebook', '0.3.1'],
];
// 四个静区单位在两侧各占 4/45，剩下的 37/45 是 code 本身
const CODE_SHARE_OF_SVG = 37 / 45;

function demand(condition, message) {
  if (!condition) throw new Error(message);
}

function measurePage() {
  const visibleTextNodes = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const element = walker.currentNode.parentElement;
    if (walker.currentNode.data.trim() && element.getClientRects().length > 0) visibleTextNodes.push(element);
  }
  const wide = [...document.querySelectorAll('main *')].filter((node) => node.getBoundingClientRect().right > window.innerWidth + 0.5);
  return {
    pageScrollsSideways: document.documentElement.scrollWidth > window.innerWidth,
    tooWide: wide.map((node) => node.tagName).slice(0, 5),
    games: [...document.querySelectorAll('[data-game]')].map((node) => node.dataset.game),
    askCounts: [...document.querySelectorAll('[data-game]')].map((node) => node.querySelectorAll('.ask').length),
    cardNames: [...document.querySelectorAll('.cards tbody tr td:first-child')].map((node) => node.textContent),
    routes: [...document.querySelectorAll('[data-route]')].map((node) => node.dataset.route),
    codeWidthsPx: [...document.querySelectorAll('svg.qr')].map((node) => node.getBoundingClientRect().width),
    codeHeightsPx: [...document.querySelectorAll('svg.qr')].map((node) => node.getBoundingClientRect().height),
    smallestFontPx: Math.min(...visibleTextNodes.map((node) => parseFloat(getComputedStyle(node).fontSize))),
    text: document.body.innerText,
  };
}

async function checkCodes(page, colorScheme) {
  for (const [game, id, version] of CODES) {
    const address = `${SITE_ROOT}${id}/${version}/`;
    const article = page.locator(`[data-game="${game}"]`);
    const picture = PNG.sync.read(await article.locator('svg.qr').screenshot());
    const result = jsQR(new Uint8ClampedArray(picture.data), picture.width, picture.height);
    demand(result && result.data === address, `${game}: the code in the page does not read ${address}`);
    // 纸面上的地址省去 https://，浏览器会自动补全
    demand(`https://${await article.locator('code').textContent()}` === address, `${game}: the address in letters differs`);

    const original = fs.readFileSync(path.join(TABLE_FOLDER, 'qr', `${id}.svg`), 'utf8').match(/stroke="#000000" d="([^"]*)"/)[1];
    const placed = await article.locator('svg.qr path').nth(1).getAttribute('d');
    demand(placed === original, `${game}: the drawing of the code differs from its SVG file`);
  }
  console.log(`codes (${colorScheme} colours): all four decode to the address printed beside them and equal their SVG files`);
}

(async () => {
  const browser = await chromium.launch();
  for (const width of VIEWPORT_WIDTHS) {
    for (const colorScheme of ['light', 'dark']) {
      const context = await browser.newContext({ viewport: { width, height: 800 }, offline: true, colorScheme });
      const page = await context.newPage();
      const pageErrors = [];
      const requests = [];
      page.on('pageerror', (error) => pageErrors.push(error.message));
      page.on('request', (request) => { if (request.url() !== SHEET_URL) requests.push(request.url()); });
      await page.goto(SHEET_URL);
      const measured = await page.evaluate(measurePage);
      const label = `width ${width}, ${colorScheme}`;
      demand(pageErrors.length === 0, `${label}: ${pageErrors}`);
      demand(requests.length === 0, `${label}: asks for ${requests}`);
      demand(!measured.pageScrollsSideways && measured.tooWide.length === 0, `${label}: too wide: ${measured.tooWide}`);
      demand(JSON.stringify([...measured.games].sort()) === JSON.stringify([...GAMES].sort()), `${label}: games ${measured.games}`);
      demand(JSON.stringify(measured.cardNames) === JSON.stringify(GAMES), `${label}: cards ${measured.cardNames}`);
      demand(measured.askCounts.every((count) => count >= 1), `${label}: a game has no question`);
      // 今晚只有一条路线：两对来过的朋友，共四个人
      demand(measured.routes.length === 1, `${label}: routes ${measured.routes}`);
      demand(measured.codeWidthsPx.length === 4 && [...measured.codeWidthsPx, ...measured.codeHeightsPx].every((size) => size >= SMALLEST_CODE_PX), `${label}: codes ${measured.codeWidthsPx}`);
      demand(measured.smallestFontPx >= SMALLEST_FONT_PX, `${label}: smallest text ${measured.smallestFontPx} px`);
      const missingMarkers = MARKED_GAMES.filter((game) => !measured.text.includes(`File: [file of ${game}]`));
      console.log(`${label}: no page error, no request, no sideways scroll, ${measured.games.length} games, ${measured.cardNames.length} cards, codes ${measured.codeWidthsPx.join('/')} px, smallest text ${measured.smallestFontPx} px, markers still open: ${MARKED_GAMES.length - missingMarkers.length}`);
      if (width === 1280) await checkCodes(page, colorScheme);
      await context.close();
    }
  }

  const context = await browser.newContext({ offline: true });
  const page = await context.newPage();
  await page.goto(SHEET_URL);
  for (const format of ['A4', 'Letter']) {
    const pdfPath = path.join(__dirname, `print-${format}.pdf`);
    await page.pdf({ path: pdfPath, format, printBackground: true, margin: { top: '9mm', bottom: '9mm', left: '10mm', right: '10mm' } });
    console.log(`printed on ${format}: ${pdfPath}`);
  }
  await page.emulateMedia({ media: 'print' });
  const printed = await page.evaluate(measurePage);
  const printedCodesMm = printed.codeWidthsPx.map((size) => size * MM_PER_CSS_PX * CODE_SHARE_OF_SVG);
  demand(printedCodesMm.every((size) => size >= SMALLEST_PRINTED_CODE_MM), `printed codes ${printedCodesMm} mm`);
  console.log(`print: each code is ${printedCodesMm[0].toFixed(1)} mm wide without its white edge, smallest text ${(printed.smallestFontPx * 0.75).toFixed(1)} pt`);
  await browser.close();
})();
