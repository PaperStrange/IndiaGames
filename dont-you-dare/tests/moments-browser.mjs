// 一个人真的用手玩的时候碰到的片刻：六项检查，动态效果开着，时间一步一步推进（先运行 npm run build:session）。
//   1  猫的玩家在每一件离开架子之后与碎掉之后 0.3 秒以内再按一次推的键，没有一个标记碰到事件的文字
//   2  时钟走完的时候有瓷器在半空或者摇晃：0.2 秒以内、写出谁赢了之前它们都离开，之后没有东西碰到赢家的脸
//   3  每种语言 100 局以上，猫让一件摇晃再推下旁边的一件：事件的文字互相不碰到，也不碰到时钟
//   4  标题画面上两个选择各有自己的键帽；两个人玩的时候只有一个人按下，2 秒以内提示说明一个人怎样开始，照着做就开始一局
//   5  结算画面上开始下一局的提示在每一刻的对比度至少 7 比 1，是谁赢了那一行以下最大的文字；回到标题的一行不碰到花边
//   6  对电脑的一局里，管家那一行从第一步起一直写着怎样接住，扶住的那一行从不出现
//
// 用法：node tests/moments-browser.mjs [文件]。没有写文件时检查 dist-session/index.html
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { LESSONS } from '../src/lessons.js';
import { LOCALES, resources } from '../src/locales.js';
import { TUNING } from '../src/tuning.js';
import { PLAYER_KEYS } from './game.mjs';
import { measureText } from './look-measures.mjs';
import { installMoments } from './moments.mjs';
import { followSteppedTime, openStepped, watch } from './page.mjs';
import { assertBuildIsCurrent, builtFileUrl, chooseMode, isSceneActive, lessonWords, startNextRound, startRound, stepUntilPrompt } from './play.mjs';

const startedAt = performance.now();
const [filePath] = process.argv.slice(2);
if (filePath === undefined) assertBuildIsCurrent('dist-session');
const urlOf = (parameters) => {
  if (filePath === undefined) return builtFileUrl('dist-session', parameters);
  const url = pathToFileURL(resolve(filePath));
  url.search = new URLSearchParams(parameters).toString();
  return url.href;
};

const NEIGHBOUR_ROUNDS = 102;
const RUSH_ROUNDS = 30;
const PRESS_AGAIN_ROUNDS = 12;
const LONGEST_CLEAR_STEPS = 12;
const ALONE_STEPS = 120;
const MOST_TITLE_WORDS = 12;
const LEAST_PROMPT_CONTRAST = 7;
// 提示变大变小一个来回是 1.4 秒，从这里面取出这么多个时刻
const PROMPT_PHASES = 14;
const STEPS_PER_PHASE = 6;
const SMALLEST_EDGE_GAP = 4;
const MOST_LINES = 8;
const BUTLER_PLANS = ['tidy', 'runner', 'idle'];

// 时钟走完的那一刻：瓷器在哪里。每一项是 { state, secondsLeft }，这个状态的一件只剩下 secondsLeft 秒的时候时钟走完
const FLIGHT_MOMENTS = [
  ...[0.7, 0.6, 0.5, 0.4, 0.3, 0.2, 0.1].map((secondsLeft) => ({ state: 'falling', secondsLeft })),
  ...[2.4, 1.6, 0.8].map((secondsLeft) => ({ state: 'rocking', secondsLeft })),
  ...[0.3, 0.2, 0.1].map((secondsLeft) => ({ state: 'caught', secondsLeft })),
];
// 减少动态效果的时候，接住的瓷器不从半空回到架子上
const MOTIONS = ['no-preference', 'reduce'];
const momentsWith = (motion) => FLIGHT_MOMENTS.filter(({ state }) => motion !== 'reduce' || state !== 'caught');

const problems = [];
const report = (number, sentence, found) => {
  console.log(`${found.length === 0 ? 'ok  ' : 'MISS'} ${number}  ${sentence}: ${found.length}`);
  for (const line of found.slice(0, MOST_LINES)) console.log(`         ${line}`);
  if (found.length > MOST_LINES) console.log(`         and ${found.length - MOST_LINES} more`);
  problems.push(...found);
};

