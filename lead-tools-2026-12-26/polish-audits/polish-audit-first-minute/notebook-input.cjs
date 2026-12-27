// Tom's Notebook 的画线输入：把 canvas 内部坐标（840×520）换算成视口坐标，用鼠标或触摸画一条连续的线

// 触摸滑动结束后 250 毫秒内再点按按钮时，Chromium 只发出 pointer 和 touch 事件，没有 click 事件；
// 等待 800 毫秒再做下一个动作，接近人的操作间隔
const PAUSE_AFTER_STROKE_MS = 800;

// canvas 内部坐标换成当前视口坐标；先把 canvas 滚动到视口里
async function toViewportPoints(page, canvasPoints) {
  await page.locator('#ink').scrollIntoViewIfNeeded();
  const box = await page.locator('#ink').boundingBox();
  const size = await page.evaluate(() => ({ width: document.querySelector('#ink').width, height: document.querySelector('#ink').height }));
  return canvasPoints.map(([x, y]) => [box.x + (x / size.width) * box.width, box.y + (y / size.height) * box.height]);
}

// 相邻两点之间插入中间点，让一条线由许多小移动组成
function withSteps(points, stepsPerSegment) {
  const out = [points[0]];
  for (let i = 1; i < points.length; i += 1) {
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];
    for (let s = 1; s <= stepsPerSegment; s += 1) out.push([x0 + ((x1 - x0) * s) / stepsPerSegment, y0 + ((y1 - y0) * s) / stepsPerSegment]);
  }
  return out;
}

// 桌面视口用鼠标拖动；手机视口通过 CDP 发送浏览器级别的触摸事件
async function drawLine(page, viewportName, canvasPoints) {
  const points = withSteps(await toViewportPoints(page, canvasPoints), 14);
  if (viewportName === 'desktop') {
    await page.mouse.move(points[0][0], points[0][1]);
    await page.mouse.down();
    for (const [x, y] of points.slice(1)) await page.mouse.move(x, y);
    await page.mouse.up();
  } else {
    const cdp = await page.context().newCDPSession(page);
    const touch = ([x, y]) => [{ x: Math.round(x), y: Math.round(y) }];
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: touch(points[0]) });
    for (const point of points.slice(1)) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: touch(point) });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await cdp.detach();
  }
  await page.waitForTimeout(PAUSE_AFTER_STROKE_MS);
}

// 画面上的状态文字、笔尖位置、笔画数、当前工具、三页的状态
async function notebookState(page) {
  return page.evaluate(() => {
    const clean = (e) => (e ? e.innerText.replace(/\s+/g, ' ').trim() : null);
    const leafTexts = [...document.querySelectorAll('p,span,div,output')].filter((e) => e.childNodes.length === 1 && e.firstChild.nodeType === 3).map((e) => e.innerText.trim());
    const selectedTool = [...document.querySelectorAll('[data-action=draw],[data-action=erase]')].find((b) => b.getAttribute('aria-pressed') === 'true');
    return {
      status: clean(document.querySelector('.result')),
      nib: leafTexts.find((t) => /\d+, \d+/.test(t)) || null,
      marks: leafTexts.find((t) => /^\d+ ?\D+$/.test(t) && !/,/.test(t)) || null,
      selectedTool: selectedTool ? selectedTool.dataset.action : null,
      task: clean(document.querySelector('#task')),
      pages: [...document.querySelectorAll('[data-page]')].map((b) => `${clean(b)}${b.disabled ? ' (disabled)' : ''}${b.getAttribute('aria-current') ? ' (current)' : ''}`),
      buttons: [...document.querySelectorAll('button')].filter((b) => b.getBoundingClientRect().width > 0).map((b) => `${clean(b)}${b.disabled ? ' (disabled)' : ''}`),
      storageKeys: Object.keys(localStorage),
      scrollY: Math.round(scrollY),
    };
  });
}

module.exports = { drawLine, notebookState };
