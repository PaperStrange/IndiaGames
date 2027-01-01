// 由真实的按键玩一个文件，时间一步一步推进（每步 1/60 秒的游戏时间）。
// 开始的 30 秒每 2 秒拍一次，之后每 6 秒拍一次，新的文字出现的时候也拍；每 0.5 秒读一次对象真正盖住的像素。
// 用法：node play.mjs <driver> [rounds] [名称=值 ...]。名称：seed、lang、look
import { readFileSync } from 'node:fs';
import { DRIVERS } from './drivers.mjs';
import { chromium, createKeyHolder, listTextOverlaps, openGame, readMasks, ROOT, save, shoot, takeOverTime } from './lib.mjs';

const [driverName, roundWords = '3', ...rest] = process.argv.slice(2);
const rounds = Number(roundWords);
const parameters = { lang: 'en', seed: '5', ...Object.fromEntries(rest.map((pair) => pair.split('='))) };
const driver = DRIVERS[driverName];
const label = [driverName, ...(parameters.look === undefined ? [] : [parameters.look])].join('-');
const browser = await chromium.launch();
const { page, problems } = await openGame(browser, driver.game, { parameters, init: [readFileSync(`${ROOT}/tools/watcher.js`, 'utf8')] });
const { step } = await takeOverTime(page);
await page.evaluate((source) => {
  window.readDriver = new Function(`return (${source})`)();
}, driver.read.toString());

const overlaps = new Map();
const events = [];
let sampleCount = 0;
const normalize = (text) => text.replaceAll(/\d+/g, '0');

