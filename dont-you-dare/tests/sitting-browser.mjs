// 一次有很多局的游玩（先运行 npm run build）：每一局之后交换角色、计数、第三局的垫子、每个玩家的跳跃、结算画面的停留时间、T 键与 N 键，
// 以及一个人用两个角色对电脑的两局。时间由检查一步一步推进。用法：node tests/sitting-browser.mjs
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { resources } from '../src/locales.js';
import { MODE_PLAYER_COUNTS, ROLE_GOAL_KEYS } from '../src/modes.js';
import { slotX } from '../src/rules.js';
import { ROUNDS, tuneRound, TUNING } from '../src/tuning.js';
import { PLAYER_KEYS, readResult, readRound } from './game.mjs';
import { openStepped, watch } from './page.mjs';
import {
  assertBuildIsCurrent,
  builtFileUrl,
  chooseMode,
  fillText,
  isSceneActive,
  playToEnd,
  startNextRound,
  startRound,
  stepToResult,
  stepUntilAllCanAct,
  stepUntilPrompt,
} from './play.mjs';

assertBuildIsCurrent('dist');
const startedAt = performance.now();
const DESKTOP = { width: 1280, height: 720 };
const HOLD_STEPS = Math.ceil((TUNING.input.resultHoldSeconds + 0.1) * 60);
const REST_STEPS = Math.ceil(TUNING.input.pressRestSeconds * 60);
const texts = resources.en.translation;

const shownTexts = (page, sceneKey) =>
  page.evaluate(
    (key) => window.game.scene.getScene(key).children.list.filter(({ type, visible }) => type === 'Text' && visible).map(({ text }) => text),
    sceneKey,
  );
const isPerson = (mode, index) => index < MODE_PLAYER_COUNTS[mode];
const shortName = (mode, index) => (isPerson(mode, index) ? fillText(texts.playerShort, { number: index + 1 }) : texts.computerShort);
const fullName = (mode, index) => (isPerson(mode, index) ? fillText(texts.playerName, { number: index + 1 }) : texts.computerName);
const goalWords = (role, count) => fillText(texts[ROLE_GOAL_KEYS[role]], { count });
const tallyWords = (mode, [oneWins, twoWins]) => fillText(texts.tally, { one: shortName(mode, 0), two: shortName(mode, 1), oneWins, twoWins });

function assertShows(shown, words, label) {
  assert.ok(shown.includes(words), `${label}: "${words}" shows (${shown.join(' | ')})`);
}

