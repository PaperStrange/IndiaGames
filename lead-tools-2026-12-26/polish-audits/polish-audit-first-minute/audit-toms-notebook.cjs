// Tom's Notebook / Margin Garden 0.2.1：开场一分钟和三种语言文字的测量
// 用法：node audit-toms-notebook.cjs    （构建由 serve-builds.sh 在 8134 端口提供）
// 画线用的坐标是 canvas 内部坐标（840×520），取自页面 DOM 里 svg.illustration 的形状；人靠眼睛看到这些位置
const { chromium, LANGS, Recorder, openPage, inputStats, measureScreen, readScreen } = require('./audit-lib.cjs');
const { press, tabsUntil, boxesOf } = require('./audit-actions.cjs');
const { drawLine, notebookState } = require('./notebook-input.cjs');

const URL = 'http://127.0.0.1:8134/';
const VIEWPORT_NAMES = ['desktop', 'phone'];
const rec = new Recorder('toms-notebook');

const LINE_AROUND_BLOT = [[80, 260], [300, 120], [560, 120], [750, 260]];
const LINE_THROUGH_BLOT = [[80, 260], [750, 260]];
const SHELTER = [[280, 150], [560, 150], [560, 380], [280, 380], [280, 150]];
const GAP_THROUGH_WALLS = [[120, 240], [700, 240]];
const RESULT_WAIT_MS = 1500;

// 三页到花园画面的路线：每个画面先测量，再做 leave 里的动作。第三页打开时游戏已经选好 Eraser
const ROUTE = [
  { screen: '01-page-1', leave: [{ line: LINE_AROUND_BLOT }, { press: '[data-action=run]' }] },
  { screen: '02-page-1-solved', leave: [{ press: '[data-action=next]' }] },
  { screen: '03-page-2', leave: [{ line: SHELTER }, { press: '[data-action=run]' }] },
  { screen: '04-page-2-solved', leave: [{ press: '[data-action=next]' }] },
  { screen: '05-page-3', leave: [{ line: GAP_THROUGH_WALLS }, { press: '[data-action=run]' }] },
  { screen: '06-page-3-solved', leave: [{ press: '[data-action=next]' }] },
  { screen: '07-garden', leave: [] },
];

async function act(page, viewportName, action) {
  if (action.line) return drawLine(page, viewportName, action.line);
  const neededScroll = await press(page, viewportName, action.press);
  if (action.press === '[data-action=run]') await page.waitForTimeout(RESULT_WAIT_MS);
  return neededScroll;
}

// 浏览器自带的确认框：记录类型和文字，然后按确定
function acceptDialogs(page) {
  const dialogs = [];
  page.on('dialog', async (dialog) => {
    dialogs.push(`${dialog.type()}: ${dialog.message()}`);
    await dialog.accept();
  });
  return dialogs;
}

const briefState = (s) => ({ status: s.status, marks: s.marks, pages: s.pages, storageKeys: s.storageKeys });

