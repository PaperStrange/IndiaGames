import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { GOODS, GEAR, CUSTOMERS } from '../src/content.js';

// Drives actual controls. Save state is read only, never replaced to advance gameplay.
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || '/workspace/indiagames-env/toms-notebook-deps/node_modules/playwright');
const base = process.env.BASE_URL || 'http://127.0.0.1:3000/shopkeeper-wilderness-rpg/';
const output = resolve(process.env.BROWSER_OUTPUT || 'test-results/browser');
await mkdir(output, { recursive: true });
const report = { started_at: new Date().toISOString(), url: base, checks: [], failures: [], screenshots: [], gameplay_actions: 0 };
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
const problems = [];
let page;
let touchInput = false;
const record = (name, detail) => { report.checks.push({ name, detail }); console.log(`PASS ${name}`); };
const readState = page => page.evaluate(() => JSON.parse(localStorage.getItem('briar-and-barter.save.v1')));

function watch(page) {
  page.on('pageerror', error => problems.push(`Page error: ${error.message}`));
  page.on('console', message => { if (message.type() === 'error') problems.push(`Console: ${message.text()}`); });
  page.on('response', response => { if (response.status() >= 400) problems.push(`HTTP ${response.status()}: ${response.url()}`); });
  page.on('requestfailed', request => problems.push(`Request failed: ${request.url()} ${request.failure()?.errorText}`));
}

async function clickAction(type, attrs = '') {
  const before = await readState(page);
  const control = page.locator(`[data-action="${type}"]${attrs}`).first();
  if (touchInput) await control.tap();
  else await control.click();
  report.gameplay_actions++;
  const after = await readState(page);
  assert.ok(after.revision > before.revision, `${type} click did not advance game state`);
  return after;
}

async function screenshot(name) {
  const filename = resolve(output, `${name}.png`);
  await page.screenshot({ path: filename, fullPage: true });
  report.screenshots.push(filename);
}

async function noOverflow(label) {
  const dimensions = await page.evaluate(() => ({ width: innerWidth, scroll: document.documentElement.scrollWidth }));
  assert.ok(dimensions.scroll <= dimensions.width + 1, `${label} horizontally overflows: ${JSON.stringify(dimensions)}`);
}

async function battle() {
  let state = await readState(page);
  let turns = 0;
  while (state.phase === 'battle' && turns++ < 120) {
    const target = state.battle.enemies.findIndex(enemy => enemy.hp > 0);
    await page.locator(`button.enemy[data-target="${target}"]`).click();
    const healing = ['tonic', 'herb'].find(id => state.haul[id] > 0);
    const maxHealth = Number((await page.locator('.health-label strong').innerText()).split('/')[1].trim());
    if (healing && state.hp <= maxHealth - 6 && state.battle.ap > 0) {
      state = await clickAction('USE_ITEM', `[data-item-id="${healing}"]`);
    } else if (state.battle.ap === 2 && !state.battle.skillUsed
      && !(state.role === 'broker' && state.battle.enemies[target].marked)) {
      // Check that keyboard shortcuts operate the same visible combat action.
      await page.keyboard.press('3');
      report.gameplay_actions++;
      state = await readState(page);
    } else if (state.battle.ap > 0) state = await clickAction('ATTACK');
    else state = await clickAction('END_TURN');
  }
  assert.ok(turns < 120, 'Combat input loop stalled');
  assert.notEqual(state.result?.kind, 'defeat', 'Prepared demo journey should survive');
  if (state.phase === 'reward') {
    const chosen = state.reward.choices.find(id => ['venom', 'star', 'dew', 'briar'].includes(id)) || state.reward.choices[0];
    state = await clickAction('CHOOSE_BOON', `[data-id="${chosen}"]`);
  }
  return state;
}