// 打开一个页面，play 里的每一局由 moments.mjs 的计划操作。只有画出来的画面需要像素，stepsPerDrawing 是 Infinity 的时候只计算
async function openMoments(browser, lang, reducedMotion, stepsPerDrawing = Infinity) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion });
  const page = await context.newPage();
  await watch(page, `${lang}, ${reducedMotion}`);
  await installMoments(page);
  const stepper = await openStepped(page, urlOf({ lang, seed: '1' }), stepsPerDrawing);
  await followSteppedTime(page);
  return { context, page, stepper };
}

// 开始记录之前把前面的记录清空，所以每一组局有自己的数量
const clearFindings = (page) => page.evaluate(() => Object.values(window.moments.findings).forEach((found) => found.clear()));
const readFindings = (page, lang) =>
  page.evaluate(
    (language) =>
      Object.fromEntries(
        Object.entries(window.moments.findings).map(([group, found]) => [
          group,
          [...found].map(([words, { rounds, steps, depth }]) => `${language}: ${words}, ${Math.ceil(depth)} px, in ${rounds.size} rounds, for ${Math.round((steps * 1000) / 60)} ms at most`),
        ]),
      ),
    lang,
  );

async function playMoments(browser, lang) {
  const { context, page, stepper } = await openMoments(browser, lang, 'no-preference');
  await startRound(page, stepper, 'duo');
  const playRounds = async (count, catPlan, seed, firstPlan = 0) => {
    for (let index = 0; index < count; index += 1) {
      await page.evaluate((plan) => window.moments.playRound(...plan), [catPlan, BUTLER_PLANS[(firstPlan + index) % BUTLER_PLANS.length], seed + index]);
    }
  };
  await playRounds(PRESS_AGAIN_ROUNDS, 'pressAgain', 1000);
  const pressed = await readFindings(page, lang);
  const refusedCount = await page.evaluate(() => window.moments.counts.refused);
  await clearFindings(page);
  await playRounds(NEIGHBOUR_ROUNDS, 'neighbours', 5000);
  // 最后几秒里的文字更宽，所以再玩几局，每一局的时钟从那之前一点开始
  for (let index = 0; index < RUSH_ROUNDS; index += 1) {
    await page.evaluate((seconds) => window.moments.startAt(seconds), TUNING.rush.seconds + 2);
    await playRounds(1, 'neighbours', 7000 + index, index);
  }
  const neighbours = await readFindings(page, lang);
  const { ends, doubleCount } = await page.evaluate(() => ({ ends: window.moments.ends, doubleCount: window.moments.counts.doubleSigns }));
  await context.close();
  return { lang, pressed, neighbours, ends, refusedCount, doubleCount };
}

// 一局在 moment 说的那一刻走完时钟，管家站在瓷器的下面或者旁边
async function playFlights(browser, reducedMotion) {
  const { context, page, stepper } = await openMoments(browser, 'en', reducedMotion);
  await startRound(page, stepper, 'duo');
  for (const [index, moment] of momentsWith(reducedMotion).entries()) {
    await page.evaluate(
      ([{ state, secondsLeft }, seed]) =>
        window.moments.playRound('neighbours', 'tidy', seed, ({ china }) => china.some((piece) => piece.state === state && piece.secondsLeft <= secondsLeft && piece.secondsLeft > secondsLeft - 0.1)),
      [moment, 9000 + index],
    );
  }
  const ends = await page.evaluate(() => window.moments.ends);
  await context.close();
  return ends;
}

