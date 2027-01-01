// 检查 tonight-one-new-friend.html：从文件地址打开、不发请求、手机宽度不横向滚动、
// 填写的内容出现在 "Your answers as text" 里、打印在 Letter 与 A4 上各是一页。有任何问题时进程以错误终止。
// 用法：node check-sheet-4.cjs
const assert = require('node:assert/strict')
const { execFileSync } = require('node:child_process')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { chromium } = require('/opt/node-tools/node_modules/playwright')

const SHEET = path.resolve(__dirname, '../files/tonight-one-new-friend.html')
const SHEET_URL = pathToFileURL(SHEET).href
const WIDTHS = [360, 844, 1280]
const SCHEMES = ['light', 'dark']
const PAPERS = ['Letter', 'A4']
const SMALLEST_TEXT_PX = 14
const TEXT_FIELDS = 17
const CHOICES = 2
// 供一页纸上手写的字段：横线的高度不低于这个值
const SMALLEST_WRITING_LINE_PT = 14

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
    const texts = Array.from(document.querySelectorAll('h1, h2, p, label, .question, .small, .hint, code, input[type="text"], textarea, button'))
    const radios = Array.from(document.querySelectorAll('.choices label'))
    return {
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      textFields: document.querySelectorAll('[data-label]').length,
      choices: document.querySelectorAll('[data-choice]').length,
      smallestTextPx: Math.min(...texts.map((element) => Number.parseFloat(getComputedStyle(element).fontSize))),
      smallestChoiceHeightPx: Math.min(...radios.map((element) => element.getBoundingClientRect().height)),
      blankText: document.getElementById('answersText').value,
    }
  })
  const label = `width ${width}, ${scheme}`
  assert.deepEqual(errors, [], `${label}: page errors`)
  assert.deepEqual(requests, [], `${label}: requests`)
  assert.equal(measured.scrollWidth, measured.clientWidth, `${label}: the page scrolls sideways`)
  assert.equal(measured.textFields, TEXT_FIELDS, `${label}: text fields`)
  assert.equal(measured.choices, CHOICES, `${label}: choices`)
  assert.ok(measured.smallestTextPx >= SMALLEST_TEXT_PX, `${label}: smallest text ${measured.smallestTextPx} px`)
  assert.ok(measured.smallestChoiceHeightPx >= 44, `${label}: a choice is ${measured.smallestChoiceHeightPx} px high`)
  assert.equal(measured.blankText.split('(left blank)').length - 1, TEXT_FIELDS + CHOICES, `${label}: an untouched sheet names every field as left blank`)

  // 真实的点击与键盘输入：一个单选、两个单行字段、一个多行字段
  await page.getByRole('radio', { name: "Wednesday's file 15", exact: true }).check()
  await page.getByLabel('"What is this?"').fill('A cat that breaks cups')
  await page.getByLabel('"There is time for one more game. Which one?"').fill('none')
  await page.getByLabel("E's own words, and anything else").fill('再来一局\nThe cat looked at me and I laughed.')
  const filledText = await page.locator('#answersText').inputValue()
  assert.ok(filledText.startsWith('The evening of 1 January with one new friend, E\n\nBefore E sits down\n'), `${label}: the head of the text`)
  assert.ok(filledText.includes("- The cat game's file of this evening: Wednesday's file 15"), `${label}: the choice`)
  assert.ok(filledText.includes("1. Ten seconds with the title of Don't You Dare!\n- What is this: A cat that breaks cups\n- Who is in it: (left blank)"), `${label}: a one-line field, and a field left blank stays named`)
  assert.ok(filledText.includes('At the end\n- One more game: none'), `${label}: the field for one more game`)
  assert.ok(filledText.includes("- E's own words: 再来一局\nThe cat looked at me and I laughed."), `${label}: the field of several lines`)
  assert.ok(filledText.includes('- Files that the key 0 saved: (left blank)'), `${label}: an untouched choice stays named`)

  await page.getByRole('button', { name: 'Select the text' }).click()
  const selected = await page.evaluate(() => {
    const box = document.getElementById('answersText')
    return box.value.slice(box.selectionStart, box.selectionEnd) === box.value && document.activeElement === box
  })
  assert.ok(selected, `${label}: the button selects the whole text`)
  console.log(`${label}: no page error, no request, no sideways scroll, ${measured.textFields} text fields and ${measured.choices} choices, smallest text ${measured.smallestTextPx} px, smallest choice ${measured.smallestChoiceHeightPx} px high, typed answers appear in the text`)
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
    assert.ok(printedText.includes('Before E sits down'), `printed on ${paper}: the first block is on the page`)
    assert.ok(printedText.includes('4. Open After Ten'), `printed on ${paper}: the fourth step is on the page`)
    assert.ok(printedText.includes('Files that the key 0 saved') || printedText.includes('press the key 0'), `printed on ${paper}: the last question is on the page`)
    assert.ok(!printedText.includes('Your answers as text'), `printed on ${paper}: the text box stays off the paper`)
    console.log(`printed on ${paper}: 1 page, ${pdfPath}`)
  }
  // 打印时每条手写的横线有足够的高度
  await page.emulateMedia({ media: 'print' })
  const lineHeightsPx = await page.evaluate(() => Array.from(document.querySelectorAll('input[type="text"]')).map((field) => field.getBoundingClientRect().height))
  const smallestLinePt = Math.min(...lineHeightsPx) * 72 / 96
  assert.ok(smallestLinePt >= SMALLEST_WRITING_LINE_PT, `printed: a writing line is ${smallestLinePt} pt high`)
  console.log(`printed: ${lineHeightsPx.length} writing lines, the lowest ${smallestLinePt} pt high`)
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
