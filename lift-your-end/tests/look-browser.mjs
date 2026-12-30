// 量出每个 look 能不能看清（先运行 npm run build）：在每个画面与每种语言里读出文字与图标的对比度；
// 用第一种语言读出两个人的每一种姿势在车道上、安全岛上、两种信号的地面上与每一种车前面的对比度，
// 玻璃的每一种状态、场地上其余的图形与标记的对比度，再比较两个人在每一种姿势里的外形。
// 通过说明：读到的每一项都在 look-measures.mjs 的 FLOORS 以内。
// 它证明不了一个 look 好看，也代替不了人在投影前面看。
// 用法：node tests/look-browser.mjs [--short] [look 的 id ...]，没有写 id 时检查游戏使用的 look。
// --short 只检查第一种语言，用在修改一个 look 的途中；修改完成之后运行一次完整的检查。
// 每个 look 的全部问题一起打印出来，有问题的时候以错误结束。
import assert from 'node:assert/strict';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';
import { LOCALES } from '../src/locales.js';
import { FIGURE_POSES } from '../src/look.js';
import { GAME_LOOK_ID, LOOKS } from '../src/looks/index.js';
import { SITTING_ROUNDS } from '../src/sitting.js';
import { ROUNDS } from '../src/tuning.js';
import { listFigurePoints } from './figure-points.mjs';
import { PLAYER_TEXTURE_NAMES, SIGN_TEXTURES } from './game.mjs';
import { FLOORS, LARGEST_REACH, maskOf, measureFigure, measureMark, measureText, outlineOverlap } from './look-measures.mjs';
import { openStepped, watch } from './page.mjs';
import { assertBuildIsCurrent, builtFileUrl, createTours, startRound, waitForClock } from './play.mjs';

assertBuildIsCurrent('dist');

// 比这个更透明的文字是游戏有意变暗的内容，不要求看得清
const SMALLEST_ALPHA = 0.5;
// 停在画面上的图标。wait-dot-lit 只在有动态效果的时候出现，这里的页面要求减少动态效果
const MEASURED_SIGNS = SIGN_TEXTURES.filter((texture) => texture !== 'wait-dot-lit');
// 'mark' 是文字旁边的小人，它与图标一起量
// pull 是被同伴拖着的人，tow 是往前拖的人
// 名称以 Tired 结尾的是力气快要用完的人
const STREET_POSES = [...FIGURE_POSES.filter((pose) => pose !== 'mark'), 'pull', 'tow', 'standTired', 'liftStandTired', 'liftWalkOneTired', 'liftWalkTwoTired'];
const OFFERED_VEHICLES = [...new Set(SITTING_ROUNDS.flatMap((roundName) => ROUNDS[roundName].laneKinds))];
// 一局里至少要量到的图形。没有车要来的箭头（'arrow'）有意变暗，不在里面
const EXPECTED_THINGS = [...OFFERED_VEHICLES.map((kind) => `vehicle-${kind}`), 'vehicle-car-back','arrow-lit', 'crack', 'shop', 'van', 'way-arrow', 'lane-sign-truck', 'lane-sign-car', 'lane-barrier', 'lane-fence', 'lane-edge-tight', 'glass-too-wide', 'glass-fits', 'pull-arrow-one', 'pull-arrow-two', 'warning', 'signal-shape'];
const SIGNAL_KINDS = ['smash', 'delivered'];

const startedAt = performance.now();
const { values: options, positionals } = parseArgs({ options: { short: { type: 'boolean', default: false } }, allowPositionals: true });
const lookIds = positionals.length > 0 ? positionals : [GAME_LOOK_ID];
const checkedLocales = options.short ? LOCALES.slice(0, 1) : LOCALES;