function listEnds(ends, label) {
  const inFlight = ends.filter(({ inFlight: count }) => count > 0);
  return inFlight.flatMap(({ clearSteps, winnerSteps, faceCovered, cover }, index) => {
    const at = `${label}, end ${index + 1}`;
    const lines = [];
    if (clearSteps === null) lines.push(`${at}: a piece in flight or a mark stays until the result`);
    else if (clearSteps > LONGEST_CLEAR_STEPS) lines.push(`${at}: the picture is clear after ${Math.round((clearSteps * 1000) / 60)} ms`);
    else if (clearSteps > winnerSteps) lines.push(`${at}: the winner's sign comes before the picture is clear`);
    if (faceCovered > 0) lines.push(`${at}: ${cover} covers the winner's face for ${Math.round((faceCovered * 1000) / 60)} ms`);
    return lines;
  });
}

const countWords = (text) => [...new Intl.Segmenter('en', { granularity: 'word' }).segment(text)].filter(({ isWordLike }) => isWordLike).length;
const readTitle = (page) =>
  page.evaluate(() => {
    const title = window.game.scene.getScene('title');
    const shown = title.children.list.filter(({ type, visible, text }) => type === 'Text' && visible && text !== '');
    const isCap = (object) => object.getData('isKeyCap') === true;
    // 一个选择的键帽：与按钮同样高，右边离按钮不远
    const capOf = (button) => shown.find((object) => isCap(object) && Math.abs(object.getBounds().centerY - button.getBounds().centerY) < 4 && button.getBounds().left - object.getBounds().right >= 0 && button.getBounds().left - object.getBounds().right < 20);
    return {
      caps: Object.values(title.modeButtons).map((button) => capOf(button)?.text ?? null),
      prompt: title.promptText.text,
      words: shown.filter((object) => !isCap(object)).map(({ text }) => text),
    };
  });

async function checkTitle(browser, lang) {
  const { context, page, stepper } = await openMoments(browser, lang, 'no-preference');
  const texts = resources[lang].translation;
  const found = [];
  await chooseMode(page, 'duo');
  await stepper.step(6);
  const waiting = await readTitle(page);
  if (waiting.caps.join(' ') !== '1 2') found.push(`${lang}: the key caps beside the two choices are ${waiting.caps.join(', ')}`);
  await page.keyboard.press(PLAYER_KEYS.duo[0].act);
  await stepper.step(ALONE_STEPS);
  const alone = await readTitle(page);
  if (alone.prompt !== texts.startAlone) found.push(`${lang}: 2 s after a lone press the line says "${alone.prompt}"`);
  for (const { words } of lang === 'en' ? [waiting, alone] : []) {
    const count = words.filter((text) => text !== texts.title).reduce((sum, text) => sum + countWords(text), 0);
    if (count > MOST_TITLE_WORDS) found.push(`${count} words beside the name: ${words.join(' | ')}`);
  }
  await page.keyboard.press('Digit1');
  await stepper.step(6);
  await page.keyboard.press(PLAYER_KEYS.solo[0].act);
  await stepper.step(6);
  if (!(await isSceneActive(page, 'play'))) found.push(`${lang}: the keys 1 and Space start no round for one person`);
  await context.close();
  return found;
}

// 一个人对电脑玩完整的一局管家：时钟在走的每一步，他那一行写着怎样接住
async function checkSoloButler(browser, lang) {
  const { context, page, stepper } = await openMoments(browser, lang, 'no-preference');
  await startRound(page, stepper, 'solo');
  await page.evaluate(() => window.endRound('timeUp'));
  await stepper.stepUntil('the result shows', 3, () => window.game.scene.isActive('over'));
  await stepUntilPrompt(stepper);
  await startNextRound(page, stepper, 'solo');
  const lines = await page.evaluate(() => {
    window.moments.playRound('neighbours', 'tidy', 3000);
    return window.moments.lessonLines;
  });
  await context.close();
  const [catching, gloved] = ['catch', 'putBack'].map((lesson) => lessonWords(LESSONS.find(({ id }) => id === lesson), lang, 'solo', 0));
  const shown = lines.filter((line) => line !== null);
  const seconds = (line) => (shown.filter((other) => other === line).length / 60).toFixed(1);
  const found = [];
  if (shown.includes(gloved)) found.push(`${lang}: "${gloved}" shows for ${seconds(gloved)} s`);
  if (shown[0] !== catching) found.push(`${lang}: the first step of play shows "${shown[0]}"`);
  if (shown.some((line) => line !== catching)) found.push(`${lang}: "${catching}" shows for ${seconds(catching)} of ${(shown.length / 60).toFixed(1)} s`);
  return found;
}