async function shop() {
  let state = await readState(page);
  if (state.phase === 'return') state = await clickAction('CONTINUE');
  if (state.phase === 'victory') return state;
  state = await clickAction('OPEN_SHOP');
  let visits = 0;
  while (state.phase === 'shop' && visits++ < 7) {
    const customer = CUSTOMERS[state.customers[state.customerIndex].id];
    const items = Object.values(GOODS).filter(good => state.bank[good.id] > 0 && good.category === customer.category)
      .sort((a, b) => b.value - a.value);
    if (items.length) {
      await page.getByLabel('Item on display 1', { exact: true }).selectOption(items[0].id);
      for (const level of ['premium', 'fair', 'bargain']) {
        await page.locator(`[data-price="${level}"][data-slot="0"]`).click();
        state = await clickAction('SELL', '[data-slot="0"]');
        if (state.lastSale?.success || state.phase === 'victory') break;
      }
      if (state.phase === 'shop' && state.lastSale?.success) {
        assert.equal(await page.locator('[data-action="SELL"]:enabled').count(), 0, 'A served customer must not buy twice');
      }
    }
    if (state.phase === 'shop') state = await clickAction('NEXT_CUSTOMER');
  }
  assert.ok(['night', 'victory'].includes(state.phase));
  return state;
}