// 页面里读取像素的函数，canvas 的一个像素是一个 world 像素。一个 box 是 { x, y, width, height }：
//   hide(objects), show(objects)   camera 不画这些对象，再画出它们。游戏自己改变 visible，它不改变 camera 的这个设置
//   readBoxes(boxes)               画出此刻的画面，不让游戏的时间前进，返回每个 box 向四周扩大 LARGEST_REACH 之后在画面里的部分：
//                                  { width, height, data, box }，box 是原来的 box 在这一部分里的位置
//   readWith(hidden, shown, under, boxes)  藏起 hidden，然后画两次：下面只有 under 的画面，与再加上 shown 的画面。
//                                  返回每个 box 的 { shown, ground }，之后恢复原样
//   listField()                    场地上的全部对象，背景（车道、岸与它们的颜色）除外
const installPixelReader = (page) =>
  page.addInitScript((reach) => {
    window.hide = (objects) => {
      for (const object of objects) object.scene.cameras.main.ignore(object);
    };
    window.show = (objects) => {
      for (const object of objects) object.cameraFilter &= ~object.scene.cameras.main.id;
    };
    const draw = () => {
      const { game } = window;
      game.renderer.preRender();
      game.scene.render(game.renderer);
      game.renderer.postRender();
    };
    window.readBoxes = (boxes) => {
      const { canvas, renderer } = window.game;
      draw();
      return boxes.map((box) => {
        const left = Math.max(0, Math.floor(box.x - reach));
        const top = Math.max(0, Math.floor(box.y - reach));
        const width = Math.min(canvas.width, Math.ceil(box.x + box.width + reach)) - left;
        const height = Math.min(canvas.height, Math.ceil(box.y + box.height + reach)) - top;
        const rowLength = width * 4;
        // WebGL 从最下面的一行开始数
        const upward = new Uint8Array(rowLength * height);
        renderer.gl.readPixels(left, canvas.height - top - height, width, height, renderer.gl.RGBA, renderer.gl.UNSIGNED_BYTE, upward);
        const data = new Uint8Array(rowLength * height);
        for (let row = 0; row < height; row += 1) data.set(upward.subarray(row * rowLength, (row + 1) * rowLength), (height - 1 - row) * rowLength);
        return { width, height, data, box: { ...box, x: box.x - left, y: box.y - top } };
      });
    };
    window.readWith = (hidden, shown, under, boxes) => {
      const wasHidden = hidden.filter((object) => (object.cameraFilter & object.scene.cameras.main.id) !== 0);
      window.hide(hidden);
      window.show(under);
      const grounds = window.readBoxes(boxes);
      window.show(shown);
      const pictures = window.readBoxes(boxes);
      window.show(hidden);
      window.hide(wasHidden);
      return boxes.map((box, index) => ({ shown: pictures[index], ground: grounds[index] }));
    };
    window.boxOf = (object) => {
      const { left, top, width, height } = object.getBounds();
      return { x: left, y: top, width, height };
    };
    window.listField = () => window.game.scene.getScene('play').children.list.filter(({ depth, type }) => depth !== 0 || type === 'Text');
  }, LARGEST_REACH);

// 一个 scene 的文字，known 里已经有的除外。每一项是 { words, shown, recoloured }：文字四周的两个画面，平常的，与只有这段文字换成另一种颜色的。
// 人、车与玻璃从停着的文字下面经过，所以量停着的文字的那一刻把它们藏起来；街上发生的事的文字在它们的上面，量它的那一刻它们留在下面
const readTexts = (page, sceneKey, known) =>
  page.evaluate(
    ([key, smallestAlpha, knownWords]) => {
      const scene = window.game.scene.getScene(key);
      const street = key === 'play' ? window.listStreet() : null;
      const passing = street === null ? [] : street.passing;
      const moving = street === null ? [] : [...street.players, ...street.marks.map(({ object }) => object), street.pane, street.arms, ...street.things];
      const texts = scene.children.list.filter(
        (object) => object.type === 'Text' && object.visible && object.alpha >= smallestAlpha && object.text.trim() !== '' && !knownWords.includes(object.text),
      );
      // 与 ink 相差最多的颜色：每个通道取离它最远的一端
      const farthest = (ink) => `#${[1, 3, 5].map((at) => (Number.parseInt(ink.slice(at, at + 2), 16) < 128 ? 'ff' : '00')).join('')}`;
      const read = (text) => {
        const hidden = passing.includes(text) ? [] : [...moving, ...passing];
        window.hide(hidden);
        const ink = text.style.color;
        const [shown] = window.readBoxes([window.boxOf(text)]);
        text.setColor(farthest(ink));
        const [recoloured] = window.readBoxes([window.boxOf(text)]);
        text.setColor(ink);
        window.show(hidden);
        return { words: text.text, shown, recoloured };
      };
      return texts.map(read);
    },
    [sceneKey, SMALLEST_ALPHA, known],
  );

