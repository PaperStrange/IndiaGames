// 检查 view "Now"：它是打开页面时的第一个 view。操作用真实的 tap 与 click。有任何问题时进程以错误终止。
// 每条问题开头方括号里的数字是它所属的一类：
// [1] 打开时的 view、tab、hash、重新加载与返回  [2] 没有 error、warning 与请求  [3] 不横向滚动，文字互不重叠并留在外框里
// [4] 文字至少 14 px，对比度至少 4.5  [5] 可点的元素至少 44 px 见方  [6] 可见的字数，以及一段文字的字数
// [7] 1280 x 720 的窗口不滚动就看得到每个 decision  [8] 每个 option、fold、日子的标签与 link 回应一次点击
// [9] 显示的内容与数据相同
const fs = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { chromium } = require('/opt/node-tools/node_modules/playwright')

const PAGE_PATH = path.resolve(__dirname, '../index.html')
const PAGE_URL = pathToFileURL(PAGE_PATH).href
const VIEWPORTS = [{ width: 390, height: 844, touch: true }, { width: 1280, height: 720, touch: false }]
const COLOR_SCHEMES = ['light', 'dark']
const OTHER_WIDTHS = [360, 600, 720, 999, 1000, 1600]
const SMALLEST_TEXT = 14
const SMALLEST_CONTRAST = 4.5
const SMALLEST_TARGET = 44
const MOST_WORDS = 350
const MOST_WORDS_IN_BLOCK = 20
const DATA_START = '// ---- 数据：改计划时只改这一段 ----'
const DATA_END = '// ---- 数据到此为止 ----'
const DATA_NAMES = ['DECISIONS', 'SMALL_QUESTIONS', 'GAMES', 'STRIP', 'CHATS', 'USAGE', 'STEP_BACK_PAGE', 'LEAD_CHAT']

async function readData() {
  const source = fs.readFileSync(PAGE_PATH, 'utf8')
  const start = source.indexOf(DATA_START)
  const end = source.indexOf(DATA_END)
  if (start === -1 || end === -1) throw new Error('the data block has lost a marker comment')
  return import(`data:text/javascript;charset=utf-8,${encodeURIComponent(`${source.slice(start, end)}\nexport { ${DATA_NAMES.join(', ')} }`)}`)
}

