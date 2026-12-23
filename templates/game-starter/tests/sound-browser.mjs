// 量出每个声音的大小与高低，并用真实的按键改变音量。声音由 sound-render.js 在页面里计算，Vite 的开发服务器提供它与 src/。
// 通过说明：撞碎、受伤、决定胜负与一局结束比音乐大，两个玩家的声音一个低、一个高而且一样大，全部声音同时响也不超过上限，
// 音乐在一局的最后几秒里上升，音量的按键在每个画面上起作用。它证明不了声音好听，也证明不了在吵闹的房间里听得见，这两件事需要人来听。
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { resources } from '../src/locales.js';
import { LOOKS } from '../src/looks/index.js';
import { musicStep } from '../src/sounds.js';
import { TEXT_SIZES } from '../src/text-size.js';
import { TUNING } from '../src/tuning.js';
import { FIELD_TEXTURES, LOUD_SOUNDS, PLAYER_SOUNDS, readRound } from './game.mjs';
import { openStepped, watch } from './page.mjs';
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
// 每种语言里一个很长的游戏名称
const LONG_NAMES = { en: 'THE LANTERN KEEPERS OF HOLLOW BAY', ja: '月あかりの入り江と小さな灯台守たち', 'zh-Hans': '月光海湾与小小灯塔守护人的漫长一夜' };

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

// 音量的文字：此刻显示着的那一段。covers 是画面上与它重叠的其他文字；hides 是场地上画在它下面的图形的 texture，
// 图形走到它的位置时会被它遮住。Phaser 按 depth 画出对象，depth 相同时按它们在 children.list 里的次序
const readNotice = (page, sceneKey, words) =>
  page.evaluate(
    ([key, content]) => {
      const { list } = window.game.scene.getScene(key).children;
      const texts = list.filter((object) => object.type === 'Text' && object.visible && object.text !== '');
      const notice = texts.find((text) => text.text === content);
      if (notice === undefined) return null;
      const { left, right, top, bottom } = notice.getBounds();
      const others = texts.filter((text) => text !== notice).map((text) => ({ words: text.text, bounds: text.getBounds() }));
      const { players, marks, others: things } = key === 'play' ? window.listFigures() : { players: [], marks: [], others: [] };
      const figures = [...players, ...marks.map(({ object }) => object), ...things].filter((object) => object !== null);
      const isDrawnBelow = (object) => object.depth < notice.depth || (object.depth === notice.depth && list.indexOf(object) < list.indexOf(notice));
      return {
        isInside: left >= 0 && top >= 0 && right <= window.game.scale.width && bottom <= window.game.scale.height,
        covers: others.filter(({ bounds }) => bounds.left < right && bounds.right > left && bounds.top < bottom && bounds.bottom > top).map((other) => other.words),
        hides: figures.filter(isDrawnBelow).map((object) => object.texture.key),
      };
    },
    [sceneKey, words],
  );

const volumeWords = (level, lang = 'en') => resources[lang].translation.volume.replace('{{level}}', level).replace('{{highest}}', 10);

// 游戏的名称在画面上的位置：它整个在画面里，并且不碰到静音控件
const readName = (page, sceneKey, name) =>
  page.evaluate(
    ([key, content]) => {
      const scene = window.game.scene.getScene(key);
      const text = scene.children.list.find((object) => object.type === 'Text' && object.text === content);
      const { left, right, top, bottom } = text.getBounds();
      const mute = scene.muteControl.getBounds();
      return {
        isInside: left >= 0 && top >= 0 && right <= window.game.scale.width && bottom <= window.game.scale.height,
        touchesMute: left < mute.right && right > mute.left && top < mute.bottom && bottom > mute.top,
        fontPixels: Number.parseFloat(text.style.fontSize),
      };
    },
    [sceneKey, name],
  );

// 游戏的名称很长时，标题画面与结算画面仍然容得下它与最宽的一行音量：每种语言，每个 look。
// 名称加在 src/locales.js 的末尾，与新游戏的作者改写 title 的结果相同
async function checkLongNames(context, url) {
  const fontSizes = [];
  const settings = LOOKS.flatMap(({ id }) => TEXT_SIZES.map((size) => ({ look: id, size })));
  for (const { look, size } of settings) {
    for (const [lang, name] of Object.entries(LONG_NAMES)) {
      const page = await context.newPage();
      await watch(page, `a long name, ${look}, ${size}, ${lang}`);
      await page.route('**/src/locales.js*', async (route) => {
        const response = await route.fetch();
        await route.fulfill({ response, body: `${await response.text()}\nresources['${lang}'].translation.title = ${JSON.stringify(name)};\n` });
      });
      const stepper = await openStepped(page, `${url}?lang=${lang}&seed=1&look=${look}&size=${size}`);
      const checkScreen = async (sceneKey) => {
        for (const code of ['Equal', 'Equal']) await page.keyboard.press(code);
        await stepper.step(2);
        const label = `look ${look}, ${size}, ${lang}, ${sceneKey} screen: "${name}"`;
        assert.deepEqual(await readNotice(page, sceneKey, volumeWords(10, lang)), { isInside: true, covers: [], hides: [] }, `${label} stands beside the volume`);
        const { fontPixels, ...place } = await readName(page, sceneKey, name);
        assert.deepEqual(place, { isInside: true, touchesMute: false }, `${label} is on the screen and beside the mute control`);
        fontSizes.push(fontPixels);
      };
      await checkScreen('title');
      await startRound(page, stepper);
      await stepToResult(stepper);
      await checkScreen('over');
      await page.close();
    }
  }
  const names = Object.values(LONG_NAMES).map((name) => `"${name}"`).join(', ');
  console.log(`ok   the names ${names} stand beside the volume and the mute control on the title and the result screen in ${LOOKS.length} looks and in the text sizes ${TEXT_SIZES.join(' and ')}, at ${Math.min(...fontSizes)} world px or more`);
}

// 用真实的按键把音量升到最高，在每个画面上降低一级，并量出声音真的变小
async function checkVolumeKeys(page, stepper, checkAtHighest) {
  const { step, stepUntil, waitForScene } = stepper;
  const press = async (sceneKey, code, level) => {
    await page.keyboard.press(code);
    await step(2);
    const notice = await readNotice(page, sceneKey, volumeWords(level));
    assert.deepEqual(notice, { isInside: true, covers: [], hides: [] }, `${sceneKey} screen: ${code} shows "${volumeWords(level)}" beside every other text and under every figure`);
  };
  const loudnessNow = async () => (await measureSounds(page, [{ name: 'choose', details: {} }])).loudness;

  await page.keyboard.press('Control+Minus');
  await step(2);
  for (const shown of [7, 8]) assert.equal(await readNotice(page, 'title', volumeWords(shown)), null, 'Ctrl and Minus, the zoom of the browser, leave the volume alone');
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
  assert.equal(await readNotice(page, 'over', volumeWords(level)), null, 'the volume text leaves the screen');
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
async function checkMusicEnding(context, url) {
  const page = await context.newPage();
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
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await context.newPage();
  await watch(page, 'sound');
  const stepper = await openStepped(page, `${server.resolvedUrls.local[0]}?lang=en&seed=1`);
  await checkVolumeKeys(page, stepper, () => checkLevels(page));
  await checkMusicEnding(context, server.resolvedUrls.local[0]);
  await checkLongNames(context, server.resolvedUrls.local[0]);
  console.log('\nsound checks passed: no page errors, console errors or failed requests along the way');
} finally {
  await browser.close();
  await server.close();
}
