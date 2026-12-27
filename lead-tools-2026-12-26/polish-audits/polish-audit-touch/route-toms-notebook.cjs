// Tom's Notebook 0.2.1 的已知路线：三页（每页一次错误尝试）到花园结尾。
// 画布内部坐标 840×520，按画布在屏幕上的实际大小换算；按钮按英文名称在 en 运行中换算成序号。
const PORT = 8154;
const PAGE_WIDTH = 840;
const PAGE_HEIGHT = 520;

async function steps(route, page) {
  route.record.notes = route.record.notes ?? [];
  const button = (label, name, options) => route.tap(label, { css: 'button', name }, options);
  const stroke = async (label, points) => {
    const canvas = page.locator('canvas#ink');
    await canvas.scrollIntoViewIfNeeded();
    const box = await canvas.boundingBox();
    route.record.notes.push({ step: route.stepNumber + 1, canvasCss: `${Math.round(box.width)}x${Math.round(box.height)}`, cssPxPerPagePx: Math.round(box.width / PAGE_WIDTH * 1000) / 1000 });
    await route.drag(label, points.map(([x, y]) => [box.x + x * box.width / PAGE_WIDTH, box.y + y * box.height / PAGE_HEIGHT]));
  };
  const result = async () => (await page.locator('.result').innerText()).replace(/\s+/g, ' ').slice(0, 160);

  await route.tap('open "How the ink works"', { css: 'summary' });
  if (!route.touch) {
    await page.locator('canvas#ink').focus();
    await route.key('keyboard: Space, 5× ArrowRight, Space', ['Space', 'ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowRight', 'Space']);
  }
  await stroke('draw a straight line through the blot', [[80, 260], [750, 260]]);
  await button('release water (failure)', 'Release water', { settleMs: 2000 });
  route.record.notes.push({ step: route.stepNumber, result: await result() });
  await button('undo last mark', 'Undo last mark');
  await stroke('draw a route around the blot', [[80, 260], [80, 110], [420, 110], [750, 110], [750, 260]]);
  await button('release water (success)', 'Release water', { settleMs: 2000 });
  route.record.notes.push({ step: route.stepNumber, result: await result() });
  await button('turn the page', 'Turn the page', { settleMs: 1500 });
  await stroke('draw a shelter with a gap', [[600, 180], [300, 180], [300, 360], [560, 360], [560, 260]]);
  await button('send the ash (failure)', 'Send the ash', { settleMs: 2000 });
  route.record.notes.push({ step: route.stepNumber, result: await result() });
  await stroke('close the gap', [[560, 290], [560, 170], [610, 170]]);
  await button('send the ash (success)', 'Send the ash', { settleMs: 2000 });
  route.record.notes.push({ step: route.stepNumber, result: await result() });
  await button('turn the page', 'Turn the page', { settleMs: 1500 });
  await button('let it fly before erasing (failure)', 'Let it fly', { settleMs: 2000 });
  route.record.notes.push({ step: route.stepNumber, result: await result() });
  await stroke('erase a passage across both walls', [[100, 230], [700, 230]]);
  await button('let it fly (success)', 'Let it fly', { settleMs: 2000 });
  route.record.notes.push({ step: route.stepNumber, result: await result() });
  await button('see your garden (ending)', 'See your garden', { settleMs: 2000 });
}

module.exports = {
  gameId: 'toms-notebook',
  buildRoot: '/home/user/IndiaGames/.scratch/main-builds/development/toms-notebook/0.2.1',
  port: PORT,
  url: `http://127.0.0.1:${PORT}/`,
  urlFor: locale => `http://127.0.0.1:${PORT}/?lang=${locale}`,
  rotateAtStep: 4,
  steps,
};
