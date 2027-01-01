// 在页面里用一个人按键的节奏玩很多局，并且在每一步之后量画面上的片刻：事件的文字、标记、时钟走完的那一刻。由 moments-browser.mjs 使用。
// 一局全部在页面里推进，按键是交给游戏的 listener 的键盘事件，所以几百局只需要几十秒。
import { overlapDepth } from './look-measures.mjs';

// 不到一个像素的重叠是取整的误差
const SMALLEST_OVERLAP_PIXELS = 1;
// 淡到这个透明度以下的文字已经看不见
const LOWEST_ALPHA = 0.05;
// Phaser 用 keyCode 认识一个键
const KEY_CODES = { KeyA: 65, KeyD: 68, Space: 32, ArrowLeft: 37, ArrowRight: 39, Enter: 13 };

// 在 page.goto 之前调用
export const installMoments = (page) =>
  page.addInitScript(`window.overlapDepth = ${overlapDepth}; (${startMoments})(${JSON.stringify({ SMALLEST_OVERLAP_PIXELS, LOWEST_ALPHA, KEY_CODES })});`);

// 在页面里执行。window.moments 是 { look, findings, counts, ends, lessonLines, playRound, startAt }：
//   look()      量此刻的画面，每一步之后执行一次
//   findings   { marks, signs, clock }，每一项是 Map：说明 → { rounds, steps, depth }，
//               rounds 是出现过的局数，steps 是最长连续多少步，depth 是最多重叠多少像素
//   ends        每一局的结束，见 watchEnd
//   playRound(catPlan, butlerPlan, seed)  从正在进行的一局玩到结算画面，再按键开始下一局
function startMoments({ SMALLEST_OVERLAP_PIXELS: smallestOverlap, LOWEST_ALPHA: lowestAlpha, KEY_CODES: keyCodes }) {
  const KEYS = [
    { left: 'KeyA', right: 'KeyD', act: 'Space' },
    { left: 'ArrowLeft', right: 'ArrowRight', act: 'Enter' },
  ];
  const STEP_SECONDS = 1 / 60;
  const play = () => window.game.scene.getScene('play');
  const isActive = (key) => window.game.scene.isActive(key);

  // ---------- 量画面 ----------
  const findings = { marks: new Map(), signs: new Map(), clock: new Map() };
  // refused 是按下没有作用的标记出现过多少次，doubleSigns 是有两段以上的事件的文字的步数
  const counts = { refused: 0, doubleSigns: 0 };
  let shownRefusals = [];
  let roundIndex = 0;
  let runs = new Map();
  const cornersOf = (object) => [object.getTopLeft(), object.getTopRight(), object.getBottomRight(), object.getBottomLeft()].map(({ x, y }) => ({ x, y }));
  const isShown = ({ visible, alpha, scaleX }) => visible && alpha > lowestAlpha && scaleX > 0;
  const nameOf = (object) => (object.type === 'Text' ? `"${object.text}"` : object.texture.key);
  const signDepth = 9;

  const measure = () => {
    const scene = play();
    const signs = scene.children.list.filter((object) => object.type === 'Text' && object.depth === signDepth && isShown(object));
    const nextRuns = new Map();
    const note = (group, one, other) => {
      const depth = window.overlapDepth(cornersOf(one), cornersOf(other));
      if (depth < smallestOverlap) return;
      const words = `${nameOf(other)} on ${nameOf(one)}`;
      const steps = (runs.get(words) ?? 0) + 1;
      nextRuns.set(words, steps);
      const known = findings[group].get(words) ?? { rounds: new Set(), steps: 0, depth: 0 };
      findings[group].set(words, { rounds: known.rounds.add(roundIndex), steps: Math.max(known.steps, steps), depth: Math.max(known.depth, depth) });
    };
    const refusals = Object.values(scene.people).map(({ refusal }) => refusal).filter(isShown);
    const marks = [...refusals, ...scene.warnings.filter(isShown)];
    counts.refused += refusals.filter((mark) => !shownRefusals.includes(mark)).length;
    shownRefusals = refusals;
    if (signs.length > 1) counts.doubleSigns += 1;
    signs.forEach((sign, index) => {
      for (const mark of marks) note('marks', sign, mark);
      for (const other of signs.slice(index + 1)) note('signs', sign, other);
      note('clock', sign, scene.timeText);
    });
    runs = nextRuns;
  };

  // 时钟走完、管家赢了的一局，从胜负已定的那一步起：
  //   inFlight      那一刻在半空或者摇晃的瓷器的数量
  //   clearSteps    多少步之后，半空的都离开了画面，摇晃的站直了，惊叹号都不见了。一直没有的时候是 null
  //   winnerSteps   多少步之后写出谁赢了
  //   faceCovered   写出谁赢了之后，有多少步有一件瓷器或者一段文字碰到管家的脸，cover 说明它是什么
  const ends = [];
  let end = null;
  const meets = (first, second) => first.left < second.right && first.right > second.left && first.top < second.bottom && first.bottom > second.top;
  const FACE_SAMPLES = 15;
  const pictures = new Map();
  const readPicture = (texture) => {
    if (!pictures.has(texture.key)) {
      const source = texture.getSourceImage();
      pictures.set(texture.key, source.getContext('2d').getImageData(0, 0, source.width, source.height));
    }
    return pictures.get(texture.key);
  };
  // 图形在 world 里的一点上有不透明的像素
  const isOpaqueAt = ({ x, y, rotation, scaleX, displayOriginX, displayOriginY, texture }, pointX, pointY) => {
    const { width, height, data } = readPicture(texture);
    const [fromX, fromY] = [pointX - x, pointY - y];
    const column = Math.floor((fromX * Math.cos(rotation) + fromY * Math.sin(rotation)) / scaleX + displayOriginX);
    const row = Math.floor((fromY * Math.cos(rotation) - fromX * Math.sin(rotation)) / scaleX + displayOriginY);
    return column >= 0 && row >= 0 && column < width && row < height && data[(row * width + column) * 4 + 3] > 127;
  };
  // 脸是矩形里的椭圆，points 是它里面均匀的一些点
  const readFace = ({ x, y, displayOriginX, displayOriginY, texture, flipX, width }) => {
    const { face } = texture.customData;
    const left = x - displayOriginX + (flipX ? width - face.x - face.width : face.x);
    const top = y - displayOriginY + face.y;
    const shares = Array.from({ length: FACE_SAMPLES }, (unused, index) => (index + 0.5) / FACE_SAMPLES);
    const points = shares.flatMap((down) => shares.filter((along) => Math.hypot(along - 0.5, down - 0.5) <= 0.5).map((along) => [left + along * face.width, top + down * face.height]));
    return { left, right: left + face.width, top, bottom: top + face.height, points };
  };
  const watchEnd = () => {
    const scene = play();
    const { winner, china, secondsLeft } = scene.state;
    if (winner !== 'butler' || secondsLeft > 0) return;
    if (end === null) {
      // 位置还在托盘上的不算在半空
      const loose = china.flatMap(({ state }, slot) => {
        const isTossed = state === 'caught' && scene.tossShare(china[slot]) > 0;
        return state === 'falling' || state === 'rocking' || isTossed ? [{ slot, isRocking: state === 'rocking' }] : [];
      });
      end = { inFlight: loose.length, loose, steps: 0, clearSteps: null, winnerSteps: null, faceCovered: 0, cover: 'a text' };
      ends.push(end);
    }
    const isCleared = ({ slot, isRocking }) => {
      const image = scene.chinaImages[slot];
      return !scene.warnings[slot].visible && !scene.shadows[slot].visible && (isRocking ? image.visible && Math.abs(image.angle) < 0.01 : !image.visible);
    };
    if (end.clearSteps === null && end.loose.every(isCleared)) end.clearSteps = end.steps;
    if (end.winnerSteps === null && scene.winnerText.visible) end.winnerSteps = end.steps;
    if (end.winnerSteps !== null) {
      const face = readFace(scene.people.butler.figure);
      const isTextOnFace = scene.children.list.some((object) => object.type === 'Text' && object.text !== '' && isShown(object) && meets(object.getBounds(), face));
      // 垫子上的瓷器画在管家的后面，它遮不住他的脸
      const chinaOnFace = scene.chinaImages.findIndex((image) => isShown(image) && image.depth > scene.people.butler.figure.depth && face.points.some(([x, y]) => isOpaqueAt(image, x, y)));
      if (isTextOnFace || chinaOnFace >= 0) end.faceCovered += 1;
      if (chinaOnFace >= 0) end.cover = `china ${china[chinaOnFace].state}, ${china[chinaOnFace].holder}`;
    }
    end.steps += 1;
  };

  const look = () => {
    if (!isActive('play')) return;
    measure();
    watchEnd();
  };

  // ---------- 按键 ----------
  const held = new Set();
  const send = (type, code) => window.dispatchEvent(new KeyboardEvent(type, { code, keyCode: keyCodes[code], bubbles: true, cancelable: true }));
  const hold = (wanted) => {
    for (const code of [...held]) {
      if (wanted.has(code)) continue;
      send('keyup', code);
      held.delete(code);
    }
    for (const code of wanted) {
      if (held.has(code)) continue;
      send('keydown', code);
      held.add(code);
    }
  };

  // ---------- 计划 ----------
  // 每个计划是 (round, tuning, random) => 每一步调用一次的函数，函数返回 { x, act }
  const slotX = (slot, { shelf }) => shelf.left + slot * shelf.gap;
  const walkTo = (x, target, speed) => (Math.abs(target - x) <= speed * STEP_SECONDS ? 0 : Math.sign(target - x));
  const isReady = ({ state }) => state === 'standing' || state === 'pushed';
  const pick = (list, random) => list[Math.floor(random() * list.length)];

  const catPlans = {
    // 推下一件，站着不走。这一件离开架子之后与碎掉之后，都在 0.3 秒以内再按一次推的键
    pressAgain: (tuning, random) => {
      let slot = null;
      let presses = [];
      let seconds = 0;
      let previous = null;
      return (round) => {
        seconds += STEP_SECONDS;
        const { cat, china } = round;
        const before = previous;
        previous = china.map(({ state }) => state);
        if (before !== null && slot !== null) {
          const [was, is] = [before[slot], china[slot].state];
          const isFalling = was !== 'falling' && is === 'falling';
          const isDown = was === 'falling' && is !== 'falling';
          if (isFalling || isDown) {
            const from = seconds + 0.03 + random() * 0.17;
            presses.push({ from, to: from + 0.08 });
          }
          // 在碎掉之前的一刻也按一次，标记与文字同时在画面上
          if (isFalling) presses.push({ from: seconds + tuning.fallingSeconds - 0.15, to: seconds + tuning.fallingSeconds - 0.08 });
          if (isDown) presses.push({ from: seconds + 0.45, to: seconds + 0.5, isLast: true });
        }
        if (presses.length > 0) {
          const last = presses.at(-1);
          if (last.isLast && seconds > last.to) {
            presses = [];
            slot = null;
          } else return { x: 0, act: presses.some(({ from, to }) => seconds >= from && seconds < to) };
        }
        if (slot === null || (china[slot].state !== 'falling' && !isReady(china[slot]) && china[slot].state !== 'rocking')) {
          const ready = china.flatMap((piece, index) => (isReady(piece) ? [index] : []));
          if (ready.length === 0) return { x: 0, act: false };
          slot = ready.toSorted((one, two) => Math.abs(slotX(one, tuning) - cat.x) - Math.abs(slotX(two, tuning) - cat.x))[0];
        }
        const x = walkTo(cat.x, slotX(slot, tuning), tuning.cat.speed);
        return { x, act: x === 0 };
      };
    },

    // 让一件摇晃起来，马上走到旁边的一件，把它推下去，所以两件几乎同时落地
    neighbours: (tuning, random) => {
      let pair = null;
      return (round) => {
        const { cat, china } = round;
        const isSpent = pair !== null && (['falling', 'empty', 'caught'].includes(china[pair.second].state) || (pair.isRocked && !isReady(china[pair.second]) && china[pair.second].state !== 'rocking'));
        if (isSpent) pair = null;
        if (pair === null) {
          const pairs = china.slice(1).flatMap((piece, index) => (isReady(piece) && isReady(china[index]) ? [[index, index + 1], [index + 1, index]] : []));
          if (pairs.length === 0) return { x: walkTo(cat.x, slotX(2, tuning), tuning.cat.speed), act: false };
          const nearest = pairs.toSorted((one, two) => Math.abs(slotX(one[0], tuning) - cat.x) - Math.abs(slotX(two[0], tuning) - cat.x)).slice(0, 3);
          const [first, second] = pick(nearest, random);
          pair = { first, second, isRocked: false };
        }
        if (china[pair.first].state === 'rocking') pair.isRocked = true;
        const target = pair.isRocked ? pair.second : pair.first;
        const x = walkTo(cat.x, slotX(target, tuning), tuning.cat.speed);
        return { x, act: x === 0 };
      };
    },
  };

  const butlerPlans = {
    idle: () => () => ({ x: 0, act: false }),
    // 跑到最早落地的一件的下面，手边有摇晃的就扶住它；停在哪里每一次不同
    tidy: (tuning, random) => {
      const offsets = tuning.shelf && Array.from({ length: tuning.shelf.count }, () => (random() - 0.5) * 2 * tuning.butler.trayReach);
      return (round) => {
        const { butler, china } = round;
        const loose = china.flatMap(({ state, secondsLeft }, slot) => (state === 'falling' ? [{ slot, secondsLeft }] : state === 'rocking' ? [{ slot, secondsLeft: secondsLeft + tuning.fallingSeconds }] : []));
        if (loose.length === 0) return { x: 0, act: false };
        const reachable = loose.filter(({ slot, secondsLeft }) => Math.abs(slotX(slot, tuning) - butler.x) - tuning.butler.trayReach <= tuning.butler.speed * secondsLeft);
        const [{ slot }] = (reachable.length > 0 ? reachable : loose).toSorted((one, two) => one.secondsLeft - two.secondsLeft);
        const x = walkTo(butler.x, slotX(slot, tuning) + offsets[slot], tuning.butler.speed);
        return { x, act: x === 0 };
      };
    },
    // 来回跑，不理会瓷器
    runner: (tuning, random) => {
      let target = tuning.shelf.left;
      return ({ butler }) => {
        if (walkTo(butler.x, target, tuning.butler.speed) === 0) target = slotX(Math.floor(random() * tuning.shelf.count), tuning);
        return { x: walkTo(butler.x, target, tuning.butler.speed), act: false };
      };
    },
  };

  // mulberry32，与 rules.js 的随机来源相同
  const createRandom = (seed) => {
    let state = seed >>> 0;
    return () => {
      state = (state + 0x6d2b79f5) >>> 0;
      let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
      mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
      return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
    };
  };

  // 前一局里时钟在走的每一步的教学，最后几秒的通知在它的位置上时是 null
  const lessonLines = [];
  // 一局最多这么多步；结算画面的停留时间过去之后再开始下一局
  const MOST_ROUND_STEPS = 62 * 60;
  const RESULT_STEPS = 160;
  const stepUntil = (condition, steps, label) => {
    for (let index = 0; index < steps; index += 1) {
      if (condition()) return;
      window.stepGame();
    }
    throw new Error(label);
  };

  // endWhen(round) 为真的那一步，时钟只剩下一步。没有写出时，时钟自己走完
  const playRound = (catPlan, butlerPlan, seed, endWhen = null) => {
    roundIndex += 1;
    end = null;
    const random = createRandom(seed);
    const { tuning, roles } = play();
    const plans = { cat: catPlans[catPlan](tuning, random), butler: butlerPlans[butlerPlan](tuning, random) };
    let isEnding = false;
    // 每个人的教学与最后几秒的通知用同一个位置；电脑没有教学，也不按键
    const { texts } = play().lessons;
    lessonLines.length = 0;
    for (let count = 0; isActive('play'); count += 1) {
      if (count > MOST_ROUND_STEPS) throw new Error('the result screen shows at the end of the round');
      const { state, rushNotice } = play();
      const wanted = new Set();
      if (state.introSecondsLeft === 0 && state.winner === null) {
        lessonLines.push(rushNotice.visible ? null : texts.map((text) => (text.visible ? text.text : '')).join(' | '));
        roles.slice(0, texts.length).forEach((role, index) => {
          const { x, act } = plans[role](state);
          if (act) wanted.add(KEYS[index].act);
          if (x !== 0) wanted.add(x > 0 ? KEYS[index].right : KEYS[index].left);
        });
        if (!isEnding && endWhen !== null && endWhen(state, tuning)) {
          play().state = { ...state, secondsLeft: STEP_SECONDS };
          isEnding = true;
        }
      }
      hold(wanted);
      window.stepGame();
    }
    hold(new Set());
    const { result } = window.game.scene.getScene('over');
    for (let count = 0; count < RESULT_STEPS; count += 1) window.stepGame();
    hold(new Set(['Space']));
    stepUntil(() => isActive('play'), 60, 'the next round starts');
    hold(new Set());
    return result.reason;
  };

  // 正在进行的一局的时钟从 secondsLeft 开始走
  const startAt = (secondsLeft) => {
    play().state = { ...play().state, secondsLeft };
  };

  window.moments = { look, findings, counts, ends, lessonLines, playRound, startAt };
  window.afterStep = look;
}
