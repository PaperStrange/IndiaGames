// 量出每个声音的大小、高低与长短，用真实的按键推瓷器与改变音量。声音由 sound-render.js 在页面里计算，Vite 的开发服务器提供它与 src/。
// 通过说明：音乐比每个声音小，push 比音乐大一些，smash 与一局结束明显更大，cat 的声音低、butler 的声音高，
// ready 与 refuse 的两个玩家一个低、一个高而且一样大，全部声音同时响也不超过上限，音量的按键在每个画面上起作用。
// 它证明不了声音好听，也证明不了在吵闹的房间里听得见，这两件事需要人来听。
// node tests/sound-browser.mjs --levels 只计算声音，不打开游戏的画面
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { KINDS } from '../src/china.js';
import { resources } from '../src/locales.js';
import { TUNING } from '../src/tuning.js';
import { CHECKED_KEYS, startRound, stepToResult } from './play.mjs';
import { FIELD_TEXTURES, LOUD_SOUNDS, MAIN_ACTION_SOUND, PLAYER_SOUNDS, readRound } from './game.mjs';
import { openStepped, readTextPlace, watch } from './page.mjs';

const CHINA_SOUNDS = ['push', 'rock', 'fall', 'smash', 'catch', 'putBack'];
// 每个瓷器声音由哪个角色发出
const SOUND_ROLES = { push: 'cat', rock: 'cat', fall: 'cat', smash: 'cat', catch: 'butler', putBack: 'butler' };
const LOUD_ABOVE_MUSIC_DECIBELS = 6;
const MAIN_ACTION_ABOVE_MUSIC_DECIBELS = { lowest: 4, highest: 9 };
const RARE_ABOVE_MAIN_ACTION_DECIBELS = 4;
const LARGEST_PLAYER_DIFFERENCE_DECIBELS = 3;
// 1.5 是一个纯五度
const SMALLEST_PITCH_RATIO = 1.5;
const SMALLEST_ROLE_PITCH_RATIO = 1.25;
// 只有这两个瓷器声音没有噪声，过零次数表示它们的音高
const TONAL_CHINA_SOUNDS = ['catch', 'putBack'];
const LONGEST_MAIN_ACTION_SECONDS = 0.3;
const HIGHEST_PEAK_DECIBELS = -1;
const VOLUME_STEP_DECIBELS = 3;
const NOTICE_SECONDS = 1.5;
const REAL_PRESSES = 6;
// ITU-R BS.1770：一个声道里 0 dBFS、997 Hz 的正弦波是 −3.01 LKFS
const REFERENCE_LOUDNESS = -3.01;

const show = ({ loudness, hertz, lengthSeconds }) => `${loudness.toFixed(1)} LKFS, ${hertz.toFixed(0)} Hz, ${(lengthSeconds * 1000).toFixed(0)} ms`;

const detailsOf = (name, kind, player = 0) => ({ player, role: SOUND_ROLES[name] ?? 'cat', kind, strength: 2 });

const measureReference = (page) => page.evaluate(async () => (await import('/tests/sound-render.js')).measureReference());
const measureSounds = (page, sounds, options) =>
  page.evaluate(async ([list, settings]) => (await import('/tests/sound-render.js')).measureSounds(list, settings), [sounds, options]);
const measureTypical = (page, sounds) => page.evaluate(async (list) => (await import('/tests/sound-render.js')).measureTypical(list), sounds);