// 每一次读的时候有没有：一段文字盖住另一段文字的五分之一，文字盖住人或者动物的十分之三，图形盖住一段文字的五分之一。
// 写在自己的图形上的字（锤子上的数、墙上的 +3、屋顶上的 −8、potato 上的价格）不算
const PEOPLE = /street\.figures|people\.\w+\.figure|playerSprites|neighbourFigures|leavingFigures|^worker/;
const OWN_WORDS = /^(hammerText|fullSign|priceText|plots\.\d\.(prices|pay)|#\d+:Container|answerPlates|plots\.\d\.(container|wall))/;
const moments = [];
function classify({ objects }, moment) {
  const entry = { moment, textOnText: [], textOnPeople: [], thingOnText: [] };
  for (const item of objects) {
    if (item.isBackground) continue;
    for (const [index, pixels] of Object.entries(item.coveredBy)) {
      const above = objects.find((object) => object.index === Number(index));
      const share = pixels / item.area;
      if (item.scene !== 'play' || above.scene !== 'play') continue;
      if (above.type === 'Text' && item.type === 'Text' && share >= 0.2) entry.textOnText.push(`"${above.text}" on "${item.text}" ${Math.round(share * 100)}%`);
      if (above.type === 'Text' && PEOPLE.test(item.name) && share >= 0.3) entry.textOnPeople.push(`"${above.text}" on ${item.texture ?? item.name} ${Math.round(share * 100)}%`);
      if (above.type !== 'Text' && item.type === 'Text' && !OWN_WORDS.test(item.name) && share >= 0.2 && above.area > 400) entry.thingOnText.push(`${above.texture ?? above.name} on "${item.text}" ${Math.round(share * 100)}%`);
    }
  }
  if (moment.startsWith('round')) moments.push(entry);
}

async function sample(moment) {
  sampleCount += 1;
  const masks = await readMasks(page);
  classify(masks, moment);
  for (const found of listTextOverlaps(masks)) {
    const key = normalize(`${found.scene}: ${found.above} OVER ${found.under}`);
    const before = overlaps.get(key) ?? { count: 0, pixels: 0 };
    overlaps.set(key, { ...(found.pixels > before.pixels ? { ...found, moment } : before), count: before.count + 1 });
  }
}

const hold = createKeyHolder(page);
await step(30);
for (const code of driver.start) {
  await page.keyboard.press(code);
  await step(12);
}
const results = [];
let frameCount = 0;
for (let roundIndex = 0; roundIndex < rounds; roundIndex += 1) {
  const decide = driver.createPlayer(roundIndex);
  let steps = 0;
  let sinceShot = Infinity;
  let sinceSample = Infinity;
  const isPlaying = () => page.evaluate(() => window.game.scene.isActive('play'));
  while (await isPlaying()) {
    const view = await page.evaluate(() => window.readDriver());
    if (view.isReady) {
      const { held, presses } = decide(view);
      await hold(held);
      for (const code of presses) await page.keyboard.press(code);
    }
    const { steps: passed, reasons } = await page.evaluate((count) => window.advance(count), 1);
    steps += passed;
    sinceShot += passed;
    sinceSample += passed;
    const seconds = (steps / 60).toFixed(1);
    const moment = `round ${roundIndex + 1}, second ${seconds}`;
    if (reasons.length > 0) events.push({ round: roundIndex + 1, second: Number(seconds), reasons });
    const isNewText = reasons.some((reason) => reason.startsWith('text') && !/Time|Coins|Bricks/.test(reason));
    const everySteps = steps <= 30 * 60 ? 120 : 360;
    if (sinceShot >= everySteps || (isNewText && sinceShot >= 12)) {
      // 新出现的文字在出现之后 0.1 秒拍下，这时它的动作已经开始
      await shoot(page, `${label}-round-${roundIndex + 1}-second-${String(seconds).padStart(4, '0')}`);
      frameCount += 1;
      sinceShot = 0;
    }
    if (sinceSample >= 30) {
      await sample(moment);
      sinceSample = 0;
    }
    if (steps > 120 * 60) throw new Error(`${driverName}: round ${roundIndex + 1} did not end`);
  }
  await hold(new Set());
  await step(6);
  await shoot(page, `${label}-round-${roundIndex + 1}-result-early`);
  await sample(`result ${roundIndex + 1}, early`);
  await step(150);
  await shoot(page, `${label}-round-${roundIndex + 1}-result`);
  await sample(`result ${roundIndex + 1}`);
  const result = await page.evaluate(() => {
    const { result } = window.game.scene.getScene('over');
    const texts = window.probe.listLeaves().filter(({ isShown, object }) => isShown && object.type === 'Text').map(({ object }) => object.text.replaceAll('\n', ' / '));
    return { result, texts };
  });
  results.push({ steps, ...result });
  console.log(`round ${roundIndex + 1}: ${(steps / 60).toFixed(1)} s; result screen: ${result.texts.join(' | ')}`);
  if (roundIndex + 1 < rounds) {
    for (const code of driver.again) {
      await page.keyboard.press(code);
      await step(12);
    }
    if (!(await isPlaying())) {
      await step(40);
      for (const code of driver.again) await page.keyboard.press(code);
      await step(12);
    }
  }
}
for (const kind of ['textOnText', 'textOnPeople', 'thingOnText']) {
  const hit = moments.filter((entry) => entry[kind].length > 0);
  console.log(`${kind}: ${hit.length} of ${moments.length} moments (${Math.round((hit.length / moments.length) * 100)}%); ${hit.slice(0, 6).map((entry) => `${entry.moment}: ${entry[kind][0]}`).join(' ; ')}`);
}
save(`moments-${label}`, moments);
const { jumps, changes } = await page.evaluate(() => ({ jumps: window.watcher.jumps, changes: [...window.watcher.changes] }));
await browser.close();
save(`play-${label}`, { driverName, parameters, problems, sampleCount, results, events, overlaps: [...overlaps.values()].sort((one, other) => other.pixels - one.pixels), jumps, changes });
console.log(`${label}: ${frameCount} frames, ${sampleCount} samples, problems: ${problems.join(' ; ') || 'none'}`);
for (const { above, under, pixels, shareOfUnder, shareOfAbove, count, moment, scene } of [...overlaps.values()].sort((one, other) => other.pixels - one.pixels)) console.log(`  ${pixels} px (${shareOfUnder} of lower, ${shareOfAbove} of upper), ${count} of ${sampleCount} samples, ${scene}, ${moment}: ${above} OVER ${under}`);
const jumpNames = new Map();
for (const { name, distance } of jumps) {
  const key = normalize(name);
  const entry = jumpNames.get(key) ?? { count: 0, farthest: 0 };
  jumpNames.set(key, { count: entry.count + 1, farthest: Math.max(entry.farthest, distance) });
}
for (const [name, { count, farthest }] of jumpNames) console.log(`  jump ${name}: ${count} times, at most ${farthest} px in one step`);
for (const [name, count] of changes) console.log(`  texture ${name}: changed ${count} times`);
