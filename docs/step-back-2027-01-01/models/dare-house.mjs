// Don't You Dare! 的提议："输的人打开柜子，选下一局放在屋子里的一件东西"。
// 用 build 自己的 bot 玩五种局：没有东西，箱子，毛线球，祖母的花瓶，灯绳。build 的文件只被读取。
// 用法：node models/dare-house.mjs [每一格的局数] > models/dare-house.txt
// 结果是 agent model：它说明哪一方赢得多，不说明人的感受。
import { BEGINNER, BEGINNER_BUTLER, BEGINNER_CAT, BUTLER_PLANS, CAT_PLANS, COMPETENT, createComputer } from '../src/dont-you-dare/src/bots.js';
import { breakValue, createRoundState, isTouchable, slotX, takeRandom } from '../src/dont-you-dare/src/rules.js';
import { TUNING } from '../src/dont-you-dare/src/tuning.js';

const SECONDS = 1 / 60;

// goal 是有这件东西的一局里猫要碎多少件。长度单位是 world 像素
export const THINGS = {
  // 管家按住 liftSeconds 把箱子放到架子上；猫走进去就坐 sitSeconds；猫在旁边按住 shoveSeconds 把它推下去，扣在下面的管家头上 hatSeconds
  // 一局开始的时候箱子已经在架子上
  box: { goal: 12, startX: 256, liftSeconds: 0.8, sitSeconds: 1, shoveSeconds: 0.4, hatSeconds: 1.8, trapReach: 30, hatReach: 80 },
  // 猫按住 pushSeconds 把毛线球推下去，它沿着地板向管家滚；碰到没有按住动作键的管家就缠住他 tangleSeconds。
  // 按住动作键的管家把它扔回架子，猫去追它 chaseSeconds。之后它休息 restSeconds
  wool: { goal: 12, startX: 448, pushSeconds: 0.3, rollSpeed: 620, tangleSeconds: 2.4, chaseSeconds: 0.3, restSeconds: 4, touchReach: 24 },
  // 第 slot 个位置上是花瓶：碎了算 value 件；推得更久才摇晃，推不到直接掉下去
  vase: { goal: 11, slot: 4, value: 3, rockSeconds: 1.1 },
  // 猫在 startX 按住 pullSeconds 拉灯绳：darkSeconds 里管家只看得见手边的瓷器。管家在灯绳下面按住 lightSeconds 开灯。之后灯绳休息 restSeconds
  lamp: { goal: 12, startX: 832, pullSeconds: 0.3, darkSeconds: 4, lightSeconds: 0.4, restSeconds: 7 },
  // 同一个箱子，数值与 box 相同；管家不用走回去，在他站的地方把它放上架子
  freeBox: { goal: 11 },
};

const setState = (piece, state, secondsLeft = 0) => Object.assign(piece, { state, secondsLeft, putBackSeconds: 0, holder: null });
const clampX = (x, { shelf }) => Math.min(shelf.left + (shelf.count - 1) * shelf.gap, Math.max(shelf.left, x));

function findSlot(china, x, reach, isWanted, tuning) {
  let chosen = null;
  let chosenDistance = reach;
  china.forEach((piece, slot) => {
    const distance = Math.abs(slotX(slot, tuning) - x);
    if (distance <= chosenDistance && isWanted(piece)) {
      chosen = slot;
      chosenDistance = distance;
    }
  });
  return chosen;
}

export function createHouse(tuning, seed, thing) {
  return {
    ...createRoundState(tuning, seed),
    introSecondsLeft: 0,
    thing,
    box: thing === 'box' || thing === 'freeBox' ?{ place: 'shelf', x: THINGS.box.startX, held: 0 } : null,
    wool: thing === 'wool' ? { place: 'shelf', x: THINGS.wool.startX, held: 0, direction: 0, rest: 0 } : null,
    lamp: thing === 'lamp' ? { dark: 0, held: 0, rest: 0 } : null,
    stopped: { cat: 0, butler: 0 },
    acts: { onCat: 0, onButler: 0, vase: 0 },
    firstActSecond: null,
  };
}

