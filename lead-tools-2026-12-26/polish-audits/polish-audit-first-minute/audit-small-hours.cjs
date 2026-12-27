// Small Hours 0.3.1：开场一分钟和三种语言文字的测量
// 用法：node audit-small-hours.cjs    （构建由 serve-builds.sh 在 8131 端口提供）
const { chromium, LANGS, Recorder, openPage, inputStats, measureScreen, readScreen } = require('./audit-lib.cjs');

const URL = 'http://127.0.0.1:8131/';
const VIEWPORT_NAMES = ['desktop', 'phone'];
const rec = new Recorder('small-hours');

// 按下一个控件；手机视口用触摸，桌面视口用鼠标。返回按下之前该控件是否在视口之外
async function press(page, viewportName, selector) {
  const target = page.locator(selector).first();
  const box = await target.boundingBox();
  const viewport = page.viewportSize();
  const neededScroll = box.y + box.height > viewport.height || box.y < 0;
  if (viewportName === 'phone') await target.tap(); else await target.click();
  await page.waitForTimeout(250);
  return neededScroll;
}

// 到达纪念卡片的最短路线：每一步是画面名称和离开这个画面要按的控件
const ROUTE = [
  { screen: '01-opening', leave: ['[data-action=start-pair]'] },
  { screen: '02-scene-chooser', leave: ['[data-action=start-scene]'] },
  { screen: '03-person-a-object', leave: ['[data-action=example-object]', '[data-action=contribute]'] },
  { screen: '04-pass-to-b', leave: ['[data-action=ready-build-b]'] },
  { screen: '05-person-b-object', leave: ['[data-action=example-object]', '[data-action=contribute]'] },
  { screen: '06-arrange', leave: ['[data-action=arrange][data-position=beside]', '[data-action=test-invention]'] },
  { screen: '07-arrange-tested', leave: ['[data-action=seal-invention]'] },
  { screen: '08-act-it-out', leave: ['[data-action=write]'] },
  { screen: '09-curtain-a', leave: ['[data-action=ready-write-a]'] },
  { screen: '10-detail-a', leave: ['[data-action=seal-line]'] },
  { screen: '11-curtain-b', leave: ['[data-action=ready-write-b]'] },
  { screen: '12-detail-b', leave: ['[data-action=seal-line]'] },
  { screen: '13-keepsake', leave: [] },
];

async function languagePaths(browser) {
  const result = {};
  for (const lang of LANGS) {
    const { context, page } = await openPage(browser, URL, { viewportName: 'desktop', lang });
    result[`browser-locale-${lang}`] = await page.evaluate(() => `${document.documentElement.lang} | ${document.querySelector('[data-action=start-pair]').innerText}`);
    await context.close();
  }
  const { context, page } = await openPage(browser, `${URL}?lang=ja`, { viewportName: 'desktop', lang: 'en' });
  result['query-lang-ja-with-english-browser'] = await page.evaluate(() => document.documentElement.lang);
  await page.locator('#language').selectOption('zh-Hans');
  await page.waitForTimeout(250);
  result['after-select-zh-Hans'] = await page.evaluate(() => `${document.documentElement.lang} | ${document.querySelector('[data-action=start-pair]').innerText} | storage keys: ${Object.keys(localStorage).join(',')}`);
  await page.reload({ waitUntil: 'load' });
  result['after-reload'] = await page.evaluate(() => document.documentElement.lang);
  // 进入游戏之后语言控件是否还在画面上
  await page.locator('[data-action=start-pair]').click();
  await page.waitForTimeout(250);
  result['language-control-count-during-play'] = await page.locator('#language').count();
  await context.close();
  rec.step('language-paths', result);
}

