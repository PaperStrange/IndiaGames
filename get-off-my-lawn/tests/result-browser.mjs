// 结算画面上草坪的图（先运行 npm run build）：在每个 look 与每种语言里玩完一局，图里的草坪与两个园丁和那一局结束的时候一样，
// 每个园丁完整地露在外面，没有一条文字盖住草坪或者园丁。
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { LOCALES } from '../src/locales.js';
import { LOOKS } from '../src/looks/index.js';
import { readRound } from './game.mjs';
import { openStepped, watch } from './page.mjs';
import { builtFileUrl, CHECKED_MODE, startRound } from './play.mjs';

const browser = await chromium.launch();

// 图里每一个 image 的范围、frame 与 texture，以及每条看得见的文字的范围。提示还没有出现的时候也读出它的位置
const readResultScreen = (page) =>
  page.evaluate(() => {
    const { list } = window.game.scene.getScene('over').children;
    const boxOf = (object) => {
      const { left, right, top, bottom } = object.getBounds();
      return { left, right, top, bottom };
    };
    const picture = list.find((object) => object.type === 'Container');
    return {
      images: picture.list.map((image) => ({ ...boxOf(image), texture: image.texture.key, frame: image.frame.name })),
      texts: list.filter((object) => object.type === 'Text' && object.text !== '').map((object) => ({ ...boxOf(object), text: object.text })),
    };
  });

const isApart = (one, other) => one.right <= other.left || other.right <= one.left || one.bottom <= other.top || other.bottom <= one.top;

try {
  for (const { id } of Object.values(LOOKS)) {
    for (const locale of LOCALES) {
      const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
      await watch(page, `${id} ${locale}`);
      const stepper = await openStepped(page, builtFileUrl('dist', { lang: locale, look: id }));
      await startRound(page, stepper, CHECKED_MODE);
      // 两个园丁走到上边缘与下边缘，那里他们高出草坪最多
      await page.keyboard.down('KeyW');
      await page.keyboard.down('ArrowDown');
      await page.keyboard.press('Space');
      await stepper.step(180);
      const round = await readRound(page);
      await page.evaluate(() => window.endRound('timeUp'));
      await stepper.step(120);
      const { images, texts } = await readResultScreen(page);
      const cells = images.filter(({ texture }) => texture === 'lawn');
      const gardeners = images.filter(({ texture }) => texture !== 'lawn');
      assert.deepEqual(cells.map(({ frame }) => frame), round.owner.map((owner) => `lawn-${owner}-usual`), `${id} ${locale}: the picture is the lawn as it ended`);
      assert.equal(gardeners.length, 2, `${id} ${locale}: both gardeners are in the picture`);
      const [first, second] = gardeners;
      assert.ok(first.top < cells[0].top && second.bottom > cells.at(-1).bottom, `${id} ${locale}: the gardeners stand at the edges where they ended`);
      for (const { text, ...box } of texts) {
        for (const image of images) assert.ok(isApart(box, image), `${id} ${locale}: "${text}" lies apart from the picture (${JSON.stringify({ box, image })})`);
      }
      await page.close();
    }
    console.log(`ok   look ${id}: the result screen shows the lawn as it ended and both gardeners, apart from every text, in ${LOCALES.join(', ')}`);
  }
} finally {
  await browser.close();
}
