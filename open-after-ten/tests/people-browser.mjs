// 八个人的图形（先运行 npm run build）：在每个 look 里读出启动时绘制的 texture。
// 通过说明：每个人在每种光里的图形只使用这个 look 的颜色，四周有 navy 的描边，同一种光里没有两个人的图形相同。它证明不了人看起来是活的。
// 用法：node tests/people-browser.mjs [look 的 id ...]，没有写 id 时检查每一个 look
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { LOOKS } from '../src/looks/index.js';
import { LIGHTS, PEOPLE } from '../src/people.js';
import { openStepped, watch } from './page.mjs';
import { assertBuildIsCurrent, builtFileUrl } from './play.mjs';

assertBuildIsCurrent('dist');
const lookIds = process.argv.length > 2 ? process.argv.slice(2) : LOOKS.map(({ id }) => id);

// 一张 texture 里的每一种不透明的颜色与它的像素数，以及全部像素连成的一段文字
const readTexture = (page, key) =>
  page.evaluate((textureKey) => {
    const texture = window.game.textures.get(textureKey);
    const { data } = texture.getContext().getImageData(0, 0, texture.width, texture.height);
    const counts = {};
    for (let at = 0; at < data.length; at += 4) {
      if (data[at + 3] !== 255) continue;
      const color = `#${[0, 1, 2].map((channel) => data[at + channel].toString(16).padStart(2, '0')).join('')}`;
      counts[color] = (counts[color] ?? 0) + 1;
    }
    return { counts, pixels: `${texture.width} ${data.join(' ')}` };
  }, key);

const browser = await chromium.launch();
try {
  for (const look of LOOKS.filter(({ id }) => lookIds.includes(id))) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await watch(page, look.id);
    await openStepped(page, builtFileUrl('dist', { look: look.id, lang: 'en', seed: 1 }));
    const colors = Object.values({ ...look.inks, ...look.steps });
    for (const light of LIGHTS) {
      const pictures = new Map();
      for (const person of PEOPLE) {
        const key = `person-${person}-waiting-${light}`;
        const { counts, pixels } = await readTexture(page, key);
        assert.deepEqual(Object.keys(counts).filter((color) => !colors.includes(color)), [], `${look.id}: ${key} has colors of the look alone`);
        assert.ok(counts[look.inks.navy] > 0, `${look.id}: ${key} has an edge`);
        assert.ok(!pictures.has(pixels), `${look.id}: ${key} differs from ${pictures.get(pixels)}`);
        pictures.set(pixels, key);
      }
    }
    console.log(`ok   look ${look.id}: ${PEOPLE.length} people in ${LIGHTS.length} lights have the colors of the look, an edge and a picture of their own`);
    await page.close();
  }
} finally {
  await browser.close();
}
