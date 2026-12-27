// Keeper's Frame 0.3.1：开场一分钟和三种语言文字的测量
// 用法：node audit-keepers-frame.cjs    （构建由 serve-builds.sh 在 8132 端口提供）
const { chromium, LANGS, Recorder, openPage, inputStats, measureScreen, readScreen } = require('./audit-lib.cjs');
const { press, tabsUntil, boxesOf } = require('./audit-actions.cjs');

const URL = 'http://127.0.0.1:8132/';
const VIEWPORT_NAMES = ['desktop', 'phone'];
const rec = new Recorder('keepers-frame');

// 两个故事各自到达结尾的路线：画面名称，以及离开这个画面要按的控件
const ROUTES = {
  iona: [
    { screen: '01-anthology', leave: ['[data-story=iona]'] },
    { screen: '02-story-intro', leave: ['[data-action=start]'] },
    { screen: '03-harbour-controls', leave: ['[data-action=view--1]', '[data-action=ledger]'] },
    { screen: '04-first-mark-read', leave: ['[data-action=view-1]', '[data-action=plate]'] },
    { screen: '05-second-mark-read', leave: ['[data-action=bearing-east]', '[data-action=rhythm-sls]', '[data-action=signal]'] },
    { screen: '06-ferry-home', leave: ['[data-action=recollect]'] },
    { screen: '07-earlier-watch', leave: ['[data-action=brace]'] },
    { screen: '08-wedge', leave: ['[data-action=wedge]', '[data-destination=wedge]'] },
    { screen: '09-wedge-placed', leave: ['[data-action=present]'] },
    { screen: '10-letter-choice', leave: ['[data-action=private]'] },
    { screen: '11-promise', leave: ['[data-action=return]'] },
    { screen: '12-another-evening', leave: ['[data-action=place-memory]', '[data-destination=place-memory]'] },
    { screen: '13-ending', leave: [] },
  ],
  mara: [
    { screen: '01-anthology', leave: ['[data-story=mara]'] },
    { screen: '02-story-intro', leave: ['[data-action=start]'] },
    { screen: '03-workbench', leave: ['[data-action=timetable]', '[data-action=postcard]', '[data-action=sketches]'] },
    { screen: '04-lightbox', leave: ['[data-action=align-plus]', '[data-action=align-plus]', '[data-action=align-plus]'] },
    { screen: '05-aligned', leave: ['[data-action=reveal]'] },
    { screen: '06-arrange-room', leave: ['[data-action=move-window]', '[data-action=select-tea]', '[data-action=move-wall]', '[data-action=preview-room]'] },
    { screen: '07-rehearsal', leave: ['[data-action=open-room]'] },
    { screen: '08-ending', leave: [] },
  ],
};

const firstCardLabel = () => document.querySelector('[data-story=iona]').innerText.replace(/\s+/g, ' ').slice(0, 60);

async function languagePaths(browser) {
  const result = {};
  for (const lang of LANGS) {
    const { context, page } = await openPage(browser, URL, { viewportName: 'desktop', lang });
    await page.waitForTimeout(300);
    result[`browser-locale-${lang}`] = `${await page.evaluate(() => document.documentElement.lang)} | ${await page.evaluate(firstCardLabel)}`;
    await context.close();
  }
  const { context, page } = await openPage(browser, `${URL}?lang=ja`, { viewportName: 'desktop', lang: 'en' });
  await page.waitForTimeout(300);
  result['query-lang-ja-with-english-browser'] = await page.evaluate(() => document.documentElement.lang);
  await page.locator('#language').selectOption('zh-Hans');
  await page.waitForTimeout(300);
  result['after-select-zh-Hans'] = `${await page.evaluate(() => document.documentElement.lang)} | ${await page.evaluate(firstCardLabel)} | storage keys: ${await page.evaluate(() => Object.keys(localStorage).join(','))}`;
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(300);
  result['after-reload'] = await page.evaluate(() => document.documentElement.lang);
  await page.locator('[data-story=iona]').click();
  await page.waitForTimeout(300);
  result['language-control-visible-inside-story'] = await page.locator('#language').isVisible();
  await context.close();
  rec.step('language-paths', result);
}

