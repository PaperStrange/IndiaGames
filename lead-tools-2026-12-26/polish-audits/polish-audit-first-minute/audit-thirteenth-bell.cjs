// The Thirteenth Bell 0.4.0：开场一分钟和三种语言文字的测量
// 用法：node audit-thirteenth-bell.cjs    （构建由 serve-builds.sh 在 8133 端口提供）
// 两个入口都测量：不带参数的地址打开 Original；仪表盘的链接带 ?mode=contrast，打开 Contrast
const { chromium, LANGS, Recorder, openPage, inputStats, measureScreen, readScreen } = require('./audit-lib.cjs');
const { press, tabsUntil, boxesOf } = require('./audit-actions.cjs');

const URL = 'http://127.0.0.1:8133/';
const VIEWPORT_NAMES = ['desktop', 'phone'];
const rec = new Recorder('thirteenth-bell');
const ANCHORS = 'first bond and first object';

const MODES = {
  original: {
    query: '',
    // 开场之后的头几次输入
    firstInputs: [
      { name: 'start button', selector: '#startBtn' },
      { name: 'place Bell Square', selector: '[data-place=bell-square]' },
      { name: 'first scene action', selector: '.choice' },
    ],
    forwardButton: '#continueBtn',
    // 第一个循环到第二个循环开头：三次拜访各选第一项行动（各 +1 Fracture），午夜带走第一条 bond 和第一件 object
    route: [
      { screen: '01-start-dialog', leave: ['#startBtn'] },
      { screen: '02-map-dawn', leave: ['[data-place=bell-square]'] },
      { screen: '03-scene', leave: ['.choice'] },
      { screen: '04-result', leave: ['#continueBtn'] },
      { screen: '05-map-noon', leave: ['[data-place=north-gate]', '.choice', '#continueBtn', '[data-place=saint-orra-hospice]', '.choice'] },
      { screen: '06-last-result', leave: ['#continueBtn'] },
      { screen: '07-anchor-board', leave: [ANCHORS] },
      { screen: '08-anchor-board-chosen', leave: ['#wakeBtn'] },
      { screen: '09-map-loop-2', leave: [] },
    ],
  },
  contrast: {
    query: '?mode=contrast',
    firstInputs: [
      { name: 'start button', selector: '#startBtn' },
      { name: 'guide button Visit Bell Square', selector: '#followMina' },
      { name: 'plan selected', selector: '[data-action=square-flowers]' },
      { name: 'commit button', selector: '#continueBtn' },
    ],
    forwardButton: '#batchContinue',
    // 第一个循环看到 Mina 被人群挡住，第二个循环准备侧面通道，直到 Mina 过去
    route: [
      { screen: '01-start-dialog', leave: ['#startBtn'] },
      { screen: '02-map-dawn', leave: ['#followMina'] },
      { screen: '03-scene', leave: ['[data-action=square-flowers]'] },
      { screen: '04-plan', leave: ['#continueBtn'] },
      { screen: '05-bell-dialog', leave: ['#batchContinue'] },
      { screen: '06-map-noon', leave: ['[data-place=north-gate]', '.choice', '#continueBtn', '#batchContinue', '[data-place=saint-orra-hospice]', '.choice', '#continueBtn', '#batchContinue'] },
      { screen: '07-anchor-board', leave: [ANCHORS, '#wakeBtn'] },
      { screen: '08-map-loop-2', leave: ['#followMina'] },
      { screen: '09-scene-loop-2', leave: ['[data-action=prepare-mina-route]', '#continueBtn'] },
      { screen: '10-bell-dialog-mina-crosses', leave: [] },
    ],
  },
};

// 冷玩时走到的失败结局（Original）：三个循环都去 hospice、archive、underbell，每次选代价最低的行动
const LOSING_ROUTE_CHOICES = [[0, 0, 0], [0, 1, 0], [0, 0, 1]];
const LOSING_ROUTE_PLACES = ['.place.p-hospice', '.place.p-archive', '.place.p-underbell'];

