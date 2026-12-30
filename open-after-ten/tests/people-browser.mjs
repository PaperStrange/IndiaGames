// 检查 LOOK.md 里人的规则（P1 到 P9）：先运行 npm run build。八个人分成几组站在柜台前面，检查自己调用 setRest、setAct 与 setSunk，
// 时间每次前进 1/60 秒，从对象的位置与像素里量出每一条规则。play scene 停着，所以规则里的时钟不影响结果。
// 每一条规则打印一行，写着量到的数与它的界限。通过说明：这些规则成立。人是不是有生气，由人的眼睛决定。
// 用法：node tests/people-browser.mjs [P1 P2 ...]，没有写名称时检查 PARTS_CHECKED 里的全部。
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { houseLights } from '../src/looks/house-lights.js';
import { LOOKS } from '../src/looks/index.js';
import { ACTS, bodyRects, BREATHS, headRects, LIGHTS, PEOPLE, sunkIn } from '../src/people.js';
import { createNeighbour, createRoundState } from '../src/rules.js';
import { TUNING } from '../src/tuning.js';
import { createLedger, rulesOfNight } from '../src/week.js';
import { areaOf, both, boundsOf, countColorsOfShare, lightnessOf, listColors, maskOfBoxes, maskOfColors, ringAround, without } from './light-measures.mjs';
import { openScreen } from './look-measures.mjs';
import { openStepped, watch } from './page.mjs';
import { assertBuildIsCurrent, builtFileUrl, CHECKED_MODE } from './play.mjs';

assertBuildIsCurrent('dist');
const startedAt = performance.now();

const { inks, steps } = houseLights;
const { width, height } = TUNING.view;
const { seatX } = TUNING.layout;
const COUNTER_Y = 476;
const BACKDROP = '#00ff00';
const STEPS_PER_SECOND = 60;
const LIT_STEPS = { coral: [steps.personCoral1, steps.personCoral2, steps.personCoral3], mint: [steps.personMint1, steps.personMint2, steps.personMint3] };
const WAY_OF_LIGHT = { coral: 'wild', mint: 'sealed' };
// 刀与箱子占的位置：刀在它前面的人的座位上，箱子只在第一个座位的左边
const KNIFE = { x: -44, y: 380, width: 88, height: 112 };
const ROOF_BOX = { x: 0, y: 342, width: 257, height: COUNTER_Y - 342 };

// 每一组三个人，最后一组两个人
const GROUPS = [PEOPLE.slice(0, 3), PEOPLE.slice(3, 6), PEOPLE.slice(6)];

// people 站在座位上，每个人的光都是满的
function screenOf(people, way) {
  const ledger = createLedger(TUNING, () => 0.999);
  const rules = rulesOfNight(TUNING, ledger.week);
  const seats = seatX.map((x, seat) => (people[seat] === undefined ? null : createNeighbour({ person: people[seat], part: ['hand', 'leg', 'eye'][seat], way }, rules)));
  const round = { ...createRoundState(rules, 48), seats, place: 1, nextArrivalSeconds: TUNING.roundSeconds, visitsLeft: [] };
  return {
    sceneKey: 'play',
    ledger,
    learned: ['cut', 'turn', 'sealed', 'ready'],
    data: { mode: CHECKED_MODE, inputs: ['keys'] },
    opensShop: false,
    stage: { round, happenings: seats.flatMap((neighbour, seat) => (neighbour === null ? [] : [{ id: 'arrive', seat, neighbour }])) },
  };
}

