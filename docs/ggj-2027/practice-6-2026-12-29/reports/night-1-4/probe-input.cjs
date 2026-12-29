// 复查 cold play 的两个疑点：暂停之后图形是否还在动（D6），松开动作键之后冲撞是否立刻开始。
// 用法：node probe-input.cjs <index.html 的绝对路径>
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

const ROUND_COUNT = 5;
const LONGEST_DASH_DELAY_MILLISECONDS = 100;

const startRecording = (page) =>
  page.evaluate(() => {
    const play = window.game.scene.getScene('play');
    window.recording = { steps: [], keyUps: [] };
    window.addEventListener('keyup', ({ code }) => window.recording.keyUps.push({ code, time: performance.now() }), true);
    window.game.events.on('poststep', () => {
      window.recording.steps.push({
        time: performance.now(),
        isPaused: window.game.scene.isActive('pause'),
        secondsLeft: play.state.secondsLeft,
        players: play.state.players.map(({ x, y, state }) => ({ x, y, state })),
      });
    });
  });

async function openRound(browser, address) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.goto(address);
  await page.waitForFunction(() => window.game?.scene.isActive('title'));
  await page.waitForTimeout(500);
  await page.keyboard.press('Space');
  await page.waitForTimeout(100);
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => window.game.scene.isActive('play'));
  await startRecording(page);
  return page;
}

async function checkPause(browser, address) {
  const page = await openRound(browser, address);
  await page.keyboard.down('KeyD');
  await page.waitForTimeout(400);
  await page.keyboard.press('KeyP');
  await page.waitForTimeout(2000);
  await page.keyboard.up('KeyD');
  await page.waitForTimeout(500);
  const steps = await page.evaluate(() => window.recording.steps.filter(({ isPaused }) => isPaused));
  await page.close();
  assert.ok(steps.length > 0, 'the round pauses');
  const positions = new Set(steps.map(({ players, secondsLeft }) => JSON.stringify([players, secondsLeft])));
  return { pausedSteps: steps.length, differentStates: positions.size };
}

async function checkDash(browser, address) {
  const page = await openRound(browser, address);
  await page.keyboard.down('Space');
  await page.keyboard.down('Enter');
  await page.waitForTimeout(900);
  await page.keyboard.up('Space');
  await page.waitForTimeout(350);
  await page.keyboard.up('Enter');
  await page.waitForTimeout(300);
  const { steps, keyUps } = await page.evaluate(() => window.recording);
  await page.close();
  return ['Space', 'Enter'].map((code, index) => {
    const keyUp = keyUps.find((event) => event.code === code);
    const dash = steps.find(({ players }) => players[index].state === 'dashing');
    assert.ok(dash !== undefined, `player ${index + 1} dashes`);
    return Math.round(dash.time - keyUp.time);
  });
}

async function main() {
  const address = pathToFileURL(process.argv[2]).href;
  const browser = await chromium.launch();
  for (let round = 1; round <= ROUND_COUNT; round += 1) {
    const pause = await checkPause(browser, address);
    const delays = await checkDash(browser, address);
    console.log(`round ${round}: ${pause.pausedSteps} paused steps show ${pause.differentStates} state; the dash starts ${delays.join(' and ')} ms after its own key is up`);
    assert.equal(pause.differentStates, 1, 'nothing moves in the pause');
    for (const delay of delays) assert.ok(delay <= LONGEST_DASH_DELAY_MILLISECONDS, `a dash starts within ${LONGEST_DASH_DELAY_MILLISECONDS} ms`);
  }
  await browser.close();
  console.log('both checks passed');
}

main();
