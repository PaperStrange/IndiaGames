// 从真实进行的一局里截图或录下短片，并从一张截图裁出封面。游戏由 Playwright 用真实的键盘事件操作。
// 截图来自 scripts/package-submission.sh 写出的 build zip：解压、由本地 server 提供、玩到结果画面。
// 这个 script 只写出图片和短片，它们好不好由 owner 判断。
//
//   node scripts/capture-play.mjs play <game-folder> <submission-folder> [--mode duo] [--locale en] [--every 3] [--player <module>]
//     写出 <submission-folder>/captures/：标题、每隔 every 秒一张、结果画面、cover.png 与 captures.json
//   node scripts/capture-play.mjs cover <game-folder> <capture.png> <cover.png> [--size 1260x1000]
//     从 owner 选出的一张截图裁出封面
//   node scripts/capture-play.mjs clip <game-folder> <build-folder> <clip.mp4> [--mode duo] [--locale en] [--from 3] [--seconds 10] [--player <module>]
//     从一局的第 from 秒开始，录下 seconds 秒没有声音的 MP4，并列出这段时间里画面上的每一条文字
//   node scripts/capture-play.mjs round <game-folder> <build-folder> <round.mp4> [--mode duo] [--locale en] [--player <module>]
//     录下标题、完整的一局与结果画面，带有声音。demo 出故障的时候，大屏幕上播放它
//   clip 与 round 的 build-folder 是 npm run build 写出的 dist/，或者 export-development.sh 写出的 development/<game-id>/<version>/；它们需要系统里的 ffmpeg，带有 libx264，round 还需要 ffprobe
//
// 游戏要保留 templates/game-starter 的 scene key（title、play、over）、src/modes.js 与 window.game。
// --player 指定一个 module，它的 default export 是 async takeTurn(page, mode)，在一局结束之前被反复调用；
// 没有指定时，每个玩家按住随机的方向，不时按下动作键。
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const REPOSITORY = fileURLToPath(new URL('..', import.meta.url));
// 1280×720 的画面以 1.5 倍截图，得到 1920×1080 的图片
const VIEWPORT = { width: 1280, height: 720 };
const PIXEL_RATIO = 1.5;
const TURN_MILLISECONDS = 350;
const ACTION_CHANCE = 0.3;
const LONGEST_ROUND_SECONDS = 600;
const TITLE_SETTLE_MILLISECONDS = 1000;
// templates/game-starter 的结果画面停留 2 秒（resultHoldSeconds）之后才出现开始下一局的提示，
// 提示每 1.4 秒明暗一次；3.4 秒时它重新达到最亮
const RESULT_SETTLE_MILLISECONDS = 3400;
// 录像比短片长一点，ffmpeg 再裁到准确的长度
const CLIP_MARGIN_SECONDS = 1;
const CLIP_FRAMES_PER_SECOND = 30;
// round 的录像里标题与结果画面停留的时间，观众在这段时间里读出游戏的名字
const RECORDED_TITLE_MILLISECONDS = 3000;
const RECORDED_RESULT_MILLISECONDS = 6000;
const LONGEST_RECORDER_START_MILLISECONDS = 15_000;
// round 的录像开头的 mark（见 makeMark）：开始之前的等待、黑色与白色各自持续的时间、在前多少秒里寻找它、从变成白色之后多久裁起
const MARK_LEAD_MILLISECONDS = 1000;
const MARK_MILLISECONDS = 300;
const MARK_SEARCH_SECONDS = 5;
const CUT_AFTER_MARK_SECONDS = 0.8;
// signalstats 的平均亮度从 16（黑色）到 235（白色）
const BLACK_BRIGHTNESS = 26;
const WHITE_BRIGHTNESS = 225;

