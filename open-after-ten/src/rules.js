// 一夜的纯规则函数：只做计算，不依赖 Phaser，可以直接在 Node 里测试。
// 一夜的状态是一个对象（round），改变状态的函数都返回新的 round，传入的 round 保持不变。
// 每个函数返回 { round, happenings }。happenings 按顺序列出刚刚发生的事，id 是 src/events.js 里 EVENTS 的一项。
// rules 由 src/nights.js 的 createNightRules 给出。random 返回 0 到 1 之间的数。
import { NAMED_NEIGHBOURS, pickStranger, REGULARS } from './neighbours.js';

// 刀停在架子前面时的 place；0、1、2 是柜台的三个位置
export const SHELF = -1;
export const SEAT_COUNT = 3;

// round 的形状：
//   secondsLeft, elapsedSeconds, finished
//   seats        每个位置上的邻居，空着的位置是 null。邻居的形状见 createNeighbour
//   place        刀现在停在哪里
//   shelf        架子上现成的果子的种类，按放上去的次序；shelfPiece 是正在架子前面切的一件，{ way, cuts, cutsLeft }
//   glowSeconds  果子放到刀下面之后经过的时间
//   stuckSecondsLeft, restSecondsLeft  刀还要卡住、还要休息多久
//   nextArrivalSeconds, makerSeconds   下一个人还有多久到，机器做好下一件还要多久
//   meter        { lit, lightSecondsLeft, hasRung }：电表上亮着几个点；探照灯多久之后扫过柜台，没有被叫来的时候是 null；
//                Osric 的铃有没有为这一次响过
//   boxLeft, handLeft                  柜台下面的箱子里还剩几件，Wenna 的手今晚还能帮几次
//   visitsLeft   还没有来的有故事的客人；told 是今晚说出了的 beat：[{ story, beat, answer }]
//   regularsSeen 今晚来过的 REGULARS
//   coins, servedWays, lostCount, cleanCuts, dullCuts
const QUIET_METER = { lit: 0, lightSecondsLeft: null, hasRung: false };

export function createRoundState(rules, coins) {
  return {
    secondsLeft: rules.seconds,
    elapsedSeconds: 0,
    finished: false,
    seats: Array.from({ length: SEAT_COUNT }, () => null),
    place: 0,
    shelf: [],
    shelfPiece: null,
    glowSeconds: 0,
    stuckSecondsLeft: 0,
    restSecondsLeft: 0,
    nextArrivalSeconds: rules.arrival.firstSeconds,
    makerSeconds: rules.maker[`${rules.sign}Seconds`],
    meter: QUIET_METER,
    boxLeft: rules.boxPieces,
    handLeft: rules.handPieces,
    visitsLeft: rules.visits,
    told: [],
    regularsSeen: [],
    arrivedCount: 0,
    coins,
    cleanCuts: 0,
    dullCuts: 0,
    servedWays: [],
    lostCount: 0,
  };
}

const replaceAt = (list, position, value) => list.map((current, index) => (index === position ? value : current));
const removeAt = (list, position) => list.filter((current, index) => index !== position);

// 站在刀前面的邻居，没有人的时候与刀在架子前面的时候是 null
export const facedNeighbour = (round) => (round.place === SHELF ? null : round.seats[round.place]);

// 有故事的客人在等玩家选上面或者下面的牌子
export const isAsking = (neighbour) => neighbour !== null && neighbour.visit !== null && neighbour.answer === null;

// 刀下面的果子：{ way, cuts, cutsLeft }，案板空着的时候是 null
export function pieceUnderKnife(round) {
  if (round.place === SHELF) return round.shelfPiece;
  const neighbour = facedNeighbour(round);
  return neighbour === null || isAsking(neighbour) ? null : neighbour;
}

// 离光从刀下面经过的时刻还有多少秒，最近的一次刚刚过去时是负数。第一次经过在 passSeconds
export function secondsToPass({ glowSeconds }, { knife: { passSeconds } }) {
  const passNumber = Math.max(1, Math.round(glowSeconds / passSeconds));
  return passNumber * passSeconds - glowSeconds;
}

export const isGlowUnderKnife = (round, rules) => Math.abs(secondsToPass(round, rules)) <= rules.knife.cleanSeconds;

