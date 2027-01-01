// 检查 plan board：在两种屏幕宽度与两种 color scheme 下测量布局、文字与对比度。有任何问题时进程以错误终止
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { chromium } = require('/opt/node-tools/node_modules/playwright')

// view "Board" 有自己的 hash；没有 hash 时打开的是 view "Now"，由 now-check.cjs 检查
const PAGE_URL = `${pathToFileURL(path.resolve(__dirname, '../index.html')).href}#board`
const VIEWPORTS = [{ width: 360, height: 800 }, { width: 1280, height: 800 }]
const COLOR_SCHEMES = ['light', 'dark']
const SMALLEST_CONTRAST = 4.5

// 在浏览器内运行：返回问题列表与几个数量
function inspectPage(smallestContrast) {
  const problems = []
  const board = document.querySelector('.board')
  const viewportWidth = document.documentElement.clientWidth

  if (document.documentElement.scrollWidth > viewportWidth) problems.push('the page scrolls sideways')
  for (const node of document.body.querySelectorAll('*')) {
    if (node.closest('.board') && node !== board) continue
    const box = node.getBoundingClientRect()
    if (box.right > viewportWidth + 0.5 || box.left < -0.5) problems.push(`wider than the viewport: ${node.tagName}.${node.className}`)
  }

  // 每一段文字的每一行
  const texts = []
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) {
    const node = walker.currentNode
    if (!node.data.trim() || node.parentElement.closest('script, style')) continue
    const range = document.createRange()
    range.selectNodeContents(node)
    for (const rect of range.getClientRects()) {
      texts.push({ node, holder: node.parentElement, label: node.data.trim(), left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom })
    }
  }

  // 文字留在自己的 card、日期格或 lane 名称里
  for (const text of texts) {
    const box = text.holder.closest('.card, .date, .names > div')
    if (!box) continue
    const edge = box.getBoundingClientRect()
    if (text.left < edge.left + 1 || text.right > edge.right - 1 || text.top < edge.top || text.bottom > edge.bottom) {
      problems.push(`text outside its box: "${text.label}" in ${box.dataset.card ?? box.className}`)
    }
  }

  // 不同文字之间互不重叠。today 的标签浮在 board 之上，不参加比较
  const compared = texts.filter((text) => !text.holder.closest('.today'))
  for (let i = 0; i < compared.length; i += 1) {
    for (let j = i + 1; j < compared.length; j += 1) {
      const a = compared[i]
      const b = compared[j]
      if (a.node === b.node) continue
      const overlapX = Math.min(a.right, b.right) - Math.max(a.left, b.left)
      const overlapY = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)
      if (overlapX > 1 && overlapY > 4) problems.push(`text overlap: "${a.label}" / "${b.label}"`)
    }
  }

  // card 之间互不重叠，每个 id 只有一个 card
  const cards = [...document.querySelectorAll('.card')]
  const seen = new Set()
  for (const card of cards) {
    if (seen.has(card.dataset.card)) problems.push(`two cards share the id ${card.dataset.card}`)
    seen.add(card.dataset.card)
  }
  for (let i = 0; i < cards.length; i += 1) {
    for (let j = i + 1; j < cards.length; j += 1) {
      const a = cards[i].getBoundingClientRect()
      const b = cards[j].getBoundingClientRect()
      if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) {
        problems.push(`cards overlap: ${cards[i].dataset.card} / ${cards[j].dataset.card}`)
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
  let lowest = Infinity
  for (const text of texts) {
    const ink = luminance(parse(getComputedStyle(text.holder).color))
    const ground = luminance(backgroundOf(text.holder))
    const contrast = (Math.max(ink, ground) + 0.05) / (Math.min(ink, ground) + 0.05)
    lowest = Math.min(lowest, contrast)
    if (contrast < smallestContrast) problems.push(`contrast ${contrast.toFixed(2)}: "${text.label}"`)
  }

  return {
    problems,
    cards: cards.length,
    lanes: document.querySelectorAll('.names > div').length - 1,
    lowestContrast: Number(lowest.toFixed(2)),
    boardWidth: document.querySelector('.canvas').getBoundingClientRect().width,
    listed: document.querySelectorAll('.packages li').length,
  }
}

async function main() {
  const browser = await chromium.launch()
  let failed = false
  for (const viewport of VIEWPORTS) {
    for (const colorScheme of COLOR_SCHEMES) {
      const page = await browser.newPage({ viewport, colorScheme })
      const errors = []
      page.on('pageerror', (error) => errors.push(`page error: ${error.message}`))
      page.on('console', (message) => message.type() === 'error' && errors.push(`console error: ${message.text()}`))
      await page.goto(PAGE_URL)
      // 页面打开时会滚到今天附近；排版的检查从 board 的最左边量起，
      // 这样 sticky 的名字列不会盖在滚到它下面的卡片上
      const openedAt = await page.evaluate(() => {
        // 开头的长文字收在 fold 里：展开之后它的排版与对比度也量得到
        document.getElementById('stamp-fold').open = true
        const board = document.getElementById('board')
        const scrolled = board.scrollLeft
        board.scrollLeft = 0
        return scrolled
      })
      console.log(`${viewport.width} px, ${colorScheme}: the page opens scrolled by ${openedAt} px`)
      const result = await page.evaluate(inspectPage, SMALLEST_CONTRAST)
      const problems = [...errors, ...result.problems]
      console.log(`${viewport.width} px, ${colorScheme}: ${result.cards} cards, ${result.lanes} lanes, ${result.listed} listed, board ${result.boardWidth} px, lowest contrast ${result.lowestContrast}, ${problems.length} problems`)
      for (const problem of [...new Set(problems)]) console.log(`  ${problem}`)
      if (problems.length > 0) failed = true
      await page.close()
    }
  }
  await browser.close()
  if (failed) throw new Error('the board has problems')
}

main()