const WASD_KEYS = { up: 'KeyW', left: 'KeyA', down: 'KeyS', right: 'KeyD', action: 'Space' };
const ARROW_KEYS = { up: 'ArrowUp', left: 'ArrowLeft', down: 'ArrowDown', right: 'ArrowRight' };
// 每个 mode 里每个玩家的键，与 templates/game-starter/README.md 的 Controls 表相同
const MODE_KEYS = {
  solo: [{ ...ARROW_KEYS, action: 'Space' }],
  duo: [WASD_KEYS, { ...ARROW_KEYS, action: 'Enter' }],
};

const sha256 = (path) => createHash('sha256').update(readFileSync(path)).digest('hex');
const pick = (choices) => choices[Math.floor(Math.random() * choices.length)];

// playwright 与 vite 来自游戏自己的 node_modules，版本与游戏的 package.json 相同
const importFromGame = (gameFolder, name) =>
  import(pathToFileURL(createRequire(join(gameFolder, 'package.json')).resolve(name)).href);

async function launchBrowser(gameFolder) {
  const playwright = await importFromGame(gameFolder, 'playwright');
  return playwright.default.chromium.launch();
}

async function takeRandomTurn(page, mode) {
  const players = MODE_KEYS[mode];
  const heldKeys = players.flatMap((keys) =>
    [pick([keys.left, keys.right, null]), pick([keys.up, keys.down, null])].filter((key) => key !== null),
  );
  for (const key of heldKeys) await page.keyboard.down(key);
  for (const keys of players) {
    if (Math.random() < ACTION_CHANCE) await page.keyboard.press(keys.action);
  }
  await page.waitForTimeout(TURN_MILLISECONDS);
  for (const key of heldKeys) await page.keyboard.up(key);
}

async function writeCover(browser, capturePath, coverPath, size) {
  const [width, height] = size.split('x').map(Number);
  if (!(Number.isInteger(width) && Number.isInteger(height) && width > 0 && height > 0)) {
    throw new Error(`--size is <width>x<height> in pixels, received ${size}`);
  }
  const page = await browser.newPage({ viewport: { width, height } });
  const source = `data:image/png;base64,${readFileSync(capturePath).toString('base64')}`;
  await page.setContent('<style>body{margin:0}img{display:block;width:100vw;height:100vh;object-fit:cover}</style><img>');
  await page.evaluate(async (url) => {
    const image = document.querySelector('img');
    image.src = url;
    await image.decode();
  }, source);
  await page.screenshot({ path: coverPath });
  await page.close();
}

function stopOnPageErrors(page) {
  page.on('pageerror', (error) => {
    throw error;
  });
  page.on('console', (message) => {
    if (message.type() === 'error') throw new Error(`console error: ${message.text()}`);
  });
}

function readSeconds(options, name) {
  const seconds = Number(options[name]);
  if (!(seconds > 0)) throw new Error(`--${name} is a number of seconds above 0, received ${options[name]}`);
  return seconds;
}

async function readPlayOptions(gameFolder, options) {
  const { OFFERED_MODES } = await import(pathToFileURL(join(gameFolder, 'src/modes.js')).href);
  const mode = options.mode ?? (OFFERED_MODES.includes('duo') ? 'duo' : OFFERED_MODES[0]);
  if (!OFFERED_MODES.includes(mode)) throw new Error(`the game offers ${OFFERED_MODES.join(', ')}, received ${mode}`);
  const takeTurn = options.player ? (await import(pathToFileURL(resolve(options.player)).href)).default : takeRandomTurn;
  return { offeredModes: OFFERED_MODES, mode, takeTurn };
}

async function serveBuild(gameFolder, buildFolder) {
  const { preview } = await importFromGame(gameFolder, 'vite');
  return preview({
    root: buildFolder,
    configFile: false,
    logLevel: 'error',
    build: { outDir: '.' },
    preview: { host: '127.0.0.1', port: 8230 },
  });
}

const waitForScene = (page, key) => page.waitForFunction((sceneKey) => window.game?.scene.isActive(sceneKey), key);
const isPlaying = (page) => page.evaluate(() => window.game.scene.isActive('play'));