async function checkLevels(page) {
  const reference = await measureReference(page);
  assert.ok(Math.abs(reference.loudness - REFERENCE_LOUDNESS) < 0.05, `the reference tone reads ${reference.loudness} LKFS`);

  const names = await page.evaluate(async () => (await import('/tests/sound-render.js')).soundNames);
  const music = await measureSounds(page, [], { withMusic: true, renderedSeconds: 5 });
  console.log(`ok   the music reads ${music.loudness.toFixed(1)} LKFS`);

  // measured 的 key 是瓷器声音的 "name kind"，或者其他声音的 "name player"
  const measured = new Map();
  for (const name of names) {
    const isChina = CHINA_SOUNDS.includes(name);
    for (const variant of isChina ? KINDS : [0, 1]) {
      const sounds = [{ name, details: isChina ? detailsOf(name, variant) : detailsOf(name, KINDS[0], variant) }];
      const result = await (isChina ? measureTypical(page, sounds) : measureSounds(page, sounds));
      measured.set(`${name} ${variant}`, result);
      console.log(`     ${name} ${variant}: ${show(result)}`);
    }
  }
  const resultsOf = (name) => [...measured].filter(([label]) => label.split(' ')[0] === name).map(([, result]) => result);
  const loudnessesOf = (name) => resultsOf(name).map(({ loudness }) => loudness);

  for (const name of names) {
    const difference = Math.min(...loudnessesOf(name)) - music.loudness;
    const smallest = LOUD_SOUNDS.includes(name) ? LOUD_ABOVE_MUSIC_DECIBELS : 0;
    assert.ok(difference >= smallest, `"${name}" is ${difference.toFixed(1)} dB above the music, at least ${smallest} is wanted`);
  }
  console.log(`ok   every sound is at least as loud as the music, and ${LOUD_SOUNDS.join(' and ')} by ${LOUD_ABOVE_MUSIC_DECIBELS} dB or more`);

  const { lowest, highest } = MAIN_ACTION_ABOVE_MUSIC_DECIBELS;
  for (const sound of resultsOf(MAIN_ACTION_SOUND)) {
    const above = sound.loudness - music.loudness;
    assert.ok(above >= lowest && above <= highest, `"${MAIN_ACTION_SOUND}" is ${above.toFixed(1)} dB above the music, ${lowest} to ${highest} is wanted`);
    assert.ok(sound.lengthSeconds <= LONGEST_MAIN_ACTION_SECONDS, `"${MAIN_ACTION_SOUND}" lasts ${sound.lengthSeconds} s`);
  }
  const loudestMainAction = Math.max(...loudnessesOf(MAIN_ACTION_SOUND));
  for (const name of LOUD_SOUNDS) {
    const above = Math.min(...loudnessesOf(name)) - loudestMainAction;
    assert.ok(above >= RARE_ABOVE_MAIN_ACTION_DECIBELS, `"${name}" is ${above.toFixed(1)} dB above the ${MAIN_ACTION_SOUND}`);
    console.log(`ok   "${name}" is ${above.toFixed(1)} dB or more above the loudest ${MAIN_ACTION_SOUND}`);
  }

  for (const name of PLAYER_SOUNDS) {
    const [first, second] = resultsOf(name);
    assert.ok(Math.abs(first.loudness - second.loudness) <= LARGEST_PLAYER_DIFFERENCE_DECIBELS, `"${name}" of the two players differs too much`);
    assert.ok(second.hertz >= first.hertz * SMALLEST_PITCH_RATIO, `"${name}" of player 2 (${show(second)}) lies above that of player 1 (${show(first)})`);
  }
  for (const name of TONAL_CHINA_SOUNDS) {
    for (const kind of KINDS) {
      const roles = [];
      for (const role of ['cat', 'butler']) roles.push(await measureTypical(page, [{ name, details: { player: 0, role, kind, strength: 2 } }]));
      const [cat, butler] = roles;
      assert.ok(butler.hertz >= cat.hertz * SMALLEST_ROLE_PITCH_RATIO, `"${name} ${kind}": cat ${show(cat)}, butler ${show(butler)}`);
    }
  }
  console.log('ok   the cat sounds lower than the butler, and player 2 higher than player 1');

  // 两个玩家在 3 秒里每 0.12 秒各按一次
  for (const kind of KINDS) {
    const presses = Array.from({ length: 25 }, (value, index) =>
      [0, 1].map((player) => ({ name: MAIN_ACTION_SOUND, details: { player, role: player === 0 ? 'cat' : 'butler', kind, strength: 3 }, seconds: index * 0.12 })),
    ).flat();
    const { peakDecibels } = await measureSounds(page, presses, { withMusic: true, renderedSeconds: 3.5 });
    assert.ok(peakDecibels <= HIGHEST_PEAK_DECIBELS, `${kind}, both players every 0.12 s: the peak is ${peakDecibels} dBFS`);
    console.log(`ok   ${kind}, both players every 0.12 s for 3 s, with the music: peak ${peakDecibels.toFixed(1)} dBFS`);
  }

  // 一局里同时出现的瓷器很少，这里每个声音取两种瓷器，两个玩家各一次
  const everything = names.flatMap((name) => [0, 1].map((player) => ({ name, details: { ...detailsOf(name, KINDS[player], player), strength: 3 } })));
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

// cat 用真实的按键推 REAL_PRESSES 次；游戏里的声音在真实的 AudioContext 里播放
async function checkRealPresses(page, stepper) {
  const { step, stepUntil } = stepper;
  await startRound(page, stepper);
  const cat = (await readRound(page)).players.findIndex(({ role }) => role === 'cat');
  const plans = [];
  for (let press = 0; press < REAL_PRESSES; press += 1) {
    await stepUntil('the cat can act', 10, (index) => window.describeRound().players[index].canAct, cat);
    await page.keyboard.press(CHECKED_KEYS[cat].act);
    await step(2);
    plans.push(await page.evaluate(async () => (await import('/src/sounds.js')).lastPlan('push')));
  }
  plans.slice(1).forEach((plan, index) => assert.notDeepEqual(plan, plans[index]));
  console.log(`ok   ${REAL_PRESSES} real presses of the cat: ${plans.map(({ variation }) => variation).join(' ')}`);
}

// 每个声音在同一时刻对两个玩家播放两次，然后两个玩家每 0.12 秒各推一次，共 3 秒。任何错误由 watch 报告
async function checkRunningSounds(page) {
  await page.keyboard.press('Shift');
  await page.evaluate(async (kinds) => {
    const { SOUNDS, playSound, startAudio } = await import('/src/sounds.js');
    await startAudio();
    for (const name of [...Object.keys(SOUNDS), ...Object.keys(SOUNDS)]) {
      for (const player of [0, 1]) playSound(name, { player, role: player === 0 ? 'cat' : 'butler', kind: kinds[player], strength: 3 });
    }
    for (let press = 0; press < 25; press += 1) {
      for (const player of [0, 1]) playSound('push', { player, role: player === 0 ? 'cat' : 'butler', kind: kinds[press % kinds.length], strength: 3 });
      await new Promise((resolve) => setTimeout(resolve, 120));
    }
  }, KINDS);
  await page.waitForTimeout(1500);
  console.log('ok   every sound plays twice at the same moment, and both players press every 0.12 s, in the running AudioContext without an error');
}

const volumeWords = (level) => resources.en.translation.volume.replace('{{level}}', level).replace('{{highest}}', 10);

// 用真实的按键把音量升到最高，在每个画面上降低一级，并量出声音真的变小
async function checkVolumeKeys(page, stepper) {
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
  const newPage = async (name) => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await watch(page, name);
    // PolySynth 放弃一个音的时候只发出 warning
    page.on('console', (message) => {
      if (message.text().includes('polyphony')) throw new Error(`${name}: ${message.text()}`);
    });
    return page;
  };
  const root = server.resolvedUrls.local[0];
  // 计算声音只需要同一个 origin 的页面，不需要游戏的画面
  const levels = await newPage('levels');
  await levels.goto(`${root}tests/sound-render.js`);
  await checkLevels(levels);
  await checkRunningSounds(levels);
  await levels.close();

  if (!process.argv.includes('--levels')) {
    const open = async (name) => {
      const page = await newPage(name);
      return { page, stepper: await openStepped(page, `${root}?lang=en&seed=1`) };
    };
    const real = await open('real presses');
    await checkRealPresses(real.page, real.stepper);
    await real.page.close();
    const volume = await open('volume');
    await checkVolumeKeys(volume.page, volume.stepper);
  }
  console.log('\nsound checks passed: no page errors, console errors or failed requests along the way');
} finally {
  await browser.close();
  await server.close();
}
