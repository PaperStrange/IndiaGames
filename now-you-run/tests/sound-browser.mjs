// 量出每个声音的大小、高低与长短，用真实的按键改变音量与 pounce。声音由 sound-render.js 在页面里计算，Vite 的开发服务器提供它与 src/。
// 通过说明：音乐比每个声音小，pounce 比音乐大一些，抓到与一局结束明显更大，两个玩家的声音一个低、一个高而且一样大，
// 全部声音同时响也不超过上限，同一个玩家相邻两次 pounce 的声音不同，音量的按键在每个画面上起作用。
// 它证明不了声音好听，也证明不了在吵闹的房间里听得见，这两件事需要人来听。
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { resources } from '../src/locales.js';
import { ANIMALS } from '../src/rules.js';
import { TUNING } from '../src/tuning.js';
import { CHECKED_KEYS, startRound, stepToResult } from './play.mjs';
import { FIELD_LAYERS, LOUD_SOUNDS, MAIN_ACTION_SOUND, PLAYER_SOUNDS, readRound } from './game.mjs';
import { openStepped, readTextPlace, watch } from './page.mjs';

const LOUD_ABOVE_MUSIC_DECIBELS = 6;
const MAIN_ACTION_ABOVE_MUSIC_DECIBELS = { lowest: 4, highest: 9 };
const RARE_ABOVE_MAIN_ACTION_DECIBELS = 4;
const LARGEST_PLAYER_DIFFERENCE_DECIBELS = 3;
// 1.5 是一个纯五度
const SMALLEST_PITCH_RATIO = 1.5;
const LONGEST_MAIN_ACTION_SECONDS = 0.3;
const HIGHEST_PEAK_DECIBELS = -1;
const VOLUME_STEP_DECIBELS = 3;
const NOTICE_SECONDS = 1.5;
const REAL_PRESSES = 8;
const NOISY_SOUNDS = [MAIN_ACTION_SOUND];
// ITU-R BS.1770：一个声道里 0 dBFS、997 Hz 的正弦波是 −3.01 LKFS
const REFERENCE_LOUDNESS = -3.01;

const show = ({ loudness, hertz }) => `${loudness.toFixed(1)} LKFS, ${hertz.toFixed(0)} Hz`;

const measureReference = (page) => page.evaluate(async () => (await import('/tests/sound-render.js')).measureReference());
const measureSounds = (page, sounds, options) =>
  page.evaluate(async ([list, settings]) => (await import('/tests/sound-render.js')).measureSounds(list, settings), [sounds, options]);
const measureTypical = (page, sounds) => page.evaluate(async (list) => (await import('/tests/sound-render.js')).measureTypical(list), sounds);

// pounce 的声音随动物改变，其余的声音只有一种
const animalsOf = (name) => (name === MAIN_ACTION_SOUND ? ANIMALS : [ANIMALS[0]]);
const labelOf = (name, animal) => (name === MAIN_ACTION_SOUND ? `${name} ${animal}` : name);