try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
  page = await context.newPage();
  watch(page);
  await page.goto(base, { waitUntil: 'networkidle' });
  await page.getByRole('heading', { name: 'A little shop. A wild world.' }).waitFor();
  assert.equal(await page.getByRole('radio').count(), 3);
  await noOverflow('Desktop landing');
  await screenshot('desktop-landing');
  record('desktop landing', 'Three selectable merchant backgrounds; no horizontal overflow.');

  await page.getByRole('button', { name: 'Open field guide' }).click();
  assert.equal(await page.locator('#help-dialog').evaluate(dialog => dialog.open), true);
  await page.getByRole('button', { name: 'Close field guide', exact: true }).click();
  await page.locator('[data-role="apothecary"]').click();
  await page.locator('[data-ui="start"]').focus();
  await page.keyboard.press('Enter');
  let state = await readState(page);
  assert.equal(state.phase, 'morning');
  assert.equal(state.role, 'apothecary');
  record('keyboard start and field guide', 'Guide opens/closes and Enter starts the selected background.');

  await page.getByRole('button', { name: 'Start a new game', exact: true }).click();
  await page.getByRole('button', { name: 'Keep my shop', exact: true }).click();
  assert.deepEqual(await readState(page), state);
  record('reset cancellation', 'Cancel preserves the entire saved adventure.');

  for (let day = 1; day <= 3 && state.phase !== 'victory'; day++) {
    assert.equal(state.day, day);
    if (await page.locator('[data-action="TRADE"]:enabled').count()) state = await clickAction('TRADE');
    if (day === 3) {
      for (const id of ['tonic', 'herb']) while (state.bank[id] > 0 && Object.values(state.haul).reduce((a, b) => a + b, 0) < 2) {
        state = await clickAction('PACK_ITEM', `[data-item-id="${id}"]`);
      }
    }
    for (const id of ['emberwand', 'fieldkit', 'mooncharm']) {
      if (day > 1 && !state.ownedGear.includes(id) && state.gold >= GEAR[id].price) state = await clickAction('BUY_GEAR', `[data-id="${id}"]`);
    }
    state = await clickAction('DEPART');
    let choices = 0;
    while (state.phase === 'route' && choices++ < 5) {
      const boss = day === 3 && state.route.options.find(option => option.type === 'boss');
      const firstBattle = day === 1 && state.route.step === 0 && state.route.options.find(option => option.type === 'battle');
      const safe = state.route.options.find(option => option.type === 'gather');
      const option = boss || firstBattle || safe;
      if (!option) { state = await clickAction('RETREAT'); break; }
      state = await clickAction('CHOOSE_ROUTE', `[data-id="${option.id}"]`);
      if (state.phase === 'battle') {
        if (day === 1) {
          await screenshot('desktop-battle');
          // Resume an altered encounter, so a silent reset of HP/AP cannot pass.
          state = await clickAction('ATTACK');
          const before = state;
          await page.reload({ waitUntil: 'networkidle' });
          await page.locator('[data-ui="resume"]').click();
          assert.deepEqual(await readState(page), before);
          assert.equal((await page.locator('.ap-display small').innerText()).trim(), `${before.battle.ap}/2`);
          assert.ok((await page.locator('button.enemy[data-target="0"] .enemy-hp-label').innerText())
            .includes(`${before.battle.enemies[0].hp} / ${before.battle.enemies[0].maxHp} HP`));
          record('battle save and resume', 'A partially played encounter survives reload; saved state and rendered AP/enemy HP both match.');
        }
        state = await battle();
      }
      if (day === 1 && state.phase === 'route' && state.route.step === 1) await screenshot('desktop-routes');
    }
    if (state.phase === 'route') state = await clickAction('RETREAT');
    if (state.phase !== 'victory') state = await shop();
    record(`day ${day} visible journey`, { phase: state.phase, revenue: state.revenue, battles: state.stats.battles });
    if (day === 1) await screenshot('desktop-night');
    if (day < 3 && state.phase !== 'victory') state = await clickAction('NEXT_DAY');
  }
  assert.equal(state.phase, 'victory');
  assert.equal(state.seedBanked, true);
  assert.ok(state.revenue >= 150);
  assert.ok(state.stats.battles >= 2, 'Completed an ordinary battle and the guardian');
  await page.getByRole('heading', { name: 'Your shop has taken root.' }).waitFor();
  await screenshot('desktop-victory');
  record('full UI victory', { role: state.role, day: state.day, revenue: state.revenue, seed: state.seed, actions: report.gameplay_actions });

  await context.close();
  for (const viewport of [{ width: 900, height: 1000 }, { width: 390, height: 844 }]) {
    touchInput = true;
    const smallContext = await browser.newContext({ viewport, hasTouch: true, reducedMotion: 'reduce' });
    page = await smallContext.newPage();
    watch(page);
    await page.goto(base, { waitUntil: 'networkidle' });
    await noOverflow(`${viewport.width}px landing`);
    await page.locator('[data-role="trailwarden"]').tap();
    await page.locator('[data-ui="start"]').tap();
    state = await clickAction('DEPART');
    const safe = state.route.options.find(option => option.type === 'gather');
    state = await clickAction('CHOOSE_ROUTE', `[data-id="${safe.id}"]`);
    assert.ok(Object.values(state.haul).some(n => n > 0));
    state = await clickAction('RETREAT');
    await clickAction('CONTINUE');
    await noOverflow(`${viewport.width}px stock`);
    await screenshot(`touch-${viewport.width}-stock`);
    state = await clickAction('OPEN_SHOP');
    await page.getByLabel('Item on display 1', { exact: true }).selectOption('herb');
    state = await clickAction('SELL', '[data-slot="0"]');
    assert.equal(state.lastSale.success, true);
    await noOverflow(`${viewport.width}px shop`);
    await screenshot(`touch-${viewport.width}-shop`);
    record(`${viewport.width}px emulated touch journey`, 'Tap through background, gathering and return, select display goods and complete a sale without horizontal overflow. This is browser emulation, not a physical-device test.');
    await smallContext.close();
  }
  assert.deepEqual(problems, [], 'Browser console or network errors');
  record('runtime cleanliness', 'No JavaScript exceptions, error-level console messages or failed resource requests.');
} catch (error) {
  report.failures.push({ message: error.message, stack: error.stack, runtimeProblems: problems });
  if (page && !page.isClosed()) await screenshot('failure').catch(() => {});
  process.exitCode = 1;
  console.error(error.stack || error.message);
} finally {
  report.finished_at = new Date().toISOString();
  await writeFile(resolve(output, 'report.json'), JSON.stringify(report, null, 2) + '\n');
  await browser.close();
  console.log(`Report: ${resolve(output, 'report.json')}`);
}
