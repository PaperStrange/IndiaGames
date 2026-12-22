// 量出每个声音的大小与高低，并用真实的按键改变音量。声音由 sound-render.js 在页面里计算，Vite 的开发服务器提供它与 src/。
// 通过说明：爆开与一局结束比音乐大，爆开也比一局里其他的声音大，两个玩家的声音一个低、一个高而且一样大，
// 叫声随价格升高，全部声音同时响也不超过上限而且没有丢掉的音，
// 音量的按键在每个画面上起作用。它证明不了声音好听，也证明不了在吵闹的房间里听得见，这两件事需要人来听。
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { resources } from '../src/locales.js';
import { TUNING } from '../src/tuning.js';
import { FIRST_SOUND_DETAILS, LAST_SOUND_DETAILS, LOUD_SOUNDS, PLAYER_SOUNDS } from './game.mjs';
import { openStepped, watch } from './page.mjs';
import { CHECKED_KEYS, LONGEST_ROUND_SECONDS, startRound } from './play.mjs';

const LOUD_ABOVE_MUSIC_DECIBELS = 6;
const BURST_ABOVE_ROUND_DECIBELS = 4;
const LARGEST_PLAYER_DIFFERENCE_DECIBELS = 3;
// 1.5 是一个纯五度
const SMALLEST_PITCH_RATIO = 1.5;
const HIGHEST_PEAK_DECIBELS = -1;
const VOLUME_STEP_DECIBELS = 3;
const NOTICE_SECONDS = 1.5;
const FAST_PRESSES = 30;
// 每一种声音的 details：价格刚开始上涨时，与价格最高时。paid 是成交时付出的 coin
const { startPrice, highestLimit } = TUNING.potato;
const FIRST_DETAILS = { ...FIRST_SOUND_DETAILS, paid: startPrice };
const LAST_DETAILS = { ...LAST_SOUND_DETAILS, paid: highestLimit };
const SQUEAK_STEPS = [FIRST_SOUND_DETAILS.step, 10, 20, 30, LAST_SOUND_DETAILS.step];
// ITU-R BS.1770：一个声道里 0 dBFS、997 Hz 的正弦波是 −3.01 LKFS
const REFERENCE_LOUDNESS = -3.01;

const show = ({ loudness, hertz }) => `${loudness.toFixed(1)} LKFS, ${hertz.toFixed(0)} Hz`;

const measureReference = (page) => page.evaluate(async () => (await import('/tests/sound-render.js')).measureReference());

// PolySynth 的声部不够时，Tone.js 在 console 里报告这句话，那个音不会响。页面的声音与计算出来的声音都在这里检查
const DROPPED_NOTE_WARNING = 'Max polyphony exceeded';
let droppedNoteCount = 0;

function watchDroppedNotes(page) {
  page.on('console', (message) => {
    if (message.text().includes(DROPPED_NOTE_WARNING)) droppedNoteCount += 1;
  });
}

const assertEveryNoteSounds = (label) => assert.equal(droppedNoteCount, 0, `${label}: Tone.js dropped ${droppedNoteCount} notes ("${DROPPED_NOTE_WARNING}")`);

async function measureSounds(page, sounds, options, label = sounds.map(({ name }) => name).join(', ')) {
  const measured = await page.evaluate(
    async ([list, settings]) => (await import('/tests/sound-render.js')).measureSounds(list, settings),
    [sounds, options],
  );
  assertEveryNoteSounds(label);
  return measured;
}