const pageFacts = () => ({
  htmlLang: document.documentElement.lang,
  header: document.body.innerText.split('\n')[0],
  startLabel: document.querySelector('#startBtn').innerText,
  openDialogs: [...document.querySelectorAll('[role=dialog]')].filter((d) => d.getBoundingClientRect().width > 0).map((d) => d.id),
  localeChoices: [...document.querySelectorAll('.locale-choice')].map((s) => ({ value: s.value, disabled: s.disabled, shown: s.getBoundingClientRect().width > 0 })),
  storageKeys: [...Object.keys(localStorage), ...Object.keys(sessionStorage).map((k) => `session:${k}`)],
});

// 数值面板里的 loop、visits、Momentum，以及结果文字（innerText 带有 CSS 的大小写变换，所以不区分大小写）
const numbers = () => {
  const text = document.body.innerText.replace(/\s+/g, ' ');
  const pick = (re) => { const m = text.match(re); return m ? m[1] : null; };
  return { loop: pick(/elapsed (\d+) loop/i), visits: pick(/loop (\d+) visits/i), momentum: pick(/Momentum (\d+)/i), satchel: pick(/Satchel this loop ([^|]*?) I know/i), result: (document.querySelector('#resultText') || { innerText: '' }).innerText.replace(/\s+/g, ' ') };
};

// 午夜的选择板：两组选项各按第一个
async function chooseFirstAnchors(page, viewportName) {
  const options = page.locator('#resetModal .anchor-option');
  const firstOfEachGroup = await options.evaluateAll((els) => {
    const firstIndexByParent = new Map();
    els.forEach((e, i) => { if (!firstIndexByParent.has(e.parentElement)) firstIndexByParent.set(e.parentElement, i); });
    return [...firstIndexByParent.values()];
  });
  for (const index of firstOfEachGroup) {
    if (viewportName === 'phone') await options.nth(index).tap(); else await options.nth(index).click();
    await page.waitForTimeout(250);
  }
}

async function leaveBy(page, viewportName, step) {
  if (step === ANCHORS) { await chooseFirstAnchors(page, viewportName); return false; }
  const neededScroll = await press(page, viewportName, step);
  await page.waitForTimeout(250);
  return neededScroll;
}

async function languagePaths(browser) {
  const result = {};
  for (const lang of LANGS) {
    const { context, page } = await openPage(browser, URL, { viewportName: 'desktop', lang });
    await page.waitForTimeout(300);
    const facts = await page.evaluate(pageFacts);
    result[`browser-locale-${lang}`] = `${facts.htmlLang} | ${facts.startLabel}`;
    await context.close();
  }
  {
    const { context, page } = await openPage(browser, `${URL}?lang=ja`, { viewportName: 'desktop', lang: 'en' });
    await page.waitForTimeout(300);
    result['query-lang-ja-with-english-browser'] = (await page.evaluate(pageFacts)).htmlLang;
    await context.close();
  }
  const { context, page } = await openPage(browser, URL, { viewportName: 'desktop', lang: 'en' });
  await page.waitForTimeout(300);
  await page.locator('#startModal .locale-choice').selectOption('zh-Hans');
  await page.waitForTimeout(300);
  const afterSelect = await page.evaluate(pageFacts);
  result['after-select-zh-Hans-in-start-dialog'] = `${afterSelect.htmlLang} | ${afterSelect.startLabel} | storage keys: ${afterSelect.storageKeys.join(',')}`;
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(300);
  result['after-reload'] = (await page.evaluate(pageFacts)).htmlLang;
  await page.locator('#startBtn').click();
  await page.waitForTimeout(300);
  result['locale-choices-on-map'] = (await page.evaluate(pageFacts)).localeChoices;
  await page.locator('[data-place=bell-square]').click();
  await page.waitForTimeout(500);
  result['locale-choices-inside-scene'] = (await page.evaluate(pageFacts)).localeChoices;
  await context.close();
  rec.step('language-paths', result);
}