async function languagePaths(browser) {
  const result = {};
  const facts = () => `${document.documentElement.lang} | ${document.querySelector('[data-action=run]').innerText} | storage keys: ${Object.keys(localStorage).join(',')}`;
  for (const lang of LANGS) {
    const { context, page } = await openPage(browser, URL, { viewportName: 'desktop', lang });
    await page.waitForTimeout(300);
    result[`browser-locale-${lang}`] = await page.evaluate(facts);
    await context.close();
  }
  {
    const { context, page } = await openPage(browser, `${URL}?lang=ja`, { viewportName: 'desktop', lang: 'en' });
    await page.waitForTimeout(300);
    result['query-lang-ja-with-english-browser'] = await page.evaluate(facts);
    await context.close();
  }
  {
    const { context, page } = await openPage(browser, URL, { viewportName: 'desktop', lang: 'en' });
    await page.waitForTimeout(300);
    // 先画一笔，再在游戏中途切换语言
    await drawLine(page, 'desktop', LINE_AROUND_BLOT);
    await page.locator('#language').selectOption('zh-Hans');
    await page.waitForTimeout(300);
    result['after-select-zh-Hans-mid-page'] = await page.evaluate(facts);
    result['marks-after-switching-language'] = (await notebookState(page)).marks;
    await page.reload({ waitUntil: 'load' });
    await page.waitForTimeout(300);
    result['after-reload'] = await page.evaluate(facts);
    await context.close();
  }
  {
    // 勾选保存之后再选语言，然后重新加载页面
    const { context, page } = await openPage(browser, URL, { viewportName: 'desktop', lang: 'en' });
    await page.waitForTimeout(300);
    await page.locator('#save').click();
    await page.locator('#language').selectOption('zh-Hans');
    await page.waitForTimeout(300);
    result['with-save-ticked-after-select-zh-Hans'] = await page.evaluate(facts);
    await page.reload({ waitUntil: 'load' });
    await page.waitForTimeout(300);
    result['with-save-ticked-after-reload'] = await page.evaluate(facts);
    await context.close();
  }
  rec.step('language-paths', result);
}

async function openingAndFirstAction(browser) {
  for (const viewportName of VIEWPORT_NAMES) {
    const { context, page, issues, navigation } = await openPage(browser, URL, { viewportName, lang: 'en' });
    await page.waitForTimeout(600);
    const opening = await readScreen(page);
    const layout = {
      viewportHeight: page.viewportSize().height,
      canvas: await boxesOf(page, '#ink'),
      task: await boxesOf(page, '#task'),
      runButton: await boxesOf(page, '[data-action=run]'),
      status: await boxesOf(page, '.result'),
      keyboardHelp: await boxesOf(page, '#keyboard-summary'),
      tools: await boxesOf(page, '[data-action=draw],[data-action=erase],[data-action=undo],[data-action=reset]'),
      canvasTouchAction: await page.evaluate(() => getComputedStyle(document.querySelector('#ink')).touchAction),
    };
    const tabPressesToCanvas = viewportName === 'desktop' ? await tabsUntil(page, '#ink') : null;
    if (viewportName === 'desktop') { await page.reload({ waitUntil: 'load' }); await page.waitForTimeout(600); }

    // 第一次输入：从水滴绕过墨团画到种子的一笔
    const scrollBefore = await page.evaluate(() => Math.round(scrollY));
    await drawLine(page, viewportName, LINE_AROUND_BLOT);
    const afterStroke = await inputStats(page);
    const stateAfterStroke = await notebookState(page);
    const captureStroke = await rec.capture(page, `input-1-stroke-${viewportName}`);

    // 第二次输入：放水按钮
    const runNeededScroll = await press(page, viewportName, '[data-action=run]');
    const afterRun = await inputStats(page);
    await page.waitForTimeout(RESULT_WAIT_MS);
    const stateAfterRun = await notebookState(page);
    const captureRun = await rec.capture(page, `input-2-run-${viewportName}`);

    rec.step(`first-action-${viewportName}`, {
      navigation,
      openingInView: opening.inViewText,
      openingOutOfView: opening.outOfViewText,
      layout,
      tabPressesToCanvas,
      input1: { control: 'one stroke on the canvas', inputs: afterStroke.inputCount, domResponseMs: afterStroke.domResponseMs, scrollYBefore: scrollBefore, state: stateAfterStroke },
      input2: { control: 'run button', neededScroll: runNeededScroll, inputs: afterRun.inputCount, domResponseMs: afterRun.domResponseMs, state: stateAfterRun },
      issues: [...new Set(issues)],
      captures: [captureStroke, captureRun],
    });
    await context.close();
  }
}

