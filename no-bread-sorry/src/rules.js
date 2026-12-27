// 纯规则函数：只做计算，不依赖 Phaser，可以直接在 Node 里测试。
// 一局的状态是一个对象（round），改变状态的函数都返回新的 round，传入的 round 保持不变。
import { MODE_PLAYER_COUNTS } from './modes.js';

// 时钟由许多个 1/60 秒相加得到，两个时刻相差小于这个数值时算作同一刻
const CLOCK_TOLERANCE_SECONDS = 1e-6;
const isReached = (atSeconds, round) => atSeconds <= round.elapsedSeconds + CLOCK_TOLERANCE_SECONDS;

const between = (random, [low, high]) => low + (high - low) * random();
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

// 一局里的全部照片，每一项是 { at, lampAt }：拍照的时刻与灯亮起的时刻。
// 间隔先随机抽出，再按比例调整到最后一张正好在一局的末尾；调整之后有一个间隔超出范围时重新抽
function drawPhotos(random, { roundSeconds, photo }) {
  const [shortest, longest] = photo.gapSeconds;
  let gaps;
  do {
    const drawn = Array.from({ length: photo.count - 1 }, () => between(random, photo.gapSeconds));
    const scale = (roundSeconds - photo.firstSeconds) / drawn.reduce((sum, gap) => sum + gap, 0);
    gaps = drawn.map((gap) => gap * scale);
  } while (gaps.some((gap) => gap < shortest || gap > longest));
  const times = [photo.firstSeconds];
  for (const gap of gaps) times.push(times.at(-1) + gap);
  times[times.length - 1] = roundSeconds;
  return times.map((at) => ({ at, lampAt: at - between(random, photo.lampSeconds) }));
}

function createPlayerState({ x, y }, tuning) {
  return {
    x,
    y,
    belief: tuning.belief.full,
    // 朝着下一级 belief 已经过去的时间，belief 是满的时候它不走
    beliefSeconds: 0,
    hasBread: false,
    restSecondsLeft: 0,
    // 最近一次吹哨的时候等着的是第几张照片，还没有吹过时是 null
    lastWhistlePhotoIndex: null,
    photos: 0,
    whistles: 0,
    emptyWhistles: 0,
    breads: 0,
  };
}

// mode 是 MODE_PLAYER_COUNTS 里的 id；players 按玩家编号排列，第 0 项是玩家 1。
// random 返回 0 到 1 的随机数。一局的全部偶然事件在这里抽好，所以之后的每一步都是纯计算：
//   chance.photos       说明见 drawPhotos
//   chance.breadPlaces  第二块起每一块面包的位置
//   chance.ties         两个玩家同时做到一件事的时候，依次用来决定谁在前面
// birds 的每一项是 { owner, landsAt, hearsAt, refusesUntil, refusedPlayer }，时刻都从一局的开始算起：
//   owner 是玩家编号，还在广场上时是 null；landsAt 之前它在飞；hearsAt 之前它听不见哨声；
//   refusesUntil 之前它显示出拒绝 refusedPlayer 的样子
export function createRoundState(mode, random, tuning) {
  const playerCount = MODE_PLAYER_COUNTS[mode];
  if (playerCount === undefined) throw new Error(`Unknown mode "${mode}"`);
  const breadCount = Math.ceil(tuning.roundSeconds / tuning.bread.returnSeconds);
  const tieCount = breadCount + 1 + Math.ceil(tuning.roundSeconds / tuning.whistle.restSeconds);
  return {
    mode,
    players: tuning.player.startPlaces.slice(0, playerCount).map((place) => createPlayerState(place, tuning)),
    birds: Array.from({ length: tuning.bird.count }, () => ({ owner: null, landsAt: 0, hearsAt: 0, refusesUntil: 0, refusedPlayer: null })),
    // 广场上的面包，有人带着它或者它还没有回来时是 null
    bread: tuning.bread.firstPlace,
    breadReturnsAt: null,
    breadsPlaced: 0,
    tiesDrawn: 0,
    photoIndex: 0,
    lastPhotoWinner: null,
    secondsLeft: tuning.roundSeconds,
    openingSecondsLeft: tuning.opening.safeSeconds,
    elapsedSeconds: 0,
    finished: false,
    chance: {
      photos: drawPhotos(random, tuning),
      breadPlaces: Array.from({ length: breadCount }, () => ({ x: between(random, tuning.bread.xRange), y: between(random, tuning.bread.yRange) })),
      ties: Array.from({ length: tieCount }, () => random()),
    },
  };
}

const replacePlayer = (round, index, changes) => ({
  ...round,
  players: round.players.map((player, position) => (position === index ? { ...player, ...changes } : player)),
});

// 两个玩家在同一步里做到同一件事：抽出先后。返回 { round, order }，order 是玩家编号的次序
function drawOrder(round) {
  const order = round.chance.ties[round.tiesDrawn] < 0.5 ? [0, 1] : [1, 0];
  return { round: { ...round, tiesDrawn: round.tiesDrawn + 1 }, order };
}