async function openingAndFirstInputs(browser) {
  for (const [modeName, mode] of Object.entries(MODES)) {
    for (const viewportName of VIEWPORT_NAMES) {
      const { context, page, issues, navigation } = await openPage(browser, `${URL}${mode.query}`, { viewportName, lang: 'en' });
      await page.waitForTimeout(600);
      const opening = await readScreen(page);
      const startButton = await boxesOf(page, '#startBtn');
      const dialogScroll = await page.evaluate(() => {
        const scroller = [...document.querySelectorAll('#startModal, #startModal *')].find((e) => e.scrollHeight > e.clientHeight + 1 && ['auto', 'scroll'].includes(getComputedStyle(e).overflowY));
        return scroller ? { scrollHeight: scroller.scrollHeight, clientHeight: scroller.clientHeight } : null;
      });
      const tabPressesToStart = viewportName === 'desktop' ? await tabsUntil(page, '#startBtn') : null;
      if (viewportName === 'desktop') { await page.reload({ waitUntil: 'load' }); await page.waitForTimeout(600); }

      const inputs = [];
      for (const input of mode.firstInputs) {
        const controlBox = await boxesOf(page, input.selector);
        const neededScroll = await press(page, viewportName, input.selector);
        await page.waitForTimeout(300);
        const stats = await inputStats(page);
        const screen = await readScreen(page);
        const capture = await rec.capture(page, `${modeName}-input-${inputs.length + 1}-${viewportName}`);
        inputs.push({
          control: input.name,
          controlBoxBeforePress: controlBox[0].box,
          partOfControlOutsideViewport: neededScroll,
          inputCount: stats.inputCount,
          domResponseMs: stats.domResponseMs,
          numbers: await page.evaluate(numbers),
          focusAfter: screen.focus,
          inViewAfter: screen.inViewText,
          capture,
        });
      }
      const forwardButton = await boxesOf(page, mode.forwardButton);
      const enabledButtons = await page.evaluate(() => [...document.querySelectorAll('button')].filter((b) => b.getBoundingClientRect().width > 0 && b.checkVisibility() && !b.disabled).map((b) => b.innerText.replace(/\s+/g, ' ').trim()));
      const objective = await boxesOf(page, '#objectiveTitle');
      const places = await boxesOf(page, '.place');

      rec.step(`first-inputs-${modeName}-${viewportName}`, {
        navigation,
        viewportHeight: page.viewportSize().height,
        focusAtLoad: opening.focus,
        openingInView: opening.inViewText,
        openingCovered: opening.coveredText,
        openingOutOfView: opening.outOfViewText,
        startDialogInnerScroll: dialogScroll,
        startButton,
        tabPressesToStart,
        inputs,
        forwardButtonAfterLastInput: forwardButton,
        enabledButtonsAfterLastInput: enabledButtons,
        objectiveAfterLastInput: objective,
        placeBoxesAfterLastInput: places,
        issues: [...new Set(issues)],
      });
      await context.close();
    }
  }
}

async function routesInEveryLanguage(browser) {
  const table = {};
  for (const [modeName, mode] of Object.entries(MODES)) {
    for (const viewportName of VIEWPORT_NAMES) {
      for (const lang of LANGS) {
        const { context, page, issues } = await openPage(browser, `${URL}${mode.query}`, { viewportName, lang });
        await page.waitForTimeout(500);
        for (const stop of mode.route) {
          const { measure, screen } = await measureScreen(page, lang);
          const capture = await rec.capture(page, `${modeName}-${stop.screen}-${viewportName}-${lang}`);
          const scrolledFor = [];
          for (const step of stop.leave) {
            if (await leaveBy(page, viewportName, step)) scrolledFor.push(step);
          }
          const stats = await inputStats(page);
          const key = `${modeName}-${stop.screen}`;
          table[key] = table[key] || {};
          table[key][`${viewportName}-${lang}`] = `${measure.words} words, ${measure.wordsInView} in view and uncovered, ${measure.wordsCovered} covered, overflow ${measure.overflow.length}`;
          rec.step(`route-${modeName}-${viewportName}-${lang}-${stop.screen}`, {
            ...measure,
            text: screen.inViewText,
            textCovered: screen.coveredText,
            textOutOfView: screen.outOfViewText,
            leaveControlsThatNeededScroll: scrolledFor,
            inputsSoFar: stats.inputCount,
            capture,
          });
        }
        rec.step(`route-${modeName}-${viewportName}-${lang}-issues`, { issues: [...new Set(issues)] });
        await context.close();
      }
    }
  }
  rec.step('route-words-table', table);
}

