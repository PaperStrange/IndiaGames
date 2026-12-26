const { chromium } = require('/opt/node-tools/node_modules/playwright')
const path = require('node:path')
const assert = require('node:assert')

const filePath = path.resolve(process.argv[2])

async function main() {
  const browser = await chromium.launch()
  const context = await browser.newContext({ acceptDownloads: true, viewport: { width: 1280, height: 720 } })
  const page = await context.newPage()
  const problems = []
  page.on('pageerror', error => problems.push('pageerror: ' + error.message))
  page.on('console', message => {
    if (message.type() === 'error') problems.push('console: ' + message.text())
  })

  // 与 owner 双击文件相同：通过 file:// 地址打开
  // 第三个参数是地址末尾的 query，例如 ?look=slant
  await page.goto('file://' + filePath + (process.argv[4] || ''))
  await page.waitForSelector('canvas', { timeout: 15000 })
  await page.waitForTimeout(2000)
  const hasGame = await page.evaluate(() => typeof window.game !== 'undefined')

  // 第二个参数为 no-log 时只检查页面能否打开；否则按 0 保存 session log，浏览器应当开始一次下载
  let logFileName = 'not asked for'
  if (process.argv[3] !== 'no-log') {
    const downloadPromise = page.waitForEvent('download', { timeout: 10000 })
    await page.keyboard.press('Digit0')
    const download = await downloadPromise
    logFileName = download.suggestedFilename()
  }

  console.log('canvas: yes, window.game: ' + hasGame + ', log file: ' + logFileName)
  console.log('problems: ' + JSON.stringify(problems))
  assert.strictEqual(problems.length, 0)
  await browser.close()
}

main()