// 在浏览器内运行：测量 #panel-now 与 tab 里所有可见的文字与可点的元素
function measure({ smallestText, smallestContrast, smallestTarget, mostWordsInBlock }) {
  const problems = []
  const panel = document.getElementById('panel-now')
  const viewportWidth = document.documentElement.clientWidth
  if (document.documentElement.scrollWidth > viewportWidth) problems.push('[3] the page scrolls sideways')

  const channel = (value) => {
    const share = value / 255
    return share <= 0.03928 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4
  }
  const parse = (color) => color.match(/[\d.]+/g).map(Number)
  const luminance = ([red, green, blue]) => 0.2126 * channel(red) + 0.7152 * channel(green) + 0.0722 * channel(blue)
  const contrastOf = (node) => {
    let ground = null
    for (let current = node; current && ground === null; current = current.parentElement) {
      const parts = parse(getComputedStyle(current).backgroundColor)
      if (parts.length === 3 || parts[3] === 1) ground = luminance(parts)
    }
    if (ground === null) throw new Error('no opaque background found')
    const ink = luminance(parse(getComputedStyle(node).color))
    return (Math.max(ink, ground) + 0.05) / (Math.min(ink, ground) + 0.05)
  }

  const wordsOf = (text) => text.split(/\s+/).filter((part) => /[\p{L}\p{N}]/u.test(part)).length
  const texts = []
  let words = 0
  let smallestFont = Infinity
  let lowestContrast = Infinity
  const blocks = new Map()
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) {
    const node = walker.currentNode
    const holder = node.parentElement
    if (!node.data.trim() || holder.closest('script, style') || !holder.checkVisibility()) continue
    if (!panel.contains(node) && holder.closest('header') === null) {
      problems.push(`[1] text of another view shows: "${node.data.trim().slice(0, 40)}"`)
      continue
    }
    const label = node.data.trim().slice(0, 50)
    const size = parseFloat(getComputedStyle(holder).fontSize)
    const contrast = contrastOf(holder)
    smallestFont = Math.min(smallestFont, size)
    lowestContrast = Math.min(lowestContrast, contrast)
    if (size < smallestText) problems.push(`[4] ${size} px: "${label}"`)
    if (contrast < smallestContrast) problems.push(`[4] contrast ${contrast.toFixed(2)}: "${label}"`)
    if (panel.contains(node)) {
      words += wordsOf(node.data)
      // 一段文字：最近的一个 display 不是 inline 的外框
      let block = holder
      while (getComputedStyle(block).display === 'inline') block = block.parentElement
      blocks.set(block, (blocks.get(block) ?? 0) + wordsOf(node.data))
    }
    const range = document.createRange()
    range.selectNodeContents(node)
    for (const rect of range.getClientRects()) {
      texts.push({ node, label, rect })
      if (rect.left < 0 || rect.right > viewportWidth) problems.push(`[3] text leaves the window: "${label}"`)
      for (let box = holder; box !== panel && box !== document.body; box = box.parentElement) {
        if (getComputedStyle(box).display === 'contents') continue
        const edge = box.getBoundingClientRect()
        if (rect.left < edge.left - 0.5 || rect.right > edge.right + 0.5 || rect.top < edge.top - 3 || rect.bottom > edge.bottom + 3) problems.push(`[3] text outside its box: "${label}" in ${box.tagName}.${box.className}`)
      }
    }
  }
  let longestBlock = 0
  for (const [block, count] of blocks) {
    longestBlock = Math.max(longestBlock, count)
    if (count > mostWordsInBlock) problems.push(`[6] a block of ${count} words: "${block.textContent.slice(0, 50)}"`)
  }
  for (let i = 0; i < texts.length; i += 1) {
    for (let j = i + 1; j < texts.length; j += 1) {
      if (texts[i].node === texts[j].node) continue
      const a = texts[i].rect
      const b = texts[j].rect
      if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 4) problems.push(`[3] text overlap: "${texts[i].label}" / "${texts[j].label}"`)
    }
  }

  const targets = [...document.querySelectorAll('header button, #panel-now button, #panel-now a, #panel-now summary')].filter((node) => node.checkVisibility())
  const boxes = targets.map((node) => ({ label: node.textContent.trim(), box: node.getBoundingClientRect() }))
  for (const { label, box } of boxes) {
    if (box.width < smallestTarget || box.height < smallestTarget) problems.push(`[5] ${box.width.toFixed(1)} x ${box.height.toFixed(1)} px: "${label}"`)
    if (box.left < 0 || box.right > viewportWidth) problems.push(`[3] a target leaves the window: "${label}"`)
  }
  for (let i = 0; i < boxes.length; i += 1) {
    for (let j = i + 1; j < boxes.length; j += 1) {
      const a = boxes[i].box
      const b = boxes[j].box
      if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) problems.push(`[5] targets overlap: "${boxes[i].label}" / "${boxes[j].label}"`)
    }
  }
  return { problems, words, longestBlock, smallestFont, lowestContrast, targets: targets.length, height: document.documentElement.scrollHeight }
}

