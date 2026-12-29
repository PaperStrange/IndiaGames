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
//   moths        { perched, swarmSecondsLeft, coverSecondsLeft }：灯旁边坐着几只飞蛾；蛾群多久之后落下，没有出发的时候是 null；
//                喝过光的蛾群还要盖住案板多久
//   vineLeft, handLeft                 藤上还剩几件，Wenna 的手今晚还能帮几次
//   visitsLeft   还没有来的有故事的客人；told 是今晚说出了的 beat：[{ story, beat, answer }]
//   regularsSeen 今晚来过的 REGULARS
//   coins, servedWays, lostCount, cleanCuts, dullCuts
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
    moths: { perched: 0, swarmSecondsLeft: null, coverSecondsLeft: 0 },
    vineLeft: rules.vinePieces,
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

export const isKnifeFree = (round) =>
  !round.finished && round.stuckSecondsLeft === 0 && round.restSecondsLeft === 0 && round.moths.coverSecondsLeft === 0;

// 刀能够落下：案板上有果子，刀没有卡住，也不在休息，飞蛾没有盖住案板
export const canCut = (round) => isKnifeFree(round) && pieceUnderKnife(round) !== null;

// 刀前面的邻居想要的果子有一件现成的：藤上的先用，然后是架子上的。这时任何一次按下都把它递过去
export function readySource(round) {
  const neighbour = facedNeighbour(round);
  if (neighbour === null || isAsking(neighbour)) return null;
  if (neighbour.way === 'wild' && round.vineLeft > 0) return 'vine';
  return round.shelf.includes(neighbour.way) ? 'shelf' : null;
}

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