// 一个 scene 里停着的图标，known 里已经量过的 texture 除外，每一项是 { texture, shown, ground }。
// 暂停画面的图标正好在 play scene 的图标上面，所以量的时候把全部 scene 的图标都藏起来，场地上的对象也藏起来
const readSigns = (page, sceneKey, textures) =>
  page.evaluate(
    ([key, signTextures]) => {
      const { scene: scenes } = window.game;
      const isRoundPresent = scenes.isActive('play') || scenes.isPaused('play');
      const street = isRoundPresent ? window.listStreet() : null;
      const moving = street === null ? [] : [...street.players, ...street.marks.map(({ object }) => object), street.pane, street.arms, ...street.things, ...street.passing];
      const signs = scenes.scenes.flatMap((scene) => scene.children.list).filter(({ type, texture, visible }) => type === 'Image' && visible && signTextures.includes(texture.key));
      return signs
        .filter((object) => object.scene.scene.key === key)
        .map((object) => ({ texture: object.texture.key, ...window.readWith([...signs, ...moving], [object], [], [window.boxOf(object)])[0] }));
    },
    [sceneKey, textures],
  );

// 场地上此刻的图形，known 里已经量过的除外，每一项是 { name, texture, shown, ground, isMark }。name 是 texture 加上此刻的信号。
// 头顶的警告在玻璃与人的上面，量它的那一刻它们留在它的下面。只有一部分在画面里的车不量
const readThings = (page, known) =>
  page.evaluate((knownNames) => {
    const { canvas } = window.game;
    const { things, marks, passing, players, pane, signalShapes } = window.listStreet();
    const { street, state } = window.game.scene.getScene('play');
    const { signal, signalX } = street;
    const isInside = ({ x, y, width, height }) => x >= 0 && y >= 0 && x + width <= canvas.width && y + height <= canvas.height;
    const entries = [
      ...things.map((object) => ({ object, under: [], isMark: false })),
      ...marks.map(({ object, player }) => ({ object, under: [players[player], pane], isMark: true })),
      ...passing.filter(({ type }) => type === 'Image').map((object) => ({ object, under: [pane], isMark: true })),
    ];
    const seen = new Set(knownNames);
    // 地面上的信号图形在离这件事远的那一边岸上。它与地面在同一层，所以量它的那一刻它也藏起来一次
    const { bankWidth } = state.tuning.street;
    const farBank = { x: signalX < canvas.width / 2 ? canvas.width - bankWidth : 0, y: 300, width: bankWidth, height: 280 };
    const shapes = signalShapes.map((shape) => ({
      name: `signal-shape at the signal ${signal}`,
      texture: 'signal-shape',
      isMark: false,
      ...window.readWith([...window.listField(), shape], [shape], [], [farBank])[0],
    }));
    const figures = entries.flatMap(({ object, under, isMark }) => {
      const name = `${object.texture.key}${signal === null ? '' : ` at the signal ${signal}`}`;
      if (seen.has(name) || !isInside(window.boxOf(object))) return [];
      seen.add(name);
      return [{ name, texture: object.texture.key, isMark, ...window.readWith(window.listField(), [object], under, [window.boxOf(object)])[0] }];
    });
    return [...figures, ...shapes];
  }, known);

