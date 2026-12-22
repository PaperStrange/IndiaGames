// 从真实进行的一局里截图，并从一张截图裁出封面。游戏由 Playwright 用真实的键盘事件操作。
// 截图来自 scripts/package-submission.sh 写出的 build zip：解压、由本地 server 提供、玩到结果画面。
// 这个 script 只写出图片，图片好不好由 owner 判断。
//
//   node scripts/capture-play.mjs play <game-folder> <submission-folder> [--mode duo] [--locale en] [--every 3] [--player <module>]
//     写出 <submission-folder>/captures/：标题、每隔 every 秒一张、结果画面、cover.png 与 captures.json
//   node scripts/capture-play.mjs cover <game-folder> <capture.png> <cover.png> [--size 1260x1000]
//     从 owner 选出的一张截图裁出封面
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
const RESULT_SETTLE_MILLISECONDS = 1000;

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
  const everySeconds = Number(options.every);
  if (!(everySeconds > 0)) throw new Error(`--every is a number of seconds above 0, received ${options.every}`);

  const { OFFERED_MODES } = await import(pathToFileURL(join(gameFolder, 'src/modes.js')).href);
  const mode = options.mode ?? (OFFERED_MODES.includes('duo') ? 'duo' : OFFERED_MODES[0]);
  if (!OFFERED_MODES.includes(mode)) throw new Error(`the game offers ${OFFERED_MODES.join(', ')}, received ${mode}`);
  const takeTurn = options.player ? (await import(pathToFileURL(resolve(options.player)).href)).default : takeRandomTurn;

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

  const { preview } = await importFromGame(gameFolder, 'vite');
  const server = await preview({
    root: unzippedFolder,
    configFile: false,
    logLevel: 'error',
    build: { outDir: '.' },
    preview: { host: '127.0.0.1', port: 8230 },
  });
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
  const waitForScene = (key) => page.waitForFunction((sceneKey) => window.game?.scene.isActive(sceneKey), key);

  await page.goto(`${server.resolvedUrls.local[0]}?lang=${options.locale}`);
  await waitForScene('title');
  await page.waitForTimeout(RESULT_SETTLE_MILLISECONDS);
  await capture('title', null);

  if (OFFERED_MODES.length > 1) await page.keyboard.press(`Digit${OFFERED_MODES.indexOf(mode) + 1}`);
  await page.keyboard.press('Space');
  await waitForScene('play');

  const roundStart = Date.now();
  const secondsSinceStart = () => (Date.now() - roundStart) / 1000;
  let nextCaptureSeconds = everySeconds;
  while (await page.evaluate(() => window.game.scene.isActive('play'))) {
    if (secondsSinceStart() > LONGEST_ROUND_SECONDS) throw new Error(`the round runs longer than ${LONGEST_ROUND_SECONDS} s`);
    if (secondsSinceStart() >= nextCaptureSeconds) {
      await capture('play', Number(secondsSinceStart().toFixed(1)));
      nextCaptureSeconds += everySeconds;
    }
    await takeTurn(page, mode);
  }
  const roundSeconds = Number(secondsSinceStart().toFixed(1));
  await waitForScene('over');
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
} else {
  throw new Error('usage: capture-play.mjs play <game-folder> <submission-folder> | cover <game-folder> <capture.png> <cover.png>');
}