const recordAct = (house, name, tuning) => {
  house.acts[name] += 1;
  house.firstActSecond ??= tuning.roundSeconds - house.secondsLeft;
};

// inputs 是 { cat, butler }，每一项是 { x, act, thing }：thing 为 true 时动作键用在东西上
export function stepHouse(previous, inputs, tuning) {
  const house = {
    ...previous,
    cat: { ...previous.cat },
    butler: { ...previous.butler },
    china: previous.china.map((piece) => ({ ...piece })),
    box: previous.box && { ...previous.box },
    wool: previous.wool && { ...previous.wool },
    lamp: previous.lamp && { ...previous.lamp },
    stopped: { ...previous.stopped },
    acts: { ...previous.acts },
  };
  const { cat, butler, china, box, wool, lamp, stopped } = house;
  house.secondsLeft = Math.max(0, house.secondsLeft - SECONDS);
  const catCan = stopped.cat === 0;
  const butlerCan = stopped.butler === 0;
  stopped.cat = Math.max(0, stopped.cat - SECONDS);
  stopped.butler = Math.max(0, stopped.butler - SECONDS);
  const vaseSlot = house.thing === 'vase' ? THINGS.vase.slot : -1;
  const rockSecondsOf = (slot) => (slot === vaseSlot ? THINGS.vase.rockSeconds : tuning.push.rockSeconds);
  const fallSecondsOf = (slot) => (slot === vaseSlot ? Infinity : tuning.push.fallSeconds);
  const startFalling = (piece) => {
    setState(piece, 'falling', tuning.fallingSeconds);
    piece.pushSeconds = 0;
  };

  let pushedSlot = null;
  let heldSlot = null;
  if (catCan && inputs.cat.thing && inputs.cat.act) {
    if (box?.place === 'shelf' && Math.abs(box.x - cat.x) <= tuning.cat.reach) {
      box.held += SECONDS;
      if (box.held >= THINGS.box.shoveSeconds) {
        Object.assign(box, { place: 'floor', held: 0 });
        if (Math.abs(butler.x - box.x) <= THINGS.box.hatReach) {
          stopped.butler = THINGS.box.hatSeconds;
          recordAct(house, 'onButler', tuning);
        }
      }
    } else if (wool?.place === 'shelf' && wool.rest === 0 && Math.abs(wool.x - cat.x) <= tuning.cat.reach) {
      wool.held += SECONDS;
      if (wool.held >= THINGS.wool.pushSeconds) Object.assign(wool, { place: 'rolling', held: 0, direction: Math.sign(butler.x - wool.x) || 1 });
    } else if (lamp && lamp.rest === 0 && lamp.dark === 0 && Math.abs(THINGS.lamp.startX - cat.x) <= tuning.cat.reach) {
      lamp.held += SECONDS;
      if (lamp.held >= THINGS.lamp.pullSeconds) {
        Object.assign(lamp, { dark: THINGS.lamp.darkSeconds, held: 0 });
        recordAct(house, 'onButler', tuning);
      }
    }
  } else if (catCan) {
    pushedSlot = inputs.cat.act ? findSlot(china, cat.x, tuning.cat.reach, isTouchable, tuning) : null;
    if (pushedSlot === null) cat.x = clampX(cat.x + Math.sign(inputs.cat.x) * tuning.cat.speed * SECONDS, tuning);
    else {
      const piece = china[pushedSlot];
      if (piece.state === 'standing') setState(piece, 'pushed');
      piece.pushSeconds += SECONDS;
      if (piece.pushSeconds >= fallSecondsOf(pushedSlot)) startFalling(piece);
      else if (piece.state === 'pushed' && piece.pushSeconds >= rockSecondsOf(pushedSlot)) {
        setState(piece, 'rocking', tuning.rockingSeconds);
        piece.pushSeconds = rockSecondsOf(pushedSlot);
      }
    }
    if (box?.place === 'shelf' && Math.abs(box.x - cat.x) <= THINGS.box.trapReach) {
      stopped.cat = THINGS.box.sitSeconds;
      Object.assign(box, { place: 'floor', held: 0 });
      recordAct(house, 'onCat', tuning);
    }
  }
  cat.slot = pushedSlot;

  if (butlerCan && inputs.butler.thing && inputs.butler.act) {
    const isFree = house.thing === 'freeBox';
    if (box?.place === 'floor' && (isFree || Math.abs(box.x - butler.x) <= 60)) {
      box.held += SECONDS;
      if (box.held >= THINGS.box.liftSeconds) Object.assign(box, { place: 'shelf', held: 0, x: isFree ? butler.x : box.x });
    } else if (lamp && lamp.dark > 0 && Math.abs(THINGS.lamp.startX - butler.x) <= 60) {
      lamp.held += SECONDS;
      if (lamp.held >= THINGS.lamp.lightSeconds) {
        Object.assign(lamp, { dark: 0, held: 0, rest: THINGS.lamp.restSeconds });
        house.acts.onCat += 1;
      }
    }
  } else if (butlerCan) {
    heldSlot = inputs.butler.act ? findSlot(china, butler.x, tuning.butler.trayReach, ({ state }) => state === 'rocking', tuning) : null;
    if (heldSlot === null) butler.x = clampX(butler.x + Math.sign(inputs.butler.x) * tuning.butler.speed * SECONDS, tuning);
    else {
      const piece = china[heldSlot];
      piece.putBackSeconds += SECONDS;
      if (piece.putBackSeconds >= tuning.putBackSeconds) {
        setState(piece, 'standing');
        piece.pushSeconds = 0;
        house.saved += 1;
      }
    }
  }
  butler.slot = heldSlot;

  if (lamp) {
    lamp.rest = Math.max(0, lamp.rest - SECONDS);
    if (lamp.dark > 0) {
      lamp.dark = Math.max(0, lamp.dark - SECONDS);
      if (lamp.dark === 0) Object.assign(lamp, { held: 0, rest: THINGS.lamp.restSeconds });
    }
  }
  if (wool) {
    wool.rest = Math.max(0, wool.rest - SECONDS);
    if (wool.place === 'rolling') {
      wool.x += wool.direction * THINGS.wool.rollSpeed * SECONDS;
      if (Math.abs(wool.x - butler.x) <= THINGS.wool.touchReach && stopped.butler === 0) {
        const isCaught = inputs.butler.act;
        if (isCaught) stopped.cat = THINGS.wool.chaseSeconds;
        else stopped.butler = THINGS.wool.tangleSeconds;
        recordAct(house, isCaught ? 'onCat' : 'onButler', tuning);
        Object.assign(wool, { place: 'shelf', x: isCaught ? clampX(butler.x + 96, tuning) : THINGS.wool.startX, rest: THINGS.wool.restSeconds });
      } else if (wool.x !== clampX(wool.x, tuning)) Object.assign(wool, { place: 'shelf', x: THINGS.wool.startX, rest: THINGS.wool.restSeconds });
    }
  }

  china.forEach((piece, slot) => {
    if (slot !== heldSlot) piece.putBackSeconds = Math.max(0, piece.putBackSeconds - SECONDS * tuning.slideBackRate);
    if (piece.state === 'pushed' && slot !== pushedSlot) {
      piece.pushSeconds = Math.max(0, piece.pushSeconds - SECONDS * tuning.slideBackRate);
      if (piece.pushSeconds === 0) setState(piece, 'standing');
    }
    if (piece.secondsLeft === 0) return;
    piece.secondsLeft = Math.max(0, piece.secondsLeft - SECONDS);
    if (piece.secondsLeft > 0) return;
    if (piece.state === 'rocking') startFalling(piece);
    else if (piece.state !== 'falling') setState(piece, 'standing');
    else if (stopped.butler === 0 && Math.abs(butler.x - slotX(slot, tuning)) <= tuning.butler.trayReach) {
      setState(piece, 'caught', tuning.caughtSeconds);
      house.saved += 1;
      if (slot === vaseSlot) house.acts.vase += 1;
    } else {
      house.broken = Math.min(tuning.goalBroken, house.broken + (slot === vaseSlot ? THINGS.vase.value : 1) * breakValue(house, tuning));
      setState(piece, 'empty', tuning.restockSeconds);
      if (slot === vaseSlot) house.acts.vase += 1;
    }
  });

  if (house.broken >= tuning.goalBroken) house.winner = 'cat';
  else if (house.secondsLeft === 0) house.winner = 'butler';
  return house;
}

