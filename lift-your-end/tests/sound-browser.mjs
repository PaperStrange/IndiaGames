// 量出每个声音的大小、高低与长短，并用真实的按键改变音量。声音由 sound-render.js 在页面里计算，Vite 的开发服务器提供它与 src/。
// 通过说明：举起比音乐响，打碎、送到与一局结束又比举起响，两个玩家的声音一个低、一个高而且一样大，
// 连续的举起与全部声音同时响也不超过上限、不丢失一个音，音量的按键在每个画面上起作用。
// 它证明不了声音好听，也证明不了在吵闹的房间里听得见，这两件事需要人来听。R10 到 R14 是声音的规则的编号。
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { resources } from '../src/locales.js';
import { LOUD_SOUNDS, MAIN_ACTION, PLAYER_SOUNDS } from './game.mjs';
import { openStepped, readTextPlace, watch } from './page.mjs';
import { startRound, stepToResult, waitForClock } from './play.mjs';

const SMASH_CAUSES = ['worker', 'low', 'tall', 'slide'];
const MAIN_ABOVE_MUSIC_DECIBELS = [4, 9];
const LOUD_ABOVE_MAIN_DECIBELS = 4;
const LARGEST_PLAYER_DIFFERENCE_DECIBELS = 3;
// 1.5 是一个纯五度
const SMALLEST_PITCH_RATIO = 1.5;
// 举起的声音是一块会响的玻璃，用钟声的上限
const LONGEST_MAIN_SECONDS = 0.7;
const PRESS_INTERVAL_SECONDS = 0.12;
const PRESSING_SECONDS = 3;
const HIGHEST_PEAK_DECIBELS = -1;
const VOLUME_STEP_DECIBELS = 3;
const NOTICE_SECONDS = 1.5;
// ITU-R BS.1770：一个声道里 0 dBFS、997 Hz 的正弦波是 −3.01 LKFS
const REFERENCE_LOUDNESS = -3.01;

// 一个声音在游戏里能收到的全部内容。每个声音只读取其中自己的一部分
const detailsOf = (player, changes = {}) => ({ player, strength: 2, together: false, late: false, cause: 'low', count: 1, ...changes });

const show = ({ loudness, hertz }) => `${loudness.toFixed(1)} LKFS, ${hertz.toFixed(0)} Hz`;

const measureReference = (page) => page.evaluate(async () => (await import('/tests/sound-render.js')).measureReference());
const measureSounds = (page, sounds, options) =>
  page.evaluate(async ([list, settings]) => (await import('/tests/sound-render.js')).measureSounds(list, settings), [sounds, options]);
const measureTypical = (page, sounds) => page.evaluate(async (list) => (await import('/tests/sound-render.js')).measureTypical(list), sounds);
const measureLongest = (page, name, details) =>
  page.evaluate(async ([sound, content]) => (await import('/tests/sound-render.js')).measureLongest(sound, content), [name, details]);