async function routeInEveryLanguage(browser) {
  const table = {};
  for (const viewportName of VIEWPORT_NAMES) {
    for (const lang of LANGS) {
      const { context, page, issues } = await openPage(browser, URL, { viewportName, lang });
      await page.waitForTimeout(500);
      for (const stop of ROUTE) {
        const { measure, screen } = await measureScreen(page, lang);
        const state = await notebookState(page);
        const capture = await rec.capture(page, `${stop.screen}-${viewportName}-${lang}`);
        const scrolledFor = [];
        for (const action of stop.leave) {
          if ((await act(page, viewportName, action)) === true) scrolledFor.push(action.press);
        }
        const stats = await inputStats(page);
        table[stop.screen] = table[stop.screen] || {};
        table[stop.screen][`${viewportName}-${lang}`] = `${measure.words} words, ${measure.wordsInView} in view, overflow ${measure.overflow.length}`;
        rec.step(`route-${viewportName}-${lang}-${stop.screen}`, {
          ...measure,
          text: screen.inViewText,
          textOutOfView: screen.outOfViewText,
          status: state.status,
          marks: state.marks,
          nib: state.nib,
          selectedTool: state.selectedTool,
          leaveControlsThatNeededScroll: scrolledFor,
          inputsSoFar: stats.inputCount,
          capture,
        });
      }
      rec.step(`route-${viewportName}-${lang}-issues`, { issues: [...new Set(issues)] });
      await context.close();
    }
  }
  rec.step('route-words-table', table);
}