// 在页面里：
// figuresOf()        按座位排列的人
// piecesOf(figure)   这个人的 { body, head, hand, habit }，habit 可能没有
// readPieces(list)   只画这些对象，画在 BACKDROP 上面，返回像素
const installPeopleReader = (page) =>
  page.addInitScript((backdrop) => {
    window.figuresOf = () => window.game.scene.getScene('play').neighbourFigures.filter((figure) => figure !== null);
    window.piecesOf = (figure) => {
      const pieceOf = (kind) => figure.list.find((object) => /^(person|near)-/.test(object.texture.key) && String(object.frame.name).startsWith(`${kind}-`));
      return { body: pieceOf('body'), head: pieceOf('head'), hand: pieceOf('hand'), habit: pieceOf('habit') };
    };
    window.readPieces = (objects) => {
      const { game } = window;
      const play = game.scene.getScene('play');
      const { id } = play.cameras.main;
      const kept = new Set(objects.flatMap((object) => [object, object.parentContainer]));
      const hidden = play.children.list.flatMap((object) => [object, ...(object.list ?? [])]).filter((object) => !kept.has(object));
      for (const object of hidden) object.cameraFilter |= id;
      const { width: canvasWidth, height: canvasHeight } = game.canvas;
      const ground = play.add.rectangle(canvasWidth / 2, canvasHeight / 2, canvasWidth, canvasHeight, Number.parseInt(backdrop.slice(1), 16)).setDepth(-1000);
      game.step(game.loop.time, 0);
      const { gl } = game.renderer;
      const upward = new Uint8Array(canvasWidth * canvasHeight * 4);
      gl.readPixels(0, 0, canvasWidth, canvasHeight, gl.RGBA, gl.UNSIGNED_BYTE, upward);
      ground.destroy();
      for (const object of hidden) object.cameraFilter &= ~id;
      // WebGL 从最下面的一行开始数
      const data = new Uint8Array(upward.length);
      const rowLength = canvasWidth * 4;
      for (let row = 0; row < canvasHeight; row += 1) data.set(upward.subarray(row * rowLength, (row + 1) * rowLength), (canvasHeight - 1 - row) * rowLength);
      return { width: canvasWidth, height: canvasHeight, data };
    };
  }, BACKDROP);

const maskOfBox = (picture, box) => maskOfBoxes(picture, [box]);
const shapeOf = (picture) => maskOfColors(picture, [BACKDROP]).map((value) => 1 - value);
const boxesOf = (rects, seat, pieces) =>
  rects.filter(({ piece }) => pieces.includes(piece)).map(({ x, y, ...size }) => ({ x: seatX[seat] + x, y: COUNTER_Y + y, width: size.width, height: size.height }));
const percent = (share) => `${(100 * share).toFixed(0)}%`;
const REST = { seconds: 0, gaze: 'down', isStill: true };

// 画出座位 seat 的人的几块。rest 是 setRest 的参数，act 是 [名称, share]，moves 是每一块额外移动的像素
const readPerson = (page, seat, kinds, { rest = REST, act = ['none', 0], moves = {} } = {}) =>
  page.evaluate(
    ([at, names, now, [name, share], shifts]) => {
      const figure = window.figuresOf()[at];
      figure.setRest(now);
      figure.setAct(name, share);
      const pieces = window.piecesOf(figure);
      for (const [kind, shift] of Object.entries(shifts)) pieces[kind].y += shift;
      const picture = window.readPieces(names.map((kind) => pieces[kind]));
      figure.setAct('none', 0);
      return picture;
    },
    [seat, kinds, rest, act, moves],
  );

// 一张 texture 里的每一种不透明的颜色与它的像素数，以及全部像素连成的一段文字
const readTexture = (page, key) =>
  page.evaluate((textureKey) => {
    const texture = window.game.textures.get(textureKey);
    const { data } = texture.getContext().getImageData(0, 0, texture.width, texture.height);
    const counts = {};
    for (let at = 0; at < data.length; at += 4) {
      if (data[at + 3] !== 255) continue;
      const color = `#${[0, 1, 2].map((channel) => data[at + channel].toString(16).padStart(2, '0')).join('')}`;
      counts[color] = (counts[color] ?? 0) + 1;
    }
    return { counts, pixels: `${texture.width} ${data.join(' ')}` };
  }, key);