// 每个坐着的邻居失去 secondsOf(neighbour) 秒的光，光熄灭的人离开
function drainLight(next, secondsOf, rules, happenings) {
  next.seats = next.seats.map((neighbour, seat) => {
    if (neighbour === null) return null;
    const lightSecondsLeft = Math.max(0, neighbour.lightSecondsLeft - secondsOf(neighbour));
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

// 蛾群落下。刀下面摆着 wild 的时候它们喝每个人的光，也喝掉架子上的 wild；没有 wild 摆着的时候飞过去
function moveMoths(next, seconds, rules, happenings) {
  const { swarmSecondsLeft } = next.moths;
  next.moths = { ...next.moths, coverSecondsLeft: Math.max(0, next.moths.coverSecondsLeft - seconds) };
  if (swarmSecondsLeft === null) return;
  const left = swarmSecondsLeft - seconds;
  const { drinkBlocks } = rules.moths;
  if (left > 0) {
    next.moths = { ...next.moths, swarmSecondsLeft: left };
    return;
  }
  const isDrinking = drinkBlocks > 0 && pieceUnderKnife(next)?.way === 'wild';
  // 喝过光的蛾群盖住案板，这段时间里刀不能落下
  next.moths = { perched: 0, swarmSecondsLeft: null, coverSecondsLeft: isDrinking ? rules.moths.coverSeconds : 0 };
  happenings.push({ id: isDrinking ? 'swarmDrinks' : 'swarmPasses' });
  if (!isDrinking) return;
  next.shelf = next.shelf.filter((way) => way !== 'wild');
  // 光被喝完的人离开；有故事的客人总是留下最后的一点光
  drainLight(next, ({ visit, lightSeconds, lightSecondsLeft }) => {
    const drunkSeconds = (drinkBlocks / rules.light.blocks) * lightSeconds;
    return visit === null ? drunkSeconds : Math.min(drunkSeconds, lightSecondsLeft / 2);
  }, rules, happenings);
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

// 刀停在架子前面的时候，案板上放好招牌上的那一种果子。蛾群飞着的时候 wild 收在架子下面，所以转到架子前面总是安全的
function prepareShelfPiece(next, rules) {
  if (rules.sign === 'wild' && next.moths.swarmSecondsLeft !== null) {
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
  drainLight(next, () => seconds, rules, happenings);
  receiveVisit(next, rules, random, happenings);
  receiveCustomer(next, seconds, rules, random, happenings);
  prepareShelfPiece(next, rules);
  moveMoths(next, seconds, rules, happenings);
  runMaker(next, seconds, rules, happenings);
  next.glowSeconds = hadPiece && pieceUnderKnife(next) !== null ? round.glowSeconds + seconds : 0;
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

// 光只从切开的 wild 里漏出来：刀切完一件 wild 来一只飞蛾，切完一件 sealed 走一只。现成的果子不改变飞蛾
function countMoths(moths, way, rules, random) {
  if (moths.swarmSecondsLeft !== null) return moths;
  const perched = Math.max(0, moths.perched + (way === 'wild' ? 1 : -1));
  return { ...moths, perched, swarmSecondsLeft: perched >= rules.moths.perches ? between(rules.moths.arriveSeconds, random) : null };
}

// 刀前面的邻居得到果子，付钱离开
function handOver(round, rules) {
  const seat = round.place;
  const neighbour = facedNeighbour(round);
  const isGift = neighbour.answer === 'serve';
  const thanks = !isGift && lightShare(neighbour) > rules.light.thanksLightShare ? rules.light.thanksCoins : 0;
  const coins = isGift ? 0 : rules.ways[neighbour.way].pay + thanks;
  return {
    round: {
      ...round,
      seats: replaceAt(round.seats, seat, null),
      glowSeconds: 0,
      restSecondsLeft: rules.knife.restSeconds,
      coins: round.coins + coins,
      servedWays: [...round.servedWays, neighbour.way],
    },
    happening: { id: 'sale', seat, neighbour, coins, thanks },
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
    const taken = ready === 'vine' ? { ...round, vineLeft: round.vineLeft - 1 } : { ...round, shelf: removeAt(round.shelf, round.shelf.indexOf(way)) };
    const { round: served, happening } = handOver(taken, rules);
    return { round: served, happenings: [{ id: 'handed', seat: place, way }, happening] };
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
    moths: cutsLeft > 0 || isGift ? round.moths : countMoths(round.moths, way, rules, random),
  };
  // paid 是这一刀付出的进货的钱，只有第一刀付
  const cut = { id: 'cut', place, way, cutNumber: cuts - cutsLeft, isHelped, paid: round.coins - after.coins };
  // 灯旁边的位置坐满，蛾群出发。喝不到光的一夜它们只是飞过去
  const hasSwarmLeft = round.moths.swarmSecondsLeft === null && after.moths.swarmSecondsLeft !== null && rules.moths.drinkBlocks > 0;
  // 再来一只就坐满：在那一刀之前提醒一次
  const isSwarmNear = after.moths.perched > round.moths.perched && after.moths.perched === rules.moths.perches - 1 && rules.moths.drinkBlocks > 0;
  const swarm = [...(isSwarmNear ? [{ id: 'swarmNear' }] : []), ...(hasSwarmLeft ? [{ id: 'swarm' }] : [])];
  if (place === SHELF) {
    if (cutsLeft > 0) return { round: { ...after, shelfPiece: { ...piece, cutsLeft } }, happenings: [cut] };
    const shelved = { ...after, shelfPiece: null, glowSeconds: 0, shelf: [...after.shelf, way] };
    return { round: withBasket(shelved, way, rules), happenings: [cut, { id: 'shelved', way }, ...swarm] };
  }
  if (cutsLeft > 0) return { round: { ...after, seats: replaceAt(round.seats, place, { ...piece, cutsLeft }) }, happenings: [cut] };
  const { round: served, happening } = handOver(after, rules);
  return { round: withBasket(served, way, rules), happenings: [cut, happening, ...swarm] };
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
      // Osric 把坐在灯旁边的飞蛾带走
      moths: answer === 'serve' ? { ...round.moths, perched: 0, swarmSecondsLeft: null } : round.moths,
    },
    happenings: [happening],
  };
}

// 一夜还在进行时返回 false
export const isNightOver = ({ secondsLeft }) => secondsLeft === 0;