export const canHear = (round, bird) => isReached(bird.hearsAt, round);
export const isLanded = (round, bird) => isReached(bird.landsAt, round);
export const isRefusing = (round, bird) => !isReached(bird.refusesUntil, round);

// 灯亮着，下一张照片很快就要拍
export function isLampOn(round) {
  const photo = round.chance.photos[round.photoIndex];
  return photo !== undefined && isReached(photo.lampAt, round);
}

// 有多少只鸟相信玩家现在的哨声。口袋里有面包时全部的鸟都相信
export const countBelievers = ({ hasBread, belief }, tuning) => (hasBread ? tuning.bird.count : belief * tuning.belief.birdsPerStep);

// 头上已经落下的鸟，照片里只有它们算数
export const countLandedBirds = (round, index) => round.birds.filter((bird) => bird.owner === index && isLanded(round, bird)).length;

// 时间前进 seconds 秒：时钟、哨子的停顿、belief 的恢复、面包的出现
export function advanceClock(round, seconds, tuning) {
  const elapsedSeconds = round.elapsedSeconds + seconds;
  const passed = {
    ...round,
    elapsedSeconds,
    secondsLeft: Math.max(0, round.secondsLeft - seconds),
    openingSecondsLeft: Math.max(0, round.openingSecondsLeft - seconds),
    players: round.players.map((player) => {
      const restSecondsLeft = Math.max(0, player.restSecondsLeft - seconds);
      if (player.belief === tuning.belief.full) return { ...player, restSecondsLeft };
      const beliefSeconds = player.beliefSeconds + seconds;
      const isReturned = beliefSeconds + CLOCK_TOLERANCE_SECONDS >= tuning.belief.returnSeconds;
      return { ...player, restSecondsLeft, beliefSeconds: isReturned ? 0 : beliefSeconds, belief: player.belief + (isReturned ? 1 : 0) };
    }),
  };
  if (passed.breadReturnsAt === null || !isReached(passed.breadReturnsAt, passed)) return passed;
  return { ...passed, bread: passed.chance.breadPlaces[passed.breadsPlaced], breadsPlaced: passed.breadsPlaced + 1, breadReturnsAt: null };
}

// moves[index] 是玩家 index 的移动方向 { x, y }，长度从 0 到 1。玩家立刻达到自己的速度，可以穿过彼此
export function walk(round, moves, seconds, tuning) {
  const { left, right, top, bottom } = tuning.field;
  const stride = tuning.player.speed * seconds;
  return {
    ...round,
    players: round.players.map((player, index) => ({
      ...player,
      x: clamp(player.x + moves[index].x * stride, left, right),
      y: clamp(player.y + moves[index].y * stride, top, bottom),
    })),
  };
}

// 玩家 index 现在按下动作键，哨声会响。belief 是 0 的时候哨声照样响，只是没有鸟相信它
export const canWhistle = (round, index) =>
  !round.finished && round.openingSecondsLeft < CLOCK_TOLERANCE_SECONDS && round.players[index].restSecondsLeft < CLOCK_TOLERANCE_SECONDS;

// 吹哨的样子正在显示
export const isWhistling = ({ restSecondsLeft }, tuning) => restSecondsLeft > tuning.whistle.restSeconds - tuning.whistle.showSeconds;

// 玩家 index 吹哨，整个广场都听得见。先是对手帽子上的鸟，然后是广场上的，最后是他自己的。
// 返回 { round, believers, answeredCount, refusingBirds }：
//   believers      有多少只鸟相信这一次哨声，见 countBelievers
//   answeredCount  回答了哨声的鸟的数量，他自己帽子上被再次叫到的鸟也在里面
//   refusingBirds  听见了、却不相信他的鸟的编号；他自己帽子上的鸟不在里面
export function whistle(round, index, tuning) {
  const now = round.elapsedSeconds;
  const { flightSeconds, peckSeconds, refuseSeconds } = tuning.bird;
  const player = round.players[index];
  const believers = countBelievers(player, tuning);
  const birds = [...round.birds];
  let callsLeft = believers;
  for (const owner of [1 - index, null, index]) {
    birds.forEach((bird, position) => {
      if (callsLeft === 0 || bird.owner !== owner || !canHear(round, bird)) return;
      callsLeft -= 1;
      const landsAt = owner === index ? bird.landsAt : now + flightSeconds;
      birds[position] = { ...bird, owner: index, landsAt, hearsAt: now + flightSeconds + peckSeconds, refusesUntil: 0, refusedPlayer: null };
    });
  }
  const refusingBirds = birds.flatMap((bird, position) => (bird.owner !== index && canHear(round, bird) ? [position] : []));
  for (const position of refusingBirds) birds[position] = { ...birds[position], refusesUntil: now + refuseSeconds, refusedPlayer: index };

  const usesBread = player.hasBread;
  const next = replacePlayer(round, index, {
    belief: usesBread ? tuning.belief.full : Math.max(0, player.belief - 1),
    // 没有鸟相信的哨声不打断 belief 的恢复
    beliefSeconds: believers > 0 ? 0 : player.beliefSeconds,
    hasBread: false,
    restSecondsLeft: tuning.whistle.restSeconds,
    lastWhistlePhotoIndex: round.photoIndex,
    whistles: player.whistles + 1,
    emptyWhistles: player.emptyWhistles + (usesBread ? 0 : 1),
  });
  return {
    round: { ...next, birds, breadReturnsAt: usesBread ? now + tuning.bread.returnSeconds : next.breadReturnsAt },
    believers,
    answeredCount: believers - callsLeft,
    refusingBirds,
  };
}