export const isKnifeFree = (round) => !round.finished && round.stuckSecondsLeft === 0 && round.restSecondsLeft === 0;

// 刀能够落下：案板上有果子，刀没有卡住，也不在休息
export const canCut = (round) => isKnifeFree(round) && pieceUnderKnife(round) !== null;

// 刀前面的邻居想要的果子有一件现成的：箱子里的先用，然后是架子上的。这时任何一次按下都把它递过去
export function readySource(round) {
  const neighbour = facedNeighbour(round);
  if (neighbour === null || isAsking(neighbour)) return null;
  if (neighbour.way === 'wild' && round.boxLeft > 0) return 'box';
  return round.shelf.includes(neighbour.way) ? 'shelf' : null;
}

// 探照灯此刻看得见刀下面的 wild。箱子里的果子在柜台下面，灯看不见它
export const isWildInSight = (round) => pieceUnderKnife(round)?.way === 'wild' && readySource(round) !== 'box';

export const lightShare = ({ lightSecondsLeft, lightSeconds }) => lightSecondsLeft / lightSeconds;

// 身上还亮着的方块数。光没有熄灭的时候至少有一块
export const litBlocks = (neighbour, { light: { blocks } }) => Math.ceil(lightShare(neighbour) * blocks);

// 一个邻居：person 是谁，part 是哪一种机器部分，way 是要买的果子（有故事的客人在回答之前是 null），
// visit 是故事的来访（没有故事的人是 null），answer 是玩家的回答
export function createNeighbour({ person, part, way, visit = null }, rules) {
  const { cuts, lightSeconds } = way === null ? { cuts: 0, lightSeconds: rules.visitTimes.lightSeconds } : rules.ways[way];
  return { person, part, way, cuts, cutsLeft: cuts, lightSeconds, lightSecondsLeft: lightSeconds, visit, answer: null };
}

const between = ([lowest, highest], random) => lowest + (highest - lowest) * random();

function pickCustomer(round, rules, random) {
  const { sign, arrival, visitTimes } = rules;
  const other = sign === 'wild' ? 'sealed' : 'wild';
  // 第一个人总是要招牌上的果子
  const way = round.arrivedCount === 0 || random() < arrival.signShare ? sign : other;
  const regular = REGULARS[way];
  if (round.elapsedSeconds >= visitTimes.regularSecond && !round.regularsSeen.includes(regular)) {
    return { person: regular, part: NAMED_NEIGHBOURS[regular].part, way };
  }
  return { ...pickStranger(random), way };
}

function nextArrivalDelay(elapsedSeconds, { ways, sign, arrival }, random) {
  const pace = elapsedSeconds >= arrival.rushSecond ? arrival.rushFactor : arrival.calmFactor;
  return ways[sign].arrivalSeconds * pace * between(arrival.spread, random);
}

// 以下的函数改变 next，它是这一步里新建的 round

// 每个坐着的邻居失去 seconds 秒的光，光熄灭的人离开
function drainLight(next, seconds, rules, happenings) {
  next.seats = next.seats.map((neighbour, seat) => {
    if (neighbour === null) return null;
    const lightSecondsLeft = Math.max(0, neighbour.lightSecondsLeft - seconds);
    if (lightSecondsLeft > 0) return { ...neighbour, lightSecondsLeft };
    // 有故事的客人离开的时候不带走钱，明天晚上再来
    const coins = neighbour.visit === null ? Math.min(next.coins, rules.light.lostCoins) : 0;
    next.lostCount += 1;
    next.coins -= coins;
    happenings.push({ id: 'lightOut', seat, neighbour, coins: -coins });
    return null;
  });
}