async function checkLevels(page) {
  const reference = await measureReference(page);
  assert.ok(Math.abs(reference.loudness - REFERENCE_LOUDNESS) < 0.05, `the reference tone reads ${reference.loudness} LKFS`);

  const names = await page.evaluate(async () => (await import('/tests/sound-render.js')).soundNames);
  const music = await measureSounds(page, [], { withMusic: true, renderedSeconds: 5 });
  assert.ok(Number.isFinite(music.loudness), 'the music sounds in the calculated samples');
  const measured = new Map();
  for (const name of names) {
    const players = [];
    for (const player of [0, 1]) players.push(await measureTypical(page, [{ name, details: detailsOf(player) }]));
    measured.set(name, players);
  }
  const quieterPlayer = (name) => Math.min(...measured.get(name).map(({ loudness }) => loudness));

  for (const name of names) {
    const difference = quieterPlayer(name) - music.loudness;
    assert.ok(difference >= 0, `"${name}" is ${difference.toFixed(1)} dB above the music, at least 0 is wanted`);
  }
  console.log(`ok   ${names.length} sounds are at least as loud as the music (${show(music)})`);

  const [lowestDifference, highestDifference] = MAIN_ABOVE_MUSIC_DECIBELS;
  for (const [player, { loudness }] of measured.get(MAIN_ACTION).entries()) {
    const difference = loudness - music.loudness;
    assert.ok(difference >= lowestDifference && difference <= highestDifference, `R10: "${MAIN_ACTION}" of player ${player + 1} is ${difference.toFixed(1)} dB above the music, wanted is ${lowestDifference} to ${highestDifference}`);
  }
  const mainLoudness = Math.max(...measured.get(MAIN_ACTION).map(({ loudness }) => loudness));
  const loudCases = LOUD_SOUNDS.map((name) => ({ label: name, loudness: quieterPlayer(name) }));
  for (const cause of SMASH_CAUSES) {
    const { loudness } = await measureTypical(page, [{ name: 'smash', details: detailsOf(0, { cause }) }]);
    loudCases.push({ label: `smash by ${cause}`, loudness });
  }
  for (const { label, loudness } of loudCases) {
    const difference = loudness - mainLoudness;
    assert.ok(difference >= LOUD_ABOVE_MAIN_DECIBELS, `R11: "${label}" is ${difference.toFixed(1)} dB above "${MAIN_ACTION}", at least ${LOUD_ABOVE_MAIN_DECIBELS} is wanted`);
  }
  console.log(`ok   "${MAIN_ACTION}" lies ${(quieterPlayer(MAIN_ACTION) - music.loudness).toFixed(1)} dB above the music, and above it: ${loudCases.map(({ label, loudness }) => `${label} ${(loudness - mainLoudness).toFixed(1)} dB`).join(', ')}`);

  for (const name of PLAYER_SOUNDS) {
    const [first, second] = measured.get(name);
    const difference = Math.abs(first.loudness - second.loudness);
    assert.ok(difference <= LARGEST_PLAYER_DIFFERENCE_DECIBELS, `R12: "${name}" of the two players differs by ${difference.toFixed(1)} dB`);
    assert.ok(second.hertz >= first.hertz * SMALLEST_PITCH_RATIO, `R12: "${name}" of player 2 (${show(second)}) lies above that of player 1 (${show(first)})`);
    console.log(`ok   "${name}": player 1 ${show(first)}; player 2 ${show(second)}`);
  }

  const seconds = Math.max(...(await Promise.all([1, 2, 3].map((strength) => measureLongest(page, MAIN_ACTION, detailsOf(0, { strength }))))));
  assert.ok(seconds <= LONGEST_MAIN_SECONDS, `R13: "${MAIN_ACTION}" sounds for ${seconds.toFixed(2)} seconds`);
  console.log(`ok   "${MAIN_ACTION}" is 30 dB below its loudest moment after ${seconds.toFixed(2)} seconds at most`);

  const presses = Array.from({ length: Math.round(PRESSING_SECONDS / PRESS_INTERVAL_SECONDS) }, (value, index) => index * PRESS_INTERVAL_SECONDS).flatMap((pressedAt) =>
    [0, 1].map((player) => ({ name: MAIN_ACTION, details: detailsOf(player, { strength: 3, together: player === 1 }), seconds: pressedAt })),
  );
  const everything = names.flatMap((name) => [0, 1].map((player) => ({ name, details: detailsOf(player, { strength: 3, count: 3 }) })));
  const threeTimes = [0, 0.1, 0.2].flatMap((startsAt) => everything.map((sound) => ({ ...sound, seconds: startsAt })));
  for (const [label, sounds, renderedSeconds] of [
    [`R14: both players lift every ${PRESS_INTERVAL_SECONDS} seconds for ${PRESSING_SECONDS} seconds`, presses, PRESSING_SECONDS + 1],
    ['every sound of both players at once', everything, 2],
    ['every sound of both players three times within 0.2 seconds', threeTimes, 2],
  ]) {
    const { peakDecibels } = await measureSounds(page, sounds, { withMusic: true, renderedSeconds });
    assert.ok(peakDecibels <= HIGHEST_PEAK_DECIBELS, `${label}: the peak is ${peakDecibels} dBFS`);
    console.log(`ok   ${label}, with the music, at the highest volume: peak ${peakDecibels.toFixed(1)} dBFS`);
  }
}

const volumeWords = (level) => resources.en.translation.volume.replace('{{level}}', level).replace('{{highest}}', 10);

// 用真实的按键把音量升到最高，在每个画面上降低一级，并量出声音真的变小。最后音量回到最高
async function checkVolumeKeys(page, stepper) {
  const { step, waitForScene } = stepper;
  const press = async (sceneKey, code, level) => {
    await page.keyboard.press(code);
    await step(2);
    const notice = await readTextPlace(page, sceneKey, volumeWords(level));
    assert.deepEqual(notice, { isInside: true, covers: [], hiddenBy: [] }, `${sceneKey} screen: ${code} shows "${volumeWords(level)}" beside every other text and above every figure`);
  };
  const loudnessNow = async () => (await measureSounds(page, [{ name: 'choose', details: {} }])).loudness;

  await page.keyboard.press('Control+Minus');
  await step(2);
  for (const shown of [7, 8]) assert.equal(await readTextPlace(page, 'title', volumeWords(shown)), null, 'Ctrl and Minus, the zoom of the browser, leave the volume alone');
  for (const level of [9, 10, 10]) await press('title', 'Equal', level);
  const highest = await loudnessNow();

  const screens = {
    title: async () => {},
    play: async () => {
      await startRound(page, stepper);
      await waitForClock(stepper);
      await step(120);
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
  console.log(`ok   the keys Minus and Equal change the volume on the ${Object.keys(screens).join(', ')} screens, ${VOLUME_STEP_DECIBELS} dB for each level, and the level shows beside every other text and above every figure`);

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
  for (level = 3; level <= 10; level += 1) await press('over', 'Equal', level);
}

const server = await createServer({ server: { host: '127.0.0.1', port: 8210 }, logLevel: 'warn' });
await server.listen();
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await watch(page, 'sound');
  // 同时响的音超过一件乐器的上限时，Tone.js 丢掉一个音并写出这条警告
  page.on('console', (message) => {
    if (message.text().includes('Note dropped')) throw new Error(`sound: ${message.text()}`);
  });
  const stepper = await openStepped(page, `${server.resolvedUrls.local[0]}?lang=en&seed=1`);
  await checkVolumeKeys(page, stepper);
  await checkLevels(page);
  console.log('\nsound checks passed: no page errors, console errors or failed requests along the way');
} finally {
  await browser.close();
  await server.close();
}
