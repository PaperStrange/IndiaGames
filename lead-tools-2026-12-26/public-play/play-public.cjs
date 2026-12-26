// 在公开地址上用真实的按键走完 Tom's Notebook 的已知路线（与 game/tests/first-minute-browser.mjs 的 TN-21 相同的按键）。
// 用法：node play-public.cjs <version>。任何一项不成立，进程立刻以错误终止
const assert = require('node:assert/strict')
const { chromium } = require('/opt/node-tools/node_modules/playwright')

const version = process.argv[2]
assert.match(version ?? '', /^\d+\.\d+\.\d+$/, 'usage: node play-public.cjs <version>')
const PUBLIC_HOST = 'paperstrange.github.io'
const PAGE_URL = `https://${PUBLIC_HOST}/IndiaGames/development/toms-notebook/${version}/?lang=en`
// 每一页的按键路线：[key, 次数]
const ROUTES = [
  [['ArrowUp', 14], ['ArrowRight', 67], ['ArrowDown', 14]],
  [['ArrowRight', 29], ['ArrowDown', 24], ['ArrowLeft', 29], ['ArrowUp', 24]],
  [['ArrowRight', 68]],
]

async function main() {
  // container 的出站请求经过 HTTPS_PROXY；它的证书已经在 browser 的 NSS store 里
  const proxyUrl = new URL(process.env.HTTPS_PROXY)
  const browser = await chromium.launch({
    proxy: { server: `${proxyUrl.protocol}//${proxyUrl.host}`, username: decodeURIComponent(proxyUrl.username), password: decodeURIComponent(proxyUrl.password) },
  })
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' })
  const problems = []
  const otherHosts = []
  page.on('console', (message) => message.type() === 'error' && problems.push(`console error: ${message.text()}`))
  page.on('pageerror', (error) => problems.push(`page error: ${error.message}`))
  page.on('requestfailed', (request) => problems.push(`request failed: ${request.url()}`))
  page.on('request', (request) => {
    const url = new URL(request.url())
    if (url.protocol === 'data:' || url.protocol === 'blob:') return
    if (url.host !== PUBLIC_HOST) otherHosts.push(request.url())
  })

  const response = await page.goto(PAGE_URL, { waitUntil: 'networkidle' })
  assert.equal(response.status(), 200, `the public address answered ${response.status()}`)
  const pageText = await page.locator('body').innerText()
  assert.ok(pageText.includes(version), `the page does not show version ${version}`)

  for (const [index, route] of ROUTES.entries()) {
    await page.locator('#ink').focus()
    await page.keyboard.press('Space')
    for (const [key, count] of route) {
      for (let pressed = 0; pressed < count; pressed += 1) await page.keyboard.press(key)
    }
    await page.keyboard.press('Space')
    await page.keyboard.press('Enter')
    const next = page.locator('[data-action=next]')
    await next.waitFor({ state: 'visible', timeout: 15000 })
    console.log(`page ${index + 1}: solved, the way on is offered`)
    await next.click()
  }
  await page.locator('.gallery').waitFor({ state: 'visible', timeout: 15000 })
  assert.equal(await page.locator('.gallery').count(), 1, 'the garden screen was not reached')
  assert.deepEqual(problems, [], 'the page reported problems')
  assert.deepEqual(otherHosts, [], 'the page asked other hosts')
  console.log(`garden screen reached at ${PAGE_URL}`)
  console.log('problems: 0, requests to other hosts: 0')
  await browser.close()
}

main()
