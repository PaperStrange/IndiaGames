// 检查 view 的一行 tab，以及 view "In one picture" 与 view "Gantt"。
// 期望值从 index.html 的数据块算出，操作用真实的 tap、click、滚动与按键。有任何问题时进程以错误终止。
// 每条问题开头方括号里的数字是它所属的一类：
// [1] tab、地址里的 hash、重新加载与历史里的返回  [2] 不横向滚动，文字在外框里，对比度至少 4.5
// [3] 四个 tile 的数字与去向  [4] 每张 card 与每个 package 的 link 与数据相同，在页面之外打开
// [5] 可点的元素至少 44 px 高  [6] 点一行打开它的 details  [7] 每个 filter 显示的行
// [8] 今天所在的一列与 "Today" 按钮  [9] 按键  [10] owner 的事项按 due 排列，说明收在 fold 里
// [11] console 没有 error 与 warning，没有发往别处的请求  [12] 平台不在时没有评论按钮
const fs = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { chromium } = require('/opt/node-tools/node_modules/playwright')

const PAGE_PATH = path.resolve(__dirname, '../index.html')
const PAGE_URL = pathToFileURL(PAGE_PATH).href
const VIEWPORTS = [{ width: 360, height: 800, touch: true }, { width: 1280, height: 800, touch: false }]
const COLOR_SCHEMES = ['light', 'dark']
// 与机器的时区不同，由此看出时刻按读者自己的时间显示
const TIME_ZONE = 'Etc/GMT+5'
const SMALLEST_CONTRAST = 4.5
const SMALLEST_TARGET_HEIGHT = 44
const SMALLEST_FIRST_SCREEN_ROWS = 4
// 与 index.html 里的同名常量相同：link 达到 FOLDED_FROM_LINKS 个的 card 只直接显示前 SHOWN_LINKS 个
const SHOWN_LINKS = 5
const FOLDED_FROM_LINKS = 7
const DATA_START = '// ---- 数据：改计划时只改这一段 ----'
const DATA_END = '// ---- 数据到此为止 ----'
const DATA_NAMES = ['FIRST_DAY', 'LAST_DAY', 'LANES', 'READINGS', 'CARDS', 'ASKS', 'STATE_TIME', 'NEWS_SINCE', 'NEWS', 'RUNNING', 'LINKS']
// view "Now" 由 now-check.cjs 检查，这里只检查它在一行 tab 里的位置
const VIEWS = ['board', 'picture', 'gantt']

async function readData() {
  const source = fs.readFileSync(PAGE_PATH, 'utf8')
  const start = source.indexOf(DATA_START)
  const end = source.indexOf(DATA_END)
  if (start === -1 || end === -1) throw new Error('the data block has lost a marker comment')
  const moduleText = `${source.slice(start, end)}\nexport { ${DATA_NAMES.join(', ')} }`
  return import(`data:text/javascript;charset=utf-8,${encodeURIComponent(moduleText)}`)
}

// 在浏览器内运行：测量 root 里所有可见的文字与元素
function inspectView({ rootSelector, smallestContrast }) {
  const problems = []
  const root = document.querySelector(rootSelector)
  const viewportWidth = document.documentElement.clientWidth
  if (document.documentElement.scrollWidth > viewportWidth) problems.push('[2] the page scrolls sideways')

  // 自己横向滚动的容器：它里面的内容可以比屏幕宽
  const scrollers = '.chart-head, .chart-body, .filters'
  for (const node of root.querySelectorAll('*')) {
    if (node.parentElement.closest(scrollers) && !node.closest('.facts')) continue
    const box = node.getBoundingClientRect()
    if (box.width > 0 && (box.right > viewportWidth + 0.5 || box.left < -0.5)) problems.push(`[2] wider than the viewport: ${node.tagName}.${node.getAttribute('class')}`)
  }

  const texts = []
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) {
    const node = walker.currentNode
    if (!node.data.trim()) continue
    // 收起的 details 里的文字不在屏幕上，浏览器仍然会为它算出位置
    if (!node.parentElement.checkVisibility()) continue
    const range = document.createRange()
    range.selectNodeContents(node)
    for (const rect of range.getClientRects()) texts.push({ node, holder: node.parentElement, label: node.data.trim().slice(0, 60), rect })
  }
  if (texts.length === 0) problems.push(`[2] no text shows in ${rootSelector}`)

  // 每一行文字都在它的每一层外框里。字形的高度可以比行高多出几个像素
  for (const { holder, label, rect } of texts) {
    // 横向滚动的容器里的文字只和里面的外框比较
    for (let box = holder; box !== root && !box.matches(scrollers); box = box.parentElement) {
      const edge = box.getBoundingClientRect()
      if (rect.left < edge.left - 0.5 || rect.right > edge.right + 0.5 || rect.top < edge.top - 3 || rect.bottom > edge.bottom + 3) {
        problems.push(`[2] text outside its box: "${label}" in ${box.tagName}.${box.className}`)
      }
    }
  }
  for (let i = 0; i < texts.length; i += 1) {
    for (let j = i + 1; j < texts.length; j += 1) {
      if (texts[i].node === texts[j].node) continue
      const a = texts[i].rect
      const b = texts[j].rect
      if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 4) {
        problems.push(`[2] text overlap: "${texts[i].label}" / "${texts[j].label}"`)
      }
    }
  }

  // 对比度：文字的颜色对它后面第一个不透明的背景色
  const channel = (value) => {
    const share = value / 255
    return share <= 0.03928 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4
  }
  const parse = (color) => color.match(/[\d.]+/g).map(Number)
  const luminance = ([red, green, blue]) => 0.2126 * channel(red) + 0.7152 * channel(green) + 0.0722 * channel(blue)
  const backgroundOf = (node) => {
    for (let current = node; current; current = current.parentElement) {
      const parts = parse(getComputedStyle(current).backgroundColor)
      if (parts.length === 3 || parts[3] === 1) return parts
    }
    throw new Error('no opaque background found')
  }
  let lowestContrast = Infinity
  for (const { holder, label } of texts) {
    const ink = luminance(parse(getComputedStyle(holder).color))
    const ground = luminance(backgroundOf(holder))
    const contrast = (Math.max(ink, ground) + 0.05) / (Math.min(ink, ground) + 0.05)
    lowestContrast = Math.min(lowestContrast, contrast)
    if (contrast < smallestContrast) problems.push(`[2] contrast ${contrast.toFixed(2)}: "${label}"`)
  }
  return { problems, lowestContrast }
}