// 让 street 画出一局的一个状态，它与正在进行的一局只有这里写出的不同。heights 是两端的高度，places 是两个人脚下的位置。
// poseNames[player] 是人的姿势，手臂与玻璃由 street 按这个状态画出
const installStates = (page) =>
  page.addInitScript(() => {
    window.drawState = ({ places, heights, poseNames, cause = null, signal = null }) => {
      const play = window.game.scene.getScene('play');
      const { tuning } = play.state;
      const isStraining = poseNames.some((name) => name === 'pull' || name === 'tow');
      const inputs = poseNames.map((name, player) => ({ x: isStraining ? (player === 0 ? -1 : 1) * (name === 'tow' || poseNames.every((other) => other === 'pull') ? 1 : 0) : 0, y: 0, lift: false }));
      const workers = play.state.workers.map((worker, player) => ({ ...worker, ...places[player], height: heights[player], armSecondsLeft: tuning.lift.armSeconds, tiredSecondsLeft: 0 }));
      const round = {
        ...play.state,
        workers,
        phase: cause === null ? 'carry' : 'smashed',
        lastSmash: cause === null ? null : { cause, player: cause === 'tall' ? null : 0, ends: places },
      };
      play.street.update(round, 0, inputs);
      play.street.updateGround({ signal, signalX: places[0].x });
      poseNames.forEach((name, player) => play.street.figures[player].setTexture(`${window.PLAYER_TEXTURE_NAMES[player]}-${name}`));
    };
  });

const SMASH_CAUSES = { smashWorker: 'worker', smashLow: 'low', smashTall: 'tall', smashSlide: 'slide' };
const LANE_CENTER = 380;
const ISLAND_CENTER = 510;
const FEET_Y = 470;
const GROUNDS = [
  { ground: 'lane', x: LANE_CENTER, signal: null },
  { ground: 'island', x: ISLAND_CENTER, signal: null },
  { ground: 'island at a smash', x: ISLAND_CENTER, signal: 'smash' },
  { ground: 'island at a delivery', x: ISLAND_CENTER, signal: 'delivered' },
  ...OFFERED_VEHICLES.map((vehicle) => ({ ground: `a ${vehicle}`, x: LANE_CENTER, signal: null, vehicle })),
];

// 玩家 player 的一个姿势在一种底色上，图形与手臂合在一起。返回 { shown, ground }
const readPose = (page, player, pose, { x, signal, vehicle }) =>
  page.evaluate(
    ([index, name, centre, feetY, signalKind, vehicleKind, cause]) => {
      const play = window.game.scene.getScene('play');
      const paneLength = play.state.tuning.pane.length;
      const height = name.startsWith('lift') ? 1 : 0;
      const places = index === 0 ? [{ x: centre, y: feetY }, { x: centre + paneLength, y: feetY }] : [{ x: centre - paneLength, y: feetY }, { x: centre, y: feetY }];
      const poseNames = [0, 1].map((other) => (other === index ? name : name === 'tow' ? 'pull' : name === 'pull' ? 'tow' : name));
      window.drawState({ places, heights: [height, height], poseNames, cause, signal: signalKind });
      const { figures, armsGraphics } = play.street;
      const car = vehicleKind === null ? [] : [play.add.image(centre, feetY - 90, `vehicle-${vehicleKind}`).setDepth(4)];
      // 手举到最高的时候在图形的外框上面；两个人相距一块玻璃，另一个人的手臂不在这个 box 里
      const [read] = window.readWith(window.listField(), [figures[index], armsGraphics], car, [{ x: centre - 110, y: feetY - 235, width: 220, height: 243 }]);
      for (const image of car) image.destroy();
      return read;
    },
    [player, pose, x, FEET_Y, signal, vehicle ?? null, SMASH_CAUSES[pose] ?? null],
  );

// 'mark' 的 texture 里的几个像素，places 从图形的左上角量起。每一项是 [red, green, blue, alpha]
const readMarkPixels = (page, player, places) =>
  page.evaluate(
    ([name, wanted]) =>
      wanted.map(({ x, y }) => {
        const { red, green, blue, alpha } = window.game.textures.getPixel(x, y, name);
        return [red, green, blue, alpha];
      }),
    [`${PLAYER_TEXTURE_NAMES[player]}-mark`, places],
  );