// tween 跟着真实的时钟走，这里的时间由检查推进，所以使用减少动态效果时的样子：跳起的图形直接换到高处
async function checkSitting(browser) {
  const page = await browser.newPage({ viewport: DESKTOP, reducedMotion: 'reduce' });
  await watch(page, 'the sitting');
  const stepper = await openStepped(page, builtFileUrl('dist', { lang: 'en', seed: 4 }), Infinity);
  const { step, stepUntil, waitForScene } = stepper;
  const portraitY = (index) => page.evaluate((player) => window.game.scene.getScene('over').portraits[player].y, index);
  const readField = () =>
    page.evaluate(() => {
      const { marks, cushions } = window.game.scene.getScene('play');
      return { markCount: marks.length, cushionX: cushions.map(({ x }) => x) };
    });

  // 每一局：它的名称、每个玩家的角色、怎样结束、赢的玩家，以及之后的计数
  const rounds = [
    { name: 'plain', roles: ['cat', 'butler'], reason: 'allBroken', leader: 0, wins: [1, 0] },
    { name: 'plain', roles: ['butler', 'cat'], reason: 'timeUp', leader: 0, wins: [2, 0] },
    { name: 'cushions', roles: ['cat', 'butler'], reason: 'timeUp', leader: 1, wins: [2, 1] },
    { name: 'plain', roles: ['butler', 'cat'], reason: 'allBroken', leader: 1, wins: [2, 2] },
  ];
  // 第五局只读出它的目标
  const goalAfter = (position) => tuneRound(rounds[position + 1]?.name ?? 'plain').goalBroken;
  for (const [position, { name, roles, reason, leader, wins }] of rounds.entries()) {
    const label = `round ${position + 1}`;
    if (position === 0) await startRound(page, stepper, 'duo');
    else await startNextRound(page, stepper, 'duo');
    await step();
    const tuning = tuneRound(name);
    const { nameKey, lineKey } = ROUNDS[name];
    const opening = await shownTexts(page, 'play');
    const round = await readRound(page);
    assert.deepEqual(round.players.map(({ role }) => role), roles, `${label}: the roles of the two players`);
    assert.deepEqual([round.broken, round.saved], [0, 0], `${label} starts with nothing broken or saved`);
    assertShows(opening, texts[nameKey], label);
    if (lineKey !== null) assertShows(opening, texts[lineKey], label);
    else assert.ok(!opening.includes(texts.roundCushionsLine), `${label}: no line about cushions`);
    roles.forEach((role, index) => assertShows(opening, `${shortName('duo', index)}  ${goalWords(role, tuning.goalBroken)}`, label));
    assert.deepEqual(await readField(), { markCount: tuning.goalBroken, cushionX: tuning.cushionSlots.map((slot) => slotX(slot, tuning)) }, `${label}: the marks and the cushions`);

    if (name === 'cushions') {
      const [cushionSlot] = tuning.cushionSlots;
      assert.ok(cushionSlot !== undefined && tuning.goalBroken < TUNING.goalBroken, 'Soft Landing has a cushion and fewer marks');
      // 猫走到垫子上方的瓷器旁边，它掉在垫子上
      await stepUntilAllCanAct(stepper);
      const cushionX = slotX(cushionSlot, tuning);
      const towardCushion = PLAYER_KEYS.duo[0][round.cat.x < cushionX ? 'right' : 'left'];
      const walkSeconds = Math.ceil((tuning.shelf.count * tuning.shelf.gap) / tuning.cat.speed);
      await page.keyboard.down(towardCushion);
      await stepUntil('the cat stands above the cushion', walkSeconds, ([x, reach]) => Math.abs(window.describeRound().cat.x - x) < reach / 2, [cushionX, tuning.cat.reach]);
      await page.keyboard.up(towardCushion);
      await page.keyboard.down(PLAYER_KEYS.duo[0].act);
      const cushionSeconds = Math.ceil(tuning.push.fallSeconds + tuning.fallingSeconds) + 1;
      await stepUntil('the piece lies on the cushion', cushionSeconds, (slot) => window.describeRound().china[slot].holder === 'cushion', cushionSlot);
      await page.keyboard.up(PLAYER_KEYS.duo[0].act);
      const softened = await readRound(page);
      assert.deepEqual([softened.broken, softened.saved], [0, 0], 'a cushion breaks nothing and counts for nobody');
      assertShows(await shownTexts(page, 'play'), texts.softLanding, label);
      const depths = await page.evaluate((slot) => {
        const { cushions, chinaImages, people } = window.game.scene.getScene('play');
        return [cushions[0], chinaImages[slot], people.butler.figure].map(({ depth }) => depth);
      }, cushionSlot);
      assert.ok(depths[0] < depths[1] && depths[1] < depths[2], `${label}: the piece lies on the cushion, and both are behind the butler (${depths.join(', ')})`);
    }

    await page.evaluate((endReason) => window.endRound(endReason), reason);
    await stepToResult(stepper, label);
    const winnerRole = roles[leader];
    const shown = await shownTexts(page, 'over');
    assertShows(shown, tallyWords('duo', wins), label);
    assertShows(shown, winnerRole === 'cat' ? texts.catWins : texts.butlerWins, label);
    assertShows(shown, fillText(texts.resultLeader, { name: fullName('duo', leader) }), label);
    // 下一局的角色与目标
    roles.forEach((role, index) => assertShows(shown, `${fullName('duo', index)}  ${goalWords(role === 'cat' ? 'butler' : 'cat', goalAfter(position))}`, `${label}, the next roles`));

    // 停留时间里，每个玩家的每一个键都让他自己的图形跳起来，结算画面保持不变
    const before = await Promise.all([0, 1].map(portraitY));
    let hopSteps = 0;
    for (const index of [0, 1]) {
      for (const code of Object.values(PLAYER_KEYS.duo[index])) {
        await page.keyboard.press(code);
        await step(4);
        assert.ok((await portraitY(index)) < before[index], `${label}: ${code} makes the figure of player ${index + 1} hop`);
        assert.equal(await portraitY(1 - index), before[1 - index], `${label}: the figure of player ${2 - index} stands`);
        await step(12);
        hopSteps += 16;
        assert.deepEqual(await Promise.all([0, 1].map(portraitY)), before, `${label}: both figures stand again`);
      }
    }
    assert.ok(await isSceneActive(page, 'over'), `${label}: the result stays while they hop`);

    // 一直连续按键的手留在结算画面上，停下 pressRestSeconds 之后的一次按下才开始下一局
    for (let stepsLeft = HOLD_STEPS + 60 - hopSteps; stepsLeft > 0; stepsLeft -= 12) {
      await page.keyboard.press('Space');
      await step(12);
    }
    assert.ok(await isSceneActive(page, 'over'), `${label}: the result stays while a key is pressed all the time`);
    await step(REST_STEPS);
  }
  const { goalBroken, cushionSlots } = tuneRound('cushions');
  console.log(`ok   four rounds: the roles change after each, the count reads right, the third is ${texts.roundCushions} with ${goalBroken} marks and ${cushionSlots.length} cushion, and each key on the result makes its player hop`);

  // T 保留计数，下一局接着数。标题画面上每个 seat 的图形是这个玩家下一局的角色
  const titleRoles = () =>
    page.evaluate(() =>
      window.game.scene
        .getScene('title')
        .seatViews.map(({ portraits }) => Object.entries(portraits).filter(([, { visible }]) => visible).map(([role]) => role))
        .flat(),
    );
  await page.keyboard.press('KeyT');
  await waitForScene('title');
  assert.deepEqual(await titleRoles(), ['cat', 'butler'], 'the seats on the title after T show the roles of the fifth round');
  await startRound(page, stepper, 'duo');
  assert.deepEqual((await readRound(page)).players.map(({ role }) => role), ['cat', 'butler'], 'after T the fifth round goes on with the change of roles');
  await page.evaluate(() => window.endRound('timeUp'));
  await stepToResult(stepper);
  assertShows(await shownTexts(page, 'over'), tallyWords('duo', [2, 3]), 'the fifth round, after T');
  await stepUntilPrompt(stepper);

  // N 从 0 开始：下一局是第一局，玩家 1 做猫
  await page.keyboard.press('KeyN');
  await waitForScene('title');
  assert.deepEqual(await titleRoles(), ['cat', 'butler'], 'the seats on the title after N show the roles of the first round');
  await startRound(page, stepper, 'duo');
  const first = await readRound(page);
  assert.deepEqual([first.roundName, first.catIndex], ['plain', 0], 'after N the first round starts with player 1 as the cat');
  await page.evaluate(() => window.endRound('allBroken'));
  await stepToResult(stepper);
  assertShows(await shownTexts(page, 'over'), tallyWords('duo', [1, 0]), 'the first round after N');

  // 暂停画面上的 T 离开这一局，这一局不计数，所以第二局重新开始，玩家 2 做猫
  await stepUntilPrompt(stepper);
  await startNextRound(page, stepper, 'duo');
  await page.keyboard.press('KeyP');
  await waitForScene('pause');
  await page.keyboard.press('KeyT');
  await waitForScene('title');
  assert.ok(!(await isSceneActive(page, 'play')), 'T on the pause screen ends the round');
  assert.deepEqual(await titleRoles(), ['butler', 'cat'], 'the seats on the title after T on the pause screen show the roles of the second round');
  await startRound(page, stepper, 'duo');
  await page.evaluate(() => window.endRound('timeUp'));
  await stepToResult(stepper);
  assertShows(await shownTexts(page, 'over'), tallyWords('duo', [2, 0]), 'the second round after T on the pause screen');
  await stepUntilPrompt(stepper);
  await page.keyboard.press('KeyT');
  await waitForScene('title');
  await startRound(page, stepper, 'duo');
  assert.equal((await readRound(page)).roundName, 'cushions', 'after T the third round is Soft Landing');
  await page.close();
  console.log('ok   T keeps the count and the order of the rounds, also from the pause screen, N starts both from the first round, and the title shows the role of each player in the next round');
}