// 在浏览器内运行：root 里打开页面之外的 link，按顺序
function outsideLinks(root) {
  return [...root.querySelectorAll('a')].filter((anchor) => !anchor.getAttribute('href').startsWith('#')).map((anchor) => ({
    href: anchor.getAttribute('href'),
    text: anchor.textContent,
    opensOutside: anchor.target === '_blank' && anchor.relList.contains('noopener'),
  }))
}

// 在浏览器内运行：view "Gantt" 的状态
function readGantt() {
  const chart = document.getElementById('chart')
  const head = document.getElementById('chart-head')
  const chartLeft = chart.getBoundingClientRect().left + chart.clientLeft
  const today = head.querySelector('.number.is-today')
  const cells = [...head.querySelectorAll('.number')].map((cell) => cell.getBoundingClientRect())
  const firstDayLeft = head.querySelector('.corner').getBoundingClientRect().right
  const openRow = chart.querySelector('.row[aria-expanded="true"]')
  return {
    daysJoined: Math.abs(head.scrollLeft - chart.scrollLeft) < 0.5,
    openTop: openRow === null ? null : openRow.getBoundingClientRect().top,
    shown: [...chart.querySelectorAll('.row:not([hidden])')].map((row) => row.dataset.package),
    expanded: [...chart.querySelectorAll('.row[aria-expanded="true"]')].map((row) => row.dataset.package),
    current: [...chart.querySelectorAll('.row[aria-current="true"]')].map((row) => row.dataset.package),
    openFacts: [...chart.querySelectorAll('.facts:not([hidden])')].map((facts) => facts.previousElementSibling.dataset.package),
    emptyGroups: [...chart.querySelectorAll('.group-name:not([hidden])')].filter((heading) => {
      let next = heading.nextElementSibling
      while (next && !next.matches('.group-name')) {
        if (next.matches('.row:not([hidden])')) return false
        next = next.nextElementSibling
      }
      return true
    }).map((heading) => heading.textContent),
    pressed: [...document.querySelectorAll('[data-filter][aria-pressed="true"]')].map((button) => button.dataset.filter),
    todayInside: today !== null && today.getBoundingClientRect().left >= firstDayLeft - 0.5 && today.getBoundingClientRect().right <= chartLeft + chart.clientWidth + 0.5,
    todayPosition: today === null ? null : Math.round((today.getBoundingClientRect().left - firstDayLeft) / cells[0].width),
    // 与整列的偏差，按像素
    todayOffset: today === null ? null : today.getBoundingClientRect().left - firstDayLeft - cells[0].width,
    atRightEnd: chart.scrollLeft >= chart.scrollWidth - chart.clientWidth - 1,
    wrongSides: [...chart.querySelectorAll('.row:not([hidden])')].filter((row) => {
      const bar = row.querySelector('.bar').getBoundingClientRect()
      const edge = row.querySelector('.edge')
      const sign = edge.getBoundingClientRect()
      const isShown = sign.width > 0
      const right = chartLeft + chart.clientWidth
      const isBefore = bar.right <= firstDayLeft + 0.5
      const isAfter = bar.left >= right - 0.5
      if (!isBefore && !isAfter) {
        // 横条露出半天以上时没有箭头
        const isMostlyHidden = Math.min(bar.right, right) - Math.max(bar.left, firstDayLeft) < cells[0].width / 2
        return isShown && !isMostlyHidden
      }
      const pointsLeft = getComputedStyle(edge).transform !== 'none'
      return !isShown || pointsLeft !== isBefore || sign.left < firstDayLeft - 0.5 || sign.right > right + 0.5
        || Math.abs(isBefore ? sign.left - firstDayLeft : right - sign.right) > 6
    }).map((row) => row.dataset.package),
  }
}

function hashNameOf(cardId) {
  return cardId.replace('·', '-')
}

function sameList(a, b) {
  return a.length === b.length && a.every((entry, index) => entry === b[index])
}

const isDone = (card) => card.state === 'done' || card.settled === true
const titleOf = (card) => card.short
const dateFormat = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })
const dateOf = (iso) => dateFormat.format(new Date(`${iso}T00:00:00Z`)).replace(',', '')
const daysOf = (card) => (card.from === card.to ? dateOf(card.from) : `${dateOf(card.from)} to ${dateOf(card.to)}`)

// 从数据独立算出每个 filter 的行
function expectedRows(data) {
  const done = isDone
  const waits = (card) => card.lane === 'owner' || (card.id in data.READINGS && data.READINGS[card.id].startsWith('yours')) || data.ASKS.some((ask) => ask.card === card.id)
  const ordered = data.LANES.flatMap((lane) => data.CARDS.filter((card) => card.lane === lane.key).sort((a, b) => Date.parse(a.from) - Date.parse(b.from)))
  const idsOf = (cards) => cards.map((card) => card.id)
  return {
    open: idsOf(ordered.filter((card) => !done(card))),
    yours: idsOf(ordered.filter((card) => !done(card) && card.lane === 'owner')),
    running: idsOf(ordered.filter((card) => card.state === 'running')),
    waits: idsOf(ordered.filter((card) => !done(card) && waits(card))),
    done: idsOf(ordered.filter(done)),
    all: idsOf(ordered),
  }
}

