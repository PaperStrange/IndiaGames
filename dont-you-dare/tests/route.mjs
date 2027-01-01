// 把一个 build 出来的文件从标题画面一直玩到最后，用真实的按键，在真实的时间里，断开网络。同时走两条路：
//   两个人：从标题画面开始，玩两局，中间交换角色，直到第二局的结算画面，再回到标题画面
//   一个人：对电脑玩两局，第一局他是猫，第二局他是管家
// 每个人由自己的 bot 操作，bot 只通过键盘玩。它证明一个文件能够从头玩到尾，证明不了游戏好玩。
// 用法：node tests/route.mjs [文件]。没有写文件时使用 dist-session/index.html
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { MODE_PLAYER_COUNTS } from '../src/modes.js';
import { TUNING } from '../src/tuning.js';
import { createBots, LONGEST_ROUND_SECONDS, PLAYER_KEYS, readResult, readRound } from './game.mjs';
import { openTitle, watch } from './page.mjs';
import { chooseMode, createKeyHolder, isSceneActive, keysOf } from './play.mjs';

const startedAt = performance.now();
const file = resolve(process.argv[2] ?? 'dist-session/index.html');
const SCENE_MILLISECONDS = 5000;
const STEPS_PER_DECISION = 4;
// 没有显卡的机器画得慢的时候，游戏的时钟比真实的时间慢，最多慢到这么多倍
const SLOWEST_CLOCK = 4;

const waitForScene = (page, key) => page.waitForFunction((sceneKey) => window.game.scene.isActive(sceneKey), key, { timeout: SCENE_MILLISECONDS });

// 结算画面上出现了开始下一局的提示
const waitForPrompt = (page) =>
  page.waitForFunction(() => window.game.scene.getScene('over').againText.visible, null, { timeout: TUNING.input.resultHoldSeconds * 1000 + SCENE_MILLISECONDS });

async function playRoute(browser, mode) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, offline: true });
  const page = await context.newPage();
  await watch(page, `the route, ${mode}`);
  await openTitle(page, pathToFileURL(file).href);
  await chooseMode(page, mode);
  for (const { act } of PLAYER_KEYS[mode]) {
    await page.keyboard.press(act, { delay: 60 });
    await page.waitForTimeout(400);
  }
  for (const [position, roles] of [['cat', 'butler'], ['butler', 'cat']].entries()) {
    const label = `${mode}, round ${position + 1}`;
    if (position > 0) {
      await waitForPrompt(page);
      await page.waitForTimeout(TUNING.input.pressRestSeconds * 1000);
      await page.keyboard.press(PLAYER_KEYS[mode][0].act, { delay: 60 });
    }
    await waitForScene(page, 'play');
    const start = await readRound(page);
    assert.deepEqual(start.players.map(({ role }) => role), roles, `${label}: the roles of the two players`);

    // 一路上每个玩家走到过的地方，与他的爪子、手或者托盘是否碰过瓷器
    const places = roles.map(() => new Set());
    const hasTouched = roles.map(() => false);
    const bots = createBots(start);
    const hold = createKeyHolder(page);
    const endsAt = performance.now() + LONGEST_ROUND_SECONDS * 1000 * SLOWEST_CLOCK;
    while (!(await isSceneActive(page, 'over'))) {
      assert.ok(performance.now() < endsAt, `${label}: the result screen shows`);
      const round = await readRound(page);
      // 这一局刚刚结束，结算画面还没有出现
      if (round === null) continue;
      const wanted = new Set();
      roles.forEach((role, index) => {
        places[index].add(Math.round(round.players[index].x / 50));
        const isOnTray = role === 'butler' && round.china.some(({ holder }) => holder === 'tray');
        if (round[role].slot !== null || isOnTray) hasTouched[index] = true;
        const decisions = Array.from({ length: STEPS_PER_DECISION }, () => bots[index](round));
        const keys = PLAYER_KEYS[mode][index];
        if (keys !== undefined) for (const code of keysOf(keys, decisions.at(-1))) wanted.add(code);
      });
      await hold(wanted);
      await page.waitForTimeout((STEPS_PER_DECISION * 1000) / 60);
    }
    await hold(new Set());
    const { winnerRole, leader, broken, saved, goalBroken, reason } = await readResult(page);
    roles.forEach((role, index) => assert.ok(places[index].size > 2 && hasTouched[index], `${label}: the ${role} walks and touches china`));
    assert.equal(roles[leader], winnerRole, `${label}: the winner is the player with the winning role`);
    assert.equal(winnerRole, broken >= goalBroken ? 'cat' : 'butler', `${label}: the cat wins with ${goalBroken} broken`);
    const nameOf = (index) => (index < MODE_PLAYER_COUNTS[mode] ? `player ${index + 1}` : 'the computer');
    console.log(`ok   ${label}: ${roles.map((role, index) => `${nameOf(index)} is the ${role}`).join(', ')}; ${broken} of ${goalBroken} broken, ${saved} saved, the ${winnerRole} wins (${reason})`);
  }
  await waitForPrompt(page);
  await page.keyboard.press('KeyT');
  await waitForScene(page, 'title');
  console.log(`ok   ${mode}: from the last result back to the title`);
  await context.close();
}

console.log(`file ${file}\nSHA-256 ${createHash('sha256').update(readFileSync(file)).digest('hex')}`);
const browser = await chromium.launch();
try {
  await Promise.all(['duo', 'solo'].map((mode) => playRoute(browser, mode)));
  console.log(`\nthe route is complete in ${((performance.now() - startedAt) / 1000).toFixed(1)} seconds, with the network off and without an error on the page`);
} finally {
  await browser.close();
}