// 头顶、脸与两只手的像素是不是姿势的数据算出的颜色。readPixels 得到从脚底的中心量起的位置，返回那里的像素，每一项是 [red, green, blue, alpha]。
// 返回颜色不同的位置，每一项是一句话
const LARGEST_COLOR_STEP = 8;
async function compareFigurePoints(inks, player, pose, readPixels) {
  const { points } = listFigurePoints(player, pose);
  const pixels = await readPixels(points);
  return points.flatMap(({ name, ink }, index) => {
    const wanted = [1, 3, 5].map((at) => Number.parseInt(inks[ink].slice(at, at + 2), 16));
    const isSame = pixels[index][3] === 255 && wanted.every((value, channel) => Math.abs(value - pixels[index][channel]) <= LARGEST_COLOR_STEP);
    return isSame ? [] : [`player ${player + 1}, ${pose}, ${name}: ${pixels[index].join(' ')} in place of ${ink}`];
  });
}

// 玻璃的一种状态：两个人站在相邻两条车道的中间，玻璃横过整个安全岛。返回 { 底色: { shown, ground } }
const PANE_STATES = { low: { heights: [0, 0] }, crooked: { heights: [1, 0] }, high: { heights: [1, 1] }, broken: { heights: [0, 0], cause: 'low' } };
const readPane = (page, { heights, cause = null }, signal, vehicles) =>
  page.evaluate(
    ([paneHeights, smashCause, signalKind, vehicleKinds, laneX, feetY]) => {
      const play = window.game.scene.getScene('play');
      const { length } = play.state.tuning.pane;
      window.drawState({ places: [{ x: laneX, y: feetY }, { x: laneX + length, y: feetY }], heights: paneHeights, poseNames: ['stand', 'stand'], cause: smashCause, signal: signalKind });
      const { paneGraphics } = play.street;
      const tall = { y: feetY - 235, height: 260 };
      const laneBox = { x: laneX + 6, width: 52, ...tall };
      const [lane, island] = window.readWith(window.listField(), [paneGraphics], [], [laneBox, { x: laneX + 72, width: 116, ...tall }]);
      const read = { lane, island };
      for (const kind of vehicleKinds) {
        // 几辆车首尾相接，所以玻璃的每一个高度下面都有车
        const { length: carLength } = play.state.tuning.vehicles[kind];
        const cars = [0, 1, 2].map((order) => play.add.image(laneX, feetY + 60 - order * carLength, `vehicle-${kind}`).setDepth(4));
        [read[`a ${kind}`]] = window.readWith(window.listField(), [paneGraphics], cars, [{ x: laneX + 6, width: 32, ...tall }]);
        for (const car of cars) car.destroy();
      }
      return read;
    },
    [heights, cause, signal, vehicles, LANE_CENTER, FEET_Y],
  );

// 倾斜的图形要完整地画出来，look 的文字可以倾斜。在标题画面上放许多倾斜的白色方块，每个方块有自己的 texture，
// 返回方块的数量，以及方块里面有多少个像素没有画成白色
const readTiltedSquares = (page) =>
  page.evaluate(() => {
    const scene = window.game.scene.getScene('title');
    const size = 64;
    const squares = Array.from({ length: 32 }, (unused, index) => {
      const texture = scene.textures.createCanvas(`tilted-${index}`, size, size);
      texture.getContext().fillStyle = '#ffffff';
      texture.getContext().fillRect(0, 0, size, size);
      texture.refresh();
      return scene.add.image(100 + (index % 8) * 150, 120 + Math.floor(index / 8) * 150, texture.key).setAngle(3 + index * 5).setDepth(100);
    });
    // 只看方块里面的圆，方块的边缘有过渡色
    const radius = size / 2 - 4;
    const missing = window.readBoxes(squares.map(({ x, y }) => ({ x, y, width: 0, height: 0 }))).map(() => 0);
    const pictures = window.readBoxes(squares.map(({ x, y }) => ({ x: x - radius, y: y - radius, width: radius * 2, height: radius * 2 })));
    pictures.forEach(({ width, data, box }, index) => {
      for (let pixel = 0; pixel < data.length / 4; pixel += 1) {
        const isInside = Math.hypot((pixel % width) - box.x - radius, Math.floor(pixel / width) - box.y - radius) < radius;
        if (isInside && data[pixel * 4] < 255) missing[index] += 1;
      }
    });
    return { squareCount: squares.length, missingPixelCount: missing.reduce((sum, count) => sum + count, 0) };
  });

