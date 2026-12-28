// 量出每个声音的大小与高低，并用真实的按键改变音量。声音由 sound-render.js 在页面里计算，Vite 的开发服务器提供它与 src/。
// 通过说明：撞碎、受伤、决定胜负与一局结束比音乐大，两个玩家的声音一个低、一个高而且一样大，全部声音同时响也不超过上限，
// 音乐在一局的最后几秒里上升，音量的按键在每个画面上起作用。它证明不了声音好听，也证明不了在吵闹的房间里听得见，这两件事需要人来听。
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { resources } from '../src/locales.js';
import { musicStep } from '../src/sounds.js';
import { TUNING } from '../src/tuning.js';
import { FIELD_TEXTURES, LOUD_SOUNDS, PLAYER_SOUNDS, readRound } from './game.mjs';
import { openStepped, readTextPlace, watch } from './page.mjs';
import { playToEnd, playUntil, startAnotherRound, startRound, stepToResult } from './play.mjs';

const LOUD_ABOVE_MUSIC_DECIBELS = 6;
const LARGEST_PLAYER_DIFFERENCE_DECIBELS = 3;
const LARGEST_MUSIC_GROWTH_DECIBELS = 0.2;
// 1.5 是一个纯五度
const SMALLEST_PITCH_RATIO = 1.5;
const HIGHEST_PEAK_DECIBELS = -1;
const VOLUME_STEP_DECIBELS = 3;
const NOTICE_SECONDS = 1.5;
// ITU-R BS.1770：一个声道里 0 dBFS、997 Hz 的正弦波是 −3.01 LKFS
const REFERENCE_LOUDNESS = -3.01;
// 音乐在这些时刻量：null 是平时，其余的是一局最后几秒过去的部分（见 src/sounds.js 的 setMusicEnding）
const MUSIC_MOMENTS = [null, 0, 0.25, 0.5, 0.75, 1];

const show = ({ loudness, hertz }) => `${loudness.toFixed(1)} LKFS, ${hertz.toFixed(0)} Hz`;

const measureReference = (page) => page.evaluate(async () => (await import('/tests/sound-render.js')).measureReference());
const measureSounds = (page, sounds, options) =>
  page.evaluate(async ([list, settings]) => (await import('/tests/sound-render.js')).measureSounds(list, settings), [sounds, options]);
const measureTypical = (page, sounds) => page.evaluate(async (list) => (await import('/tests/sound-render.js')).measureTypical(list), sounds);

