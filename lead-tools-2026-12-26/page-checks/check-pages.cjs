// 检查两个给 owner 的页面文件夹：游戏放在 sandboxed iframe 里（与 artifact 的宿主相同的方式），
// 用真实的点击与按键驱动。任何一项不成立，进程立刻以错误终止
const assert = require('node:assert/strict')
const { spawn } = require('node:child_process')
const path = require('node:path')
const { chromium } = require('/opt/node-tools/node_modules/playwright')

const SCRATCH = path.resolve(__dirname, '..')
const PORT = 8231
const ORIGIN = `http://127.0.0.1:${PORT}`
// 宿主页面把被检查的页面放进 sandbox frame，没有 allow-same-origin 之外的多余权限
const HOST_PAGE = `${ORIGIN}/page-checks/host.html`

async function waitForServer() {
  const deadline = Date.now() + 10000
  while (Date.now() < deadline) {
    const reached = await fetch(HOST_PAGE).then((response) => response.ok, () => false)
    if (reached) return
    await new Promise((resolve) => setTimeout(resolve, 100))
  }
  throw new Error(`server at ${ORIGIN} did not answer within 10 seconds`)
}

async function main() {
  const server = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: SCRATCH, stdio: 'ignore' })
  await waitForServer()
  const browser = await chromium.launch()
  const problems = []
  const foreignRequests = []

  async function openInHost(folder) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
    page.on('console', (message) => message.type() === 'error' && problems.push(`${folder}: ${message.text()}`))
    page.on('pageerror', (error) => problems.push(`${folder}: page error ${error.message}`))
    page.on('requestfailed', (request) => problems.push(`${folder}: request failed ${request.url()}`))
    page.on('request', (request) => {
      const url = new URL(request.url())
      if (url.protocol === 'data:' || url.protocol === 'blob:') return
      if (url.host !== `127.0.0.1:${PORT}`) foreignRequests.push(`${folder}: ${request.url()}`)
    })
    await page.goto(`${HOST_PAGE}?page=/${folder}/index.html`)
    const outer = page.frame({ name: 'page' })
    assert.ok(outer, `${folder}: the host shows the page in its frame`)
    return { page, outer }
  }

  // Same Potato：页面本身就是游戏
  {
    const { page, outer } = await openInHost('same-potato-page')
    await outer.waitForSelector('canvas', { timeout: 20000 })
    assert.equal(await outer.evaluate(() => typeof window.game), 'object', 'Same Potato: the game object exists')
    const searchText = await outer.evaluate(() => document.querySelector('meta[name="claude:search"]').content)
    assert.ok(searchText.length > 100 && searchText.length < 600, 'Same Potato: the search text has its length')
    console.log('ok   Same Potato opens in a sandboxed frame, canvas present')
    await page.close()
  }

  // Spark 的三个 look：每个按钮让里面的 frame 载入自己的文件，游戏报告的 ground 颜色各不相同
  {
    const { page, outer } = await openInHost('spark-looks-page')
    const grounds = new Map()
    for (const look of ['slant', 'house-lights', 'plain']) {
      await outer.click(`button[data-look="${look}"]`)
      await outer.waitForFunction((id) => document.getElementById('game').dataset.look === id, look)
      const inner = await (await outer.waitForSelector('#game')).contentFrame()
      await inner.waitForURL(new RegExp(`/${look}\\.html$`), { timeout: 20000 })
      await inner.waitForSelector('canvas', { timeout: 20000 })
      assert.equal(await inner.evaluate(() => typeof window.game), 'object', `${look}: the game object exists`)
      grounds.set(look, await inner.evaluate(() => document.documentElement.style.getPropertyValue('--ground')))
      assert.equal(await outer.evaluate((id) => document.querySelector(`button[data-look="${id}"]`).getAttribute('aria-pressed'), look), 'true', `${look}: its button reads as chosen`)
      assert.equal(await outer.evaluate(() => document.querySelectorAll('button[aria-pressed="true"]').length), 1, `${look}: one button is chosen`)
      // 真实的鼠标点击让游戏的 frame 得到键盘焦点，之后的按键到达游戏：title 在任何输入后离开
      const box = await (await outer.waitForSelector('#game')).boundingBox()
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
      await page.keyboard.press('Space')
      await inner.waitForFunction(() => window.game.scene.getScenes(true).some((scene) => scene.scene.key !== 'title' && scene.scene.key !== 'boot'), null, { timeout: 10000 })
      console.log(`ok   ${look}: file loaded, canvas present, ground ${grounds.get(look)}, a click and a key leave the title`)
    }
    assert.equal(new Set(grounds.values()).size, 3, `the three looks report three ground colours: ${[...grounds.values()].join(', ')}`)
    console.log('ok   three looks, three ground colours')
    await page.close()
  }

  assert.deepEqual(problems, [], 'no console error, page error or failed request')
  assert.deepEqual(foreignRequests, [], 'no request leaves the page folder')
  console.log('ok   no error and no request to another host')
  await browser.close()
  server.kill()
}

main()