// 一个人对电脑玩两局：第一局他是猫，第二局他是管家。两组按键都操作他，电脑做自己的角色的事
async function checkSolo(browser) {
  const page = await browser.newPage({ viewport: DESKTOP });
  await watch(page, 'alone');
  const stepper = await openStepped(page, builtFileUrl('dist', { lang: 'en', seed: 4 }), Infinity);
  const { step, waitForScene } = stepper;
  await chooseMode(page, 'solo');
  await page.keyboard.press('Enter');
  await waitForScene('play');
  const wins = [0, 0];
  const lines = [];
  for (const [position, roles] of [['cat', 'butler'], ['butler', 'cat']].entries()) {
    const label = `alone, round ${position + 1}`;
    if (position > 0) await startNextRound(page, stepper, 'solo');
    await step();
    const start = await readRound(page);
    assert.deepEqual(start.players.map(({ role }) => role), roles, `${label}: the person is the ${roles[0]}`);
    assertShows(await shownTexts(page, 'play'), `${texts.computerShort}  ${goalWords(roles[1], TUNING.goalBroken)}`, label);
    await stepUntilAllCanAct(stepper);
    for (const { left, right } of PLAYER_KEYS.duo) {
      for (const [code, direction] of [[right, 1], [left, -1]]) {
        const before = await readRound(page);
        await page.keyboard.down(code);
        await step(8);
        await page.keyboard.up(code);
        const after = await readRound(page);
        assert.ok((after.players[0].x - before.players[0].x) * direction > 20, `${label}: ${code} moves the one person`);
      }
    }
    // 猫站在第一件瓷器旁边，两组动作键都推它
    if (roles[0] === 'cat') {
      for (const { act } of PLAYER_KEYS.duo) {
        await page.keyboard.down(act);
        await step(6);
        assert.equal((await readRound(page)).cat.slot, 0, `${label}: ${act} pushes`);
        await page.keyboard.up(act);
        await step(6);
      }
    }
    await playToEnd(page, step, { mode: 'solo', stepsPerDecision: 5 });
    const { broken, saved, leader, winnerRole } = await readResult(page);
    if (roles[1] === 'butler') assert.ok(saved > 0, `${label}: the computer saves china`);
    else assert.ok(broken > 0, `${label}: the computer breaks china`);
    wins[leader] += 1;
    const shown = await shownTexts(page, 'over');
    assertShows(shown, tallyWords('solo', wins), label);
    assertShows(shown, fillText(texts.resultLeader, { name: fullName('solo', leader) }), label);
    assertShows(shown, `${texts.computerName}  ${goalWords(roles[0], tuneRound(position === 0 ? 'plain' : 'cushions').goalBroken)}`, `${label}, the next role of the computer`);
    lines.push(`as the ${roles[0]} ${broken} broken and ${saved} saved, the ${winnerRole} wins`);
    await stepUntilPrompt(stepper);
  }
  await page.close();
  console.log(`ok   one person against the computer in both roles: ${lines.join('; ')}`);
}

const browser = await chromium.launch();
try {
  await Promise.all([checkSitting(browser), checkSolo(browser)]);
  console.log(`\nsitting checks passed in ${((performance.now() - startedAt) / 1000).toFixed(1)} seconds`);
} finally {
  await browser.close();
}