async function checkLevels(page) {
  const reference = await measureReference(page);
  assert.ok(Math.abs(reference.loudness - REFERENCE_LOUDNESS) < 0.05, `the reference tone reads ${reference.loudness} LKFS`);

  const names = await page.evaluate(async () => (await import('/tests/sound-render.js')).soundNames);
  const musics = [];
  for (const endingProgress of MUSIC_MOMENTS) musics.push(await measureSounds(page, [], { withMusic: true, endingProgress, renderedSeconds: 5 }));
  const loudestMusic = Math.max(...musics.map(({ loudness }) => loudness));
  const growth = loudestMusic - musics[0].loudness;
  assert.ok(growth <= LARGEST_MUSIC_GROWTH_DECIBELS, `the music of the ending is ${growth.toFixed(1)} dB louder than the usual music`);
  const measured = new Map();
  for (const name of names) {
    const players = [];
    for (const player of [0, 1]) players.push(await measureTypical(page, [{ name, details: { player, combo: 1 } }]));
    measured.set(name, players);
  }

  for (const [name, players] of measured) {
    const difference = Math.min(...players.map(({ loudness }) => loudness)) - loudestMusic;
    const smallest = LOUD_SOUNDS.includes(name) ? LOUD_ABOVE_MUSIC_DECIBELS : 0;
    assert.ok(difference >= smallest, `"${name}" is ${difference.toFixed(1)} dB above the music, at least ${smallest} is wanted`);
  }
  const loudList = LOUD_SOUNDS.map((name) => `${name} ${show(measured.get(name)[0])}`).join('; ');
  const [usualMusic, ...endingMusics] = musics.map(({ loudness }) => loudness.toFixed(1));
  console.log(`ok   ${names.length} sounds are at least as loud as the music (${usualMusic} LKFS, through the ending of a round ${endingMusics.join(', ')}), and ${LOUD_SOUNDS.length} by ${LOUD_ABOVE_MUSIC_DECIBELS} dB or more: ${loudList}`);

  for (const name of PLAYER_SOUNDS) {
    const [first, second] = measured.get(name);
    const difference = Math.abs(first.loudness - second.loudness);
    assert.ok(difference <= LARGEST_PLAYER_DIFFERENCE_DECIBELS, `"${name}" of the two players differs by ${difference.toFixed(1)} dB`);
    assert.ok(second.hertz >= first.hertz * SMALLEST_PITCH_RATIO, `"${name}" of player 2 (${show(second)}) lies above that of player 1 (${show(first)})`);
    console.log(`ok   "${name}": player 1 ${show(first)}; player 2 ${show(second)}`);
  }

  const everything = names.flatMap((name) => [0, 1].map((player) => ({ name, details: { player, combo: 8 } })));
  const threeTimes = [0, 0.1, 0.2].flatMap((seconds) => everything.map((sound) => ({ ...sound, seconds })));
  for (const [label, sounds] of [
    ['every sound of both players at once', everything],
    ['every sound of both players three times within 0.2 seconds', threeTimes],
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
  const loudnessNow = async () => (await measureSounds(page, [{ name: 'choose', details: {} }])).loudness;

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

// 用真实的按键玩两局：音乐的速度随着最后几秒上升，在结算画面上回到平时的速度；从最后几秒里的暂停画面回到标题画面之后也是这样。
// 音乐跟随真实的时间，游戏的时间在读它的时候停着
async function checkMusicEnding(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await watch(page, 'the music of the ending');
  const stepper = await openStepped(page, `${url}?lang=en&seed=1`);
  const { bpm: usualBpm } = musicStep(0, null);
  const waitForBpm = (bpm) =>
    page.waitForFunction(async (wanted) => Math.abs((await import('/tests/sound-render.js')).readMusicBpm() - wanted) < 0.5, bpm);
  // bot 玩到最后几秒里已经过去 progress 那一部分的时候，返回音乐在那一刻的速度
  const playIntoEnding = async (progress) => {
    const secondsLeft = TUNING.ending.seconds * (1 - progress);
    await playUntil(page, stepper.step, async () => (await readRound(page)).secondsLeft <= secondsLeft, { label: `${secondsLeft} seconds are left` });
    const { bpm } = musicStep(0, progress);
    await waitForBpm(bpm);
    return bpm;
  };

  await startRound(page, stepper);
  await waitForBpm(usualBpm);
  const heard = [usualBpm];
  for (const progress of [0.25, 0.5, 0.75]) heard.push(await playIntoEnding(progress));
  await playToEnd(page, stepper.step);
  await waitForBpm(usualBpm);

  await stepper.step(Math.ceil((TUNING.input.resultHoldSeconds + 0.1) * 60));
  await startAnotherRound(page, stepper);
  await playIntoEnding(0.5);
  await page.keyboard.press('KeyP');
  await stepper.waitForScene('pause');
  await page.keyboard.press('KeyT');
  await stepper.waitForScene('title');
  await waitForBpm(usualBpm);
  await page.close();
  console.log(`ok   the music goes from ${heard.join(' to ')} beats a minute through the last ${TUNING.ending.seconds} seconds, and back to ${usualBpm} on the result and on the title`);
}

const server = await createServer({ server: { host: '127.0.0.1', port: 8210 }, logLevel: 'warn' });
await server.listen();
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await watch(page, 'sound');
  const stepper = await openStepped(page, `${server.resolvedUrls.local[0]}?lang=en&seed=1`);
  await checkVolumeKeys(page, stepper, () => checkLevels(page));
  await checkMusicEnding(browser, server.resolvedUrls.local[0]);
  console.log('\nsound checks passed: no page errors, console errors or failed requests along the way');
} finally {
  await browser.close();
  await server.close();
}