async function openingAndFirstAction(browser) {
  for (const viewportName of VIEWPORT_NAMES) {
    const { context, page, issues, navigation } = await openPage(browser, URL, { viewportName, lang: 'en' });
    await page.waitForTimeout(500);
    const before = await readScreen(page);
    const primary = before.controls.find((c) => c.label === 'Make a moment');
    // 只用键盘：从页面加载到焦点停在主按钮上需要按几次 Tab
    let tabCount = null;
    if (viewportName === 'desktop') {
      tabCount = 0;
      for (let i = 0; i < 12; i += 1) {
        await page.keyboard.press('Tab');
        tabCount += 1;
        if (await page.evaluate(() => document.activeElement.dataset.action === 'start-pair')) break;
      }
      await page.reload({ waitUntil: 'load' });
      await page.waitForTimeout(500);
    }
    const neededScroll = await press(page, viewportName, '[data-action=start-pair]');
    const stats = await inputStats(page);
    const after = await readScreen(page);
    const capture = await rec.capture(page, `first-action-${viewportName}`);
    rec.step(`first-action-${viewportName}`, {
      navigation,
      primaryButtonBox: primary.box,
      primaryButtonNeededScroll: neededScroll,
      tabPressesToPrimary: tabCount,
      inputsToFirstStateChange: stats.inputCount,
      domResponseMs: stats.domResponseMs,
      screenBefore: before.inViewText,
      screenBeforeOutOfView: before.outOfViewText,
      screenAfter: after.inViewText,
      screenAfterOutOfView: after.outOfViewText,
      focusAfter: after.focus,
      issues,
      capture,
    });
    await context.close();
  }
}

async function routeInEveryLanguage(browser) {
  const table = {};
  for (const viewportName of VIEWPORT_NAMES) {
    for (const lang of LANGS) {
      const { context, page, issues } = await openPage(browser, URL, { viewportName, lang });
      await page.waitForTimeout(400);
      for (const stop of ROUTE) {
        const { measure, screen } = await measureScreen(page, lang);
        const capture = await rec.capture(page, `${stop.screen}-${viewportName}-${lang}`);
        const offscreenControls = screen.controls.filter((c) => c.tag.startsWith('button') && (c.box[1] + c.box[3] > screen.innerHeight)).map((c) => c.label);
        const scrolledFor = [];
        for (const selector of stop.leave) {
          if (await press(page, viewportName, selector)) scrolledFor.push(selector);
        }
        const stats = await inputStats(page);
        const key = stop.screen;
        table[key] = table[key] || {};
        table[key][`${viewportName}-${lang}`] = `${measure.words} words, ${measure.wordsInView} in view, overflow ${measure.overflow.length}`;
        rec.step(`route-${viewportName}-${lang}-${stop.screen}`, {
          ...measure,
          text: screen.inViewText,
          textOutOfView: screen.outOfViewText,
          buttonsBelowViewport: offscreenControls,
          leaveControlsThatNeededScroll: scrolledFor,
          inputsSoFar: stats.inputCount,
          capture,
        });
      }
      rec.step(`route-${viewportName}-${lang}-issues`, { issues });
      await context.close();
    }
  }
  rec.step('route-words-table', table);
}

