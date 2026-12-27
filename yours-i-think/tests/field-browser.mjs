// 从 file:// 地址打开 dist/index.html（先运行 npm run build），两个 bot 用真实的按键玩完一局，每一步之后观察场地。
// 通过说明：坑、影子与时钟的圆在一局的每一步里都画在目标与教学的文字下面；只要有影子，石头就悬在它的玩家的上方，
// 写着它拿走几个蛋，最后 2 秒是白色的，落下之前不盖住文字与玩家。
// 用法：node tests/field-browser.mjs
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { TUNING } from '../src/tuning.js';
import { GROUND_TEXTURES } from './game.mjs';
import { openStepped, watch } from './page.mjs';
import { builtFileUrl, playToEnd, startRound } from './play.mjs';

// 每个 look 与每种语言都出现一次
const PLACES = [
  { look: 'slant', lang: 'en' },
  { look: 'house-lights', lang: 'ja' },
  { look: 'plain', lang: 'zh-Hans' },
];

// 悬着的石头的上边缘不低于这里，中心与它的玩家横向相差不超过这么多 world 像素。石头大，玩家在场地边缘时它留在画面里
const LOWEST_ROCK_TOP = 140;
const LARGEST_ROCK_OFFSET = 20;

// 从现在起观察每一步，window.fieldRecording 是 { steps, rockSteps, whiteSteps, words, problems }：石头看得见的步数，
// 其中白色的步数，石头上写过的文字；problems 从一句话到它成立的步数。
// 哪一个画在上面，由 depth 与 children.list 里的次序一起决定
const startFieldRecording = (page) =>
  page.evaluate(([groundTextures, tuning, lowestTop, largestOffset]) => {
    const problems = {};
    const recording = { steps: 0, rockSteps: 0, whiteSteps: 0, words: [], problems };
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
      const { players: figures, others } = window.listFigures();

      for (const ground of others.filter(({ texture }) => groundTextures.includes(texture.key))) {
        for (const text of texts) expect(isDrawnAbove(text, ground), `${ground.texture.key} is drawn over "${text.text}"`);
      }

      const { shadowOwner, rockIndex, elapsedSeconds, players } = window.describeRound();
      const rock = others.find(({ texture }) => texture.key === 'rock' || texture.key === 'rock-warn');
      if (shadowOwner === null) {
        expect(rock === undefined, 'a rock shows after the last one');
        return;
      }
      expect(rock !== undefined, 'the shadow has no rock');
      if (rock === undefined) return;
      const secondsToRock = (rockIndex + 1) * tuning.rock.gapSeconds - elapsedSeconds;
      const isWhite = rock.texture.key === 'rock-warn';
      recording.rockSteps += 1;
      if (isWhite) recording.whiteSteps += 1;
      // 一步的误差之内，两种颜色都对
      if (Math.abs(secondsToRock - tuning.rock.warnSeconds) > 0.02) {
        expect(isWhite === secondsToRock < tuning.rock.warnSeconds, 'the rock has the wrong color');
      }

      const [rockText] = window.listPassing().filter((object) => object.type === 'Text');
      expect(rockText !== undefined, 'the rock has no number');
      if (rockText === undefined) return;
      const eggs = rockIndex === tuning.rock.count - 1 ? tuning.rock.lastEggs : tuning.rock.eggs;
      expect(rockText.text === `-${eggs}`, `rock ${rockIndex + 1} says ${rockText.text}`);
      if (recording.words.at(-1) !== rockText.text) recording.words.push(rockText.text);
      expect(isDrawnAbove(rockText, rock), 'the rock hides its number');
      expect(Math.hypot(rockText.x - rock.x, rockText.y - rock.y) < 1, 'the number lies beside the rock');
      expect(Math.abs(rock.x - players[shadowOwner].x) <= largestOffset, 'the rock hangs beside the player with the shadow');

      if (secondsToRock < tuning.show.rockFallSeconds) return;
      const box = rock.getBounds();
      expect(box.top <= lowestTop, 'the rock hangs too low');
      expect(box.left >= 0 && box.right <= tuning.view.width, 'the rock reaches past the screen');
      for (const figure of figures) expect(isDrawnAbove(figure, rock) && isDrawnAbove(figure, rockText), 'the hanging rock is drawn over a player');
      for (const text of texts.filter((object) => object !== rockText)) {
        const { left, right, top, bottom } = text.getBounds();
        expect(left >= box.right || right <= box.left || top >= box.bottom || bottom <= box.top, `the hanging rock touches "${text.text}"`);
      }
    });
  }, [GROUND_TEXTURES, TUNING, LOWEST_ROCK_TOP, LARGEST_ROCK_OFFSET]);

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
      const { steps, rockSteps, whiteSteps, words, problems } = await page.evaluate(() => window.fieldRecording);
      assert.deepEqual(problems, {}, `look ${look}, ${lang}: the field in ${steps} steps`);
      assert.deepEqual(words, [`-${TUNING.rock.eggs}`, `-${TUNING.rock.lastEggs}`], `look ${look}, ${lang}: the numbers on the rocks`);
      const isWhole = (count, seconds) => Math.abs(count / 60 - seconds * TUNING.rock.count) < 1;
      assert.ok(isWhole(rockSteps, TUNING.rock.gapSeconds), `look ${look}, ${lang}: a rock hangs during every shadow (${rockSteps} steps)`);
      assert.ok(isWhole(whiteSteps, TUNING.rock.warnSeconds), `look ${look}, ${lang}: each rock is white for its last seconds (${whiteSteps} steps)`);
      console.log(
        `ok   look ${look}, ${lang}: in ${steps} steps craters, shadow and clock lie under every text, and a rock with its number (${words.join(', then ')}) hangs over the shadow, clear of texts and players until it falls`,
      );
      await page.close();
    }),
  );
  console.log('field checks passed');
} finally {
  await browser.close();
}