async function openTitle(page, server, locale) {
  await page.goto(`${server.resolvedUrls.local[0]}?lang=${locale}`);
  await waitForScene(page, 'title');
  await page.waitForTimeout(TITLE_SETTLE_MILLISECONDS);
}

async function startRound(page, offeredModes, mode) {
  if (offeredModes.length > 1) await page.keyboard.press(`Digit${offeredModes.indexOf(mode) + 1}`);
  // 两个人玩的时候，标题画面等每个玩家都按下自己的键
  for (const { action } of MODE_KEYS[mode]) await page.keyboard.press(action);
  await waitForScene(page, 'play');
}

// 每画出一帧，就记下正在运行的 scene 里每一条可见的文字；Container 与 Layer 的子对象在它们的 list 里
const collectTextsOnEveryFrame = (page) =>
  page.evaluate(() => {
    const textsOf = (gameObject) => {
      if (!gameObject.visible || gameObject.alpha === 0) return [];
      if (Array.isArray(gameObject.list)) return gameObject.list.flatMap(textsOf);
      return typeof gameObject.text === 'string' && gameObject.text !== '' ? [gameObject.text] : [];
    };
    window.clipTexts = new Set();
    window.game.events.on('postrender', () => {
      for (const scene of window.game.scene.getScenes(true)) {
        for (const text of scene.children.list.flatMap(textsOf)) window.clipTexts.add(text);
      }
    });
  });
const readCollectedTexts = (page) => page.evaluate(() => [...window.clipTexts]);

async function recordClip(gameFolder, buildFolder, clipPath, options) {
  if (!clipPath.endsWith('.mp4')) throw new Error(`the clip is an .mp4 file, received ${clipPath}`);
  if (existsSync(clipPath)) throw new Error(`${clipPath} exists: choose a new name for the clip`);
  const fromSeconds = readSeconds(options, 'from');
  const clipSeconds = readSeconds(options, 'seconds');
  const { offeredModes, mode, takeTurn } = await readPlayOptions(gameFolder, options);

  mkdirSync(join(REPOSITORY, '.scratch'), { recursive: true });
  const workFolder = mkdtempSync(join(REPOSITORY, '.scratch', 'capture-clip-'));
  process.once('exit', () => rmSync(workFolder, { recursive: true }));
  const recordingPath = join(workFolder, 'recording.webm');

  const server = await serveBuild(gameFolder, buildFolder);
  const browser = await launchBrowser(gameFolder);
  const page = await browser.newPage({ viewport: VIEWPORT });
  stopOnPageErrors(page);
  await openTitle(page, server, options.locale);
  await startRound(page, offeredModes, mode);

  const roundStart = Date.now();
  const playUntil = async (endSeconds) => {
    while ((Date.now() - roundStart) / 1000 < endSeconds) {
      await takeTurn(page, mode);
      if (!(await isPlaying(page))) {
        throw new Error(`the round ended after ${((Date.now() - roundStart) / 1000).toFixed(1)} s, before the clip was complete: use a smaller --from or a --player that plays longer`);
      }
    }
  };
  await playUntil(fromSeconds);
  await collectTextsOnEveryFrame(page);
  await page.screencast.start({ path: recordingPath, size: VIEWPORT, quality: 100 });
  const recordingStartSeconds = (Date.now() - roundStart) / 1000;
  await playUntil(recordingStartSeconds + clipSeconds + CLIP_MARGIN_SECONDS);
  await page.screencast.stop();
  const visibleTexts = await readCollectedTexts(page);
  await browser.close();
  await server.close();

  // yuv420p 与 faststart 让手机上的播放器可以直接播放
  execFileSync('ffmpeg', [
    '-hide_banner', '-loglevel', 'error', '-n',
    '-i', recordingPath, '-t', String(clipSeconds), '-an',
    '-vf', `fps=${CLIP_FRAMES_PER_SECOND}`,
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
    clipPath,
  ]);
  console.log(`Clip: ${clipPath} (${clipSeconds} s without sound, mode ${mode}, from second ${recordingStartSeconds.toFixed(1)} of a round played by a script)`);
  console.log(`Texts on the screen during the clip: ${JSON.stringify(visibleTexts)}`);
}