async function checkLevels(page) {
  const reference = await measureReference(page);
  assert.ok(Math.abs(reference.loudness - REFERENCE_LOUDNESS) < 0.05, `the reference tone reads ${reference.loudness} LKFS`);

  const names = await page.evaluate(async () => (await import('/tests/sound-render.js')).soundNames);
  const music = await measureSounds(page, [], { withMusic: true, renderedSeconds: 5 });
  const measured = new Map();
  for (const name of names) {
    const players = [];
    for (const player of [0, 1]) players.push(await measureSounds(page, [{ name, details: { player, ...FIRST_DETAILS } }]));
    measured.set(name, players);
  }

  for (const [name, players] of measured) {
    const difference = Math.min(...players.map(({ loudness }) => loudness)) - music.loudness;
    const smallest = LOUD_SOUNDS.includes(name) ? LOUD_ABOVE_MUSIC_DECIBELS : 0;
    assert.ok(difference >= smallest, `"${name}" is ${difference.toFixed(1)} dB above the music, at least ${smallest} is wanted`);
  }
  const loudList = LOUD_SOUNDS.map((name) => `${name} ${show(measured.get(name)[0])}`).join('; ');
  console.log(`ok   ${names.length} sounds are at least as loud as the music (${show(music)}), and ${LOUD_SOUNDS.length} by ${LOUD_ABOVE_MUSIC_DECIBELS} dB or more: ${loudList}`);

  for (const name of PLAYER_SOUNDS) {
    const [first, second] = measured.get(name);
    const difference = Math.abs(first.loudness - second.loudness);
    assert.ok(difference <= LARGEST_PLAYER_DIFFERENCE_DECIBELS, `"${name}" of the two players differs by ${difference.toFixed(1)} dB`);
    assert.ok(second.hertz >= first.hertz * SMALLEST_PITCH_RATIO, `"${name}" of player 2 (${show(second)}) lies above that of player 1 (${show(first)})`);
    console.log(`ok   "${name}": player 1 ${show(first)}; player 2 ${show(second)}`);
  }

  // 爆开是一局里最响的声音。成交在价格最高时 coin 最多，所以也量那时的声音
  const quietestBurst = Math.min(...measured.get('burst').map(({ loudness }) => loudness));
  for (const name of ['squeak', 'sell', 'grab', 'refuse', 'appear']) {
    const expensive = [];
    for (const player of [0, 1]) expensive.push(await measureSounds(page, [{ name, details: { player, ...LAST_DETAILS } }]));
    const loudest = Math.max(...[...measured.get(name), ...expensive].map(({ loudness }) => loudness));
    const distance = quietestBurst - loudest;
    assert.ok(distance >= BURST_ABOVE_ROUND_DECIBELS, `the burst is ${distance.toFixed(1)} dB above "${name}", at least ${BURST_ABOVE_ROUND_DECIBELS} is wanted`);
    console.log(`ok   the burst is ${distance.toFixed(1)} dB above "${name}" at its loudest (at the highest price: ${expensive.map(show).join('; ')})`);
  }

  // 叫声的高低跟随价格：每个玩家的叫声一路升高，价格最高时比刚开始上涨时高得多
  for (const player of [0, 1]) {
    const squeaks = [];
    for (const step of SQUEAK_STEPS) squeaks.push(await measureSounds(page, [{ name: 'squeak', details: { player, step } }]));
    const steps = `the squeak of player ${player + 1} rises with the price, at the steps ${SQUEAK_STEPS.join(', ')}: ${squeaks.map(show).join('; ')}`;
    squeaks.slice(1).forEach(({ hertz }, index) => assert.ok(hertz > squeaks[index].hertz, steps));
    assert.ok(squeaks.at(-1).hertz >= squeaks[0].hertz * SMALLEST_PITCH_RATIO, steps);
    console.log(`ok   ${steps}`);
  }

  const everything = names.flatMap((name) => [0, 1].map((player) => ({ name, details: { player, ...LAST_DETAILS } })));
  const threeTimes = [0, 0.1, 0.2].flatMap((seconds) => everything.map((sound) => ({ ...sound, seconds })));
  for (const [label, sounds] of [
    ['every sound of both players at once', everything],
    ['every sound of both players three times within 0.2 seconds', threeTimes],
  ]) {
    const { peakDecibels } = await measureSounds(page, sounds, { withMusic: true, renderedSeconds: 2 }, label);
    assert.ok(peakDecibels <= HIGHEST_PEAK_DECIBELS, `${label}: the peak is ${peakDecibels} dBFS`);
    console.log(`ok   ${label}, with the music, at the highest volume: every note sounds, peak ${peakDecibels.toFixed(1)} dBFS`);
  }
}

