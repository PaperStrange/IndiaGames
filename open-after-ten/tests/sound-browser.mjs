// 量出每个声音的大小与高低，并用真实的按键改变音量。声音由 sound-render.js 在页面里计算，Vite 的开发服务器提供它与 src/。
// 通过说明：一刀比音乐大，很短，wild 比 sealed 高；卖出、光熄灭与一局结束比一刀大；全部声音同时响也不超过上限，
// 音量的按键在每个画面上起作用。它证明不了声音好听，也证明不了在吵闹的房间里听得见，这两件事需要人来听。
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { resources } from '../src/locales.js';
import { TUNING } from '../src/tuning.js';
import { FIELD_TEXTURES, LOUD_SOUNDS } from './game.mjs';
import { openStepped, readTextPlace, watch } from './page.mjs';
import { startRound, stepToResult } from './play.mjs';

const CUT_DETAILS = { wild: { way: 'wild', cutNumber: 1 }, sealed: { way: 'sealed', cutNumber: 1 } };
const RENDERING_COUNT = 15;
// 每一刀随机选一种果子，四种果子的高低相差很大，所以比较 wild 与 sealed 需要更多次
const CUT_RENDERING_COUNT = 101;
const CUT_ABOVE_MUSIC_DECIBELS = [4, 9];
const LONGEST_CUT_SECONDS = 0.3;
const LOUD_ABOVE_CUT_DECIBELS = 4;
const HIGHEST_PEAK_DECIBELS = -1;
const VOLUME_STEP_DECIBELS = 3;
const NOTICE_SECONDS = 1.5;
// ITU-R BS.1770：一个声道里 0 dBFS、997 Hz 的正弦波是 −3.01 LKFS
const REFERENCE_LOUDNESS = -3.01;

const show = ({ loudness, hertz }) => `${loudness.toFixed(1)} LKFS, ${hertz.toFixed(0)} Hz`;

const measureReference = (page) => page.evaluate(async () => (await import('/tests/sound-render.js')).measureReference());
const measureSounds = (page, sounds, options) =>
  page.evaluate(async ([list, settings]) => (await import('/tests/sound-render.js')).measureSounds(list, settings), [sounds, options]);
const measureTypical = (page, sounds, renderingCount) =>
  page.evaluate(async ([list, count]) => (await import('/tests/sound-render.js')).measureTypical(list, count), [sounds, renderingCount]);

async function checkLevels(page) {
  const reference = await measureReference(page);
  assert.ok(Math.abs(reference.loudness - REFERENCE_LOUDNESS) < 0.05, `the reference tone reads ${reference.loudness} LKFS`);

  const names = await page.evaluate(async () => (await import('/tests/sound-render.js')).soundNames);
  const music = await measureSounds(page, [], { withMusic: true, renderedSeconds: 5 });
  const measured = new Map();
  for (const name of names) measured.set(name, await measureTypical(page, [{ name, details: CUT_DETAILS.wild }], name === 'cut' ? CUT_RENDERING_COUNT : RENDERING_COUNT));
  const cuts = { wild: measured.get('cut'), sealed: await measureTypical(page, [{ name: 'cut', details: CUT_DETAILS.sealed }], CUT_RENDERING_COUNT) };
  for (const [name, sound] of measured) console.log(`     "${name}": ${show(sound)}, ${(sound.loudness - music.loudness).toFixed(1)} dB above the music`);

  for (const [way, sound] of Object.entries(cuts)) {
    const difference = sound.loudness - music.loudness;
    const [lowest, highest] = CUT_ABOVE_MUSIC_DECIBELS;
    assert.ok(difference >= lowest && difference <= highest, `a ${way} cut is ${difference.toFixed(1)} dB above the music, ${lowest} to ${highest} is wanted`);
    assert.ok(sound.seconds <= LONGEST_CUT_SECONDS, `a ${way} cut lasts ${sound.seconds.toFixed(2)} seconds, at most ${LONGEST_CUT_SECONDS} is wanted`);
  }
  assert.ok(cuts.wild.hertz > cuts.sealed.hertz, `a wild cut (${show(cuts.wild)}) lies above a sealed cut (${show(cuts.sealed)})`);
  console.log(`ok   the cut: wild ${show(cuts.wild)}; sealed ${show(cuts.sealed)}; the music ${show(music)}`);

  const loudestCut = Math.max(cuts.wild.loudness, cuts.sealed.loudness);
  for (const [name, { loudness }] of measured) {
    if (LOUD_SOUNDS.includes(name)) {
      const difference = loudness - loudestCut;
      assert.ok(difference >= LOUD_ABOVE_CUT_DECIBELS, `"${name}" is ${difference.toFixed(1)} dB above a cut, at least ${LOUD_ABOVE_CUT_DECIBELS} is wanted`);
    } else {
      assert.ok(loudness >= music.loudness, `"${name}" is ${(loudness - music.loudness).toFixed(1)} dB above the music, at least 0 is wanted`);
    }
  }
  console.log(`ok   ${names.length} sounds are at least as loud as the music, and ${LOUD_SOUNDS.join(', ')} lie ${LOUD_ABOVE_CUT_DECIBELS} dB or more above a cut`);

  const everything = names.map((name) => ({ name, details: CUT_DETAILS.wild }));
  const threeTimes = [0, 0.1, 0.2].flatMap((seconds) => everything.map((sound) => ({ ...sound, seconds })));
  for (const [label, sounds] of [
    ['every sound at once', everything],
    ['every sound three times within 0.2 seconds', threeTimes],
  ]) {
    const { peakDecibels } = await measureSounds(page, sounds, { withMusic: true, renderedSeconds: 2 });
    assert.ok(peakDecibels <= HIGHEST_PEAK_DECIBELS, `${label}: the peak is ${peakDecibels} dBFS`);
    console.log(`ok   ${label}, with the music, at the highest volume: peak ${peakDecibels.toFixed(1)} dBFS`);
  }
}