async function deadEndsAndRestart(browser) {
  for (const viewportName of VIEWPORT_NAMES) {
    const { context, page } = await openPage(browser, URL, { viewportName, lang: 'en' });
    const dialogs = acceptDialogs(page);
    await page.waitForTimeout(500);
    // 一笔都没画就放水
    await press(page, viewportName, '[data-action=run]');
    await page.waitForTimeout(RESULT_WAIT_MS);
    const runWithNoMarks = await notebookState(page);
    // 一条直线穿过墨团
    await drawLine(page, viewportName, LINE_THROUGH_BLOT);
    await press(page, viewportName, '[data-action=run]');
    await page.waitForTimeout(RESULT_WAIT_MS);
    const straightLine = await notebookState(page);
    const capture = await rec.capture(page, `straight-line-through-blot-${viewportName}`);
    // 撤销这一笔，再画绕过墨团的线
    await press(page, viewportName, '[data-action=undo]');
    const afterUndo = await notebookState(page);
    await drawLine(page, viewportName, LINE_AROUND_BLOT);
    await press(page, viewportName, '[data-action=run]');
    await page.waitForTimeout(RESULT_WAIT_MS);
    const recovered = await notebookState(page);
    // Restore this page：按下之后这一页的状态
    await press(page, viewportName, '[data-action=reset]');
    const afterRestorePage = await notebookState(page);
    const dialogsOnRestore = [...dialogs];

    // 没有勾选保存时，第一页完成之后重新加载页面
    await drawLine(page, viewportName, LINE_AROUND_BLOT);
    await press(page, viewportName, '[data-action=run]');
    await page.waitForTimeout(RESULT_WAIT_MS);
    await page.reload({ waitUntil: 'load' });
    await page.waitForTimeout(500);
    const afterReloadWithoutSave = await notebookState(page);

    // 勾选保存，完成第一页，重新加载页面
    const saveLabel = await page.evaluate(() => document.querySelector('#save').closest('label').innerText.replace(/\s+/g, ' '));
    await press(page, viewportName, '#save');
    await drawLine(page, viewportName, LINE_AROUND_BLOT);
    await press(page, viewportName, '[data-action=run]');
    await page.waitForTimeout(RESULT_WAIT_MS);
    const saveStatus = await page.evaluate(() => document.querySelector('#save-status').innerText);
    await page.reload({ waitUntil: 'load' });
    await page.waitForTimeout(500);
    const afterReloadWithSave = await notebookState(page);

    // Forget this game's saved garden：确认框的文字、按下之后的状态和需要的输入次数
    dialogs.length = 0;
    const before = (await inputStats(page)).inputCount;
    await press(page, viewportName, '[data-action=forget]');
    const afterForget = await notebookState(page);
    const inputsUsed = (await inputStats(page)).inputCount - before;
    const saveStatusAfterForget = await page.evaluate(() => document.querySelector('#save-status').innerText);
    const saveTickedAfterForget = await page.evaluate(() => document.querySelector('#save').checked);

    rec.step(`dead-ends-and-restart-${viewportName}`, {
      runWithNoMarks: { status: runWithNoMarks.status, marks: runWithNoMarks.marks },
      straightLine: { status: straightLine.status, marks: straightLine.marks },
      afterUndo: { status: afterUndo.status, marks: afterUndo.marks },
      recovered: briefState(recovered),
      afterRestorePage: briefState(afterRestorePage),
      dialogsOnRestore,
      afterReloadWithoutSave: briefState(afterReloadWithoutSave),
      saveLabel,
      saveStatus,
      afterReloadWithSave: briefState(afterReloadWithSave),
      forgetDialogs: [...dialogs],
      pointerInputsOnForget: inputsUsed,
      afterForget: briefState(afterForget),
      saveStatusAfterForget,
      saveTickedAfterForget,
      capture,
    });
    await context.close();
  }

  // 只用键盘完成第一页：焦点放到 canvas，落笔，按方向键绕过墨团，抬笔，测试
  {
    const { context, page } = await openPage(browser, URL, { viewportName: 'desktop', lang: 'en' });
    await page.waitForTimeout(500);
    const tabs = await tabsUntil(page, '#ink');
    let keyPresses = tabs;
    const tap = async (key, times = 1) => { for (let i = 0; i < times; i += 1) { await page.keyboard.press(key); keyPresses += 1; } };
    const focusOutline = await page.evaluate(() => { const cs = getComputedStyle(document.querySelector('#ink')); return `${cs.outlineStyle} ${cs.outlineWidth} ${cs.outlineColor}`; });
    await tap('Space');
    await page.keyboard.down('Shift');
    keyPresses += 1;
    await tap('ArrowUp', 3);
    await tap('ArrowRight', 13);
    await page.keyboard.up('Shift');
    await tap('ArrowRight', 2);
    await page.keyboard.down('Shift');
    keyPresses += 1;
    await tap('ArrowDown', 3);
    await page.keyboard.up('Shift');
    await tap('Space');
    const beforeTest = await notebookState(page);
    await tap('Enter');
    await page.waitForTimeout(RESULT_WAIT_MS);
    const afterTest = await notebookState(page);
    rec.step('keyboard-only-page-1', { tabPressesToCanvas: tabs, focusOutlineOnCanvas: focusOutline, keyPressesIncludingTabs: keyPresses, beforeTest: { nib: beforeTest.nib, marks: beforeTest.marks }, afterTest: { status: afterTest.status, pages: afterTest.pages } });
    await context.close();
  }

  // 花园画面上的控件，以及从花园画面回到全新开始的路
  {
    const { context, page } = await openPage(browser, URL, { viewportName: 'desktop', lang: 'en' });
    const dialogs = acceptDialogs(page);
    await page.waitForTimeout(500);
    for (const stop of ROUTE) for (const action of stop.leave) await act(page, 'desktop', action);
    const garden = await readScreen(page);
    const gardenButtons = await boxesOf(page, 'button');
    const inputsToGarden = (await inputStats(page)).inputCount;
    await press(page, 'desktop', '[data-action=forget]');
    const afterForget = await notebookState(page);
    const afterForgetScreen = await readScreen(page);
    rec.step('garden-and-restart', {
      gardenText: garden.inViewText,
      gardenTextOutOfView: garden.outOfViewText,
      gardenButtons: gardenButtons.map((b) => `${b.text} @y=${b.box[1]}${b.disabled ? ' (disabled)' : ''}`),
      inputsToGarden,
      forgetDialogs: dialogs,
      afterForget: briefState(afterForget),
      afterForgetInView: afterForgetScreen.inViewText.slice(0, 500),
    });
    await context.close();
  }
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