// 有故事的客人到了时刻就坐下一个空位，在所有人的前面；end 的 beat 不占位置
function receiveVisit(next, rules, random, happenings) {
  const [visit] = next.visitsLeft;
  if (visit === undefined || next.elapsedSeconds < visit.second) return;
  if (visit.beat === 'end') {
    next.visitsLeft = next.visitsLeft.slice(1);
    next.told = [...next.told, { story: visit.story, beat: 'end', answer: null }];
    happenings.push({ id: 'farewell', visit });
    return;
  }
  if (next.elapsedSeconds > rules.visitTimes.latestSecond) {
    next.visitsLeft = next.visitsLeft.slice(1);
    return;
  }
  // 两句故事里的话从不同时出现在画面上
  if (next.seats.some((neighbour) => neighbour !== null && neighbour.visit !== null)) return;
  const freeSeat = next.seats.indexOf(null);
  if (freeSeat === -1) return;
  next.visitsLeft = next.visitsLeft.slice(1);
  const neighbour = createNeighbour({ person: visit.person, part: NAMED_NEIGHBOURS[visit.person].part, way: null, visit }, rules);
  next.seats = replaceAt(next.seats, freeSeat, neighbour);
  happenings.push({ id: 'visit', seat: freeSeat, neighbour });
}

function receiveCustomer(next, seconds, rules, random, happenings) {
  next.nextArrivalSeconds -= seconds;
  if (next.nextArrivalSeconds > 0) return;
  next.nextArrivalSeconds = nextArrivalDelay(next.elapsedSeconds, rules, random);
  const freeSeats = next.seats.flatMap((neighbour, seat) => (neighbour === null ? [seat] : []));
  // 位置都坐满的时候，这个人继续往前走
  if (freeSeats.length === 0) return;
  // 第一个人站到刀的前面，刀在架子前面的时候坐第一个位置；后面的人随机坐一个空位
  const seat = next.arrivedCount === 0 ? Math.max(0, next.place) : freeSeats[Math.floor(random() * freeSeats.length)];
  const neighbour = createNeighbour(pickCustomer(next, rules, random), rules);
  next.seats = replaceAt(next.seats, seat, neighbour);
  next.arrivedCount += 1;
  if (REGULARS[neighbour.way] === neighbour.person) next.regularsSeen = [...next.regularsSeen, neighbour.person];
  happenings.push({ id: 'arrive', seat, neighbour });
}

// 被叫来的探照灯走近，然后扫过柜台。它拿走架子上的 wild；看见刀下面的 wild 时也拿走那一件，店铺付罚金，邻居留下来继续等。
// 之后电表从 0 开始
function moveSearchLight(next, seconds, rules, happenings) {
  const { lightSecondsLeft } = next.meter;
  if (lightSecondsLeft === null) return;
  const left = lightSecondsLeft - seconds;
  if (left > 0) {
    const isRinging = rules.bellSeconds > 0 && !next.meter.hasRung && left <= rules.bellSeconds;
    next.meter = { ...next.meter, lightSecondsLeft: left, hasRung: next.meter.hasRung || isRinging };
    if (isRinging) happenings.push({ id: 'bell' });
    return;
  }
  const { place } = next;
  const isCaught = isWildInSight(next);
  const fine = isCaught ? Math.min(next.coins, rules.meter.fineCoins) : 0;
  next.meter = QUIET_METER;
  const kept = next.shelf.filter((way) => way !== 'wild');
  // 从架子上拿走了几件
  const taken = next.shelf.length - kept.length;
  next.shelf = kept;
  next.coins -= fine;
  // 新的一件果子放上案板，光从头开始走
  if (isCaught) next.glowSeconds = 0;
  happenings.push(isCaught ? { id: 'caught', place, coins: -fine } : { id: 'checkPasses', place, taken });
}

// 架子前面正在切的那一件已经占着一个位置
const hasShelfRoom = ({ shelf, shelfPiece }, { shelfPlaces }) => shelf.length + (shelfPiece === null ? 0 : 1) < shelfPlaces;

function runMaker(next, seconds, rules, happenings) {
  if (!rules.tools.includes('maker') || !hasShelfRoom(next, rules)) return;
  next.makerSeconds -= seconds;
  if (next.makerSeconds > 0) return;
  next.makerSeconds = rules.maker[`${rules.sign}Seconds`];
  next.coins = Math.max(0, next.coins - rules.ways[rules.sign].cost);
  next.shelf = [...next.shelf, rules.sign];
  happenings.push({ id: 'made', way: rules.sign });
}

// 刀停在架子前面的时候，案板上放好招牌上的那一种果子。探照灯要来的时候 wild 收在架子下面，所以转到架子前面总是安全的
function prepareShelfPiece(next, rules) {
  if (rules.sign === 'wild' && next.meter.lightSecondsLeft !== null) {
    next.shelfPiece = null;
    return;
  }
  if (next.place !== SHELF || next.shelfPiece !== null || !hasShelfRoom(next, rules)) return;
  const { cuts } = rules.ways[rules.sign];
  next.shelfPiece = { way: rules.sign, cuts, cutsLeft: cuts };
}