async function openingAndFirstAction(browser) {
  for (const viewportName of VIEWPORT_NAMES) {
    const { context, page, issues, navigation } = await openPage(browser, URL, { viewportName, lang: 'en' });
    await page.waitForTimeout(600);
    const opening = await readScreen(page);
    const cards = await boxesOf(page, '[data-story]');
    const cardPromises = await boxesOf(page, '[data-story] p');
    const tabPressesToFirstStory = viewportName === 'desktop' ? await tabsUntil(page, '[data-story=iona]') : null;
    if (viewportName === 'desktop') { await page.reload({ waitUntil: 'load' }); await page.waitForTimeout(600); }

    // 第一次输入：打开第一个故事
    const cardNeededScroll = await press(page, viewportName, '[data-story=iona]');
    const afterCard = await inputStats(page);
    const intro = await readScreen(page);
    const introGoal = await boxesOf(page, 'main p');
    const storageAfterCard = await page.evaluate(() => Object.keys(localStorage));
    const captureIntro = await rec.capture(page, `first-input-story-intro-${viewportName}`);

    // 第二次输入：故事的开始按钮
    const startBox = await boxesOf(page, '[data-action=start]');
    const startNeededScroll = await press(page, viewportName, '[data-action=start]');
    const afterStart = await inputStats(page);
    const play = await readScreen(page);
    const storageAfterStart = await page.evaluate(() => Object.keys(localStorage));
    const playButtons = await boxesOf(page, 'main button');
    const playParagraphs = await boxesOf(page, 'main p');
    const canvas = await page.evaluate(() => {
      const c = document.querySelector('canvas');
      const r = c.getBoundingClientRect();
      return { box: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)], ariaHidden: c.getAttribute('aria-hidden') };
    });
    const capturePlay = await rec.capture(page, `second-input-harbour-controls-${viewportName}`);

    rec.step(`first-action-${viewportName}`, {
      navigation,
      openingInView: opening.inViewText,
      openingOutOfView: opening.outOfViewText,
      storyCards: cards,
      storyCardPromises: cardPromises,
      tabPressesToFirstStory,
      input1: { control: 'story card', neededScroll: cardNeededScroll, inputs: afterCard.inputCount, domResponseMs: afterCard.domResponseMs, storageKeys: storageAfterCard },
      introInView: intro.inViewText,
      introOutOfView: intro.outOfViewText,
      introParagraphs: introGoal,
      startButton: startBox,
      input2: { control: 'start button', neededScroll: startNeededScroll, inputs: afterStart.inputCount, domResponseMs: afterStart.domResponseMs, storageKeys: storageAfterStart },
      playInView: play.inViewText,
      playOutOfView: play.outOfViewText,
      playParagraphs,
      playButtons,
      canvas,
      viewportHeight: page.viewportSize().height,
      issues: [...new Set(issues)],
      captures: [captureIntro, capturePlay],
    });
    await context.close();
  }
}

async function routesInEveryLanguage(browser) {
  const table = {};
  for (const [story, route] of Object.entries(ROUTES)) {
    for (const viewportName of VIEWPORT_NAMES) {
      for (const lang of LANGS) {
        const { context, page, issues } = await openPage(browser, URL, { viewportName, lang });
        await page.waitForTimeout(500);
        for (const stop of route) {
          const { measure, screen } = await measureScreen(page, lang);
          const capture = await rec.capture(page, `${story}-${stop.screen}-${viewportName}-${lang}`);
          const buttonsBelowViewport = screen.controls.filter((c) => c.tag.startsWith('button') && c.box[1] + c.box[3] > screen.innerHeight).map((c) => c.label);
          const scrolledFor = [];
          for (const selector of stop.leave) {
            if (await press(page, viewportName, selector)) scrolledFor.push(selector);
          }
          const stats = await inputStats(page);
          const key = `${story}-${stop.screen}`;
          table[key] = table[key] || {};
          table[key][`${viewportName}-${lang}`] = `${measure.words} words, ${measure.wordsInView} in view, overflow ${measure.overflow.length}`;
          rec.step(`route-${story}-${viewportName}-${lang}-${stop.screen}`, {
            ...measure,
            text: screen.inViewText,
            textCovered: screen.coveredText,
            textOutOfView: screen.outOfViewText,
            buttonsBelowViewport,
            leaveControlsThatNeededScroll: scrolledFor,
            inputsSoFar: stats.inputCount,
            capture,
          });
        }
        rec.step(`route-${story}-${viewportName}-${lang}-issues`, { issues: [...new Set(issues)] });
        await context.close();
      }
    }
  }
  rec.step('route-words-table', table);
}

const lastParagraphs = () => [...document.querySelectorAll('main p')].filter((e) => e.getBoundingClientRect().width > 0).map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean);

