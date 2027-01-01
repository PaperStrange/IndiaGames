// 检查今晚的说明页：没有 page error，页面本身不横向滚动，表格有四行
const { chromium } = require('playwright');

const SHEET_URL = 'file:///home/user/IndiaGames/.scratch/table/files/tonight-play-sheet.html';
const VIEWPORT_WIDTHS = [360, 844, 1280];

(async () => {
  const browser = await chromium.launch();
  for (const width of VIEWPORT_WIDTHS) {
    const context = await browser.newContext({ viewport: { width, height: 800 }, offline: true });
    const page = await context.newPage();
    const pageErrors = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));
    await page.goto(SHEET_URL);
    const measured = await page.evaluate(() => ({
      pageScrollsSideways: document.documentElement.scrollWidth > window.innerWidth,
      rowCount: document.querySelectorAll('tbody tr').length,
      smallestFontPx: Math.min(...[...document.querySelectorAll('p, li, td, th')].map((node) => parseFloat(getComputedStyle(node).fontSize))),
    }));
    if (pageErrors.length > 0 || measured.pageScrollsSideways || measured.rowCount !== 4) {
      throw new Error(`width ${width}: ${JSON.stringify({ pageErrors, measured })}`);
    }
    console.log(`width ${width}: no page error, no sideways scroll of the page, ${measured.rowCount} rows, smallest text ${measured.smallestFontPx} px`);
    await context.close();
  }
  await browser.close();
})();
