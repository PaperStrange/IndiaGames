// tests/capture-clip-browser.mjs 的 player module：每一轮持续 1 秒，其间一个 Layer 里的文字只显示 0.2 秒
const TURN_MILLISECONDS = 1000;
const TEXT_MILLISECONDS = 200;

export default async function takeTurn(page) {
  await page.evaluate((textMilliseconds) => {
    const scene = window.game.scene.getScene('play');
    const text = scene.add.text(20, 20, 'BRIEF TEXT');
    const layer = scene.add.layer([text]);
    setTimeout(() => layer.destroy(), textMilliseconds);
  }, TEXT_MILLISECONDS);
  await page.waitForTimeout(TURN_MILLISECONDS);
}