async function runOnce(browser, data, viewport, colorScheme) {
  const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height }, hasTouch: viewport.touch, isMobile: viewport.touch, colorScheme })
  if (!viewport.touch) await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  const problems = []
  const expect = (condition, problem) => {
    if (!condition) problems.push(problem)
  }
  const press = (locator) => (viewport.touch ? locator.tap() : locator.click())
  const settle = (page) => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))
  const limits = { smallestText: SMALLEST_TEXT, smallestContrast: SMALLEST_CONTRAST, smallestTarget: SMALLEST_TARGET, mostWordsInBlock: MOST_WORDS_IN_BLOCK }
  // 一次点击打开的外部地址在这里记下并中止：检查不向任何 server 发送请求
  const visited = []
  await context.route(/^https?:/, (route) => {
    visited.push(route.request().url())
    return route.abort()
  })
  const open = async (hash) => {
    const page = await context.newPage()
    page.on('pageerror', (error) => problems.push(`[2] page error: ${error.message}`))
    page.on('console', (message) => ['error', 'warning'].includes(message.type()) && problems.push(`[2] console ${message.type()}: ${message.text()}`))
    page.on('request', (request) => request.url().split('#')[0] !== PAGE_URL && !request.url().startsWith('data:') && problems.push(`[2] request: ${request.url()}`))
    await page.goto(`${PAGE_URL}${hash}`)
    await settle(page)
    return page
  }
  const shownPanels = (page) => page.evaluate(() => [...document.querySelectorAll('[role="tabpanel"]')].filter((panel) => panel.checkVisibility()).map((panel) => panel.id).join())

  const page = await open('')
  expect(await shownPanels(page) === 'panel-now', `[1] the page opens with ${await shownPanels(page)}`)
  const first = await page.evaluate(measure, limits)
  problems.push(...first.problems)
  expect(first.words <= MOST_WORDS, `[6] ${first.words} words in sight`)
  expect(await page.locator('#panel-now details[open]').count() === 0, '[6] a fold is open when the page opens')

  // [7] [9] 每个 decision 的问题、option 与建议
  const open_ = data.DECISIONS.filter((decision) => decision.answer === null)
  expect(await page.locator('.decision').count() === open_.length, '[9] the number of decision cards differs from the data')
  let lowestCard = 0
  for (const decision of open_) {
    const card = page.locator(`#decide-${decision.id}`)
    const box = await card.boundingBox()
    lowestCard = Math.max(lowestCard, box.y + box.height)
    if (!viewport.touch) expect(box.y >= 0 && box.y + box.height <= viewport.height, `[7] decision ${decision.id} ends at ${Math.round(box.y + box.height)} px`)
    expect(await card.locator('h3').textContent() === decision.question, `[9] decision ${decision.id} shows another question`)
    expect((await card.locator('.choice').allTextContents()).join() === decision.options.map((option) => option.text).join(), `[9] decision ${decision.id} shows other options`)
    const advised = card.locator('.choice.advised')
    expect(await advised.count() === 1 && await advised.textContent() === decision.options.find((option) => option.key === decision.advised).text, `[9] decision ${decision.id} marks another option`)
    expect(await advised.locator('svg.sign:not(.picked)').isVisible(), `[9] the advice of decision ${decision.id} has no sign`)
    const headText = await card.locator('.decision-head').textContent()
    if (decision.held !== undefined) expect(headText === `${decision.id}Held by you` && await card.locator('.held svg.sign').isVisible(), `[9] decision ${decision.id} is held and shows "${headText}"`)
    else if (decision.due === null) expect(headText === `${decision.id}${decision.dueText}`, `[9] decision ${decision.id} shows "${headText}"`)
    else expect(headText.startsWith(`${decision.id}${Number(decision.due.slice(-2))} `), `[9] decision ${decision.id} shows "${headText}"`)
    const noteLines = await card.locator('.note-line').allTextContents()
    expect(noteLines.join() === (decision.note === undefined ? '' : `Your note: ${decision.note.line}`), `[9] decision ${decision.id} shows another note: "${noteLines.join()}"`)
  }

  // [9] 回答过的 decision：一行短句，在所有 card 的下面
  const answered = data.DECISIONS.filter((decision) => decision.answer !== null)
  expect(await page.locator('#answered details').count() === answered.length, '[9] the number of answered decisions differs from the data')
  for (const { id, answer } of answered) {
    const line = page.locator(`#answered-${id} summary`)
    expect(await line.textContent() === `${id}. ${answer.text}` && await line.locator('.answered-sign').isVisible(), `[9] the answered decision ${id} shows another line`)
    expect((await line.boundingBox()).y >= lowestCard, `[9] the answered decision ${id} stands above an open one`)
  }

  // [8] 每个 option：点一下选中，回答出现在下端的一行里，card 不移动
  const pressed = { options: 0, folds: 0, steps: 0, links: 0, tabs: 0 }
  for (const decision of open_) {
    const card = page.locator(`#decide-${decision.id}`)
    for (const option of decision.options) {
      const button = card.locator('.choice', { has: page.getByText(option.text, { exact: true }) })
      await button.scrollIntoViewIfNeeded()
      // 在页面里的位置，与窗口滚动到哪里无关
      const placeOf = () => card.evaluate((node) => node.getBoundingClientRect().top + window.scrollY)
      const before = await placeOf()
      await press(button)
      await settle(page)
      pressed.options += 1
      expect(await button.getAttribute('aria-pressed') === 'true' && await card.locator('.choice[aria-pressed="true"]').count() === 1, `[8] "${option.text}" of decision ${decision.id} is not the one that is pressed`)
      expect(await button.locator('.picked').isVisible(), `[8] "${option.text}" shows no mark when it is pressed`)
      expect((await page.locator('#reply-text').textContent()).includes(` ${decision.id}: ${option.text}.`), `[8] the reply does not hold "${option.text}"`)
      expect(Math.abs(await placeOf() - before) < 1, `[8] decision ${decision.id} moves under the finger`)
    }
  }
  const withReply = await page.evaluate(measure, limits)
  // 回答的一行浮在 card 之上，所以这里只看它自己的文字与按钮
  problems.push(...withReply.problems.filter((problem) => /^\[[45]\] (contrast|\d)/.test(problem)))
  const replyBox = await page.locator('#reply').boundingBox()
  expect(replyBox.y >= 0 && replyBox.y + replyBox.height <= viewport.height + 1, '[8] the reply is off the screen')
  await press(page.locator('#reply-copy'))
  await page.waitForFunction(() => document.getElementById('reply-note').textContent !== '')
  const copyNote = await page.locator('#reply-note').textContent()
  // 鼠标的一组允许剪贴板，触屏的一组不允许：两种回答都有一句话
  if (viewport.touch) expect(copyNote.startsWith('Select the text'), `[8] without the clipboard the reply says "${copyNote}"`)
  else {
    expect(copyNote.startsWith('Copied'), `[8] with the clipboard the reply says "${copyNote}"`)
    expect(await page.evaluate(() => navigator.clipboard.readText()) === await page.locator('#reply-text').textContent(), '[8] the clipboard holds another text')
  }
  expect((await page.locator('#reply-chat').getAttribute('href')) === data.LEAD_CHAT, '[8] the reply leads to another chat')
  for (const decision of open_) {
    await press(page.locator(`#decide-${decision.id} .choice[aria-pressed="true"]`))
  }
  expect(!(await page.locator('#reply').isVisible()), '[8] the reply stays when nothing is picked')

  // [8] 每个 fold
  const folds = page.locator('#panel-now details')
  for (let index = 0; index < await folds.count(); index += 1) {
    const fold = folds.nth(index)
    const summary = fold.locator('summary')
    const name = `${await summary.textContent()} (${index + 1})`
    await press(summary)
    pressed.folds += 1
    expect(await fold.locator(':scope > :not(summary)').first().isVisible(), `[8] a tap on the fold ${name} shows nothing`)
  }
  // 从页面的开头测量：滚动之后，顶端的 tab 会盖在内容之上
  const toStart = async () => {
    await page.evaluate(() => window.scrollTo(0, 0))
    await settle(page)
  }
  await toStart()
  const unfolded = await page.evaluate(measure, { ...limits, mostWordsInBlock: Infinity })
  problems.push(...unfolded.problems.map((problem) => `${problem} (all folds open)`))
  for (const decision of open_) expect((await page.locator(`#decide-${decision.id} .fold`).textContent()).includes(decision.why), `[9] decision ${decision.id} shows another reason`)
  for (const decision of open_) {
    const spoken = decision.held ?? decision.note
    if (spoken !== undefined) expect((await page.locator(`#decide-${decision.id} .fold`).textContent()).includes(`“${spoken.words}”`), `[9] decision ${decision.id}: the owner's words are missing`)
  }
  for (const { id, question, answer } of answered) {
    const text = await page.locator(`#answered-${id}`).textContent()
    for (const part of [question, `“${answer.words}”`, answer.follows]) expect(text.includes(part), `[9] the answered decision ${id} misses "${part.slice(0, 40)}"`)
  }
  for (const text of data.SMALL_QUESTIONS) expect((await page.locator('#decide-folds').textContent()).includes(text), `[9] the small question "${text}" is missing`)
  for (const game of data.GAMES) expect((await page.locator('#games-folds').textContent()).includes(game.said), `[9] ${game.name}: the words of the friends are missing`)
  for (let index = 0; index < await folds.count(); index += 1) await press(folds.nth(index).locator('summary'))
  expect(await page.locator('#panel-now details[open]').count() === 0, '[8] a second tap leaves a fold open')

  // [9] 游戏
  expect((await page.locator('#going tr b').allTextContents()).join() === data.GAMES.filter((game) => game.goesOn).map((game) => game.name).join(), '[9] the table shows other games')
  expect((await page.locator('#resting b').allTextContents()).join() === data.GAMES.filter((game) => !game.goesOn).map((game) => game.name).join(), '[9] the list of resting games differs')

  // [8] [9] 日子：31 格，标签从它的日子的左边开始，点一下显示说明
  const cells = page.locator('.cell')
  expect(await cells.count() === 31, `[9] ${await cells.count()} days show`)
  for (const entry of data.STRIP) {
    const button = page.locator(`.step.${entry.kind}`, { has: page.getByText(entry.label, { exact: true }) })
    await press(button)
    await settle(page)
    pressed.steps += 1
    const facts = page.locator('#step-facts')
    expect(await button.getAttribute('aria-expanded') === 'true' && await facts.isVisible() && (await facts.textContent()).includes(entry.text), `[8] a tap on "${entry.label}" does not show its text`)
    const factsBox = await facts.boundingBox()
    expect(factsBox.y >= 0 && factsBox.y + factsBox.height <= viewport.height + 1, `[8] the text of "${entry.label}" is off the screen`)
    if (viewport.width >= 1000) {
      const dayBox = await cells.nth(Number(entry.from.slice(-2)) - 1).boundingBox()
      const labelBox = await button.boundingBox()
      expect(Math.abs(labelBox.x - dayBox.x) < 1.5, `[9] "${entry.label}" hangs ${Math.round(labelBox.x - dayBox.x)} px beside its day`)
    }
  }
  await toStart()
  const withFacts = await page.evaluate(measure, { ...limits, mostWordsInBlock: Infinity })
  problems.push(...withFacts.problems.map((problem) => `${problem} (with a step open)`))
  await press(page.locator('.step[aria-expanded="true"]'))
  expect(!(await page.locator('#step-facts').isVisible()), '[8] a second tap leaves the text of a step open')
  // 一步通向 "In one picture" 里的同一步，返回时回到 "Now"
  await press(page.locator('.step', { has: page.getByText('Kit check', { exact: true }) }))
  await press(page.locator('#step-facts a[href="#yours-kit-check"]'))
  await settle(page)
  expect(await shownPanels(page) === 'panel-picture', '[8] the link of a step does not open the older text')
  await page.goBack()
  await settle(page)
  expect(await shownPanels(page) === 'panel-now', '[1] the way back does not show the first view')

  // [8] 每个 chat 的 link 打开一个新的窗口
  for (const chat of data.CHATS) {
    const link = page.locator('#chats .link', { has: page.getByText(chat.name, { exact: true }) })
    const [popup] = await Promise.all([context.waitForEvent('page'), press(link)])
    await popup.waitForEvent('close', { timeout: 1 }).catch(() => undefined)
    await popup.close()
    pressed.links += 1
    expect(visited.at(-1) === chat.href, `[8] a tap on ${chat.name} asks for ${visited.at(-1)}`)
  }

  // [9] usage
  const gauge = await page.evaluate(() => document.querySelector('.gauge i').getBoundingClientRect().width / document.querySelector('.gauge').clientWidth)
  expect(Math.abs(gauge * 100 - data.USAGE.percent) < 0.5, `[9] the gauge fills ${(gauge * 100).toFixed(1)}%`)
  expect((await page.locator('.usage-head').textContent()).includes(`${data.USAGE.percent}%`), '[9] the gauge names another figure')

  // [1] tab、hash 与重新加载
  for (const view of ['board', 'picture', 'gantt', 'now']) {
    await press(page.locator(`#tab-${view}`))
    await settle(page)
    pressed.tabs += 1
    expect(await shownPanels(page) === `panel-${view}`, `[1] a tap on the tab ${view} shows ${await shownPanels(page)}`)
    expect(await page.evaluate(() => location.hash) === `#${view}`, `[1] the tab ${view} sets another hash`)
    if (view === 'board') {
      expect(!(await page.locator('#stamp').isVisible()), '[1] the long text of the board shows before a tap')
      await press(page.locator('#stamp-fold summary'))
      expect(await page.locator('#stamp').isVisible(), '[1] the long text of the board does not open')
      const fold = await page.locator('#stamp-fold summary').boundingBox()
      expect(fold.height >= SMALLEST_TARGET, `[5] the fold of the board is ${fold.height} px high`)
      await press(page.locator('#stamp-fold summary'))
    }
  }
  await page.evaluate(() => window.scrollTo(0, 300))
  await settle(page)
  const scrolled = await page.evaluate(() => window.scrollY)
  await page.reload()
  await settle(page)
  expect(await shownPanels(page) === 'panel-now' && Math.abs(await page.evaluate(() => window.scrollY) - scrolled) < 2, `[1] a reload moves the page from ${scrolled}`)
  await page.close()

  // [3] 其他宽度
  if (colorScheme === 'light' && !viewport.touch) {
    for (const width of OTHER_WIDTHS) {
      const other = await open('#now')
      await other.setViewportSize({ width, height: 800 })
      await settle(other)
      problems.push(...(await other.evaluate(measure, limits)).problems.map((problem) => `${problem} (at ${width} px)`))
      await other.close()
    }
  }
  await context.close()
  const unique = [...new Set(problems)]
  return [
    `${viewport.width} x ${viewport.height}${viewport.touch ? ' touch' : ''}, ${colorScheme}: ${first.words} words in sight, longest block ${first.longestBlock}, smallest text ${first.smallestFont} px, lowest contrast ${Math.min(first.lowestContrast, unfolded.lowestContrast, withFacts.lowestContrast).toFixed(2)}, ${first.targets} targets in sight, decisions end at ${Math.round(lowestCard)} px, page ${first.height} px, pressed ${JSON.stringify(pressed)}, copy: "${copyNote}", ${unique.length} problems`,
    ...unique.map((problem) => `  ${problem}`),
  ]
}

async function main() {
  const data = await readData()
  const browser = await chromium.launch()
  const runs = await Promise.all(VIEWPORTS.flatMap((viewport) => COLOR_SCHEMES.map((colorScheme) => runOnce(browser, data, viewport, colorScheme))))
  await browser.close()
  for (const line of runs.flat()) console.log(line)
  if (runs.some((lines) => lines.length > 1)) throw new Error('the view "Now" has problems')
}

main()