const volumeWords = (level) => resources.en.translation.volume.replace('{{level}}', level).replace('{{highest}}', 10);

// 用真实的按键把音量升到最高，在每个画面上降低一级，并量出声音真的变小
async function checkVolumeKeys(page, stepper, checkAtHighest) {
  const { step, stepUntil, waitForScene } = stepper;
  const press = async (sceneKey, code, level) => {
    await page.keyboard.press(code);
    await step(2);
    const notice = await readTextPlace(page, sceneKey, volumeWords(level));
    assert.deepEqual(notice, { isInside: true, covers: [], hides: [] }, `${sceneKey} screen: ${code} shows "${volumeWords(level)}" beside every other text and under every figure`);
  };
  const loudnessNow = async () => (await measureSounds(page, [{ name: 'volume', details: {} }])).loudness;

  await page.keyboard.press('Control+Minus');
  await step(2);
  for (const shown of [7, 8]) assert.equal(await readTextPlace(page, 'title', volumeWords(shown)), null, 'Ctrl and Minus, the zoom of the browser, leave the volume alone');
  for (const level of [9, 10, 10]) await press('title', 'Equal', level);
  await checkAtHighest();
  const highest = await loudnessNow();

  const screens = {
    title: async () => {},
    // FIELD_TEXTURES 的每一种图形都在场地上的时候才按音量键，这样它们的次序都与音量的那一行比较过
    play: async () => {
      await startRound(page, stepper);
      const showsEach = (textures) => {
        const shown = window.listFigures().others.map((object) => object.texture.key);
        return textures.every((texture) => shown.includes(texture));
      };
      await stepUntil(`${FIELD_TEXTURES.join(' and ')} are on the field`, TUNING.roundSeconds, showsEach, FIELD_TEXTURES);
    },
    pause: async () => {
      await page.keyboard.press('KeyP');
      await waitForScene('pause');
    },
    over: async () => {
      await page.keyboard.press('KeyP');
      await waitForScene('play');
      await stepToResult(stepper);
    },
  };
  let level = 10;
  for (const [sceneKey, open] of Object.entries(screens)) {
    await open();
    level -= 1;
    await press(sceneKey, 'Minus', level);
    const difference = highest - (await loudnessNow());
    assert.ok(Math.abs(difference - (10 - level) * VOLUME_STEP_DECIBELS) < 0.2, `${sceneKey} screen: at level ${level} a sound is ${difference.toFixed(1)} dB quieter than at level 10`);
  }
  console.log(`ok   the keys Minus and Equal change the volume on the ${Object.keys(screens).join(', ')} screens, ${VOLUME_STEP_DECIBELS} dB for each level, and the level shows beside every other text and, during a round, under every figure`);

  await step(Math.ceil((NOTICE_SECONDS + 0.1) * 60));
  assert.equal(await readTextPlace(page, 'over', volumeWords(level)), null, 'the volume text leaves the screen');
  while (level > 1) {
    level -= 1;
    await press('over', 'Minus', level);
  }
  await press('over', 'Minus', 1);
  assert.ok(Number.isFinite(await loudnessNow()), 'the lowest volume still sounds');

  const isMuteShown = () => page.evaluate(() => window.game.scene.getScene('over').muteControl.texture.key === 'sound-off');
  await page.keyboard.press('KeyM');
  await step(2);
  assert.equal(await isMuteShown(), true, 'M mutes');
  await press('over', 'Equal', 2);
  assert.equal(await isMuteShown(), false, 'a volume key ends the mute');
  console.log(`ok   the volume text leaves after ${NOTICE_SECONDS} seconds, the lowest level still sounds, and a volume key ends the mute`);
}

const server = await createServer({ server: { host: '127.0.0.1', port: 8210 }, logLevel: 'warn' });
await server.listen();
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await watch(page, 'sound');
  const stepper = await openStepped(page, `${server.resolvedUrls.local[0]}?lang=en&seed=1`);
  await checkVolumeKeys(page, stepper, () => checkLevels(page));
  console.log('\nsound checks passed: no page errors, console errors or failed requests along the way');
} finally {
  await browser.close();
  await server.close();
}