async function deadEndsAndRestart(browser) {
  for (const viewportName of VIEWPORT_NAMES) {
    // Iona：什么都没找到就发信号；两处线索找到之前按私人信件；发出错误的信号
    {
      const { context, page } = await openPage(browser, URL, { viewportName, lang: 'en' });
      await page.waitForTimeout(500);
      await press(page, viewportName, '[data-story=iona]');
      await press(page, viewportName, '[data-action=start]');
      const statusAtStart = await boxesOf(page, 'main [role=status], main [aria-live]');
      await press(page, viewportName, '[data-action=signal]');
      const signalWithNoMarks = await page.evaluate(lastParagraphs);
      await press(page, viewportName, '[data-action=view-1]');
      const letterButton = await boxesOf(page, '[data-action=letter]');
      await press(page, viewportName, '[data-action=letter]');
      const letterBeforeOffer = await page.evaluate(lastParagraphs);
      await press(page, viewportName, '[data-action=plate]');
      await press(page, viewportName, '[data-action=view--1]');
      await press(page, viewportName, '[data-action=ledger]');
      await press(page, viewportName, '[data-action=bearing-west]');
      await press(page, viewportName, '[data-action=rhythm-sss]');
      await press(page, viewportName, '[data-action=signal]');
      const wrongSignal = await page.evaluate(lastParagraphs);
      const capture = await rec.capture(page, `iona-wrong-signal-${viewportName}`);
      await press(page, viewportName, '[data-action=bearing-east]');
      await press(page, viewportName, '[data-action=rhythm-sls]');
      await press(page, viewportName, '[data-action=signal]');
      const afterRecovery = await page.evaluate(lastParagraphs);

      // 故事中途重新加载页面：记录页面停在故事集还是故事里
      await page.reload({ waitUntil: 'load' });
      await page.waitForTimeout(600);
      const afterReload = await readScreen(page);
      const storyCardsAfterReload = await page.locator('[data-story]').count();
      const paragraphsAfterReload = await page.evaluate(lastParagraphs);

      // Forget this story：回到故事开头需要的输入次数
      const before = (await inputStats(page)).inputCount;
      await press(page, viewportName, '#reset');
      const resetLabelAfterFirstPress = await page.evaluate(() => document.querySelector('#reset').innerText);
      await press(page, viewportName, '#reset');
      const afterForget = await page.evaluate(lastParagraphs);
      const inputsToForget = (await inputStats(page)).inputCount - before;
      const storageAfterForget = await page.evaluate(() => Object.keys(localStorage));
      rec.step(`iona-dead-ends-and-restart-${viewportName}`, {
        statusAtStart,
        signalWithNoMarks,
        letterButton,
        letterBeforeOffer,
        wrongSignal,
        afterRecovery,
        afterReloadInView: afterReload.inViewText.slice(0, 300),
        storyCardsAfterReload,
        paragraphsAfterReload,
        resetLabelAfterFirstPress,
        inputsToForget,
        afterForget,
        storageAfterForget,
        capture,
      });
      await context.close();
    }
    // Mara：三样东西没有看完时的按钮；把桌子放在门口再请邻居来
    {
      const { context, page } = await openPage(browser, URL, { viewportName, lang: 'en' });
      await page.waitForTimeout(500);
      await press(page, viewportName, '[data-story=mara]');
      await press(page, viewportName, '[data-action=start]');
      const revealBeforeExamining = await boxesOf(page, '[data-action=reveal]');
      for (const selector of ['[data-action=timetable]', '[data-action=postcard]', '[data-action=sketches]']) await press(page, viewportName, selector);
      const revealBeforeAligning = await boxesOf(page, '[data-action=reveal]');
      const alignControls = await boxesOf(page, '[data-action^=align], main input[type=range]');
      const lightboxHelp = await page.evaluate(lastParagraphs);
      for (let i = 0; i < 3; i += 1) await press(page, viewportName, '[data-action=align-plus]');
      await press(page, viewportName, '[data-action=reveal]');
      const openBeforeRehearsal = await boxesOf(page, '[data-action=open-room]');
      await press(page, viewportName, '[data-action=move-door]');
      await press(page, viewportName, '[data-action=preview-room]');
      const blockedEntrance = await page.evaluate(lastParagraphs);
      const capture = await rec.capture(page, `mara-blocked-entrance-${viewportName}`);
      rec.step(`mara-dead-ends-${viewportName}`, { revealBeforeExamining, revealBeforeAligning, alignControls, lightboxHelp, openBeforeRehearsal, blockedEntrance, capture });
      await context.close();
    }
  }
}

(async () => {
  const browser = await chromium.launch();
  await languagePaths(browser);
  await openingAndFirstAction(browser);
  await routesInEveryLanguage(browser);
  await deadEndsAndRestart(browser);
  rec.save();
  await browser.close();
})();