// 在 page.goto 之前调用。游戏的 AudioNode 连接到扬声器的时候，同一个声音也送进 window.roundSound 的 stream。
// 录音使用自己的 AudioContext，因为录像从标题画面开始，那时游戏的 AudioContext 还没有运行。
// gameSound 的 gain 在 mark 结束之前是 0：标题画面可以有音乐，录音文件里的第一个声音仍然是 mark。
// gameSources 保存每一个 MediaStreamAudioSourceNode：录音的 AudioContext 开始运行之前，没有变量引用的 source 会被浏览器的
// garbage collection 清除，之后 gameSound 没有输入，MediaRecorder 等不到 start 事件，录音里也没有游戏的声音
const collectSound = (page) =>
  page.addInitScript(() => {
    const connect = AudioNode.prototype.connect;
    const context = new AudioContext();
    const output = context.createMediaStreamDestination();
    const gameSound = new GainNode(context, { gain: 0 });
    connect.call(gameSound, output);
    const gameSources = [];
    window.roundSound = { context, output, gameSound, gameSources, stream: output.stream };
    AudioNode.prototype.connect = function connectAndCollect(target, ...channels) {
      const connected = connect.call(this, target, ...channels);
      if (this.context instanceof AudioContext && target === this.context.destination) {
        const branch = this.context.createMediaStreamDestination();
        connect.call(this, branch);
        const source = context.createMediaStreamSource(branch.stream);
        connect.call(source, gameSound);
        gameSources.push(source);
      }
      return connected;
    };
  });

const startSoundRecording = (page) =>
  page.evaluate(async (longestMilliseconds) => {
    const { context, stream } = window.roundSound;
    await context.resume();
    const recorder = new MediaRecorder(stream, { mimeType: 'audio/webm;codecs=opus', audioBitsPerSecond: 192_000 });
    const parts = [];
    recorder.addEventListener('dataavailable', ({ data }) => parts.push(data));
    const started = new Promise((resolve, reject) => {
      recorder.addEventListener('start', resolve, { once: true });
      setTimeout(() => reject(new Error(`the sound recording did not start within ${longestMilliseconds / 1000} s`)), longestMilliseconds);
    });
    recorder.start();
    await started;
    window.roundRecording = { recorder, parts };
  }, LONGEST_RECORDER_START_MILLISECONDS);

// 画面与声音是两个文件。画面从黑色变成白色的同一刻开始一个音（mark），它在两个文件里标出同一个时间，写 MP4 时按照它让两者同步。
// 录像开始之前先用黑色盖住页面，直到 mark：这段时间里标题画面怎样变化，录像里都看不见。等两帧，黑色已经画出来
const coverPage = (page) =>
  page.evaluate(async () => {
    const picture = document.createElement('div');
    picture.style.cssText = 'position:fixed;inset:0;background:#000;z-index:2147483647';
    document.body.append(picture);
    window.markPicture = picture;
    await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);
  });

// 这个音只送进录音。mark 结束时去掉盖住页面的颜色，并且开始收录游戏的声音。返回变成白色的那一刻（Date.now()）
const makeMark = (page) =>
  page.evaluate(async (markMilliseconds) => {
    const { context, output, gameSound } = window.roundSound;
    const picture = window.markPicture;
    const tone = new OscillatorNode(context, { frequency: 1000 });
    tone.connect(output);
    await new Promise(requestAnimationFrame);
    picture.style.background = '#fff';
    tone.start();
    tone.stop(context.currentTime + markMilliseconds / 1000);
    const whiteStart = Date.now();
    await new Promise((resolve) => setTimeout(resolve, markMilliseconds));
    picture.remove();
    gameSound.gain.value = 1;
    return whiteStart;
  }, MARK_MILLISECONDS);

