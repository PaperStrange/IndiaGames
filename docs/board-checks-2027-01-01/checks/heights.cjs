// 量出每个 view 在手机宽度与 laptop 宽度下的页面高度，以及 view "In one picture" 里两个列表开始的位置
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { chromium } = require('/opt/node-tools/node_modules/playwright')

const PAGE_URL = pathToFileURL(path.resolve(__dirname, '../index.html')).href
const VIEWPORTS = [{ width: 360, height: 800 }, { width: 1280, height: 800 }]

async function main() {
  const browser = await chromium.launch()
  for (const viewport of VIEWPORTS) {
    const context = await browser.newContext({ viewport })
    for (const view of ['board', 'picture', 'gantt']) {
      const page = await context.newPage()
      await page.goto(`${PAGE_URL}#${view}`)
      const facts = await page.evaluate(() => {
        const topOf = (id) => Math.round(document.getElementById(id).getBoundingClientRect().top + window.scrollY)
        const result = { pageHeight: document.documentElement.scrollHeight }
        if (location.hash === '#picture') Object.assign(result, { news: topOf('news-title'), running: topOf('running'), yours: topOf('yours') })
        return result
      })
      console.log(`${viewport.width} px, ${view}: ${JSON.stringify(facts)}`)
      await page.close()
    }
    await context.close()
  }
  await browser.close()
}

main()