const CHECKS = {
  // 启动时绘制的 texture，在每个 look 里
  async looks({ check, page }) {
    for (const look of LOOKS) {
      await openStepped(page, builtFileUrl('dist', { look: look.id, lang: 'en', seed: 1 }), Infinity);
      const colors = Object.values({ ...look.inks, ...look.steps });
      const readings = [];
      for (const light of LIGHTS) for (const person of PEOPLE) readings.push(await readTexture(page, `person-${person}-waiting-${light}`));
      const strange = new Set(readings.flatMap(({ counts }) => Object.keys(counts)).filter((color) => !colors.includes(color)));
      const pictureCount = new Set(readings.map(({ pixels }) => pixels)).size;
      check(`${look.id}: every picture has colors of the look and an edge`, strange.size === 0 && readings.every(({ counts }) => counts[look.inks.navy] > 0), [['other colors', strange.size]], String, '0');
      check(`${look.id}: pictures of ${PEOPLE.length} people in ${LIGHTS.length} lights that differ`, pictureCount === readings.length, [['pictures', pictureCount]], String, String(readings.length));
      const textureCount = await page.evaluate(() => window.game.textures.getTextureKeys().filter((key) => /^(person|near)-/.test(key)).length);
      check(`${look.id}: textures of people`, textureCount <= 320, [['textures', textureCount]], String, '320 or less');
    }
  },

  async P1({ check, visitGroups }) {
    const gaps = {};
    await visitGroups('coral', async (page, people) => {
      for (const [seat, person] of people.entries()) {
        const picture = await readPerson(page, seat, ['body', 'head'], { moves: { head: -12 } });
        const face = boxesOf(headRects(person, 'down'), seat, ['face']);
        const [left, right] = [Math.min(...face.map(({ x }) => x)), Math.max(...face.map((box) => box.x + box.width))];
        // 脖子在脸的中间，头的下边缘现在在 y 368，肩膀在 y 392 以下
        const neck = { x: (left + right) / 2 - 16, y: 340, width: 32, height: 60 };
        gaps[person] = areaOf(both(maskOfBox(picture, neck), maskOfColors(picture, [BACKDROP])));
      }
    });
    check('the wall that shows between body and a head raised by 12', Object.values(gaps).every((area) => area === 0), Object.entries(gaps), (area) => `${area} px`, '0 px');
  },

  async P2({ check, visitGroups }) {
    const limits = {
      rest: { box: { x: -132, y: 448, width: 56, height: 28 }, act: ['none', 0] },
      raised: { box: { x: -132, y: 356, width: 48, height: 56 }, act: ['raise', 0] },
    };
    const readings = [];
    await visitGroups('coral', async (page, people) => {
      for (const [seat, person] of people.entries()) {
        for (const [pose, { box, act }] of Object.entries(limits)) {
          const picture = await readPerson(page, seat, ['hand'], { act });
          const shape = shapeOf(picture);
          const area = areaOf(shape);
          const colors = listColors(picture, shape);
          const tones = colors.filter(({ color }) => color !== inks.navy).map((entry) => entry.count / area);
          const blocked = [...seatX.map((x) => ({ ...KNIFE, x: x + KNIFE.x })), ROOF_BOX, ...seatX.flatMap((x, other) => (other === seat ? [] : [{ x: x - 140, y: 232, width: 304, height: 244 }]))];
          readings.push({
            person,
            pose,
            area,
            tones,
            stray: areaOf(without(shape, maskOfBox(picture, { ...box, x: seatX[seat] + box.x }))),
            touched: areaOf(both(shape, maskOfBoxes(picture, blocked))),
          });
        }
      }
    });
    for (const pose of Object.keys(limits)) {
      const own = readings.filter((reading) => reading.pose === pose);
      const values = (key) => own.map((reading) => [reading.person, reading[key]]);
      check(`the ${pose} hand in view`, own.every(({ area }) => area >= 800), values('area'), (area) => `${area} px`, '800 px or more');
      check(`the second and third tone of the ${pose} hand`, own.every(({ tones }) => tones.length >= 3 && tones[1] >= 0.1 && tones[2] >= 0.1), values('tones'), (tones) => tones.slice(1, 3).map(percent).join('/'), '10% or more each');
      check(`the ${pose} hand outside its place`, own.every(({ stray }) => stray === 0), values('stray'), (area) => `${area} px`, '0 px');
      check(`the ${pose} hand on the knife, the roof box or another seat`, own.every(({ touched }) => touched === 0), values('touched'), (area) => `${area} px`, '0 px');
    }
  },

  async P3({ check, visitGroups }) {
    const readings = [];
    const patterns = new Map();
    for (const light of ['coral', 'mint']) {
      await visitGroups(light, async (page, people) => {
        for (const [seat, person] of people.entries()) {
          const picture = await readPerson(page, seat, ['body']);
          const chinY = Math.max(...boxesOf(headRects(person, 'down'), seat, ['face']).map((box) => box.y + box.height));
          const belowChin = maskOfBox(picture, { x: 0, y: chinY, width, height: COUNTER_Y - chinY });
          // 描边之外的衣服，与衣服上的花纹
          const rects = bodyRects(person, light);
          const cloth = both(belowChin, without(shapeOf(picture), maskOfColors(picture, [inks.navy])));
          const pattern = both(cloth, both(maskOfBoxes(picture, boxesOf(rects, seat, ['pattern'])), maskOfColors(picture, [steps.personDeep, LIT_STEPS[light][2]])));
          // 紧靠着花纹的衣服
          const plain = both(without(cloth, pattern), ringAround(pattern, picture));
          const lit = maskOfColors(picture, LIT_STEPS[light]);
          const mostIn = (mask) => lightnessOf(listColors(picture, mask)[0].color);
          readings.push({
            name: `${person} ${light}`,
            share: areaOf(pattern) / areaOf(cloth),
            differences: [mostIn(both(pattern, lit)) - mostIn(both(plain, lit)), mostIn(without(plain, lit)) - mostIn(without(pattern, lit))],
            colorCount: countColorsOfShare(listColors(picture, cloth), 0.9),
          });
          // 每个人的花纹移到同一个座位上比较
          if (light === 'coral') patterns.set(person, new Set([...pattern.keys()].filter((at) => pattern[at]).map((at) => at - seatX[seat])));
        }
      });
    }
    const values = (key) => readings.map((reading) => [reading.name, reading[key]]);
    check('the pattern on a body below the chin', readings.every(({ share }) => share >= 0.2 && share <= 0.4), values('share'), percent, '20% to 40%');
    check('the pattern on its ground, lit side and shade side', readings.every(({ differences }) => Math.min(...differences) >= 8), values('differences'), (pair) => pair.map((value) => value.toFixed(1)).join('/'), '8 steps of lightness or more');
    check('the colours that cover 90% of a body', readings.every(({ colorCount }) => colorCount >= 5 && colorCount <= 8), values('colorCount'), String, '5 to 8');
    const pairs = PEOPLE.flatMap((one, at) =>
      PEOPLE.slice(at + 1).map((other) => [`${one} and ${other}`, patterns.get(one).intersection(patterns.get(other)).size / patterns.get(one).union(patterns.get(other)).size]),
    ).toSorted((one, other) => other[1] - one[1]);
    check('the patterns of the most alike of 28 pairs', pairs.length === 28 && pairs[0][1] <= 0.5, pairs.slice(0, 1), (value) => value.toFixed(2), 'an overlap of 0.5 or less');
  },

  async P5({ check, visitGroups }) {
    const SECONDS = 20;
    const paths = new Map();
    const eyes = [];
    const stills = [];
    const gazeSteps = [];
    await visitGroups('coral', async (page, people) => {
      const read = await page.evaluate(
        ([stepCount, stepsPerSecond]) =>
          window.figuresOf().map((figure) => {
            const { body, head } = window.piecesOf(figure);
            const place = () => ({ headY: head.y, bodyY: body.y, foot: body.y + body._crop.height, face: head.frame.name });
            const path = Array.from({ length: stepCount }, (unused, step) => {
              figure.setRest({ seconds: step / stepsPerSecond, gaze: 'left', isStill: false });
              return place();
            });
            const isMoving = Array.from({ length: stepCount }, (unused, step) => {
              figure.setRest({ seconds: step / stepsPerSecond, gaze: 'left', isStill: true });
              return JSON.stringify(place());
            });
            figure.setRest({ seconds: 0, gaze: 'left', isStill: true });
            const before = head.frame.name;
            figure.setRest({ seconds: 1 / stepsPerSecond, gaze: 'right', isStill: true });
            return { path, stillCount: new Set(isMoving).size, isGazeChanged: before !== head.frame.name };
          }),
        [SECONDS * STEPS_PER_SECOND, STEPS_PER_SECOND],
      );
      for (const [seat, person] of people.entries()) {
        paths.set(person, read[seat].path);
        stills.push([person, read[seat].stillCount]);
        gazeSteps.push([person, read[seat].isGazeChanged]);
        // 一只眼睛的外形在三种视线里相同，里面的 navy 是 pupil
        const seen = {};
        for (const gaze of ['left', 'right', 'down']) {
          const picture = await readPerson(page, seat, ['head'], { rest: { seconds: 0, gaze, isStill: true } });
          const whites = maskOfBoxes(picture, ['left', 'right', 'down'].flatMap((face) => boxesOf(headRects(person, face), seat, ['eyes'])));
          const middle = (boxesOf(headRects(person, gaze), seat, ['face'])[0].x + boundsOf(whites, picture).x) / 2;
          assert.ok(Number.isFinite(middle));
          const { x, width: eyesWidth } = boundsOf(whites, picture);
          const half = maskOfBox(picture, { x, y: 0, width: eyesWidth / 2, height });
          const pupil = [half, half.map((value) => 1 - value)].map((side) => {
            const mask = both(both(whites, side), maskOfColors(picture, [inks.navy]));
            const places = [...mask.keys()].filter((at) => mask[at]);
            const mean = (list) => list.reduce((sum, value) => sum + value, 0) / list.length;
            return { x: mean(places.map((at) => at % width)), y: mean(places.map((at) => Math.floor(at / width))) };
          });
          seen[gaze] = pupil;
        }
        const move = Math.min(
          ...[0, 1].flatMap((eye) => [
            seen.down[eye].x - seen.left[eye].x,
            seen.right[eye].x - seen.down[eye].x,
            seen.down[eye].y - Math.max(seen.left[eye].y, seen.right[eye].y),
          ]),
        );
        eyes.push([person, move]);
      }
    });
    // 头一步里从最低的位置升到最高的位置的时刻，与全部改变的时刻
    const describe = (person) => {
      const path = paths.get(person);
      const lowest = Math.max(...path.map(({ headY }) => headY));
      const changes = path.flatMap(({ headY }, step) => (step > 0 && headY !== path[step - 1].headY ? [{ seconds: step / STEPS_PER_SECOND, isRise: headY < lowest }] : []));
      const rises = changes.filter(({ isRise }) => isRise).map(({ seconds }) => seconds);
      const period = (rises.at(-1) - rises[0]) / (rises.length - 1);
      const { period: expected, start } = BREATHS[person];
      const startError = Math.abs(((((rises[0] - start) % expected) + 1.5 * expected) % expected) - expected / 2);
      const isClosed = path.map(({ face }) => face.includes('blink'));
      const blinks = isClosed.flatMap((closed, step) => (closed && step > 0 && !isClosed[step - 1] ? [step] : []));
      const lengths = blinks.map((step) => isClosed.slice(step).findIndex((closed) => !closed)).filter((length) => length > 0);
      return {
        changes: changes.map(({ seconds }) => seconds),
        period,
        periodError: Math.abs(period - expected),
        startError,
        rise: lowest - Math.min(...path.map(({ headY }) => headY)),
        footMove: new Set(path.map(({ foot }) => foot)).size,
        bodyMove: Math.max(...path.map(({ bodyY }) => bodyY)) - Math.min(...path.map(({ bodyY }) => bodyY)),
        blinkMilliseconds: lengths.map((length) => (1000 * length) / STEPS_PER_SECOND),
        blinkPeriod: blinks.length > 1 ? (blinks.at(-1) - blinks[0]) / (blinks.length - 1) / STEPS_PER_SECOND / expected : Number.NaN,
      };
    };
    const breaths = PEOPLE.map((person) => [person, describe(person)]);
    const all = (test) => breaths.every(([, breath]) => test(breath));
    const values = (key) => breaths.map(([person, breath]) => [person, breath[key]]);
    check('the period of a breath', all(({ periodError }) => periodError <= 0.05), values('period'), (value) => `${value.toFixed(2)} s`, `${PEOPLE.map((person) => BREATHS[person].period).join(', ')} s, within 0.05 s`);
    check('the start of a breath', all(({ startError }) => startError <= 0.05), values('startError'), (value) => `${value.toFixed(3)} s off`, 'within 0.05 s');
    check('the head rises and the body grows with a breath', all(({ rise, bodyMove }) => rise === 4 && bodyMove === 4), breaths.map(([person, { rise, bodyMove }]) => [person, `${rise}/${bodyMove}`]), String, '4 px each');
    check('the foot of a breathing body', all(({ footMove }) => footMove === 1), values('footMove'), (value) => `${value} place`, 'one place');
    const near = breaths.flatMap(([person, { changes }]) => changes.map((seconds) => breaths.some(([other, breath]) => other !== person && breath.changes.some((moment) => Math.abs(moment - seconds) <= 0.05))));
    const together = near.filter(Boolean).length / near.length;
    const threes = GROUPS.map((group) => {
      const own = breaths.filter(([person]) => group.includes(person));
      const flags = own.flatMap(([person, { changes }]) => changes.map((seconds) => own.some(([other, breath]) => other !== person && breath.changes.some((moment) => Math.abs(moment - seconds) <= 0.05))));
      return [group.join(' + '), flags.filter(Boolean).length / flags.length];
    });
    check(`steps of three people within 50 ms of each other, ${percent(together)} among all eight`, threes.every(([, share]) => share <= 0.35), threes, percent, '35% or less');
    check('the length of a blink', all(({ blinkMilliseconds }) => blinkMilliseconds.length > 0 && blinkMilliseconds.every((value) => Math.abs(value - 120) <= 17)), values('blinkMilliseconds'), (list) => `${Math.round(Math.max(...list))} ms`, '120 ms, one step of tolerance');
    check('the time between blinks', all(({ blinkPeriod }) => Math.abs(blinkPeriod - 1.7) <= 0.03), values('blinkPeriod'), (value) => `${value.toFixed(2)} breaths`, '1.7 breaths');
    check('the pupils move between left, right and down', eyes.every(([, move]) => move >= 4), eyes, (move) => `${move.toFixed(1)} px`, '4 px or more');
    check('the eyes follow the knife', gazeSteps.every(([, isChanged]) => isChanged), gazeSteps, (isChanged) => (isChanged ? 'in the next step' : 'no change'), 'within 100 ms');
    check('places of a person with reduced motion', stills.every(([, count]) => count === 1), stills, String, '1');
  },

  async P7({ check, visitGroups }) {
    const readings = [];
    for (const [act, { milliseconds }] of Object.entries(ACTS)) readings.push({ act, below: 0, paths: [], stepCount: Math.max(1, Math.round((milliseconds * STEPS_PER_SECOND) / 1000)) });
    const shields = [];
    await visitGroups('coral', async (page, people) => {
      for (const reading of readings) {
        const { act, stepCount } = reading;
        const shares = Array.from({ length: stepCount + 1 }, (unused, step) => step / stepCount);
        const result = await page.evaluate(
          ([name, moments, counterY]) => {
            const figures = window.figuresOf();
            // 柜台的上边缘下面，每个 RGBA 像素里 backdrop 以外的数目。机器部分与手臂静止的时候也有几行在那里，它们另外计算
            const countBelow = () => {
              const own = figures.flatMap((figure) => figure.list.filter(({ visible }) => visible));
              const isAlone = (object) => name === 'lost' && object === object.parentContainer.getData('part');
              const { data, width: pictureWidth } = window.readPieces(own.filter((object) => !isAlone(object)));
              const isBackdrop = (at) => data[at] === 0 && data[at + 1] === 255 && data[at + 2] === 0;
              let count = 0;
              for (let at = counterY * pictureWidth * 4; at < data.length; at += 4) if (!isBackdrop(at)) count += 1;
              return count;
            };
            for (const figure of figures) figure.setRest({ seconds: 0, gaze: 'left', isStill: false });
            const usual = countBelow();
            const frames = moments.map(({ share, sunk }) => {
              for (const figure of figures) {
                figure.setAct(name, share);
                figure.setSunk(sunk);
              }
              return {
                below: countBelow() - usual,
                people: figures.map((figure) => {
                  const { head, body, hand } = window.piecesOf(figure);
                  return { headX: head.x, headY: head.y - sunk, bodyY: body.y - sunk, handX: hand.x, handY: hand.y - sunk, face: head.frame.name, hand: hand.frame.name, isSeen: head.visible || body.visible || hand.visible };
                }),
              };
            });
            for (const figure of figures) {
              figure.setAct('none', 0);
              figure.setSunk(0);
            }
            return { frames, rest: figures.map((figure) => window.piecesOf(figure).head.y), backBelow: countBelow() - usual };
          },
          [act, shares.map((share) => ({ share, sunk: sunkIn(act, share) })), COUNTER_Y],
        );
        reading.below = Math.max(reading.below, result.backBelow, ...result.frames.map(({ below }) => below));
        for (const [seat] of people.entries()) reading.paths.push(result.frames.map((frame) => frame.people[seat]));
      }
      for (const [seat, person] of people.entries()) {
        const picture = await readPerson(page, seat, ['hand'], { act: ['squint', 0] });
        const { x, y, ...size } = boundsOf(shapeOf(picture), picture);
        shields.push([person, { left: x - seatX[seat], right: x + size.width - seatX[seat], top: y, bottom: y + size.height }]);
      }
    });
    check('pixels of people, arms and parts under y 476 in every act', readings.every(({ below }) => below <= 0), readings.map(({ act, below }) => [act, Math.max(0, below)]), (count) => `${count} px`, '0 px beside the rows of a part and an arm at rest');
    const pathsOf = (name) => readings.find(({ act }) => act === name).paths;
    const heightOf = (path) => Math.max(...path.map(({ headY }) => headY)) - Math.min(...path.map(({ headY }) => headY));
    check('the hop', pathsOf('hop').every((path) => heightOf(path) === 8), [['height', heightOf(pathsOf('hop')[0])]], (value) => `${value} px in ${ACTS.hop.milliseconds} ms`, '8 px in 160 ms');
    const flinch = pathsOf('flinch').map((path) => path[0]);
    check('the flinch', flinch.every(({ face }) => face.startsWith('head-blink')), [['head', ACTS.flinch.milliseconds]], (value) => `eyes closed, 8 px to the left for ${value} ms`, 'eyes closed, 8 px to the left for 200 ms');
    check('the raised hand in squint', shields.every(([, { left, right, top, bottom }]) => left >= -112 && right <= -64 && top >= 308 && bottom <= 364), shields, ({ left, right, top, bottom }) => `seat ${left} to ${right}, y ${top} to ${bottom}`, 'seat - 112 to - 64, y 308 to 364');
    const served = pathsOf('served');
    const peaks = served.map((path) => path.filter(({ headY }, at) => at > 0 && at < path.length - 1 && headY < path[at - 1].headY && headY <= path[at + 1].headY && headY === Math.min(...path.map((frame) => frame.headY))).length);
    check('the two jumps of a served person', served.every((path, at) => heightOf(path) === 12 && peaks[at] === 2), [['height', heightOf(served[0])], ['jumps', peaks[0]]], String, '12 px, 2 jumps');
    const gone = ['served', 'lost'].map((act) => [act, pathsOf(act).every((path) => !path.at(-1).isSeen)]);
    check('a person at the end of served and lost', gone.every(([, isGone]) => isGone), gone, (isGone) => (isGone ? 'behind the counter' : 'in view'), 'behind the counter');
  },
};
const PARTS_CHECKED = ['looks', 'P1', 'P2', 'P3', 'P5', 'P7'];