// 一个 look 量到的全部数值：
//   texts     每一项是 { place, words, contrast }
//   players   players[index] 是一个 Map，从 '姿势 on 底色' 到对比度
//   panes     从 '状态 on 底色' 到对比度
//   things    场地上其余的图形，signs 停在画面上的图标，都从名称到量到的最低对比度
//   overlaps  两个人在每一种姿势里的外形有多像，每一项是 { pose, overlap }
//   wrongPoints  头顶、脸与手的颜色与姿势的数据不同的地方，每一项是一句话
async function measureLook(browser, look) {
  const texts = [];
  const things = new Map();
  const signs = new Map();
  const keepLowest = (contrasts, name, contrast) => contrasts.set(name, Math.min(contrasts.get(name) ?? Infinity, contrast));

  const open = async (lang, seed) => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    await watch(page, `${look} ${lang}`);
    await installPixelReader(page);
    await installStates(page);
    await page.addInitScript((names) => (window.PLAYER_TEXTURE_NAMES = names), PLAYER_TEXTURE_NAMES);
    // 读取像素的函数自己画出画面，所以前进的时候画面只画第一步
    const stepper = await openStepped(page, builtFileUrl('dist', { look, lang, seed }), Infinity);
    return { context, page, stepper };
  };

  const measureTour = async (lang, { seed, run }) => {
    const { context, page, stepper } = await open(lang, seed);
    const knownDuringRound = new Set();
    const measureTexts = async (sceneKey, place, known) => {
      const found = await readTexts(page, sceneKey, known);
      for (const { words, shown, recoloured } of found) {
        texts.push({ place, words: words.replaceAll('\n', ' / '), contrast: measureText(shown, recoloured, shown.box) });
      }
      return found;
    };
    // 一个画面的全部文字与图标。音量的那一行也在里面：按下音量键之后它显示片刻。静音控件的两个状态都量
    const visit = async (sceneKey, screen) => {
      await page.keyboard.press('Equal');
      await stepper.step();
      const found = await measureTexts(sceneKey, `${screen}, ${lang}`, []);
      assert.ok(found.length > 0, `${screen}: the screen has texts`);
      for (let press = 0; press < 2; press += 1) {
        await page.keyboard.press('KeyM');
        await stepper.step();
        const wanted = MEASURED_SIGNS.filter((texture) => sceneKey !== 'play' || press === 0 || texture.startsWith('sound-'));
        for (const { texture, shown, ground } of await readSigns(page, sceneKey, wanted)) keepLowest(signs, texture, measureFigure(shown, ground, shown.box));
      }
    };
    // 每件事发生的那一步量一次；打碎与送到的时候地面换了颜色，全部文字都重新量
    const visitRound = ({ events }) => ({
      visit: async () => {},
      stops: [...new Set(events.map(({ step }) => step))],
      atStop: async (stop) => {
        const isSignal = events.some(({ step, type }) => step === stop && (type === 'smash' || type === 'delivered'));
        if (isSignal) knownDuringRound.clear();
        for (const { words } of await measureTexts('play', `during a round, ${lang}`, [...knownDuringRound])) knownDuringRound.add(words);
        if (lang !== checkedLocales[0]) return;
        for (const { name, shown, ground, isMark } of await readThings(page, [...things.keys()].filter((name) => !name.startsWith('warning')))) {
          keepLowest(things, name, (isMark ? measureMark : measureFigure)(shown, ground, shown.box));
        }
      },
    });
    await run(page, stepper, visit, visitRound);
    await context.close();
  };

  // 两个人与玻璃的每一种状态
  const measureStates = async () => {
    const players = PLAYER_TEXTURE_NAMES.map(() => new Map());
    const panes = new Map();
    const overlaps = [];
    const wrongPoints = [];
    const { inks, figure } = LOOKS.find(({ id }) => id === look);
    const { context, page, stepper } = await open(checkedLocales[0], 1);
    await startRound(page, stepper);
    await waitForClock(stepper);
    for (const pose of STREET_POSES) {
      const outlines = [];
      for (const player of players.keys()) {
        for (const place of GROUNDS) {
          const { shown, ground } = await readPose(page, player, pose, place);
          const measure = place.vehicle === undefined ? measureFigure : measureMark;
          players[player].set(`${pose} on ${place.ground}`, measure(shown, ground, shown.box));
          if (place.ground !== 'island') continue;
          outlines.push(maskOf(shown, ground));
          // 玩家 2 面向左边。蓝色的地面与两个人的颜色都不同，少画的部分因此看得出来
          const side = player === 0 ? 1 : -1;
          const readPixels = async (points) =>
            points.map(({ x, y }) => {
              const [column, row] = [Math.floor(shown.box.x + 110 + side * x), Math.floor(shown.box.y + 235 + y)];
              return [0, 1, 2, 3].map((channel) => shown.data[(row * shown.width + column) * 4 + channel]);
            });
          wrongPoints.push(...(await compareFigurePoints(inks, player, pose, readPixels)));
        }
      }
      // 玩家 2 面向左边，翻转之后两个人面向同一边
      overlaps.push({ pose, overlap: outlineOverlap(outlines[0], mirror(outlines[1])) });
    }
    for (const player of players.keys()) {
      const readPixels = (points) => readMarkPixels(page, player, points.map(({ x, y }) => ({ x: Math.floor(figure.centre.x + x), y: Math.floor(figure.centre.y + y) })));
      wrongPoints.push(...(await compareFigurePoints(inks, player, 'mark', readPixels)));
    }
    for (const [state, settings] of Object.entries(PANE_STATES)) {
      for (const signal of [null, ...(state === 'broken' ? ['smash'] : ['delivered'])]) {
        const read = await readPane(page, settings, signal, signal === null ? OFFERED_VEHICLES : []);
        for (const [ground, { shown, ground: hidden }] of Object.entries(read)) {
          panes.set(`${state} on ${ground}${signal === null ? '' : ` at the signal ${signal}`}`, measureMark(shown, hidden, shown.box));
        }
      }
    }
    await context.close();
    return { players, panes, overlaps, wrongPoints };
  };

  const [states] = await Promise.all([measureStates(), ...checkedLocales.flatMap((lang) => createTours().map((tour) => measureTour(lang, tour)))]);
  return { texts, things, signs, ...states };
}