// 在 build 的 bot 外面加一层：看见机会的时候使用东西。notice 是注意到机会的比例，每 0.5 秒决定一次
function addThings(role, decide, notice, seed) {
  const self = { randomSeed: seed >>> 0 };
  let attention = false;
  let steps = 0;
  let chinaBeforeDark = null;
  return (house, tuning) => {
    if (steps % 30 === 0) attention = takeRandom(self) < notice;
    steps += 1;
    const me = house[role];
    const go = (x) => (Math.abs(x - me.x) <= 40 ? { x: 0, act: true, thing: true } : { x: Math.sign(x - me.x), act: false, thing: false });
    if (role === 'cat') {
      const plain = decide(house);
      const { box, wool, lamp, butler } = house;
      // 箱子挡在路上：注意到的猫把它推下去
      if (box?.place === 'shelf' && Math.abs(box.x - me.x) <= tuning.cat.reach && (attention || box.held > 0)) return { x: 0, act: true, thing: true };
      const isNearWool = wool?.place === 'shelf' && wool.rest === 0 && Math.abs(wool.x - me.x) < 220;
      if (!plain.act && isNearWool && house.stopped.butler === 0 && Math.abs(butler.x - wool.x) < 500 && (attention || wool.held > 0)) return go(wool.x);
      const isLampFree = lamp && lamp.dark === 0 && lamp.rest === 0 && Math.abs(THINGS.lamp.startX - me.x) < 220;
      if (!plain.act && isLampFree && (attention || lamp.held > 0)) return go(THINGS.lamp.startX);
      return plain;
    }
    const { box, wool, lamp } = house;
    // 黑暗里管家只知道手边的瓷器，其余的停在熄灯那一刻的样子
    const isDark = lamp !== null && lamp.dark > 0;
    if (!isDark) chinaBeforeDark = house.china;
    const seen = isDark ? house.china.map((piece, slot) => (Math.abs(slotX(slot, tuning) - me.x) <= 100 ? piece : chinaBeforeDark[slot])) : house.china;
    const plain = decide({ ...house, china: seen });
    const isWoolNear = wool?.place === 'rolling' && Math.abs(wool.x - me.x) < 120 && Math.sign(me.x - wool.x) === wool.direction;
    // 站住，按住动作键，把毛线球接住
    if (isWoolNear && attention) return { x: 0, act: true, thing: true };
    if (isDark && !plain.act && lamp.dark > 1.2 && Math.abs(THINGS.lamp.startX - me.x) < 400 && (attention || lamp.held > 0)) return go(THINGS.lamp.startX);
    const hasUrgentChina = house.china.some(({ state }, slot) => (state === 'rocking' || state === 'falling') && Math.abs(slotX(slot, tuning) - me.x) < 300);
    const isFree = house.thing === 'freeBox';
    if (!plain.act && !hasUrgentChina && box?.place === 'floor' && (isFree || Math.abs(box.x - me.x) < 260) && (attention || box.held > 0)) return go(isFree ? me.x : box.x);
    return plain;
  };
}

