// Keeper's Frame 0.3.1：按 handover 描述的两条故事路线游玩（Iona 完整到结尾，Mara 到开放房间），测量每个动作的反馈与声音调用。
const path = require('node:path');
const { startServer, openPage, measure, newRecord, finish } = require('./harness.cjs');

const BUILD_ROOT = '/home/user/IndiaGames/.scratch/main-builds/development/keepers-frame/0.3.1';
const PORT = 8142;

async function main() {
  const server = await startServer(BUILD_ROOT, PORT);
  const session = await openPage();
  const { page } = session;
  const record = newRecord('keepers-frame', path.basename(__filename));
  record.url = `http://127.0.0.1:${PORT}/`;
  const tLoad = Date.now();
  await page.goto(record.url);
  await page.locator('#story-cards button, #story-cards a').first().waitFor();
  record.notes.push(`load to first story card visible: ${Date.now() - tLoad} ms`);
  record.notes.push(`story cards: ${JSON.stringify(await page.locator('#story-cards button, #story-cards a').allInnerTexts())}`);
  const step = (label, run, options) => measure(page, record, label, run, options);
  // 动作列表 #actions 内按名称点击；图上按钮在 #tableau 内
  const act = name => () => page.locator('#actions').getByRole('button', { name }).first().click();
  const diagram = name => () => page.locator('#tableau').getByRole('button', { name }).first().click();

  await step('baseline: no input', () => page.waitForTimeout(1));
  await step('open the first story card (Iona)', () => page.locator('#story-cards button, #story-cards a').first().click(), { settleMs: 2500 });
  await step('baseline in story: no input', () => page.waitForTimeout(1));
  await step('step closer to the frame', act('Step closer to the frame'), { settleMs: 2000 });
  await step('wrong turn: send the signal before reading the marks', act('Send the signal'), { settleMs: 2000 });
  await step('read the route mark (diagram button)', diagram('Route mark'));
  await step('read the signal plate (diagram button)', diagram('Signal plate'));
  await step('lean left (view)', act('Lean left'), { settleMs: 2000 });
  await step('aim west (action list)', act('West — outer channel'));
  await step('choose rhythm short-short-short', act('Short · short · short'));
  await step('consequence: send signal west, ferry to the shoals', act('Send the signal'), { settleMs: 3000, kind: 'consequence' });
  await step('aim east (diagram landmark)', diagram('East · channel'));
  await step('consequence: send east with wrong rhythm, ferry holds at buoy', act('Send the signal'), { settleMs: 3000, kind: 'consequence' });
  await step('choose rhythm short-long-short', act('Short · long · short'));
  await step('consequence: send correct signal, ferry comes home', act('Send the signal'), { settleMs: 3000, kind: 'consequence' });
  await step('remember an earlier watch', act('Remember an earlier watch'), { settleMs: 2500 });
  await step('brace the lamp shade', act('Brace the lamp shade'), { settleMs: 2000 });
  await step('select the wooden wedge', act('Wooden wedge'));
  await step('place it in the worn notch', act('Worn notch'), { settleMs: 2500 });
  await step('return to the present', act('Return to the present'), { settleMs: 2500 });
  await step('read the letter, with permission', act('Read the letter, with permission'));
  await step('keep the letter between us', act('Keep the letter between us'), { settleMs: 2000 });
  await step('visit the frame again', act('Visit the frame again'), { settleMs: 2500 });
  await step('select the folded letter', act('Folded letter'));
  await step('consequence: place it in the sheltered recess (ending)', act('Sheltered recess'), { settleMs: 3000, kind: 'consequence' });
  await step('open the transcript', () => page.locator('#transcript summary').click());
  await step('back to all stories', () => page.locator('#back').click(), { settleMs: 2000 });
  await step('open the second story card (Mara)', () => page.locator('#story-cards button, #story-cards a').nth(1).click(), { settleMs: 2500 });
  await step('look at the workbench', act('Look at the workbench'), { settleMs: 2000 });
  await step('wrong turn: press disabled "Read the completed picture"', () => page.locator('#actions').getByRole('button', { name: 'Read the completed picture' }).click({ force: true }));
  await step('examine the timetable', act('The cancelled timetable'));
  await step('examine the postcard', act('A postcard with paint on its edge'));
  await step('examine the sketches', act('Two architectural sketches'));
  await step('align sketches +1', act('Increase align'));
  await step('align sketches +1', act('Increase align'));
  await step('consequence: align sketches to notch 3', act('Increase align'), { kind: 'consequence' });
  await step('read the completed picture', act('Read the completed picture'), { settleMs: 2500 });
  await step('select the worktable', act('Worktable'));
  await step('move it into the entrance', act('In the entrance'));
  await step('consequence: rehearse with the doorway blocked', act('Invite a rehearsal'), { settleMs: 2500, kind: 'consequence' });
  await step('wrong turn: press "Open the room" after a blocked rehearsal', () => page.locator('#actions').getByRole('button', { name: 'Open the room' }).click({ force: true }));
  await step('select the worktable again', act('Worktable'));
  await step('move it by the window (diagram place)', diagram('By the window'));
  await step('consequence: rehearse the viable room', act('Invite a rehearsal'), { settleMs: 2500, kind: 'consequence' });
  await step('consequence: open the room on Saturday', act('Open the room'), { settleMs: 3000, kind: 'consequence' });
  record.notes.push(`controls after opening: ${JSON.stringify(await page.locator('#actions button').allInnerTexts())}`);
  await step('open "Reading & motion" settings', () => page.locator('#settings-toggle').click());
  await step('forget this story', () => page.locator('#reset').click(), { settleMs: 2000 });
  record.reachedEnd = true;
  await finish(record, session, server);
}

main().catch(error => { console.error(error); process.exit(1); });
