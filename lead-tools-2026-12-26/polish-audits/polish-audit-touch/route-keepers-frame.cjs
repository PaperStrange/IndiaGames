// Keeper's Frame 0.3.1 的已知路线：Iona 到结尾，再进入 Mara 到开放房间。
// Iona 的动作按英文名称在 en 运行中换算成序号；Mara 的动作用 data-action，与语言无关。
const PORT = 8152;
// Mara 图上按钮的顺序（en 探查所得）：By the window, Along the wall, In the entrance, Set aside, Worktable, Tea bench
const TABLEAU_ENTRANCE_INDEX = 2;
const TABLEAU_WORKTABLE_INDEX = 4;

const center = async locator => {
  await locator.scrollIntoViewIfNeeded();
  const box = await locator.boundingBox();
  return [box.x + box.width / 2, box.y + box.height / 2];
};

async function steps(route, page) {
  route.record.notes = route.record.notes ?? [];
  const act = (label, name, options) => route.tap(label, { css: '#actions button', name }, options);
  const diagram = (label, name, options) => route.tap(label, { css: '#tableau button', name }, options);
  const data = (label, action, options) => route.tap(label, { css: `#actions [data-action="${action}"]` }, options);
  const status = () => page.locator('#interaction-status').textContent();
  const cards = '#story-cards button, #story-cards a';

  await route.tap('open the first story card (Iona)', { css: cards, nth: 0 }, { settleMs: 1500 });
  await act('step closer to the frame', 'Step closer to the frame', { settleMs: 1200 });
  await act('wrong turn: send the signal before reading the marks', 'Send the signal', { settleMs: 1200 });
  await diagram('read the route mark', 'Route mark');
  await diagram('read the signal plate', 'Signal plate');
  // 在 3D 视图上横向拖动（桌面为鼠标，触摸设备为触摸）
  const world = page.locator('#world');
  const [wx, wy] = await center(world);
  const statusBefore = await status();
  const transformBefore = await page.locator('#flat-world').evaluate(node => node.style.transform);
  await route.drag('drag sideways across the 3D view', [[wx - 80, wy], [wx + 80, wy]]);
  route.record.notes.push({ step: route.stepNumber, worldDrag: { statusBefore, statusAfter: await status(), transformBefore, transformAfter: await page.locator('#flat-world').evaluate(node => node.style.transform) } });
  await act('lean left', 'Lean left', { settleMs: 1200 });
  await act('aim west', 'West — outer channel');
  await act('choose rhythm short-short-short', 'Short · short · short');
  await act('send west, ferry to the shoals', 'Send the signal', { settleMs: 2000 });
  await diagram('aim east (diagram)', 'East · channel');
  await act('send east, wrong rhythm', 'Send the signal', { settleMs: 2000 });
  await act('choose rhythm short-long-short', 'Short · long · short');
  await act('send the correct signal', 'Send the signal', { settleMs: 2000 });
  await act('remember an earlier watch', 'Remember an earlier watch', { settleMs: 1500 });
  await act('brace the lamp shade', 'Brace the lamp shade', { settleMs: 1200 });
  await act('select the wooden wedge', 'Wooden wedge');
  await act('place it in the worn notch', 'Worn notch', { settleMs: 1500 });
  await act('return to the present', 'Return to the present', { settleMs: 1500 });
  await act('read the letter', 'Read the letter, with permission');
  await act('keep the letter between us', 'Keep the letter between us', { settleMs: 1200 });
  await act('visit the frame again', 'Visit the frame again', { settleMs: 1500 });
  await act('select the folded letter', 'Folded letter');
  await act('place it in the sheltered recess (ending)', 'Sheltered recess', { settleMs: 2000 });
  await route.tap('open the transcript', { css: '#transcript summary' });
  await route.tap('back to all stories', { css: '#back' }, { settleMs: 1200 });
  await route.tap('open the second story card (Mara)', { css: cards, nth: 1 }, { settleMs: 1500 });
  await act('look at the workbench', 'Look at the workbench', { settleMs: 1200 });
  await data('examine the timetable', 'timetable');
  await data('examine the postcard', 'postcard');
  await data('examine the sketches', 'sketches');
  // 滑杆：从左端拖到第 3 格（共 0..6）
  const slider = page.locator('#adjust-align');
  await slider.scrollIntoViewIfNeeded();
  const sliderBox = await slider.boundingBox();
  const sliderY = sliderBox.y + sliderBox.height / 2;
  const valueBefore = await slider.inputValue();
  await route.drag('drag the align slider toward notch 3', [[sliderBox.x + 4, sliderY], [sliderBox.x + sliderBox.width / 2, sliderY]]);
  const valueAfterDrag = Number(await slider.inputValue());
  route.record.notes.push({ step: route.stepNumber, sliderDrag: { valueBefore, valueAfterDrag, sliderBox } });
  // 用加减按钮把滑杆调到 3
  for (let value = valueAfterDrag; value < 3; value += 1) await data('align +1', 'align-plus');
  for (let value = valueAfterDrag; value > 3; value -= 1) await data('align -1', 'align-minus');
  await data('read the completed picture', 'reveal', { settleMs: 1500 });
  // 在图上把 Worktable 拖到 "In the entrance"
  const tableau = page.locator('#tableau button');
  route.record.notes.push({ tableauButtons: await tableau.allInnerTexts() });
  const from = await center(tableau.nth(TABLEAU_WORKTABLE_INDEX));
  const to = await center(tableau.nth(TABLEAU_ENTRANCE_INDEX));
  await route.drag('drag the worktable onto the entrance (diagram)', [from, to]);
  route.record.notes.push({ step: route.stepNumber, tokenDrag: { statusAfter: await status() } });
  await data('select the worktable', 'select-table');
  await data('move it into the entrance', 'move-door');
  await data('rehearse with the doorway blocked', 'preview-room', { settleMs: 1500 });
  await data('select the worktable again', 'select-table');
  await data('move it by the window', 'move-window');
  await data('rehearse the viable room', 'preview-room', { settleMs: 1500 });
  await data('open the room on Saturday', 'open-room', { settleMs: 2000 });
  await route.tap('open "Reading & motion" settings', { css: '#settings-toggle' });
  await route.tap('forget this story', { css: '#reset' }, { settleMs: 1200 });
}

module.exports = {
  gameId: 'keepers-frame',
  buildRoot: '/home/user/IndiaGames/.scratch/main-builds/development/keepers-frame/0.3.1',
  port: PORT,
  url: `http://127.0.0.1:${PORT}/`,
  urlFor: locale => `http://127.0.0.1:${PORT}/?lang=${locale}`,
  rotateAtStep: 9,
  steps,
};