async function deadEndsAndRestart(browser) {
  for (const viewportName of VIEWPORT_NAMES) {
    const { context, page } = await openPage(browser, URL, { viewportName, lang: 'en' });
    await press(page, viewportName, '[data-action=start-pair]');
    await press(page, viewportName, '[data-action=start-scene]');
    // 物品输入框为空时主按钮的状态和画面上给出的说明
    const emptyObject = await page.evaluate(() => {
      const button = document.querySelector('[data-action=contribute]');
      return { disabled: button.disabled, label: button.innerText, title: button.title, describedBy: button.getAttribute('aria-describedby'), placeholder: document.querySelector('#object-name').placeholder };
    });
    // 用真实按键输入物品名称
    await page.locator('#object-name').focus();
    await page.keyboard.type('teaspoon');
    await press(page, viewportName, '[data-action=contribute]');
    await press(page, viewportName, '[data-action=ready-build-b]');
    await press(page, viewportName, '[data-action=example-object]');
    await press(page, viewportName, '[data-action=contribute]');
    // 摆放画面：没有选位置之前，说明文字和各控件相对视口的位置
    const arrange = await page.evaluate(() => {
      const boxOf = (el) => { const r = el.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]; };
      const help = document.querySelector('#move-help');
      return {
        viewportHeight: innerHeight,
        moveHelpText: help.innerText,
        moveHelpBox: boxOf(help),
        movingPieceBox: boxOf(document.querySelector('#moving-object')),
        spots: [...document.querySelectorAll('[data-action=arrange]')].map((b) => ({ label: b.innerText, box: boxOf(b) })),
        testButton: { label: document.querySelector('[data-action=test-invention]').innerText, disabled: document.querySelector('[data-action=test-invention]').disabled, box: boxOf(document.querySelector('[data-action=test-invention]')) },
        agreeButton: { label: document.querySelector('[data-action=seal-invention]').innerText, disabled: document.querySelector('[data-action=seal-invention]').disabled, box: boxOf(document.querySelector('[data-action=seal-invention]')) },
      };
    });
    const captureArrange = await rec.capture(page, `dead-end-arrange-${viewportName}`);
    // 键盘路线：焦点放在 B 的物品上，按方向键
    let keyboardMove = null;
    if (viewportName === 'desktop') {
      await page.locator('#moving-object').focus();
      await page.keyboard.press('ArrowUp');
      await page.waitForTimeout(200);
      keyboardMove = await page.evaluate(() => ({
        pressed: [...document.querySelectorAll('[data-action=arrange]')].filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.innerText),
        testDisabled: document.querySelector('[data-action=test-invention]').disabled,
      }));
    }
    // 中途离开：End & forget 回到开场画面需要的输入次数
    const beforeEnd = (await inputStats(page)).inputCount;
    await press(page, viewportName, '[data-action=end]');
    const confirm = await readScreen(page);
    const captureConfirm = await rec.capture(page, `end-confirm-${viewportName}`);
    const confirmButtons = confirm.controls.filter((c) => !c.covered && c.tag.startsWith('button')).map((c) => c.label);
    await page.getByRole('button', { name: 'End & forget' }).last()[viewportName === 'phone' ? 'tap' : 'click']();
    await page.waitForTimeout(250);
    const afterEnd = await readScreen(page);
    const inputsForEnd = (await inputStats(page)).inputCount - beforeEnd;
    rec.step(`dead-ends-and-restart-${viewportName}`, {
      emptyObject,
      arrange,
      keyboardMove,
      endConfirmText: confirm.inViewText,
      endConfirmButtons: confirmButtons,
      inputsFromPlayToOpening: inputsForEnd,
      backOnOpening: afterEnd.inViewText.includes('Make a moment') && (await page.locator('[data-action=start-pair]').count()) === 1,
      captures: [captureArrange, captureConfirm],
    });
    await context.close();
  }

  // 结尾画面的再来一次，以及游戏中途重新加载页面
  const { context, page } = await openPage(browser, URL, { viewportName: 'desktop', lang: 'en' });
  for (const stop of ROUTE) for (const selector of stop.leave) await press(page, 'desktop', selector);
  const ending = await readScreen(page);
  await press(page, 'desktop', '[data-action=again]');
  const afterAgain = await readScreen(page);
  await press(page, 'desktop', '[data-action=start-scene]');
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(400);
  const afterReload = await readScreen(page);
  rec.step('ending-and-reload', {
    endingControls: ending.controls.filter((c) => c.tag.startsWith('button')).map((c) => `${c.label} @y=${c.box[1]}`),
    afterAgainText: afterAgain.inViewText,
    afterReloadMidPlayText: afterReload.inViewText.slice(0, 200),
  });
  await context.close();
}

(async () => {
  const browser = await chromium.launch();
  await languagePaths(browser);
  await openingAndFirstAction(browser);
  await routeInEveryLanguage(browser);
  await deadEndsAndRestart(browser);
  rec.save();
  await browser.close();
})();