async function checkLevels(page) {
  const reference = await measureReference(page);
  assert.ok(Math.abs(reference.loudness - REFERENCE_LOUDNESS) < 0.05, `the reference tone reads ${reference.loudness} LKFS`);

  const names = await page.evaluate(async () => (await import('/tests/sound-render.js')).soundNames);
  const music = await measureSounds(page, [], { withMusic: true, renderedSeconds: 5 });
  console.log(`ok   the music reads ${music.loudness.toFixed(1)} LKFS`);
  // measured 的 key 是 labelOf，值按玩家编号排列
  const measured = new Map();
  for (const name of names) {
    for (const animal of animalsOf(name)) {
      const players = [];
      for (const player of [0, 1]) {
        const sounds = [{ name, details: { player, animal } }];
        // 带噪声或变化的声音取很多次计算中间的那一次，其余的声音每次都相同
        players.push(await (NOISY_SOUNDS.includes(name) ? measureTypical(page, sounds) : measureSounds(page, sounds)));
      }
      measured.set(labelOf(name, animal), players);
      console.log(`     ${labelOf(name, animal)}: player 1 ${show(players[0])}, ${(players[0].lengthSeconds * 1000).toFixed(0)} ms; player 2 ${show(players[1])}, ${(players[1].lengthSeconds * 1000).toFixed(0)} ms`);
    }
  }
  const loudnessesOf = (label) => measured.get(label).map(({ loudness }) => loudness);

  for (const name of names) {
    for (const animal of animalsOf(name)) {
      const label = labelOf(name, animal);
      const difference = Math.min(...loudnessesOf(label)) - music.loudness;
      const smallest = LOUD_SOUNDS.includes(name) ? LOUD_ABOVE_MUSIC_DECIBELS : 0;
      assert.ok(difference >= smallest, `"${label}" is ${difference.toFixed(1)} dB above the music, at least ${smallest} is wanted`);
    }
  }
  console.log(`ok   every sound is at least as loud as the music, and ${LOUD_SOUNDS.join(' and ')} by ${LOUD_ABOVE_MUSIC_DECIBELS} dB or more`);

  const mainLabels = ANIMALS.map((animal) => labelOf(MAIN_ACTION_SOUND, animal));
  const { lowest, highest } = MAIN_ACTION_ABOVE_MUSIC_DECIBELS;
  for (const label of mainLabels) {
    for (const [player, sound] of measured.get(label).entries()) {
      const above = sound.loudness - music.loudness;
      assert.ok(above >= lowest && above <= highest, `"${label}" of player ${player + 1} is ${above.toFixed(1)} dB above the music, ${lowest} to ${highest} is wanted`);
      assert.ok(sound.lengthSeconds <= LONGEST_MAIN_ACTION_SECONDS, `"${label}" of player ${player + 1} lasts ${sound.lengthSeconds} s`);
    }
  }
  const loudestMainAction = Math.max(...mainLabels.flatMap(loudnessesOf));
  for (const name of LOUD_SOUNDS) {
    const above = Math.min(...loudnessesOf(name)) - loudestMainAction;
    assert.ok(above >= RARE_ABOVE_MAIN_ACTION_DECIBELS, `"${name}" is ${above.toFixed(1)} dB above the ${MAIN_ACTION_SOUND}`);
  }
  assert.ok(Math.min(...loudnessesOf('turn')) >= loudestMainAction, `"turn" is at least as loud as the ${MAIN_ACTION_SOUND}`);
  console.log(`ok   ${MAIN_ACTION_SOUND} is ${lowest} to ${highest} dB above the music and lasts ${LONGEST_MAIN_ACTION_SECONDS} s or less, turn is as loud, and ${LOUD_SOUNDS.join(' and ')} are ${RARE_ABOVE_MAIN_ACTION_DECIBELS} dB or more above it`);

  for (const name of PLAYER_SOUNDS) {
    for (const animal of animalsOf(name)) {
      const label = labelOf(name, animal);
      const [first, second] = measured.get(label);
      const difference = Math.abs(first.loudness - second.loudness);
      assert.ok(difference <= LARGEST_PLAYER_DIFFERENCE_DECIBELS, `"${label}" of the two players differs by ${difference.toFixed(1)} dB`);
      assert.ok(second.hertz >= first.hertz * SMALLEST_PITCH_RATIO, `"${label}" of player 2 (${show(second)}) lies above that of player 1 (${show(first)})`);
    }
  }
  console.log(`ok   player 2 sounds ${SMALLEST_PITCH_RATIO} times as high as player 1 or higher, at most ${LARGEST_PLAYER_DIFFERENCE_DECIBELS} dB apart`);

  // 两个玩家在 3 秒里每 0.12 秒各按一次
  for (const animal of ANIMALS) {
    const presses = Array.from({ length: 25 }, (value, index) => [0, 1].map((player) => ({ name: MAIN_ACTION_SOUND, details: { player, animal }, seconds: index * 0.12 }))).flat();
    const { peakDecibels } = await measureSounds(page, presses, { withMusic: true, renderedSeconds: 3.5 });
    assert.ok(peakDecibels <= HIGHEST_PEAK_DECIBELS, `${animal}, both players every 0.12 s: the peak is ${peakDecibels} dBFS`);
    console.log(`ok   ${animal}, both players every 0.12 s for 3 s, with the music: peak ${peakDecibels.toFixed(1)} dBFS`);
  }

  const everything = names.flatMap((name) => animalsOf(name).flatMap((animal) => [0, 1].map((player) => ({ name, details: { player, animal } }))));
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

// 两个玩家用真实的按键各 pounce REAL_PRESSES 次；游戏里的声音在真实的 AudioContext 里播放
async function checkRealPresses(page, stepper) {
  const { step, stepUntil } = stepper;
  await startRound(page, stepper);
  const readPlans = () => page.evaluate(async () => {
    const { lastPouncePlan } = await import('/src/sounds.js');
    return [0, 1].map((player) => lastPouncePlan(player));
  });
  const plans = [[], []];
  for (let press = 0; press < REAL_PRESSES; press += 1) {
    // 有人被抓到时冷却的时间静止，所以这里多等几秒
    await stepUntil('every player can act', 6, () => window.describeRound().players.every(({ canAct }) => canAct));
    for (const keys of CHECKED_KEYS) await page.keyboard.press(keys.act);
    await step(2);
    for (const [player, plan] of (await readPlans()).entries()) plans[player].push(plan);
  }
  assert.deepEqual((await readRound(page)).players.map(({ actCount }) => actCount), [REAL_PRESSES, REAL_PRESSES]);
  for (const [player, list] of plans.entries()) {
    list.slice(1).forEach((plan, index) => {
      assert.notEqual(plan.variation, list[index].variation, `player ${player + 1}, presses ${index + 1} and ${index + 2}: the same variation`);
      assert.notDeepEqual(plan, list[index]);
    });
    console.log(`ok   player ${player + 1}, ${REAL_PRESSES} real presses: ${list.map(({ variation }) => variation).join(' ')}`);
  }

  // 每个声音在同一时刻对两个玩家播放两次，Tone.immediate() 作为开始时间。任何错误由 watch 报告
  const names = await page.evaluate(async () => Object.keys((await import('/src/sounds.js')).SOUNDS));
  const calls = names.flatMap((name) => animalsOf(name).flatMap((animal) => [0, 1].map((player) => ({ name, details: { player, animal } }))));
  await page.evaluate(async (list) => {
    const { playSound } = await import('/src/sounds.js');
    for (const { name, details } of [...list, ...list]) playSound(name, details);
  }, calls);
  await page.waitForTimeout(1500);
  console.log('ok   every sound plays twice at the same moment in the running AudioContext without an error');
}

// 声音设备的时钟不等 JavaScript，所以一次触发的途中时间会继续走。这里在一帧里触发很多次 pounce，每一次之间停顿一点，
// 每几次之后让页面停顿更久，音乐因此要补上停顿里的音。任何错误由 watch 报告
// 规则让每个玩家每 1.6 秒 pounce 一次。这里每一帧两次，机器很忙、声音结束得晚的时候，64 个声部也够用
const STRESS_FRAMES = 80;
const STRESS_POUNCES = 2;
const STRESS_REST_MILLISECONDS = 160;
const STRESS_STALL_MILLISECONDS = 1200;
async function checkCrowdedFrames(page) {
  await page.evaluate(
    async ({ frameCount, pounceCount, restMilliseconds, stallMilliseconds, kinds }) => {
      const { playSound } = await import('/src/sounds.js');
      const stall = (milliseconds) => {
        const end = performance.now() + milliseconds;
        while (performance.now() < end);
      };
      for (let frame = 0; frame < frameCount; frame += 1) {
        for (let press = 0; press < pounceCount; press += 1) {
          for (const player of [0, 1]) playSound('pounce', { player, animal: kinds[(frame + press) % kinds.length] });
          stall((frame + press) % 3);
        }
        if (frame % 8 === 7) stall(stallMilliseconds);
        await new Promise((resolve) => setTimeout(resolve, restMilliseconds));
      }
    },
    { frameCount: STRESS_FRAMES, pounceCount: STRESS_POUNCES, restMilliseconds: STRESS_REST_MILLISECONDS, stallMilliseconds: STRESS_STALL_MILLISECONDS, kinds: ANIMALS },
  );
  await page.waitForTimeout(500);
  console.log(`ok   ${STRESS_FRAMES} crowded frames with ${2 * STRESS_POUNCES} pounces each, and stalls of ${STRESS_STALL_MILLISECONDS / 1000} s with the music, without an error`);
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
    // FIELD_LAYERS 的每一种对象都在场地上的时候才按音量键，这样它们的次序都与音量的那一行比较过
    play: async () => {
      await startRound(page, stepper);
      const showsEach = (layers) => {
        const shown = window.listFigures().others.map((object) => object.texture.key);
        return layers.every((textures) => textures.some((texture) => shown.includes(texture)));
      };
      const layerNames = FIELD_LAYERS.map((textures) => textures.join(' or ')).join(', ');
      await stepUntil(`one of each kind (${layerNames}) is on the field`, TUNING.roundSeconds, showsEach, FIELD_LAYERS);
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
  const open = async (name) => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await watch(page, name);
    // PolySynth 放弃一个音的时候只发出 warning
    page.on('console', (message) => {
      if (message.text().includes('polyphony')) throw new Error(`${name}: ${message.text()}`);
    });
    return { page, stepper: await openStepped(page, `${server.resolvedUrls.local[0]}?lang=en&seed=1`) };
  };
  const real = await open('real presses');
  await checkRealPresses(real.page, real.stepper);
  await checkCrowdedFrames(real.page);
  await real.page.close();
  const levels = await open('sound');
  await checkVolumeKeys(levels.page, levels.stepper, () => checkLevels(levels.page));
  console.log('\nsound checks passed: no page errors, console errors or failed requests along the way');
} finally {
  await browser.close();
  await server.close();
}