const CATS = { rockAll: CAT_PLANS.rockAll, strikeFar: CAT_PLANS.strikeFar, baitThenStrike: CAT_PLANS.baitThenStrike, readHim: CAT_PLANS.readHim };
const BUTLERS = { shadowAndTidy: BUTLER_PLANS.shadowAndTidy, tidyUp: BUTLER_PLANS.tidyUp, holdMiddle: BUTLER_PLANS.holdMiddle, followCat: BUTLER_PLANS.followCat };
const NOTICE = { competent: 0.7, beginner: 0.35 };
// only 是唯一使用东西的一方，null 表示两方都用
function playRound(thing, { cat, butler, skill, notice }, seed, only = null) {
  const tuning = thing === null ? TUNING : { ...TUNING, goalBroken: THINGS[thing].goal };
  const noticeOf = (role) => (only === null || only === role ? notice : 0);
  const cats = addThings('cat', createComputer('cat', cat, skill, tuning, seed * 31 + 7), noticeOf('cat'), seed * 13 + 3);
  const butlers = addThings('butler', createComputer('butler', butler, skill, tuning, seed * 57 + 11), noticeOf('butler'), seed * 17 + 5);
  let house = createHouse(tuning, seed, thing);
  while (house.winner === null) house = stepHouse(house, { cat: cats(house, tuning), butler: butlers(house, tuning) }, tuning);
  return house;
}