// 音量的文字：此刻显示着的那一段，以及画面上与它重叠的其他文字
const readNotice = (page, sceneKey, words) =>
  page.evaluate(
    ([key, content]) => {
      const texts = window.game.scene.getScene(key).children.list.filter((object) => object.type === 'Text' && object.visible && object.text !== '');
      const notice = texts.find((text) => text.text === content);
      if (notice === undefined) return null;
      const { left, right, top, bottom } = notice.getBounds();
      const others = texts.filter((text) => text !== notice).map((text) => ({ words: text.text, bounds: text.getBounds() }));
      return {
        isInside: left >= 0 && top >= 0 && right <= window.game.scale.width && bottom <= window.game.scale.height,
        covers: others.filter(({ bounds }) => bounds.left < right && bounds.right > left && bounds.top < bottom && bounds.bottom > top).map((other) => other.words),
      };
    },
    [sceneKey, words],
  );

const volumeWords = (level) => resources.en.translation.volume.replace('{{level}}', level).replace('{{highest}}', 10);

// 一局里两个玩家用真实的按键不停地按，正在播放的声音里每一个音都响
async function pressBothKeysFast(page, step) {
  const codes = CHECKED_KEYS.map(({ act }) => act);
  for (let press = 0; press < FAST_PRESSES; press += 1) {
    for (const code of codes) await page.keyboard.press(code);
    await step(2);
  }
  assertEveryNoteSounds(`${FAST_PRESSES} fast presses of each player in a round`);
  console.log(`ok   ${FAST_PRESSES} fast presses of each player in a round: every note sounds`);
}

// 用真实的按键把音量升到最高，在每个画面上降低一级，并量出声音真的变小
async function checkVolumeKeys(page, stepper, checkAtHighest) {
  const { step, stepUntil, waitForScene } = stepper;
  const press = async (sceneKey, code, level) => {
    await page.keyboard.press(code);
    await step(2);
    const notice = await readNotice(page, sceneKey, volumeWords(level));
    assert.deepEqual(notice, { isInside: true, covers: [] }, `${sceneKey} screen: ${code} shows "${volumeWords(level)}" beside every other text`);
  };
  const loudnessNow = async () => (await measureSounds(page, [{ name: 'volume', details: {} }])).loudness;

  await page.keyboard.press('Control+Minus');
  await step(2);
  for (const shown of [7, 8]) assert.equal(await readNotice(page, 'title', volumeWords(shown)), null, 'Ctrl and Minus, the zoom of the browser, leave the volume alone');
  for (const level of [9, 10, 10]) await press('title', 'Equal', level);
  await checkAtHighest();
  const highest = await loudnessNow();

  const screens = {
    title: async () => {},
    play: async () => {
      await startRound(page, stepper);
      await stepUntil('a press can trade', 1, () => window.describeRound().canTrade);
      await pressBothKeysFast(page, step);
    },
    pause: async () => {
      await page.keyboard.press('KeyP');
      await waitForScene('pause');
    },
    over: async () => {
      await page.keyboard.press('KeyP');
      await waitForScene('play');
      await stepUntil('the result screen shows', LONGEST_ROUND_SECONDS, () => window.game.scene.isActive('over'));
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
  console.log(`ok   the keys Minus and Equal change the volume on the ${Object.keys(screens).join(', ')} screens, ${VOLUME_STEP_DECIBELS} dB for each level, and the level shows beside every other text`);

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

const server = await createServer({ server: { host: '127.0.0.1', port: 8210 }, logLevel: 'warn' });
await server.listen();
const browser = await chromium.launch();
try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await context.newPage();
  await watch(page, 'sound');
  watchDroppedNotes(page);
  const stepper = await openStepped(page, `${server.resolvedUrls.local[0]}?lang=en&seed=1`);
  await checkVolumeKeys(page, stepper, () => checkLevels(page));
  console.log('\nsound checks passed: no page errors, console errors or failed requests along the way');
} finally {
  await browser.close();
  await server.close();
}