// 提示四周的两个画面，平常的，与换成另一种颜色的。WebGL 从最下面的一行开始数
const readPrompt = (page) =>
  page.evaluate(() => {
    const { game } = window;
    const { againText } = game.scene.getScene('over');
    const reach = 12;
    const bounds = againText.getBounds();
    const [left, top] = [Math.floor(bounds.left - reach), Math.floor(bounds.top - reach)];
    const [width, height] = [Math.ceil(bounds.right + reach) - left, Math.ceil(bounds.bottom + reach) - top];
    const read = () => {
      game.step(game.loop.time, 0);
      const { gl } = game.renderer;
      const upward = new Uint8Array(width * height * 4);
      gl.readPixels(left, game.canvas.height - top - height, width, height, gl.RGBA, gl.UNSIGNED_BYTE, upward);
      const data = new Uint8Array(upward.length);
      for (let row = 0; row < height; row += 1) data.set(upward.subarray(row * width * 4, (row + 1) * width * 4), (height - 1 - row) * width * 4);
      return { width, height, data };
    };
    const ink = againText.style.color;
    const shown = read();
    againText.setColor(Number.parseInt(ink.slice(1, 3), 16) < 128 ? '#ffffff' : '#000000');
    const recoloured = read();
    againText.setColor(ink);
    return { shown, recoloured, box: { x: bounds.left - left, y: bounds.top - top, width: bounds.width, height: bounds.height } };
  });