async function runOnce(browser, data, viewport, colorScheme) {
  const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height }, hasTouch: viewport.touch, isMobile: viewport.touch, colorScheme, timezoneId: TIME_ZONE })
  const problems = []
  const expect = (condition, problem) => {
    if (!condition) problems.push(problem)
  }
  let lowestContrast = Infinity
  let targets = 0
  const press = (locator) => (viewport.touch ? locator.tap() : locator.click())
  const rows = expectedRows(data)
  const byId = new Map(data.CARDS.map((card) => [card.id, card]))

  const open = async (hash) => {
    const page = await context.newPage()
    page.on('pageerror', (error) => problems.push(`[11] page error: ${error.message}`))
    page.on('console', (message) => ['error', 'warning'].includes(message.type()) && problems.push(`[11] console ${message.type()}: ${message.text()}`))
    page.on('request', (request) => request.url().split('#')[0] !== PAGE_URL && !request.url().startsWith('data:') && problems.push(`[11] request: ${request.url()}`))
    await page.goto(`${PAGE_URL}${hash}`)
    return page
  }
  const moment = (iso) => new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: TIME_ZONE }).format(new Date(iso))
  const hashOf = (page) => page.evaluate(() => location.hash)
  // hashchange 与浏览器自己的滚动在下一帧之前完成
  const settle = (page) => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))
  const inspect = async (page, rootSelector) => {
    const result = await page.evaluate(inspectView, { rootSelector, smallestContrast: SMALLEST_CONTRAST })
    problems.push(...result.problems)
    lowestContrast = Math.min(lowestContrast, result.lowestContrast)
  }
  const expectView = async (page, view, occasion) => {
    const shown = await page.evaluate(() => [...document.querySelectorAll('[role="tabpanel"]')].filter((panel) => !panel.hidden && panel.getBoundingClientRect().height > 0).map((panel) => panel.id))
    const selected = await page.evaluate(() => [...document.querySelectorAll('[role="tab"][aria-selected="true"]')].map((tab) => tab.id))
    expect(sameList(shown, [`panel-${view}`]), `[1] ${occasion}: shows ${shown.join(', ')}`)
    expect(sameList(selected, [`tab-${view}`]), `[1] ${occasion}: selects ${selected.join(', ')}`)
  }
  const expectTargets = async (page, selector) => {
    const heights = await page.locator(selector).evaluateAll((nodes) => nodes.map((node) => ({ height: node.getBoundingClientRect().height, label: node.textContent.slice(0, 50) })).filter((node) => node.height > 0))
    expect(heights.length > 0, `[5] nothing to tap at ${selector}`)
    targets += heights.length
    for (const { height, label } of heights) expect(height >= SMALLEST_TARGET_HEIGHT, `[5] ${height.toFixed(1)} px high: "${label}" at ${selector}`)
  }
  const expectLinks = async (locator, expected, name) => {
    const shown = await locator.evaluate(outsideLinks)
    expect(sameList(shown.map((link) => link.href), expected.map((link) => link.href)), `[4] ${name} shows other links than the data`)
    expect(sameList(shown.map((link) => link.text), expected.map((link) => link.text)), `[4] ${name} shows other link texts than the data`)
    expect(shown.every((link) => link.opensOutside), `[4] ${name} has a link without target="_blank" and rel="noopener"`)
  }
  // 元素的上缘在屏幕上，并且没有被留在顶端的 tab 与日期遮住
  const isInWindow = (locator) => locator.evaluate((node) => {
    const box = node.getBoundingClientRect()
    const cover = node.closest('header') ? null : document.querySelector(node.closest('.chart-body') ? '.chart-head' : '.tabs')
    const coveredTo = cover === null ? 0 : cover.getBoundingClientRect().bottom
    return box.top >= coveredTo - 1 && box.top < window.innerHeight
  })
  const scrollOf = (page) => page.evaluate(() => window.scrollY)
  const topOf = (locator) => locator.evaluate((node) => node.getBoundingClientRect().top)
  // 横向滑动一个容器：触屏用一根手指，鼠标用滚轮
  const slideSideways = async (page, selector) => {
    const box = await page.locator(selector).boundingBox()
    const start = { x: box.x + box.width - 20, y: box.y + Math.min(box.height / 2, 40) }
    const before = await page.evaluate(() => document.getElementById('chart').scrollLeft)
    if (viewport.touch) {
      const session = await context.newCDPSession(page)
      await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [start] })
      for (let moved = 10; moved <= 170; moved += 10) {
        await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: start.x - moved, y: start.y }] })
        await settle(page)
      }
      await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    } else {
      await page.mouse.move(start.x, start.y)
      await page.mouse.wheel(900, 0)
    }
    // 一月里越往后，今天的右边剩下的日子越少：到达最右端也算滑动完成
    await page.waitForFunction((position) => {
      const chart = document.getElementById('chart')
      return Math.abs(chart.scrollLeft - position) > 100 || chart.scrollLeft >= chart.scrollWidth - chart.clientWidth - 1
    }, before)
    // 惯性滚动结束之后再继续
    await page.waitForFunction(() => new Promise((resolve) => {
      const position = document.getElementById('chart').scrollLeft
      setTimeout(() => resolve(document.getElementById('chart').scrollLeft === position), 150)
    }))
  }

  // [1] tab 与地址
  const page = await open('')
  await expectView(page, 'now', 'without a hash')
  await expectTargets(page, '[role="tab"]')
  await press(page.locator('#tab-board'))
  await settle(page)
  await expectView(page, 'board', 'after a tap on board')
  // view "Board" 上方的一行：同一个时刻，以及去往两个列表的按钮
  await inspect(page, '#lead-in')
  await expectTargets(page, '#lead-in .link')
  expect((await page.locator('#lead-in-state').textContent()).includes(moment(data.STATE_TIME)), '[1] the line above the board shows another moment')
  expect(sameList(await page.locator('#lead-in .link').allTextContents(), [`Runs for you: ${data.RUNNING.length}`, `Yours: ${data.ASKS.length} steps`]), '[1] the line above the board shows other numbers than the data')
  for (const target of ['running', 'yours']) {
    await press(page.locator(`#lead-in a[href="#${target}"]`))
    await settle(page)
    await expectView(page, 'picture', `after the button to ${target} above the board`)
    expect(await isInWindow(page.locator(`#${target}`)), `[1] the button above the board leaves ${target} off the screen`)
    expect(!(await page.locator('#lead-in').isVisible()), '[1] the line above the board shows in another view')
    await press(page.locator('#tab-board'))
    await settle(page)
  }
  for (const view of ['picture', 'gantt', 'board']) {
    await press(page.locator(`#tab-${view}`))
    await settle(page)
    await expectView(page, view, `after a tap on ${view}`)
    expect(await hashOf(page) === `#${view}`, `[1] a tap on ${view} sets the hash ${await hashOf(page)}`)
    expect(await isInWindow(page.locator(`#tab-${view}`)), `[1] a tap on ${view} moves the tabs off the screen`)
    // 向下滚远之后 tab 仍然在屏幕上，再点一次回到这个 view 的开头
    await page.evaluate(() => window.scrollTo(0, 1500))
    await settle(page)
    expect(await scrollOf(page) === 1500 && await isInWindow(page.locator(`#tab-${view}`)), `[1] the tabs leave the screen when ${view} scrolls`)
    const tabTop = await topOf(page.locator(`#tab-${view}`))
    await press(page.locator(`#tab-${view}`))
    await settle(page)
    expect(await scrollOf(page) < 100, `[1] a second tap on ${view} leaves the page at ${await scrollOf(page)}`)
    expect(Math.abs(await topOf(page.locator(`#tab-${view}`)) - tabTop) < 1.5, `[1] a second tap on ${view} moves the tab under the finger`)
  }
  await page.goBack()
  await settle(page)
  await expectView(page, 'gantt', 'after the way back')

  // [9] 按键在 tab 之间移动
  await press(page.locator('#tab-board'))
  for (const [key, view] of [['ArrowRight', 'picture'], ['ArrowRight', 'gantt'], ['ArrowRight', 'now'], ['ArrowRight', 'board'], ['ArrowLeft', 'now'], ['ArrowLeft', 'gantt'], ['ArrowLeft', 'picture']]) {
    await page.keyboard.press(key)
    await settle(page)
    await expectView(page, view, `[9] after ${key}`)
    expect(await page.evaluate(() => document.activeElement.id) === `tab-${view}`, `[9] ${key} leaves the focus elsewhere than tab-${view}`)
  }
  await page.close()

  const firstRun = data.RUNNING[0]
  const openings = [...VIEWS.map((view) => [`#${view}`, view, `#tab-${view}`]), [`#run-${firstRun.id}`, 'picture', `#run-${firstRun.id}`], [`#yours-${data.ASKS[1].id}`, 'picture', `#yours-${data.ASKS[1].id}`]]
  for (const [hash, view, landmark] of openings) {
    const opened = await open(hash)
    await settle(opened)
    await expectView(opened, view, `opened with ${hash}`)
    expect(await isInWindow(opened.locator(landmark)), `[1] opened with ${hash}: ${landmark} is off the screen`)
    if (landmark.startsWith('#tab-')) expect(await scrollOf(opened) === 0, `[1] opened with ${hash}: the page stands at ${await scrollOf(opened)}`)
    // 重新加载之后，页面停在读者离开的位置
    await opened.evaluate(() => window.scrollTo(0, 1000))
    await settle(opened)
    const positionBefore = await scrollOf(opened)
    await opened.reload()
    await settle(opened)
    await expectView(opened, view, `reloaded with ${hash}`)
    expect(positionBefore > 500 && Math.abs(await scrollOf(opened) - positionBefore) < 2, `[1] reloaded with ${hash}: the page moves from ${positionBefore} to ${await scrollOf(opened)}`)
    await opened.close()
  }

  // view "In one picture"
  const picture = await open('#picture')
  await inspect(picture, '#panel-picture')
  await expectTargets(picture, '#panel-picture .link, #panel-picture .tile')
  expect((await picture.locator('#read-at').textContent()).includes(moment(data.STATE_TIME)), '[2] the state line shows another moment')
  expect((await picture.locator('#news-title').textContent()).includes(moment(data.NEWS_SINCE)), '[2] the heading of the news shows another moment')
  expect(sameList(await picture.locator('#news li').allTextContents(), data.NEWS.map((entry) => entry.lead + entry.text)), '[2] the news differ from the data')

  // [10] owner 的事项按 due 排列，没有日期的在最后
  const dated = data.ASKS.filter((ask) => ask.due !== null).sort((a, b) => Date.parse(a.due) - Date.parse(b.due))
  const undated = data.ASKS.filter((ask) => ask.due === null)
  const yoursIds = await picture.locator('#yours .job').evaluateAll((cards) => cards.map((card) => card.id))
  expect(sameList(yoursIds, [...dated, ...undated].map((ask) => `yours-${ask.id}`)), `[10] the order of Yours is ${yoursIds.join(', ')}`)

  // [4] 每个正在进行的任务显示它的 link，owner 的事项显示自己的 link 与 Gantt 的入口
  const jumpsOf = (locator) => locator.locator('a[href^="#"]').evaluateAll((anchors) => anchors.map((anchor) => anchor.getAttribute('href')))
  for (const job of data.RUNNING) {
    await expectLinks(picture.locator(`#run-${job.id}`), job.links, `run-${job.id}`)
    expect(sameList(await jumpsOf(picture.locator(`#run-${job.id}`)), job.cards.map((cardId) => `#${hashNameOf(cardId)}`)), `[4] run-${job.id} leads to other packages than the data`)
  }
  expect(await picture.locator('#running-note .link').textContent() === `Packages running in the Gantt: ${rows.running.length}`, '[3] the note on the running packages shows another number')
  for (const ask of data.ASKS) {
    const card = picture.locator(`#yours-${ask.id}`)
    const text = await card.textContent()
    for (const part of [ask.ask, ask.context, ask.why, ask.unlocks, `${ask.minutes} min`, ...(ask.options ?? []).map((option) => option.text)]) expect(text.includes(part), `[10] yours-${ask.id} does not show "${part.slice(0, 40)}"`)
    expect(sameList((await card.evaluate(outsideLinks)).map((link) => link.href), ask.links.map((link) => link.href)), `[4] yours-${ask.id} shows other links than the data`)
    const jumps = await jumpsOf(card)
    expect((await card.locator('.pill').textContent()) === (ask.due === null ? ask.when : dateOf(ask.due)), `[10] yours-${ask.id} shows another day than the data`)
    expect(sameList(jumps, ask.card === null ? [] : [`#${hashNameOf(ask.card)}`]), `[4] yours-${ask.id} leads to ${jumps.join(', ')} in the Gantt`)
    if (ask.options) expect((await card.locator('li.holds').textContent()).startsWith(ask.holds), `[10] yours-${ask.id} marks another option than ${ask.holds}`)
  }

  // 收起的部分：一项的整段说明，以及一张正在进行的 card 里排在后面的 link。点一下展开，再点一下收起
  await expectTargets(picture, '#panel-picture .fold summary')
  const firstAsk = data.ASKS[0]
  const stepFold = picture.locator(`#yours-${firstAsk.id} .fold`)
  expect(await stepFold.locator('summary').textContent() === 'The step in full', `[10] yours-${firstAsk.id} names its fold otherwise`)
  expect(!(await stepFold.locator('p').isVisible()), `[10] yours-${firstAsk.id} shows its full text before a tap`)
  await press(stepFold.locator('summary'))
  expect(await stepFold.locator('p').isVisible(), `[10] a tap on the fold of yours-${firstAsk.id} shows nothing`)
  await inspect(picture, `#yours-${firstAsk.id}`)
  await press(stepFold.locator('summary'))
  expect(!(await stepFold.locator('p').isVisible()), `[10] a second tap leaves the full text of yours-${firstAsk.id} open`)
  for (const job of data.RUNNING) {
    const fold = picture.locator(`#run-${job.id} .fold`)
    const foldedCount = job.links.length >= FOLDED_FROM_LINKS ? job.links.length - SHOWN_LINKS : 0
    expect(await fold.count() === (foldedCount > 0 ? 1 : 0), `[4] run-${job.id} folds its links otherwise than its ${job.links.length} links ask`)
    if (foldedCount === 0) continue
    expect(await fold.locator('summary').textContent() === `${foldedCount} more links`, `[4] run-${job.id} names another number of folded links`)
    expect(await fold.locator('.link').count() === foldedCount, `[4] run-${job.id} folds another number of links than ${foldedCount}`)
    expect(!(await fold.locator('.link').first().isVisible()), `[4] run-${job.id} shows its folded links before a tap`)
    await press(fold.locator('summary'))
    await expectTargets(picture, `#run-${job.id} .fold .link`)
    await inspect(picture, `#run-${job.id}`)
    await press(fold.locator('summary'))
    expect(!(await fold.locator('.link').first().isVisible()), `[4] a second tap leaves the folded links of run-${job.id} open`)
  }

  // [3] 四个数字与它们的去向
  const decisions = data.ASKS.filter((ask) => ask.options)
  const tiles = [
    { number: String(dated.length), target: '#yours', view: 'picture' },
    { number: String(data.RUNNING.length), target: '#running', view: 'picture' },
    { number: String(decisions.length), target: decisions.length > 0 ? `#yours-${decisions[0].id}` : '#yours', view: 'picture' },
    { number: `${rows.done.length} of ${data.CARDS.length}`, target: '#gantt-done', view: 'gantt' },
  ]
  expect(await picture.locator('.tile').count() === tiles.length, '[3] the number of tiles is not four')
  for (const [index, { number, target, view }] of tiles.entries()) {
    const tile = picture.locator('.tile').nth(index)
    expect(await tile.locator('b').textContent() === number, `[3] tile ${index + 1} shows ${await tile.locator('b').textContent()}, the data hold ${number}`)
    await press(tile)
    await settle(picture)
    expect(await hashOf(picture) === target, `[3] tile ${index + 1} leads to ${await hashOf(picture)}`)
    await expectView(picture, view, `[3] after tile ${index + 1}`)
    if (view === 'picture') expect(await isInWindow(picture.locator(target)), `[3] tile ${index + 1} leaves ${target} off the screen`)
    else expect(sameList((await picture.evaluate(readGantt)).pressed, ['done']), '[3] the last tile opens the Gantt with another filter')
  }

  // 从一张卡片到 Gantt 里的 package
  await press(picture.locator('#tab-picture'))
  const askWithCard = data.ASKS.find((ask) => ask.card !== null && byId.get(ask.card).lane === 'owner')
  await press(picture.locator(`#yours-${askWithCard.id} a[href^="#"]`))
  await settle(picture)
  expect(sameList((await picture.evaluate(readGantt)).openFacts, [askWithCard.card]), `[6] "Show in the Gantt" does not open ${askWithCard.card}`)

  // [1] 滚动位置：新的导航从目标开始，在历史里返回时回到离开的地方，页面在这之间重新加载过也一样
  const deepAsk = dated.filter((ask) => ask.card !== null && byId.get(ask.card).lane === 'owner').at(-2)
  const deepCard = picture.locator(`#yours-${deepAsk.id}`)
  const deepJump = deepCard.locator('a[href^="#"]')
  for (const first of ['tab', 'tile', 'tile and a reload']) {
    await press(picture.locator('#tab-picture'))
    await settle(picture)
    if (first !== 'tab') await press(picture.locator('.tile').first())
    await settle(picture)
    await deepJump.scrollIntoViewIfNeeded()
    await settle(picture)
    const cardTop = await topOf(deepCard)
    await press(deepJump)
    await settle(picture)
    expect(await isInWindow(picture.locator(`.row[data-package="${deepAsk.card}"]`)), `[6] "Show in the Gantt" leaves the row ${deepAsk.card} off the screen`)
    // [9] 键盘从打开的一行继续
    expect(await picture.evaluate(() => document.activeElement.dataset.package) === deepAsk.card, `[9] "Show in the Gantt" leaves the focus elsewhere than ${deepAsk.card}`)
    if (first === 'tile and a reload') await picture.reload()
    await picture.goBack()
    await settle(picture)
    expect(Math.abs(await topOf(deepCard) - cardTop) < 2, `[1] the way back after a ${first} moves the card by ${Math.round(await topOf(deepCard) - cardTop)} px`)
  }
  await picture.goForward()
  await settle(picture)
  expect(sameList((await picture.evaluate(readGantt)).openFacts, [deepAsk.card]) && await isInWindow(picture.locator(`.row[data-package="${deepAsk.card}"]`)), `[1] the way forward does not show ${deepAsk.card}`)

  // 在深处离开过 "In one picture" 之后，它里面的一个 tile 与返回
  await picture.evaluate(() => window.scrollTo(0, 0))
  await press(picture.locator('#tab-picture'))
  await settle(picture)
  const positionAtTile = await scrollOf(picture)
  await press(picture.locator('.tile[href="#running"]'))
  await settle(picture)
  expect(await scrollOf(picture) > positionAtTile + 100, '[3] the tile "running" does not move the page')
  await picture.goBack()
  await settle(picture)
  expect(Math.abs(await scrollOf(picture) - positionAtTile) < 2, `[1] the way back from a tile lands at ${await scrollOf(picture)}, left at ${positionAtTile}`)

  // 在深处离开过 "Gantt" 之后，"packages are done" 从开头显示
  await press(picture.locator('#tab-gantt'))
  await press(picture.locator('[data-filter="all"]'))
  const lastRowTitle = picture.locator(`.row[data-package="${rows.all.at(-1)}"] .title`)
  await lastRowTitle.scrollIntoViewIfNeeded()
  await settle(picture)
  const positionInGantt = await scrollOf(picture)
  expect(positionInGantt > 800, '[1] the Gantt did not scroll before the last tile')
  await picture.goBack()
  await settle(picture)
  await picture.goBack()
  await settle(picture)
  await expectView(picture, 'picture', 'on the way back from the Gantt')
  await press(picture.locator('.tile[href="#gantt-done"]'))
  await settle(picture)
  expect(await scrollOf(picture) === 0 && await isInWindow(picture.locator('.filters')), `[3] the last tile opens the Gantt at ${await scrollOf(picture)}`)
  // [12] 平台不存在时没有评论按钮
  expect(await picture.evaluate(() => window.claude === undefined), '[12] the page runs with window.claude')
  expect(await picture.getByText('Comment to the lead').count() === 0 && await picture.locator('.comment > *').count() === 0, '[12] a comment button shows without the platform')
  await picture.close()

  // view "Gantt"：打开时的状态
  const gantt = await open('#gantt')
  const opened = await gantt.evaluate(readGantt)
  expect(sameList(opened.pressed, ['open']), `[7] the view opens with the filter ${opened.pressed.join(', ')}`)
  expect(sameList(opened.openFacts, rows.running.slice(0, 1)), `[6] the view opens with ${opened.openFacts.join(', ')} open`)
  expect(opened.todayInside, '[8] today is out of view when the view opens')
  expect(opened.todayPosition === 1 || opened.atRightEnd, `[8] today is column ${opened.todayPosition + 1} in view`)

  // [8] 横条不在可见日期里的每一行，箭头停在横条所在的一侧
  const expectSides = async (view, occasion) => {
    const { wrongSides } = await view.evaluate(readGantt)
    expect(wrongSides.length === 0, `[8] ${occasion}: the arrow is missing or wrong at ${wrongSides.join(', ')}`)
  }
  await expectSides(gantt, 'when the view opens')

  // [6] 第一屏：看得到几行 package，以及去往打开的 package 的按钮
  const rowsOnFirstScreen = await gantt.evaluate(() => [...document.querySelectorAll('.row:not([hidden])')].filter((row) => row.getBoundingClientRect().bottom <= window.innerHeight).length)
  expect(rowsOnFirstScreen >= SMALLEST_FIRST_SCREEN_ROWS, `[6] ${rowsOnFirstScreen} packages show without a scroll`)
  const toOpen = gantt.locator('#to-open')
  expect(await toOpen.evaluate((node) => node.getBoundingClientRect().bottom <= window.innerHeight), '[6] the button to the open package is below the first screen')
  expect(await toOpen.textContent() === `Open: ${titleOf(byId.get(rows.running[0]))}`, '[6] the button to the open package names another one')
  await press(toOpen)
  await settle(gantt)
  expect(await isInWindow(gantt.locator('.row[aria-current="true"]')) && await isInWindow(gantt.locator('.facts:not([hidden]) h4')), '[6] the button to the open package leaves it off the screen')

  // [1] [8] 页面向下滚动时，月份与日期留在 tab 下面
  const stuck = await gantt.evaluate(() => {
    const box = (selector) => document.querySelector(selector).getBoundingClientRect()
    return { scrollY: window.scrollY, tabsTop: box('.tabs').top, tabsBottom: box('.tabs').bottom, monthTop: box('.month').top, numbersBottom: box('.number').bottom }
  })
  expect(stuck.scrollY > 300 && stuck.tabsTop >= 0 && Math.abs(stuck.monthTop - stuck.tabsBottom) < 1.5 && stuck.numbersBottom < 160, `[8] the days do not stay below the tabs: ${JSON.stringify(stuck)}`)
  await gantt.evaluate(() => window.scrollTo(0, 0))
  await settle(gantt)

  // [8] 滚走之后，按钮把今天带回来。滑动日期与滑动 package 的效果相同
  const chartBox = await gantt.locator('#chart').boundingBox()
  await slideSideways(gantt, '#chart-head')
  expect((await gantt.evaluate(readGantt)).daysJoined, '[8] the packages do not follow the days sideways')
  await press(gantt.locator('#to-today'))
  await slideSideways(gantt, '#chart')
  expect((await gantt.evaluate(readGantt)).daysJoined, '[8] the days do not follow the packages sideways')
  const factsInside = await gantt.evaluate(() => {
    const visible = document.getElementById('chart').getBoundingClientRect()
    const facts = document.querySelector('.facts:not([hidden])').getBoundingClientRect()
    return Math.abs(facts.left - visible.left) <= 1.5 && Math.abs(facts.right - visible.right) <= 1.5
  })
  await expectSides(gantt, 'after a slide sideways')
  expect(factsInside, '[6] the details leave the visible part when the days scroll sideways')
  const slid = await gantt.evaluate(readGantt)
  expect(!slid.todayInside || slid.atRightEnd, '[8] the days did not scroll away from today')
  await press(gantt.locator('#to-today'))
  const returned = await gantt.evaluate(readGantt)
  expect(returned.todayInside && returned.todayPosition === opened.todayPosition, '[8] "Today" does not bring today back')

  // [7] 每个 filter 的行与数字
  await expectTargets(gantt, '#panel-gantt .filter')
  for (const [key, expected] of Object.entries(rows)) {
    const button = gantt.locator(`[data-filter="${key}"]`)
    await press(button)
    await settle(gantt)
    const state = await gantt.evaluate(readGantt)
    expect(sameList(state.shown, expected), `[7] ${key} shows ${state.shown.join(', ')}`)
    expect(await button.locator('b').textContent() === String(expected.length), `[7] ${key} names ${await button.locator('b').textContent()} rows, ${expected.length} show`)
    await expectSides(gantt, `with the filter ${key}`)
    expect(sameList(state.pressed, [key]), `[7] ${key} is not the one filter that is pressed`)
    expect(state.emptyGroups.length === 0, `[7] ${key} shows the empty groups ${state.emptyGroups.join(', ')}`)
    expect(await hashOf(gantt) === `#gantt-${key}`, `[7] ${key} sets the hash ${await hashOf(gantt)}`)
    expect(await button.evaluate((node) => {
      const box = node.getBoundingClientRect()
      const row = node.parentElement.getBoundingClientRect()
      return box.left >= row.left - 0.5 && box.right <= row.right + 0.5
    }), `[7] the pressed filter ${key} is out of view in its row`)

    // 每一行写出带星期的日期。在 "Waits for you" 里，lane "You" 之外的 package 写出 owner 被问到的那一天
    for (const id of expected) {
      const card = byId.get(id)
      const turn = card.asked ?? data.ASKS.find((ask) => ask.card === id)?.due
      const days = key === 'waits' && card.lane !== 'owner' ? `Your turn: ${dateOf(turn)}` : daysOf(card)
      expect(await gantt.locator(`.row[data-package="${id}"] .days`).textContent() === days, `[7] ${key}: ${id} does not show "${days}"`)
      expect(await gantt.locator(`.row[data-package="${id}"] .title`).textContent() === titleOf(card), `[7] ${key}: ${id} shows another title`)
    }

    // "Yours" 与 "Waits for you" 里可以到达 owner 的每一件事：有一行的在图里，其余的在图的上方，日期最近的在前
    const others = ['yours', 'waits'].includes(key) ? [...dated, ...undated].filter((ask) => !expected.includes(ask.card)) : []
    const fold = gantt.locator('#other-steps')
    expect(await fold.isVisible() === others.length > 0, `[7] ${key}: the steps without a row show wrongly`)
    if (others.length === 0) continue
    await expectTargets(gantt, '#other-steps summary')
    await press(fold.locator('summary'))
    await settle(gantt)
    expect(sameList(await jumpsOf(fold), others.map((ask) => `#yours-${ask.id}`)), `[7] ${key} lists other steps without a row than the data`)
    await expectTargets(gantt, '#other-steps .link')
    await inspect(gantt, '#other-steps')
    await press(fold.locator('summary'))
  }

  // [2] 整张图：先滚到最左与最上，固定列与日期下面没有别的文字。窄屏上 legend 点开之后才测量
  await gantt.evaluate(() => {
    document.getElementById('chart').scrollLeft = 0
    window.scrollTo(0, 0)
  })
  await settle(gantt)
  if (viewport.touch) {
    expect(!(await gantt.locator('#signs').isVisible()), '[2] the legend takes the first screen of a phone')
    await expectTargets(gantt, '#to-signs')
    await press(gantt.locator('#to-signs'))
  }
  expect(await gantt.locator('#signs').isVisible(), '[2] the legend does not show')
  await inspect(gantt, '#panel-gantt')
  await expectTargets(gantt, '#panel-gantt .row')
  await press(gantt.locator('#to-today'))

  // [6] 点每一行
  for (const id of rows.all) {
    const card = byId.get(id)
    const row = gantt.locator(`.row[data-package="${id}"]`)
    const title = row.locator('.title')
    if (await row.getAttribute('aria-expanded') === 'true') {
      await press(title)
      await settle(gantt)
      expect((await gantt.evaluate(readGantt)).openFacts.length === 0, `[6] a tap on the open row ${id} leaves details open`)
    }
    await title.scrollIntoViewIfNeeded()
    const topBefore = (await row.boundingBox()).y
    await press(title)
    await settle(gantt)
    const state = await gantt.evaluate(readGantt)
    expect(sameList(state.openFacts, [id]) && sameList(state.expanded, [id]) && sameList(state.current, [id]), `[6] a tap on ${id} opens ${state.openFacts.join(', ')}`)
    expect(await hashOf(gantt) === `#${hashNameOf(id)}`, `[6] a tap on ${id} sets the hash ${await hashOf(gantt)}`)
    const facts = gantt.locator(`#${await row.getAttribute('aria-controls')}`)
    // 这一行与 details 的开头在屏幕上。整个 details 放得下时页面不动，放不下时这一行移到顶端
    expect(await isInWindow(row) && await isInWindow(facts.locator('h4')), `[6] a tap on ${id} leaves its details off the screen`)
    const place = await facts.evaluate((node) => ({ bottom: node.getBoundingClientRect().bottom, window: window.innerHeight, coveredTo: document.querySelector('.chart-head').getBoundingClientRect().bottom, scrollY: window.scrollY }))
    const rowTop = (await row.boundingBox()).y
    const showsAll = place.bottom <= place.window
    expect(showsAll || rowTop - place.coveredTo < 20, `[6] a tap on ${id} leaves details below the screen while there is room above`)
    expect(Math.abs(rowTop - topBefore) < 2 || place.scrollY === 0 || !showsAll || place.window - place.bottom < 20 || topBefore < place.coveredTo + 20, `[6] the row ${id} moves under the finger`)
    const jumps = [...data.RUNNING.filter((job) => job.cards.includes(id)).map((job) => `#run-${job.id}`), ...data.ASKS.filter((ask) => ask.card === id).map((ask) => `#yours-${ask.id}`)]
    expect(sameList(await jumpsOf(facts), jumps), `[4] the details of ${id} lead to other cards than the data`)
    const text = await facts.textContent()
    expect(await facts.locator('h4').textContent() === titleOf(card), `[6] the details of ${id} show another short text`)
    for (const part of [card.what, card.exit && `Passes when${card.exit}`]) expect(text.includes(part), `[6] the details of ${id} do not show "${part.slice(0, 40)}"`)
    await expectLinks(facts, data.LINKS[id] ?? [], id)
    await inspect(gantt, '.facts:not([hidden])')
    if (await facts.locator('.link').count() > 0) await expectTargets(gantt, '.facts:not([hidden]) .link')
  }
  // 行的右半部分，日期所在的地方，也是按钮
  const lastRow = gantt.locator(`.row[data-package="${rows.all.at(-1)}"]`)
  await lastRow.scrollIntoViewIfNeeded()
  const lastBox = await lastRow.boundingBox()
  const pointInDays = { x: chartBox.x + chartBox.width - 30, y: lastBox.y + lastBox.height / 2 }
  if (viewport.touch) await gantt.touchscreen.tap(pointInDays.x, pointInDays.y)
  else await gantt.mouse.click(pointInDays.x, pointInDays.y)
  await settle(gantt)
  expect((await gantt.evaluate(readGantt)).openFacts.length === 0, '[6] a tap on the days of a row does nothing')

  // [9] 按键在行之间移动
  await press(gantt.locator('[data-filter="open"]'))
  const activePackage = () => gantt.evaluate(() => document.activeElement.dataset.package)
  await gantt.locator(viewport.touch ? '#to-signs' : '#to-today').focus()
  await gantt.keyboard.press('Tab')
  expect(await activePackage() === rows.open[0], `[9] Tab reaches ${await activePackage()} after the filters`)
  await gantt.keyboard.press('ArrowDown')
  expect(await activePackage() === rows.open[1], `[9] the arrow key down reaches ${await activePackage()}`)
  await gantt.keyboard.press('ArrowDown')
  await gantt.keyboard.press('ArrowUp')
  expect(await activePackage() === rows.open[1], `[9] the arrow key up reaches ${await activePackage()}`)
  await gantt.keyboard.press('Enter')
  expect(sameList((await gantt.evaluate(readGantt)).openFacts, [rows.open[1]]), '[9] Enter does not open the row')
  await gantt.keyboard.press('Tab')
  expect(await gantt.evaluate(() => document.activeElement.matches('.facts .link')), '[9] Tab does not reach the links of the open row')
  await gantt.keyboard.press('Shift+Tab')
  await gantt.keyboard.press('Space')
  expect((await gantt.evaluate(readGantt)).openFacts.length === 0, '[9] Space does not close the row')
  await gantt.close()

  // [8] 转动手机或改变窗口的宽度：同一天在第二列，打开的一行在原来的高度
  // 一行在图的中部：离页面的下端足够远，页面可以把它留在任何高度
  const turned = await open(`#${hashNameOf(rows.running[0])}`)
  await settle(turned)
  const beforeTurn = await turned.evaluate(readGantt)
  const otherWidth = viewport.touch ? 800 : 360
  for (const width of [otherWidth, viewport.width]) {
    await turned.setViewportSize({ width, height: viewport.height })
    await settle(turned)
    const state = await turned.evaluate(readGantt)
    expect(state.atRightEnd || (state.todayPosition === 1 && Math.abs(state.todayOffset) < 1.5), `[8] at ${width} px today is ${state.todayOffset} px away from the second column`)
    await expectSides(turned, `at ${width} px`)
    expect(state.daysJoined, `[8] at ${width} px the days and the packages stand apart`)
    expect(sameList(state.openFacts, beforeTurn.openFacts) && Math.abs(state.openTop - beforeTurn.openTop) < 6, `[8] at ${width} px the open row moves from ${beforeTurn.openTop} to ${state.openTop}`)
    expect(await turned.locator('#signs').isVisible() === width >= 700, `[2] at ${width} px the legend shows wrongly`)
    expect(await turned.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), `[2] at ${width} px the page scrolls sideways`)
  }
  await turned.close()

  // [6] [7] 用地址打开一个 package 或一个 filter
  for (const id of [rows.open.at(-1), rows.done.at(-1), rows.all.find((cardId) => cardId.includes('·'))]) {
    const direct = await open(`#${hashNameOf(id)}`)
    await settle(direct)
    await expectView(direct, 'gantt', `opened with ${id}`)
    const state = await direct.evaluate(readGantt)
    expect(sameList(state.openFacts, [id]) && state.shown.includes(id), `[6] opened with ${id}: ${state.openFacts.join(', ')} is open`)
    expect(state.todayInside, `[8] opened with ${id}: today is out of view`)
    expect(await isInWindow(direct.locator(`.row[data-package="${id}"]`)), `[6] opened with ${id}: its row is off the screen`)
    await direct.close()
  }
  for (const key of Object.keys(rows)) {
    const direct = await open(`#gantt-${key}`)
    const state = await direct.evaluate(readGantt)
    await expectView(direct, 'gantt', `opened with gantt-${key}`)
    expect(sameList(state.shown, rows[key]) && sameList(state.pressed, [key]), `[7] opened with gantt-${key}: another filter shows`)
    await direct.close()
  }

  await context.close()
  const unique = [...new Set(problems)]
  console.log(`${viewport.width} px${viewport.touch ? ' touch' : ''}, ${colorScheme}: ${data.RUNNING.length} running, ${dated.length} dated and ${undated.length} undated steps, ${rows.all.length} packages opened, ${targets} targets measured, lowest contrast ${lowestContrast.toFixed(2)}, ${unique.length} problems`)
  for (const problem of unique) console.log(`  ${problem}`)
  return unique.length
}

async function main() {
  const data = await readData()
  const browser = await chromium.launch()
  // 四组互不依赖，各有自己的 context，同时运行
  const counts = await Promise.all(VIEWPORTS.flatMap((viewport) => COLOR_SCHEMES.map((colorScheme) => runOnce(browser, data, viewport, colorScheme))))
  const problemCount = counts.reduce((sum, count) => sum + count, 0)
  await browser.close()
  if (problemCount > 0) throw new Error('the two new views have problems')
}

main()
