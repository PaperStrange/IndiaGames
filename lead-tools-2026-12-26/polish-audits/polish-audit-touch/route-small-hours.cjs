// Small Hours 0.3.1 的已知路线（handover 与前一轮审计的路线）：两人模式、拼装、私下选择、计时、写下记忆、再来一次、结束。
// 选择器全部是 data-action，与语言无关。
const PORT = 8151;

const at = async (page, selector) => {
  const box = await page.locator(selector).first().boundingBox();
  return [box.x + box.width / 2, box.y + box.height / 2];
};

async function steps(route, page) {
  route.record.notes = route.record.notes ?? [];
  const tap = (label, css, options) => route.tap(label, { css }, options);
  await tap('open "How it works"', '#about-button');
  await tap('close "How it works"', '#about form[method=dialog] button.primary');
  await tap('start pair play', '[data-action="start-pair"]');
  await tap('choose the second scene card', '[data-action="scene"][data-index="1"]');
  await tap('start the scene', '[data-action="start-scene"]');
  await route.typeInto('type object A', { css: '#object-name' }, 'a paper kite');
  await tap('contribute object A', '[data-action="contribute"]');
  await tap('hand over: B ready to build', '[data-action="ready-build-b"]');
  await tap('use the example object for B', '[data-action="example-object"]');
  await tap('contribute object B', '[data-action="contribute"]');
  // 拼装：把 B 的棋子拖到 "beside" 位置
  await page.locator('#moving-object').scrollIntoViewIfNeeded();
  const titleBefore = await page.locator('#invention-title').textContent();
  await route.drag('drag B onto the "beside" spot', [await at(page, '#moving-object'), await at(page, '.drop-spot[data-position="beside"]')]);
  const titleAfter = await page.locator('#invention-title').textContent();
  route.record.notes.push({ step: route.stepNumber, dragChangedTitle: titleBefore !== titleAfter, titleBefore, titleAfter });
  if (!route.touch) {
    await page.locator('#moving-object').focus();
    await route.key('move B with ArrowDown', ['ArrowDown']);
  }
  await tap('test the invention', '[data-action="test-invention"]', { settleMs: 1500 });
  await tap('agree and keep the invention', '[data-action="seal-invention"]', { settleMs: 1500 });
  await tap('start the private choice', '[data-action="start-mystery"]');
  await tap('hand over: A ready', '[data-action="ready-a"]');
  await tap('A chooses', '[data-action="choose"]');
  await tap('A guesses', '[data-action="guess"]');
  await tap('A seals', '[data-action="seal"]');
  await tap('hand over: B ready', '[data-action="ready-b"]');
  await route.tap('B chooses the second option', { css: '[data-action="choose"]', nth: 1 });
  await tap('B guesses', '[data-action="guess"]');
  await tap('B seals', '[data-action="seal"]');
  await tap('reveal together', '[data-action="reveal"]', { settleMs: 1500 });
  await tap('continue to the shared action', '[data-action="action"]');
  await tap('start the 45 s timer', '[data-action="timer"]');
  await tap('go to writing (after the timer)', '[data-action="write"]');
  await tap('hand over: A ready to write', '[data-action="ready-write-a"]');
  await route.typeInto('type memory line A', { css: '#memory' }, 'The kite string tangled twice.');
  await tap('seal line A', '[data-action="seal-line"]');
  await tap('hand over: B ready to write', '[data-action="ready-write-b"]');
  await tap('seal line B empty', '[data-action="seal-line"]');
  await tap('download keepsake', '[data-action="download"]');
  await tap('play again', '[data-action="again"]');
  await tap('open end dialog', '[data-action="end"]');
  await tap('confirm end', 'dialog [data-confirm]');
}

module.exports = {
  gameId: 'small-hours',
  buildRoot: '/home/user/IndiaGames/.scratch/main-builds/development/small-hours/0.3.1',
  port: PORT,
  url: `http://127.0.0.1:${PORT}/`,
  rotateAtStep: 10,
  steps,
};