const names = process.argv.length > 2 ? process.argv.slice(2) : PARTS_CHECKED;
for (const name of names) assert.ok(name in CHECKS, `no check named ${name}`);

const browser = await chromium.launch();
try {
  // 每一项在自己的页面里，全部同时进行；返回这一项的每一条规则
  const checkOne = async (name) => {
    const lines = [];
    // scene 的减少动态效果让每个人马上站在自己的位置；人自己动不动，由检查交给 setRest 的 isStill 决定
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    await watch(page, name);
    await installPeopleReader(page);
    const stepper = await openStepped(page, builtFileUrl('dist', { lang: 'en', look: 'house-lights', seed: 1 }), Infinity);
    const visitGroups = async (light, visit) => {
      for (const people of GROUPS) {
        await openScreen(page, stepper, screenOf(people, WAY_OF_LIGHT[light]));
        // 一步之后每个人有自己的光
        await stepper.step();
        await page.evaluate(() => {
          window.game.scene.getScene('play').scene.pause();
        });
        await visit(page, people);
      }
    };
    // values 是 [名称, 量到的值] 的列表，show 把一个值写成文字
    const check = (rule, isWithin, values, show, limit) => lines.push({ isWithin, line: `${name} ${rule}: ${values.map(([label, value]) => `${label} ${show(value)}`).join(', ')} (${limit})` });
    await CHECKS[name]({ check, page, visitGroups });
    await context.close();
    return lines;
  };
  const lines = (await Promise.all(names.map(checkOne))).flat();
  for (const { isWithin, line } of lines) console.log(`${isWithin ? 'ok  ' : 'FAIL'} ${line}`);
  const problems = lines.filter(({ isWithin }) => !isWithin);
  assert.equal(problems.length, 0, `${problems.length} of ${lines.length} rules of the people do not hold`);
  console.log(`\npeople checks passed for ${names.join(', ')}: ${lines.length} rules in ${((performance.now() - startedAt) / 1000).toFixed(1)} seconds`);
} finally {
  await browser.close();
}