// 结算画面的文字的字号与高度，以及回到标题的一行到它下面的花边有多远：花边是画面的下边缘上的颜色，从下面向上数到它的最后一行
const readResultLines = (page) =>
  page.evaluate(() => {
    const { game } = window;
    const over = game.scene.getScene('over');
    const { gl } = game.renderer;
    const lines = over.children.list
      .filter(({ type, visible, text }) => type === 'Text' && visible && text !== '')
      .map((object) => ({ text: object.text, size: Number.parseFloat(object.style.fontSize), y: object.y, isPrompt: object === over.againText }));
    const { left, right, bottom } = over.leaveText.getBounds();
    over.leaveText.setVisible(false);
    game.step(game.loop.time, 0);
    const [x, width, height] = [Math.floor(left), Math.ceil(right - left), 120];
    const pixels = new Uint8Array(width * height * 4);
    gl.readPixels(x, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    over.leaveText.setVisible(true);
    const isTrim = (row, column) => [0, 1, 2].every((channel) => Math.abs(pixels[(row * width + column) * 4 + channel] - pixels[channel]) < 24);
    let trimRows = 0;
    while (trimRows < height && Array.from({ length: width }, (unused, column) => column).some((column) => isTrim(trimRows, column))) trimRows += 1;
    return { lines, edgeGap: game.canvas.height - trimRows - bottom };
  });

async function checkResult(browser, lang) {
  const { context, page, stepper } = await openMoments(browser, lang, 'no-preference');
  const { step, waitForScene } = stepper;
  const found = [];
  await startRound(page, stepper, 'duo');
  await page.evaluate(() => window.endRound('timeUp'));
  await stepper.stepUntil('the result shows', 3, () => window.game.scene.isActive('over'));
  await waitForScene('over');
  await stepUntilPrompt(stepper);
  const contrasts = [];
  for (let phase = 0; phase < PROMPT_PHASES; phase += 1) {
    const { shown, recoloured, box } = await readPrompt(page);
    contrasts.push(measureText(shown, recoloured, box));
    await step(STEPS_PER_PHASE);
  }
  const lowest = Math.min(...contrasts);
  if (lowest < LEAST_PROMPT_CONTRAST) found.push(`${lang}: the line for the next round has a contrast of ${lowest.toFixed(2)} to 1 in its dimmest phase`);
  const { lines, edgeGap } = await readResultLines(page);
  const texts = resources[lang].translation;
  const prompt = lines.find(({ isPrompt }) => isPrompt);
  const winnerLine = lines.find(({ text }) => text === texts.butlerWins);
  const rivals = lines.filter(({ isPrompt, y, size }) => !isPrompt && y > winnerLine.y && size >= prompt.size);
  for (const { text, size } of rivals) found.push(`${lang}: "${text}" has the size ${size}, the line for the next round ${prompt.size}`);
  if (edgeGap < SMALLEST_EDGE_GAP) found.push(`${lang}: the plate for T ends ${edgeGap.toFixed(1)} px above the scallops of the edge`);
  await context.close();
  return { found, lowest, edgeGap };
}

const browser = await chromium.launch();
try {
  const [rounds, flights, titles, results, soloButlers] = await Promise.all([
    Promise.all(LOCALES.map((lang) => playMoments(browser, lang))),
    Promise.all(MOTIONS.map((motion) => playFlights(browser, motion))),
    Promise.all(LOCALES.map((lang) => checkTitle(browser, lang))),
    Promise.all(LOCALES.map((lang) => checkResult(browser, lang))),
    Promise.all(LOCALES.map((lang) => checkSoloButler(browser, lang))),
  ]);
  const ofEach = (read) => rounds.flatMap(read);
  const count = (ends) => ends.filter(({ inFlight }) => inFlight > 0).length;
  const clockEnds = rounds.flatMap(({ ends }) => ends);
  const flightEnds = flights.flat();

  report(1, `marks on an event sign, ${PRESS_AGAIN_ROUNDS} rounds in each language with the push key pressed again after every fall (${ofEach(({ refusedCount }) => refusedCount).join(', ')} marks shown)`, ofEach(({ pressed, neighbours }) => [...pressed.marks, ...neighbours.marks]));
  report(2, `ends on the clock with a piece in flight that stays or covers the winner's face (${count(flightEnds)} arranged, ${count(clockEnds)} of ${clockEnds.length} by themselves)`, [
    ...listEnds(flights[0], 'motion on'),
    ...listEnds(flights[1], 'reduced motion'),
    ...rounds.flatMap(({ lang, ends }) => listEnds(ends, lang)),
  ]);
  report(3, `event signs on each other, ${NEIGHBOUR_ROUNDS} rounds and ${RUSH_ROUNDS} last parts of a round in each language with a cat that works neighbouring pieces (two signs at once for ${ofEach(({ doubleCount }) => doubleCount).join(', ')} steps)`, ofEach(({ pressed, neighbours }) => [...pressed.signs, ...neighbours.signs]));
  report(3, 'event signs on the clock', ofEach(({ pressed, neighbours }) => [...pressed.clock, ...neighbours.clock]));
  report(4, 'ways in which a person alone waits at the title', titles.flat());
  report(5, `faults of the way on from the result (lowest contrast ${Math.min(...results.map(({ lowest }) => lowest)).toFixed(2)} to 1, the plate for T ${Math.min(...results.map(({ edgeGap }) => edgeGap)).toFixed(1)} px above the edge)`, results.flatMap(({ found }) => found));
  report(6, "faults of the butler's line in a whole round against the computer", soloButlers.flat());

  // 检查看到了它要看的片刻
  for (const { lang, refusedCount, doubleCount } of rounds) assert.ok(refusedCount > 0 && doubleCount > 0, `${lang}: marks show, and two signs show at once`);
  assert.ok(flights.every((ends, index) => count(ends) === momentsWith(MOTIONS[index]).length), 'every arranged round ends on the clock with a piece in flight');
  assert.equal(problems.length, 0, `${problems.length} faults in the moments of a person who plays, listed above`);
  console.log(`\nmoments checks passed in ${((performance.now() - startedAt) / 1000).toFixed(1)} seconds`);
} finally {
  await browser.close();
}