// 时间前进 seconds 秒
export function advanceRound(round, seconds, rules, random) {
  const happenings = [];
  const hadPiece = pieceUnderKnife(round) !== null;
  const next = {
    ...round,
    elapsedSeconds: round.elapsedSeconds + seconds,
    secondsLeft: Math.max(0, round.secondsLeft - seconds),
    stuckSecondsLeft: Math.max(0, round.stuckSecondsLeft - seconds),
    restSecondsLeft: Math.max(0, round.restSecondsLeft - seconds),
  };
  drainLight(next, seconds, rules, happenings);
  receiveVisit(next, rules, random, happenings);
  receiveCustomer(next, seconds, rules, random, happenings);
  prepareShelfPiece(next, rules);
  next.glowSeconds = hadPiece && pieceUnderKnife(next) !== null ? round.glowSeconds + seconds : 0;
  moveSearchLight(next, seconds, rules, happenings);
  runMaker(next, seconds, rules, happenings);
  return { round: next, happenings };
}

// 转到另一个 place。每一件切了一半的果子留在它的主人面前，架子前面还没有切过的那一件收起来
export function turnTo(round, place) {
  if (round.finished || place === round.place) return { round, happenings: [] };
  const { shelfPiece } = round;
  const isBegun = shelfPiece !== null && shelfPiece.cutsLeft < shelfPiece.cuts;
  return { round: { ...round, place, glowSeconds: 0, shelfPiece: isBegun ? shelfPiece : null }, happenings: [{ id: 'turn', place }] };
}

// 向左（-1）或者向右（1）转到下一个有人的位置，空着的位置跳过。架子总是在最左边；那个方向没有人的时候刀停在原来的地方
export function turnBy(round, direction) {
  for (let place = round.place + direction; place > SHELF && place < SEAT_COUNT; place += direction) {
    if (round.seats[place] !== null) return turnTo(round, place);
  }
  return turnTo(round, direction < 0 ? SHELF : round.place);
}

// 电表数卖出的果子，现切的与现成的一样：wild 亮一个点，sealed 灭一个点。点全亮的时候探照灯被叫来，它来之前电表不再数
function countSale(meter, way, rules, random) {
  if (meter.lightSecondsLeft !== null) return meter;
  const lit = Math.max(0, meter.lit + (way === 'wild' ? 1 : -1));
  return { ...meter, lit, lightSecondsLeft: lit >= rules.meter.dots ? between(rules.meter.lightSeconds, random) : null };
}

// 一次卖出之后电表说的话：还差一个点，或者点已经全亮
function meterNews(before, after, { meter: { dots } }) {
  if (before.lightSecondsLeft === null && after.lightSecondsLeft !== null) return [{ id: 'check' }];
  return after.lit > before.lit && after.lit === dots - 1 ? [{ id: 'checkNear' }] : [];
}

// 刀前面的邻居得到果子，付钱离开。送给 Osric 的果子不经过电表
function handOver(round, rules, random) {
  const seat = round.place;
  const neighbour = facedNeighbour(round);
  const isGift = neighbour.answer === 'serve';
  const thanks = !isGift && lightShare(neighbour) > rules.light.thanksLightShare ? rules.light.thanksCoins : 0;
  const coins = isGift ? 0 : rules.ways[neighbour.way].pay + thanks;
  const meter = isGift ? round.meter : countSale(round.meter, neighbour.way, rules, random);
  return {
    round: {
      ...round,
      seats: replaceAt(round.seats, seat, null),
      glowSeconds: 0,
      restSecondsLeft: rules.knife.restSeconds,
      coins: round.coins + coins,
      meter,
      servedWays: [...round.servedWays, neighbour.way],
    },
    happenings: [{ id: 'sale', seat, neighbour, coins, thanks, isGift }, ...meterNews(round.meter, meter, rules)],
  };
}