const rounds = Number(process.argv[2] ?? 200);
const beginners = { cat: BEGINNER_CAT, butler: BEGINNER_BUTLER, skill: BEGINNER, notice: NOTICE.beginner };
const bestPlans = { cat: CATS.rockAll, butler: BUTLERS.shadowAndTidy, skill: COMPETENT, notice: NOTICE.competent };
const allPlans = Object.values(CATS).flatMap((cat) => Object.values(BUTLERS).map((butler) => ({ cat, butler, skill: COMPETENT, notice: NOTICE.competent })));
const play = (thing, pair, only) => Array.from({ length: rounds }, (unused, index) => playRound(thing, pair, index * 7919 + 1, only));
const catShare = (houses) => (100 * houses.filter(({ winner }) => winner === 'cat').length) / houses.length;
const early = (houses) => (100 * houses.filter(({ firstActSecond }) => firstActSecond !== null && firstActSecond <= 15).length) / houses.length;
const mean = (houses, name) => houses.reduce((sum, { acts }) => sum + acts[name], 0) / houses.length;

console.log(`Rounds a cell: ${rounds}. Numbers of the things: ${JSON.stringify(THINGS)}\n`);
console.log('| In the house | Cat wins: two best plans | Cat wins: 16 pairs of plans | Cat wins: two beginners | Stops of cat / of butler a round, best plans | The same, beginners | First act on the other person by second 15, best plans / beginners |');
console.log('|---|---|---|---|---|---|---|');
for (const thing of [null, ...Object.keys(THINGS)]) {
  const best = play(thing, bestPlans);
  const all = allPlans.flatMap((pair) => play(thing, pair));
  const novice = play(thing, beginners);
  const stops = (houses) => `${mean(houses, 'onCat').toFixed(1)} / ${mean(houses, 'onButler').toFixed(1)}`;
  console.log(
    `| ${thing ?? 'nothing'} | ${catShare(best).toFixed(0)}% | ${catShare(all).toFixed(0)}% | ${catShare(novice).toFixed(0)}% | ${stops(best)} | ${stops(novice)} | ${early(best).toFixed(0)}% / ${early(novice).toFixed(0)}% |`,
  );
}
console.log('\n| In the house | Who uses it | Cat wins: two best plans | Cat wins: two beginners |\n|---|---|---|---|');
for (const thing of ['box', 'wool', 'lamp', 'freeBox']) {
  for (const only of ['cat', 'butler']) console.log(`| ${thing} | ${only} alone | ${catShare(play(thing, bestPlans, only)).toFixed(0)}% | ${catShare(play(thing, beginners, only)).toFixed(0)}% |`);
}
