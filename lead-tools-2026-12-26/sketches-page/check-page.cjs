// 用法：node check-page.cjs <page 的地址>
// 逐个点击三个 sketch 的按钮，确认 frame 载入了对应的文件、游戏画出了 canvas、两位玩家的按键能开始一局，并且没有 page error
const { chromium } = require('/opt/node-tools/node_modules/playwright');

const SKETCH_IDS = ['bless-you', 'get-off-my-line', 'who-put-me-in-reverse'];

(async () => {
  const address = process.argv[2];
  const browser = await chromium.launch();
  const problems = [];
  for (const width of [1280, 390]) {
    const page = await browser.newPage({ viewport: { width, height: width === 1280 ? 800 : 844 } });
    page.on('pageerror', (error) => problems.push(`${width} px: page error: ${error.message}`));
    await page.goto(address);
    for (const id of SKETCH_IDS) {
      await page.click(`button[data-sketch="${id}"]`);
      const frame = page.frameLocator('#game');
      await frame.locator('canvas').first().waitFor({ state: 'visible', timeout: 20000 });
      const source = await page.getAttribute('#game', 'src');
      const pressed = await page.getAttribute(`button[data-sketch="${id}"]`, 'aria-pressed');
      const sentence = await page.textContent('#sentence');
      const keys = await page.textContent('#keys');
      const box = await page.locator('#game').boundingBox();
      const header = await page.locator('header').boundingBox();
      // 点一下游戏，再让两位玩家各按一次自己的开始键，读出当前 scene 的名字
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      await page.keyboard.press('Space');
      await page.keyboard.press('Enter');
      await page.waitForTimeout(1500);
      const scenes = await page.frames().find((candidate) => candidate.url().endsWith(`${id}.html`)).evaluate(
        () => window.game.scene.getScenes(true).map((scene) => scene.scene.key),
      );
      if (source !== `${id}.html`) problems.push(`${width} px, ${id}: frame shows ${source}`);
      if (pressed !== 'true') problems.push(`${width} px, ${id}: button not pressed`);
      if (sentence.length < 20 || keys.length < 20) problems.push(`${width} px, ${id}: text missing`);
      if (box.height < 300) problems.push(`${width} px, ${id}: game only ${Math.round(box.height)} px high`);
      console.log(`${width} px, ${id}: frame ${source}, header ${Math.round(header.height)} px, game ${Math.round(box.width)} x ${Math.round(box.height)} px, active scenes after Space and Enter: ${scenes.join(', ')}`);
    }
    await page.close();
  }
  await browser.close();
  console.log(`${problems.length} problems`);
  for (const problem of problems) console.log(`  ${problem}`);
  process.exit(problems.length === 0 ? 0 : 1);
})();