// 篮子：切开的 wild 多出一件放在架子上
const withBasket = (round, way, rules) =>
  way === 'wild' && rules.tools.includes('basket') && hasShelfRoom(round, rules) ? { ...round, shelf: [...round.shelf, 'wild'] } : round;

// 按一次刀。结果是 cut（clean cut）、dull（刀卡住）、refused（现在没有作用），递出果子的时候还有 sale
export function pressKnife(round, rules, random) {
  const { place } = round;
  const ready = isKnifeFree(round) ? readySource(round) : null;
  if (ready !== null) {
    const { way } = facedNeighbour(round);
    const taken = ready === 'box' ? { ...round, boxLeft: round.boxLeft - 1 } : { ...round, shelf: removeAt(round.shelf, round.shelf.indexOf(way)) };
    const served = handOver(taken, rules, random);
    return { round: served.round, happenings: [{ id: 'handed', seat: place, way }, ...served.happenings] };
  }
  if (!canCut(round)) return { round, happenings: [{ id: 'refused', place }] };

  const piece = pieceUnderKnife(round);
  const { way, cuts } = piece;
  if (!isGlowUnderKnife(round, rules)) {
    return { round: { ...round, dullCuts: round.dullCuts + 1, stuckSecondsLeft: rules.knife.stuckSeconds }, happenings: [{ id: 'dull', place }] };
  }

  const isFirstCut = piece.cutsLeft === cuts;
  const isGift = piece.answer === 'serve';
  // Wenna 的手在玩家切第一刀的时候一起切一刀，最后一刀总是玩家的
  const isHelped = way === 'sealed' && isFirstCut && cuts > 1 && round.handLeft > 0;
  const cutsLeft = Math.max(isHelped ? 1 : 0, piece.cutsLeft - (isHelped ? 2 : 1));
  const after = {
    ...round,
    cleanCuts: round.cleanCuts + 1,
    handLeft: round.handLeft - (isHelped ? 1 : 0),
    restSecondsLeft: rules.knife.restSeconds,
    coins: isFirstCut && !isGift ? Math.max(0, round.coins - rules.ways[way].cost) : round.coins,
  };
  // paid 是这一刀付出的进货的钱，只有第一刀付
  const cut = { id: 'cut', place, way, cutNumber: cuts - cutsLeft, isHelped, paid: round.coins - after.coins };
  if (place === SHELF) {
    if (cutsLeft > 0) return { round: { ...after, shelfPiece: { ...piece, cutsLeft } }, happenings: [cut] };
    const shelved = { ...after, shelfPiece: null, glowSeconds: 0, shelf: [...after.shelf, way] };
    return { round: withBasket(shelved, way, rules), happenings: [cut, { id: 'shelved', way }] };
  }
  if (cutsLeft > 0) return { round: { ...after, seats: replaceAt(round.seats, place, { ...piece, cutsLeft }) }, happenings: [cut] };
  const served = handOver(after, rules, random);
  return { round: withBasket(served.round, way, rules), happenings: [cut, ...served.happenings] };
}

// 回答刀前面那个有故事的客人，choice 是 0（上面的牌子）或 1（下面的牌子）。没有人在问的时候返回 refused
export function answerVisit(round, choice, rules) {
  const neighbour = facedNeighbour(round);
  if (round.finished || !isAsking(neighbour)) return { round, happenings: [{ id: 'refused', place: round.place }] };
  const { visit } = neighbour;
  const answer = visit.answers[choice];
  const told = [...round.told, { story: visit.story, beat: visit.beat, answer }];
  const happening = { id: 'answer', seat: round.place, neighbour, answer };
  if (answer === 'refuse') {
    return { round: { ...round, told, seats: replaceAt(round.seats, round.place, null) }, happenings: [happening] };
  }
  const way = answer === 'serve' ? 'wild' : answer;
  const { cuts } = rules.ways[way];
  return {
    round: {
      ...round,
      told,
      glowSeconds: 0,
      seats: replaceAt(round.seats, round.place, { ...neighbour, answer, way, cuts, cutsLeft: cuts }),
      // Osric 把电表拨回 0，已经被叫来的探照灯也不来了
      meter: answer === 'serve' ? QUIET_METER : round.meter,
    },
    happenings: [happening],
  };
}

// 一夜还在进行时返回 false
export const isNightOver = ({ secondsLeft }) => secondsLeft === 0;