// 走到面包旁边的玩家把它放进口袋。返回 { round, taker }，没有人拿到时 taker 是 null
export function takeBread(round, tuning) {
  const { bread } = round;
  if (bread === null) return { round, taker: null };
  const isNear = ({ x, y }) => Math.hypot(x - bread.x, y - bread.y) <= tuning.bread.range;
  const near = round.players.flatMap((player, index) => (isNear(player) ? [index] : []));
  if (near.length === 0) return { round, taker: null };
  const drawn = near.length === 1 ? { round, order: near } : drawOrder(round);
  const [taker] = drawn.order;
  const next = replacePlayer(drawn.round, taker, { hasBread: true, breads: round.players[taker].breads + 1 });
  return { round: { ...next, bread: null }, taker };
}

// 到了拍照的时刻：头上落下的鸟更多的玩家得到这张照片。返回 { round, isTaken, winner }，数量相同时 winner 是 null
export function takePhoto(round) {
  const photo = round.chance.photos[round.photoIndex];
  if (photo === undefined || !isReached(photo.at, round)) return { round, isTaken: false, winner: null };
  const [first, second] = round.players.map((player, index) => countLandedBirds(round, index));
  const next = { ...round, photoIndex: round.photoIndex + 1 };
  if (first === second) return { round: next, isTaken: true, winner: null };
  const winner = first > second ? 0 : 1;
  return { round: { ...replacePlayer(next, winner, { photos: round.players[winner].photos + 1 }), lastPhotoWinner: winner }, isTaken: true, winner };
}

// 一局前进一步，次序是 belief、移动、哨声、面包、照片。inputs[index] 是 { move: { x, y }, whistles }，whistles 表示这一步里按下了动作键。
// 返回 { round, happenings }，happenings 是这一步里发生的事，按发生的次序排列，每一项的 type 是：
//   'lamp'                                                         灯亮了
//   'resting'  player                                              哨子正在停顿，这次按下没有作用
//   'whistle'  player, believers, answeredCount, refusingBirds     说明见 whistle
//   'bread'    player                                              拿到面包
//   'photo'    winner                                              拍了一张照片
export function stepRound(before, seconds, inputs, tuning) {
  const happenings = [];
  let round = advanceClock(before, seconds, tuning);
  if (!isLampOn(before) && isLampOn(round)) happenings.push({ type: 'lamp' });
  round = walk(round, inputs.map(({ move }) => move), seconds, tuning);

  let whistlers = [];
  inputs.forEach(({ whistles }, index) => {
    if (!whistles) return;
    if (canWhistle(round, index)) whistlers.push(index);
    else happenings.push({ type: 'resting', player: index });
  });
  if (whistlers.length === 2) ({ round, order: whistlers } = drawOrder(round));
  for (const index of whistlers) {
    const { round: next, ...answer } = whistle(round, index, tuning);
    round = next;
    happenings.push({ type: 'whistle', player: index, ...answer });
  }

  const { round: supplied, taker } = takeBread(round, tuning);
  if (taker !== null) happenings.push({ type: 'bread', player: taker });
  const { round: next, isTaken, winner } = takePhoto(supplied);
  if (isTaken) happenings.push({ type: 'photo', winner });
  return { round: next, happenings };
}

// 照片更多的玩家领先；照片一样多时，最后一张有主人的照片决定。还没有这样的照片时是 null
export function leaderOf({ players: [first, second], lastPhotoWinner }) {
  if (first.photos === second.photos) return lastPhotoWinner;
  return first.photos > second.photos ? 0 : 1;
}

// 一局还在进行时返回 null。一局只由时钟结束，最后一张照片在同一刻
export const roundEndReason = (round) => (round.secondsLeft < CLOCK_TOLERANCE_SECONDS ? 'timeUp' : null);

// 结算：每个玩家的成绩，以及获胜的玩家编号，平局时 leader 是 null。
// isDecidedByLastPhoto 表示照片一样多，最后一张照片决定了胜负
export function roundResult(round, reason) {
  const [first, second] = round.players;
  const leader = leaderOf(round);
  return {
    reason,
    mode: round.mode,
    players: round.players.map(({ photos, whistles, emptyWhistles, breads }) => ({ photos, whistles, emptyWhistles, breads })),
    leader,
    isDecidedByLastPhoto: leader !== null && first.photos === second.photos,
  };
}

// 一次点按是否算作 tap：按下时间短，并且手指几乎没有移动
export function isTap(durationMilliseconds, travel, tuning) {
  return durationMilliseconds <= tuning.input.tapMilliseconds && travel <= tuning.input.tapTravel;
}
