// 检查 scripts/capture-play.mjs：在一个真实的 submission package 上运行它，再读取写出的图片。
// 用法: node tests/capture-play-browser.mjs <game-folder> <submission-folder> [mode]
//   submission-folder 由 scripts/package-submission.sh 写出，里面还没有 captures/
//   mode 是 solo 或 duo；没有写时由 capture-play.mjs 选择
// 通过说明图片来自一局完整的游戏、互不相同、尺寸正确。图片好不好由 owner 判断。
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT = fileURLToPath(new URL('../scripts/capture-play.mjs', import.meta.url));
const [gameFolder, submissionFolder] = process.argv.slice(2, 4).map((path) => resolve(path));
const modeOption = process.argv[4] ? ['--mode', process.argv[4]] : [];
const capturesFolder = join(submissionFolder, 'captures');
const { chromium } = createRequire(join(gameFolder, 'package.json'))('playwright');

const passed = (label) => console.log(`ok   ${label}`);
const run = (...parameters) => spawnSync('node', [SCRIPT, ...parameters], { encoding: 'utf8' });

assert.equal(existsSync(capturesFolder), false, 'the check starts from a package without captures');

const unknownMode = run('play', gameFolder, submissionFolder, '--mode', 'crowd');
assert.notEqual(unknownMode.status, 0);
assert.match(unknownMode.stderr, /the game offers/);
assert.equal(existsSync(capturesFolder), false);
passed('a mode that the game does not offer stops the script before a picture is written');

const played = run('play', gameFolder, submissionFolder, ...modeOption);
assert.equal(played.status, 0, played.stderr);
const record = JSON.parse(readFileSync(join(capturesFolder, 'captures.json'), 'utf8'));
assert.deepEqual(
  readdirSync(capturesFolder).sort(),
  [...record.captures.map(({ name }) => name), 'captures.json', 'cover.png'].sort(),
);
assert.equal(record.captures.at(0).moment, 'title');
assert.equal(record.captures.at(-1).moment, 'result');
const playCaptures = record.captures.slice(1, -1);
assert.ok(playCaptures.length > 0 && playCaptures.every(({ moment }) => moment === 'play'));
passed(`one round of ${record.round_seconds} s in mode ${record.mode}: title, ${playCaptures.length} moments of play, result`);

for (const { name, sha256 } of record.captures) {
  assert.equal(createHash('sha256').update(readFileSync(join(capturesFolder, name))).digest('hex'), sha256, name);
}
assert.equal(new Set(record.captures.map(({ sha256 }) => sha256)).size, record.captures.length);
passed('each picture has the recorded sha256, and no two pictures are the same');

const browser = await chromium.launch();
const page = await browser.newPage();
// 图片由 browser 解码。colorCount 是缩小到 64×36 之后不同颜色的数量，只有一种颜色的画面说明游戏没有画出来
const readPicture = (path) =>
  page.evaluate(async (source) => {
    const image = new Image();
    image.src = source;
    await image.decode();
    const canvas = new OffscreenCanvas(64, 36);
    const drawing = canvas.getContext('2d');
    drawing.drawImage(image, 0, 0, canvas.width, canvas.height);
    const colors = new Set(new Uint32Array(drawing.getImageData(0, 0, canvas.width, canvas.height).data.buffer));
    return { width: image.naturalWidth, height: image.naturalHeight, colorCount: colors.size };
  }, `data:image/png;base64,${readFileSync(path).toString('base64')}`);

for (const { name } of record.captures) {
  const picture = await readPicture(join(capturesFolder, name));
  assert.deepEqual({ width: picture.width, height: picture.height }, record.pixels, name);
  assert.ok(picture.colorCount > 1, `${name} shows more than one colour`);
}
passed(`every picture is ${record.pixels.width} x ${record.pixels.height} and shows more than one colour`);

const cover = await readPicture(join(capturesFolder, 'cover.png'));
assert.equal(`${cover.width}x${cover.height}`, record.cover.size);
const chosenCover = join(capturesFolder, 'cover-chosen.png');
const chosen = run('cover', gameFolder, join(capturesFolder, playCaptures[0].name), chosenCover, '--size', '630x500');
assert.equal(chosen.status, 0, chosen.stderr);
const chosenPicture = await readPicture(chosenCover);
assert.equal(`${chosenPicture.width}x${chosenPicture.height}`, '630x500');
assert.ok(chosenPicture.colorCount > 1);
passed(`the cover is ${record.cover.size}, and a cover from another capture takes the size asked for`);

const secondCover = run('cover', gameFolder, join(capturesFolder, playCaptures[0].name), join(capturesFolder, 'cover.png'));
assert.notEqual(secondCover.status, 0);
assert.match(secondCover.stderr, /exists/);
passed('an existing cover stays as it is');
await browser.close();

const again = run('play', gameFolder, submissionFolder);
assert.notEqual(again.status, 0);
assert.match(again.stderr, /exists/);
passed('a second run stops and leaves the captures as they are');
