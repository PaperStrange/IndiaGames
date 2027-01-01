// 检查 after-the-play-30-december.html：从文件地址打开、不发请求、手机宽度不横向滚动、
// 填写的内容出现在 "Your answers as text" 里、打印在 Letter 与 A4 上各是一页。有任何问题时进程以错误终止。
// 用法：node check-sheet-3.cjs
const assert = require('node:assert/strict')
const { execFileSync } = require('node:child_process')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { chromium } = require('/opt/node-tools/node_modules/playwright')

const SHEET = path.resolve(__dirname, '../files/after-the-play-30-december.html')
const SHEET_URL = pathToFileURL(SHEET).href
const WIDTHS = [360, 844, 1280]
const SCHEMES = ['light', 'dark']
const PAPERS = ['Letter', 'A4']
const SMALLEST_TEXT_PX = 14

function countPages(pdfPath) {
  const report = execFileSync('pdfinfo', [pdfPath], { encoding: 'utf8' })
  return Number(report.match(/^Pages:\s+(\d+)$/m)[1])
}

async function checkScreen(browser, width, scheme) {
  const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: scheme })
  const page = await context.newPage()
  const errors = []
  const requests = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
  page.on('request', (request) => { if (request.url() !== SHEET_URL) requests.push(request.url()) })
  await page.goto(SHEET_URL)

  const measured = await page.evaluate(() => {
    // radio 没有文字，所以只量带文字的元素
    const texts = Array.from(document.querySelectorAll('h1, h2, p, label, .question, .small, .hint, input[type="text"], textarea, button'))
    return {
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      textFields: document.querySelectorAll('[data-label]').length,
      choices: document.querySelectorAll('[data-choice]').length,
      smallestTextPx: Math.min(...texts.map((element) => Number.parseFloat(getComputedStyle(element).fontSize))),
      blankText: document.getElementById('answersText').value,
    }
  })
  const label = `width ${width}, ${scheme}`
  assert.deepEqual(errors, [], `${label}: page errors`)
  assert.deepEqual(requests, [], `${label}: requests`)
  assert.equal(measured.scrollWidth, measured.clientWidth, `${label}: the page scrolls sideways`)
  assert.equal(measured.textFields, 28, `${label}: text fields`)
  assert.equal(measured.choices, 2, `${label}: choices`)
  assert.ok(measured.smallestTextPx >= SMALLEST_TEXT_PX, `${label}: smallest text ${measured.smallestTextPx} px`)
  assert.equal(measured.blankText.split('(left blank)').length - 1, 30, `${label}: an untouched sheet names every field as left blank`)

  // 真实的点击与键盘输入：一个单选、一个单行字段、一个多行字段
  await page.getByRole('radio', { name: 'no', exact: true }).check()
  const friendC = page.locator('[data-section="Friend C (friends of 29 December)"]')
  await friendC.getByLabel('"There is time for one more game." Which one?').fill('Lift Your End!')
  await friendC.getByLabel('In their own words').fill('再来一局\nIt broke again and we laughed.')
  const filledText = await page.locator('#answersText').inputValue()
  assert.ok(filledText.includes("- Saturday's two friends (A and B) played Lift Your End! that evening: no"), `${label}: the choice`)
  assert.ok(filledText.includes('Friend C (friends of 29 December)\n- One more game: Lift Your End!'), `${label}: the one-line field`)
  assert.ok(filledText.includes('- Their own words: 再来一局\nIt broke again and we laughed.'), `${label}: the field of several lines`)
  assert.ok(filledText.includes('Friend A (pair of 28 December)\n- One more game: (left blank)'), `${label}: an empty field stays named`)

  await page.getByRole('button', { name: 'Select the text' }).click()
  const selected = await page.evaluate(() => {
    const box = document.getElementById('answersText')
    return box.value.slice(box.selectionStart, box.selectionEnd) === box.value && document.activeElement === box
  })
  assert.ok(selected, `${label}: the button selects the whole text`)
  console.log(`${label}: no page error, no request, no sideways scroll, ${measured.textFields} text fields and ${measured.choices} choices, smallest text ${measured.smallestTextPx} px, typed answers appear in the text`)
  await context.close()
}

async function checkPrint(browser) {
  const page = await browser.newPage()
  await page.goto(SHEET_URL)
  for (const paper of PAPERS) {
    const pdfPath = path.resolve(__dirname, `print-${paper}.pdf`)
    await page.pdf({ path: pdfPath, format: paper, preferCSSPageSize: false })
    const pages = countPages(pdfPath)
    assert.equal(pages, 1, `printed on ${paper}: ${pages} pages`)
    const printedText = execFileSync('pdftotext', ['-layout', pdfPath, '-'], { encoding: 'utf8' })
    assert.ok(printedText.includes('Friend D'), `printed on ${paper}: the fourth friend is on the page`)
    assert.ok(printedText.includes('The eleven games'), `printed on ${paper}: the list of games is on the page`)
    assert.ok(!printedText.includes('Your answers as text'), `printed on ${paper}: the text box stays off the paper`)
    console.log(`printed on ${paper}: 1 page, ${pdfPath}`)
  }
  await page.close()
}

async function main() {
  const browser = await chromium.launch()
  for (const width of WIDTHS) {
    for (const scheme of SCHEMES) {
      await checkScreen(browser, width, scheme)
    }
  }
  await checkPrint(browser)
  await browser.close()
}

main()
