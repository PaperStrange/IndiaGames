// 从 file:// 地址打开 dist/index.html（先运行 npm run build），两个 bot 用真实的按键玩完一局，每一步之后观察场地。
// 通过说明：坑、影子与时钟的圆在一局的每一步里都画在目标与教学的文字下面。
// 用法：node tests/field-browser.mjs
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { GROUND_TEXTURES } from './game.mjs';
import { openStepped, watch } from './page.mjs';
import { builtFileUrl, playToEnd, startRound } from './play.mjs';

// 每个 look 与每种语言都出现一次
const PLACES = [
  { look: 'slant', lang: 'en' },
  { look: 'house-lights', lang: 'ja' },
  { look: 'plain', lang: 'zh-Hans' },
];

// 从现在起观察每一步，window.fieldRecording 是 { steps, problems }，problems 从一句话到它成立的步数。
// 哪一个画在上面，由 depth 与 children.list 里的次序一起决定
const startFieldRecording = (page) =>
  page.evaluate((groundTextures) => {
    const problems = {};
    const recording = { steps: 0, problems };
    window.fieldRecording = recording;
    window.game.events.on('poststep', () => {
      if (!window.game.scene.isActive('play')) return;
      recording.steps += 1;
      const expect = (holds, words) => {
        if (!holds) problems[words] = (problems[words] ?? 0) + 1;
      };
      const { list } = window.game.scene.getScene('play').children;
      const isDrawnAbove = (upper, lower) => upper.depth > lower.depth || (upper.depth === lower.depth && list.indexOf(upper) > list.indexOf(lower));
      const texts = list.filter((object) => object.type === 'Text' && object.visible && object.text !== '');
      const { others } = window.listFigures();

      for (const ground of others.filter(({ texture }) => groundTextures.includes(texture.key))) {
        for (const text of texts) expect(isDrawnAbove(text, ground), `${ground.texture.key} is drawn over "${text.text}"`);
      }
    });
  }, GROUND_TEXTURES);

const browser = await chromium.launch();
try {
  await Promise.all(
    PLACES.map(async ({ look, lang }) => {
      const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
      await watch(page, `${look} ${lang}`);
      const stepper = await openStepped(page, builtFileUrl('dist', { look, lang, seed: 1 }), Infinity);
      await startRound(page, stepper);
      await startFieldRecording(page);
      await playToEnd(page, stepper.step);
      const { steps, problems } = await page.evaluate(() => window.fieldRecording);
      assert.deepEqual(problems, {}, `look ${look}, ${lang}: the field in ${steps} steps`);
      console.log(`ok   look ${look}, ${lang}: craters, shadow and clock are drawn under every text in ${steps} steps`);
      await page.close();
    }),
  );
  console.log('field checks passed');
} finally {
  await browser.close();
}