// 用 ffmpeg 的 filter 量一个文件，返回每一帧里 key 的数值：[{ seconds, value }]。source 是 lavfi 的写法，文件名相对于 folder
function readMeasures(folder, source, key) {
  const output = execFileSync(
    'ffprobe',
    ['-v', 'error', '-f', 'lavfi', '-i', source, '-show_entries', `frame=pts_time:frame_tags=${key}`, '-of', 'json'],
    { cwd: folder, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 },
  );
  return JSON.parse(output).frames
    .filter(({ tags }) => tags?.[key] !== undefined)
    .map((frame) => ({ seconds: Number(frame.pts_time), value: Number(frame.tags[key]) }));
}

// mark 在画面文件里变成白色、在录音文件里开始发声的秒数
function findMark(folder, pictureName, soundName) {
  const white = readMeasures(folder, `movie=${pictureName},trim=duration=${MARK_SEARCH_SECONDS},signalstats`, 'lavfi.signalstats.YAVG')
    .find(({ value }, index, pictures) => value >= WHITE_BRIGHTNESS && pictures[index - 1]?.value <= BLACK_BRIGHTNESS);
  const tone = readMeasures(folder, `amovie=${soundName},atrim=duration=${MARK_SEARCH_SECONDS},silencedetect=noise=-40dB:duration=0.1`, 'lavfi.silence_end')[0];
  if (white === undefined || tone === undefined) throw new Error('the recording holds no change from black to white or no tone at its start');
  return { pictureSeconds: white.seconds, soundSeconds: tone.value };
}

async function saveSoundRecording(page, path) {
  const downloading = page.waitForEvent('download');
  await page.evaluate(async () => {
    const { recorder, parts } = window.roundRecording;
    const stopped = new Promise((resolve) => recorder.addEventListener('stop', resolve, { once: true }));
    recorder.stop();
    await stopped;
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob(parts, { type: recorder.mimeType }));
    link.download = 'sound.webm';
    link.click();
  });
  const download = await downloading;
  await download.saveAs(path);
}

async function recordRound(gameFolder, buildFolder, roundPath, options) {
  if (!roundPath.endsWith('.mp4')) throw new Error(`the recording is an .mp4 file, received ${roundPath}`);
  if (existsSync(roundPath)) throw new Error(`${roundPath} exists: choose a new name for the recording`);
  const { offeredModes, mode, takeTurn } = await readPlayOptions(gameFolder, options);

  mkdirSync(join(REPOSITORY, '.scratch'), { recursive: true });
  const workFolder = mkdtempSync(join(REPOSITORY, '.scratch', 'capture-round-'));
  process.once('exit', () => rmSync(workFolder, { recursive: true }));
  const picturePath = join(workFolder, 'picture.webm');
  const soundPath = join(workFolder, 'sound.webm');

  const server = await serveBuild(gameFolder, buildFolder);
  const browser = await launchBrowser(gameFolder);
  const page = await browser.newPage({ viewport: VIEWPORT });
  stopOnPageErrors(page);
  await collectSound(page);
  await openTitle(page, server, options.locale);

  await coverPage(page);
  await startSoundRecording(page);
  await page.screencast.start({ path: picturePath, size: VIEWPORT, quality: 100 });
  await page.waitForTimeout(MARK_LEAD_MILLISECONDS);
  // MP4 从变成白色之后的 CUT_AFTER_MARK_SECONDS 开始，mark 自己不在里面
  const recordingStart = (await makeMark(page)) + CUT_AFTER_MARK_SECONDS * 1000;
  const secondsSinceStart = () => (Date.now() - recordingStart) / 1000;
  await page.waitForTimeout(RECORDED_TITLE_MILLISECONDS);
  const firstKeySeconds = secondsSinceStart();
  await startRound(page, offeredModes, mode);
  const roundStartSeconds = secondsSinceStart();
  while (await isPlaying(page)) {
    if (secondsSinceStart() - roundStartSeconds > LONGEST_ROUND_SECONDS) {
      throw new Error(`the round runs longer than ${LONGEST_ROUND_SECONDS} s`);
    }
    await takeTurn(page, mode);
  }
  await waitForScene(page, 'over');
  const resultSeconds = secondsSinceStart();
  await page.waitForTimeout(RECORDED_RESULT_MILLISECONDS);
  await page.screencast.stop();
  await saveSoundRecording(page, soundPath);
  await browser.close();
  await server.close();

  const mark = findMark(workFolder, 'picture.webm', 'sound.webm');
  execFileSync('ffmpeg', [
    '-hide_banner', '-loglevel', 'error', '-n',
    '-ss', String(mark.pictureSeconds + CUT_AFTER_MARK_SECONDS), '-i', picturePath,
    '-ss', String(mark.soundSeconds + CUT_AFTER_MARK_SECONDS), '-i', soundPath,
    '-map', '0:v', '-map', '1:a', '-shortest',
    '-vf', `fps=${CLIP_FRAMES_PER_SECOND}`,
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart',
    roundPath,
  ]);
  console.log(`Recording: ${roundPath} (mode ${mode}, with sound, one round played by a script)`);
  console.log(
    `Seconds in the recording: ${JSON.stringify({
      first_key: Number(firstKeySeconds.toFixed(2)),
      round_start: Number(roundStartSeconds.toFixed(2)),
      result: Number(resultSeconds.toFixed(2)),
    })}`,
  );
}