const mirror = ({ width, height, mask }) => ({ width, height, mask: mask.map((value, index) => mask[index - 2 * (index % width) + width - 1]) });

// 打印一个 look 量到的数值，返回它的全部问题
function report(look, { texts, players, panes, things, signs, overlaps, wrongPoints }) {
  const problems = [];
  const print = (isWithin, line) => {
    if (!isWithin) problems.push(line);
    console.log(`${isWithin ? 'ok  ' : 'FAIL'} ${line}`);
  };

  const unread = texts.filter(({ contrast }) => contrast === null);
  for (const { place, words } of unread) print(false, `look ${look}: "${words}" does not show (${place})`);
  const read = texts.filter(({ contrast }) => contrast !== null).toSorted((first, second) => first.contrast - second.contrast);
  assert.ok(read.length > 0, `look ${look}: texts are read`);
  const low = read.filter(({ contrast }) => contrast < FLOORS.textContrast);
  const seen = new Set();
  for (const { place, words, contrast } of low) {
    if (seen.has(words)) continue;
    seen.add(words);
    print(false, `look ${look}: "${words}" has ${contrast.toFixed(2)} to 1 against its ground, below ${FLOORS.textContrast} (${place})`);
  }
  if (low.length === 0) {
    const [{ place, words, contrast }] = read;
    print(true, `look ${look}: ${read.length} texts read, the lowest contrast is ${contrast.toFixed(2)} to 1 ("${words}", ${place})`);
  }

  const printContrasts = (name, contrasts) => {
    const sorted = [...contrasts].toSorted((first, second) => first[1] - second[1]);
    const lowOnes = sorted.filter(([, contrast]) => contrast < FLOORS.figureContrast);
    const values = (lowOnes.length > 0 ? lowOnes : sorted.slice(0, 1)).map(([key, contrast]) => `${key} ${contrast.toFixed(2)}`).join(', ');
    print(lowOnes.length === 0, `look ${look}: ${name}, ${contrasts.size} measured, ${lowOnes.length === 0 ? 'the lowest' : 'too low'}: ${values} (floor ${FLOORS.figureContrast} to 1)`);
  };
  for (const [index, contrasts] of players.entries()) printContrasts(`player ${index + 1} in every pose`, contrasts);
  const poseCount = STREET_POSES.length + 1;
  print(wrongPoints.length === 0, `look ${look}: the head, the face and both hands of the two players in ${poseCount} poses${wrongPoints.length === 0 ? ' have the colours of the pose data' : `: ${wrongPoints.join('; ')}`}`);
  printContrasts('the pane in every state', panes);
  const measuredThings = new Set([...things.keys()].map((name) => name.split(' at the signal ')[0]));
  assert.deepEqual(EXPECTED_THINGS.filter((texture) => !measuredThings.has(texture)), [], `look ${look}: every figure of the street is measured`);
  for (const kind of SIGNAL_KINDS) assert.ok(things.has(`signal-shape at the signal ${kind}`), `look ${look}: the shape on the far bank at the signal ${kind} is measured`);
  printContrasts('the other figures of the street', new Map([...things].filter(([name]) => name.split(' ')[0] !== 'arrow')));
  assert.deepEqual([...signs.keys()].sort(), MEASURED_SIGNS.toSorted(), `look ${look}: every sign is measured`);
  printContrasts('the signs', signs);
  const similar = overlaps.filter(({ overlap }) => overlap > FLOORS.outlineOverlap);
  const values = (similar.length > 0 ? similar : overlaps).map(({ pose, overlap }) => `${pose} ${overlap.toFixed(2)}`).join(', ');
  print(similar.length === 0, `look ${look}: overlap of the outlines of the two players${similar.length > 0 ? ', too similar' : ''}: ${values} (limit ${FLOORS.outlineOverlap})`);
  return problems;
}

async function checkTiltedImages(browser) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await watch(page, 'tilted images');
  await installPixelReader(page);
  await openStepped(page, builtFileUrl('dist', { lang: 'en' }));
  const { squareCount, missingPixelCount } = await readTiltedSquares(page);
  assert.equal(missingPixelCount, 0, `${squareCount} tilted squares show whole: ${missingPixelCount} of their pixels are missing`);
  console.log(`ok   ${squareCount} tilted squares with a texture each show whole`);
  await page.close();
}

const browser = await chromium.launch();
try {
  await checkTiltedImages(browser);
  const problems = [];
  for (const look of lookIds) problems.push(...report(look, await measureLook(browser, look)));
  assert.equal(problems.length, 0, `${problems.length} measures of the looks lie outside their limits:\n${problems.join('\n')}`);
  const seconds = ((performance.now() - startedAt) / 1000).toFixed(1);
  console.log(`\nlook checks passed for ${lookIds.join(', ')} (${checkedLocales.join(', ')}) in ${seconds} seconds`);
} finally {
  await browser.close();
}