async function deadEndsAndRestart(browser) {
  for (const viewportName of VIEWPORT_NAMES) {
    // Original：侧栏按钮 I know how to play；规则按钮；Choose elsewhere；提前到来的灾难；游戏中途重新加载页面
    const { context, page } = await openPage(browser, URL, { viewportName, lang: 'en' });
    await page.waitForTimeout(500);
    await press(page, viewportName, '#startBtn');
    const understandBefore = await boxesOf(page, '#understandBtn');
    await press(page, viewportName, '#understandBtn');
    const understandAfter = await boxesOf(page, '#understandBtn');
    await press(page, viewportName, '#rulesBtn');
    const rules = await readScreen(page);
    await press(page, viewportName, '#closeRules');
    await press(page, viewportName, '[data-place=bell-square]');
    await press(page, viewportName, '#closeEncounter');
    const afterChooseElsewhere = await page.evaluate(numbers);
    for (const selector of ['[data-place=bell-square]', '.choice', '#continueBtn', '[data-place=north-gate]', '.choice', '#continueBtn', '[data-place=glassworks]']) await press(page, viewportName, selector);
    const glassworksChoices = await boxesOf(page, '.choice');
    await press(page, viewportName, '.choice');
    const catastrophe = await page.evaluate(numbers);
    const catastropheButton = await boxesOf(page, '#continueBtn');
    const capture = await rec.capture(page, `early-catastrophe-${viewportName}`);
    await press(page, viewportName, '#continueBtn');
    const anchorBoard = await readScreen(page);
    const wakeDisabled = await boxesOf(page, '#wakeBtn');
    await page.reload({ waitUntil: 'load' });
    await page.waitForTimeout(500);
    const afterReload = await page.evaluate(pageFacts);
    rec.step(`dead-ends-original-${viewportName}`, {
      understandBefore,
      understandAfter,
      rulesText: rules.inViewText,
      afterChooseElsewhere,
      glassworksChoices,
      catastrophe,
      catastropheButton,
      anchorBoardText: anchorBoard.inViewText,
      wakeButtonBeforeChoosing: wakeDisabled,
      afterReload: { header: afterReload.header, openDialogs: afterReload.openDialogs },
      capture,
    });
    await context.close();
  }

  // Original：冷玩时走到的失败结局，以及结局上的重新开始按钮
  const { context, page } = await openPage(browser, URL, { viewportName: 'desktop', lang: 'en' });
  await page.waitForTimeout(500);
  await press(page, 'desktop', '#startBtn');
  for (let loop = 0; loop < 3; loop += 1) {
    for (let visit = 0; visit < 3; visit += 1) {
      await press(page, 'desktop', LOSING_ROUTE_PLACES[visit]);
      await page.locator('.choice').nth(LOSING_ROUTE_CHOICES[loop][visit]).click();
      await page.waitForTimeout(400);
      await press(page, 'desktop', '#continueBtn');
    }
    if (loop < 2) {
      await chooseFirstAnchors(page, 'desktop');
      await press(page, 'desktop', '#wakeBtn');
    }
  }
  const ending = await readScreen(page);
  const endingInputs = (await inputStats(page)).inputCount;
  const endingButton = await boxesOf(page, '#wakeBtn');
  const captureEnding = await rec.capture(page, 'losing-ending-desktop');
  await press(page, 'desktop', '#wakeBtn');
  const afterRestart = await readScreen(page);
  const factsAfterRestart = await page.evaluate(pageFacts);
  const numbersAfterRestart = await page.evaluate(numbers);
  rec.step('losing-ending-and-restart', {
    endingText: ending.inViewText,
    inputsToEnding: endingInputs,
    endingButton,
    afterRestartHeader: factsAfterRestart.header,
    afterRestartDialogs: factsAfterRestart.openDialogs,
    afterRestartNumbers: numbersAfterRestart,
    afterRestartInView: afterRestart.inViewText.slice(0, 1400),
    capture: captureEnding,
  });
  await context.close();
}

(async () => {
  const browser = await chromium.launch();
  await languagePaths(browser);
  await openingAndFirstInputs(browser);
  await routesInEveryLanguage(browser);
  await deadEndsAndRestart(browser);
  rec.save();
  await browser.close();
})();