function readManifest(submissionFolder) {
  const names = readdirSync(submissionFolder).filter((name) => name.endsWith('.json'));
  if (names.length !== 1) throw new Error(`${submissionFolder} holds ${names.length} manifests, expected 1`);
  return JSON.parse(readFileSync(join(submissionFolder, names[0]), 'utf8'));
}

async function capturePlay(gameFolder, submissionFolder, options) {
  const manifest = readManifest(submissionFolder);
  const head = execFileSync('git', ['-C', gameFolder, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  if (head !== manifest.source_commit) {
    throw new Error(`the package was built from ${manifest.source_commit}, and ${gameFolder} is at ${head}`);
  }
  const everySeconds = readSeconds(options, 'every');
  const { offeredModes, mode, takeTurn } = await readPlayOptions(gameFolder, options);

  const capturesFolder = join(submissionFolder, 'captures');
  if (existsSync(capturesFolder)) throw new Error(`${capturesFolder} exists: move it away to capture another round`);

  const buildZip = join(submissionFolder, `${manifest.game}-${manifest.version}-build.zip`);
  // 图片先写在 work folder 里，一局完成之后才复制到 captures/，中途停止的运行不会留下不完整的 captures/
  mkdirSync(join(REPOSITORY, '.scratch'), { recursive: true });
  const workFolder = mkdtempSync(join(REPOSITORY, '.scratch', 'capture-play-'));
  const unzippedFolder = join(workFolder, 'build');
  const picturesFolder = join(workFolder, 'captures');
  mkdirSync(picturesFolder);
  execFileSync('unzip', ['-q', buildZip, '-d', unzippedFolder]);

  const server = await serveBuild(gameFolder, unzippedFolder);
  const browser = await launchBrowser(gameFolder);
  const context = await browser.newContext({ viewport: VIEWPORT, deviceScaleFactor: PIXEL_RATIO });
  const page = await context.newPage();
  stopOnPageErrors(page);

  const captures = [];
  const capture = async (moment, secondsIntoRound) => {
    const name = `${String(captures.length + 1).padStart(2, '0')}-${moment}.png`;
    const path = join(picturesFolder, name);
    await page.screenshot({ path });
    captures.push({ name, moment, seconds_into_round: secondsIntoRound, sha256: sha256(path) });
  };

  await openTitle(page, server, options.locale);
  await capture('title', null);
  await startRound(page, offeredModes, mode);

  const roundStart = Date.now();
  const secondsSinceStart = () => (Date.now() - roundStart) / 1000;
  let nextCaptureSeconds = everySeconds;
  while (await isPlaying(page)) {
    if (secondsSinceStart() > LONGEST_ROUND_SECONDS) throw new Error(`the round runs longer than ${LONGEST_ROUND_SECONDS} s`);
    if (secondsSinceStart() >= nextCaptureSeconds) {
      await capture('play', Number(secondsSinceStart().toFixed(1)));
      nextCaptureSeconds += everySeconds;
    }
    await takeTurn(page, mode);
  }
  const roundSeconds = Number(secondsSinceStart().toFixed(1));
  await waitForScene(page, 'over');
  await page.waitForTimeout(RESULT_SETTLE_MILLISECONDS);
  await capture('result', null);

  const playCaptures = captures.filter(({ moment }) => moment === 'play');
  if (playCaptures.length === 0) throw new Error(`the round ended after ${roundSeconds} s, before a capture: use a smaller --every`);
  const coverSource = playCaptures[Math.floor(playCaptures.length / 2)].name;
  await writeCover(browser, join(picturesFolder, coverSource), join(picturesFolder, 'cover.png'), options.size);

  const record = {
    game: manifest.game,
    version: manifest.version,
    source_commit: manifest.source_commit,
    build_zip_sha256: sha256(buildZip),
    evidence_class: 'automated demo QA: a script played this round',
    played_at: new Date(roundStart).toISOString(),
    mode,
    locale: options.locale,
    player: options.player ?? 'random directions and action keys',
    round_seconds: roundSeconds,
    pixels: { width: VIEWPORT.width * PIXEL_RATIO, height: VIEWPORT.height * PIXEL_RATIO },
    cover: { from: coverSource, size: options.size },
    captures,
  };
  writeFileSync(join(picturesFolder, 'captures.json'), `${JSON.stringify(record, null, 2)}\n`);
  cpSync(picturesFolder, capturesFolder, { recursive: true });

  await browser.close();
  await server.close();
  rmSync(workFolder, { recursive: true });
  console.log(`Captures: ${capturesFolder} (${captures.length} pictures of one round of ${roundSeconds} s, and cover.png from ${coverSource})`);
}

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    mode: { type: 'string' },
    locale: { type: 'string', default: 'en' },
    every: { type: 'string', default: '3' },
    from: { type: 'string', default: '3' },
    seconds: { type: 'string', default: '10' },
    player: { type: 'string' },
    size: { type: 'string', default: '1260x1000' },
  },
});
const [command, ...paths] = positionals;

if (command === 'play' && paths.length === 2) {
  await capturePlay(resolve(paths[0]), resolve(paths[1]), values);
} else if (command === 'cover' && paths.length === 3) {
  const coverPath = resolve(paths[2]);
  if (existsSync(coverPath)) throw new Error(`${coverPath} exists: choose a new name for the cover`);
  const browser = await launchBrowser(resolve(paths[0]));
  await writeCover(browser, resolve(paths[1]), coverPath, values.size);
  await browser.close();
  console.log(`Cover: ${coverPath}`);
} else if (command === 'clip' && paths.length === 3) {
  await recordClip(resolve(paths[0]), resolve(paths[1]), resolve(paths[2]), values);
} else if (command === 'round' && paths.length === 3) {
  await recordRound(resolve(paths[0]), resolve(paths[1]), resolve(paths[2]), values);
} else {
  throw new Error(
    'usage: capture-play.mjs play <game-folder> <submission-folder> | cover <game-folder> <capture.png> <cover.png> | clip <game-folder> <build-folder> <clip.mp4> | round <game-folder> <build-folder> <round.mp4>',
  );
}
