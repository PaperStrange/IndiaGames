// 纯规则函数：只做计算，不依赖 Phaser。step 返回新的 round，传入的 round 保持不变。
// 两个工人握着一块刚性的玻璃。玻璃的 pose（中心、方向、速度、转速）是唯一的来源，
// 工人的位置由 pose 算出，所以两人之间的距离始终等于玻璃的长度，两人对拉时也没有来回修正。
// 方向 along 是从玩家 1 指向玩家 2 的单位向量。它只用加减乘除来转动：Math.sin 与 Math.cos 的最后一位小数
// 在不同的 JavaScript 引擎里可以不同，加减乘除在每个引擎里相同，所以同样的 seed 与按键在每个浏览器里得到同样的一局。
import { tuningForRound } from './tuning.js';

const NO_MOVE = { x: 0, y: 0 };

// 玩家 2 走在前面，前面有地方，所以他先拉
const FIRST_PULLER = 1;
// 沿着玻璃的用力至少是全部的这么多，才算朝这个方向走
const LEAST_PULL = 0.3;

// mulberry32：返回 [0, 1) 的数与下一个 seed
export function nextRandom(seed) {
  const nextSeed = (seed + 0x6d2b79f5) >>> 0;
  let mixed = nextSeed;
  mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
  mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
  return { value: ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296, seed: nextSeed };
}

export function laneBounds(laneIndex, tuning) {
  const { bankWidth, laneWidth, islandWidth } = tuning.street;
  const left = bankWidth + laneIndex * (laneWidth + islandWidth);
  return { left, right: left + laneWidth, center: left + laneWidth / 2 };
}

export function workerPositions(pose, tuning) {
  const halfX = (pose.along.x * tuning.pane.length) / 2;
  const halfY = (pose.along.y * tuning.pane.length) / 2;
  return [
    { x: pose.x - halfX, y: pose.y - halfY },
    { x: pose.x + halfX, y: pose.y + halfY },
  ];
}

function clamp(value, low, high) {
  return Math.min(high, Math.max(low, value));
}

// 新玻璃在出发的一侧，两人前后站成一排，玩家 1 在左，玩家 2 在右
function depotPose(direction, tuning) {
  const { left, right } = tuning.field;
  const reach = tuning.worker.radius + tuning.pane.length / 2 + 1;
  return { x: direction > 0 ? left + reach : right - reach, y: tuning.pane.startY, along: { x: 1, y: 0 }, velocityX: 0, velocityY: 0, spin: 0 };
}

function createWorkers(pose, tuning) {
  return workerPositions(pose, tuning).map((position) => ({
    ...position,
    lifting: false,
    liftedSeconds: 0,
    height: 0,
    armSecondsLeft: tuning.lift.armSeconds,
    tiredSecondsLeft: 0,
  }));
}

function createPane() {
  return { tiltSeconds: 0, tiltPlayer: null, vehiclesUnder: 0 };
}

function drawGap(kind, seed, tuning) {
  const { gapSeconds, longGapSeconds, longGapShare } = tuning.traffic[kind];
  const choice = nextRandom(seed);
  const [low, high] = choice.value < longGapShare ? longGapSeconds : gapSeconds;
  const amount = nextRandom(choice.seed);
  return { seconds: low + (high - low) * amount.value, seed: amount.seed };
}

// 清空第一条车道，让它的第一辆车在 firstAtGlassSeconds 时开到新玻璃所在的高度
function openFirstLane(round) {
  const { tuning } = round;
  const { entryDistance, firstAtGlassSeconds } = tuning.traffic;
  const lanes = round.lanes.map((lane, index) => {
    if (index !== 0) return lane;
    const distanceInView = lane.heading > 0 ? tuning.pane.startY : tuning.view.height - tuning.pane.startY;
    const driveSeconds = (entryDistance + distanceInView) / tuning.vehicles[lane.kind].speed;
    return { ...lane, nextVehicleSeconds: firstAtGlassSeconds - driveSeconds };
  });
  return { ...round, lanes, vehicles: round.vehicles.filter((vehicle) => vehicle.lane !== 0) };
}

// 这一局要送到的玻璃。panesGiven 是街让给两个人的块数（见 sitting.js 的 panesGivenIn），至少留下一块
export const panesNeededFor = ({ targetPanes, extraPanes }, panesGiven) => Math.max(1, targetPanes + extraPanes - panesGiven);

// secondVersion：tuning.js 里 SECOND_VERSION 的名字的数组。startsClosed：第一条车道关着，见 advanceClosedLane
export function createRoundState(roundName, seed, secondVersion = [], panesGiven = 0, startsClosed = false) {
  const tuning = tuningForRound(roundName, secondVersion);
  const pose = depotPose(1, tuning);
  let round = {
    roundName,
    tuning,
    randomSeed: seed >>> 0,
    elapsedSeconds: 0,
    secondsLeft: tuning.roundSeconds,
    panesNeeded: panesNeededFor(tuning, panesGiven),
    direction: 1,
    delivered: 0,
    smashed: 0,
    smashedBy: [0, 0],
    // 最近一次打碎：{ cause, player, ends }，ends 是那一刻玻璃两端脚下的位置
    lastSmash: null,
    phase: 'carry',
    phaseSecondsLeft: 0,
    pose,
    workers: createWorkers(pose, tuning),
    pane: createPane(),
    lanes: tuning.laneKinds.map((kind, index) => ({
      kind,
      heading: tuning.street.laneHeadings[index],
      ...laneBounds(index, tuning),
      nextVehicleSeconds: 0,
    })),
    vehicles: [],
    nextVehicleId: 1,
    // 车道关着的时候是 { puller, pulledDistances, secondsLeft }：puller 是轮到拉的玩家，
    // pulledDistances[player] 是他把搭档拉动的距离，secondsLeft 之后车道自己打开
    closedLane: startsClosed ? { puller: FIRST_PULLER, pulledDistances: [0, 0], secondsLeft: tuning.closedLane.longestSeconds } : null,
    // 车道打开之后围栏还留着的时间
    openingSecondsLeft: 0,
    finished: false,
    won: false,
  };
  // 每条车道的第一辆车错开出发，再让车流先走 8 秒，开局时街上已经有车
  const lanes = round.lanes.map((lane) => {
    const start = nextRandom(round.randomSeed);
    round = { ...round, randomSeed: start.seed };
    return { ...lane, nextVehicleSeconds: start.value * 2 };
  });
  round = { ...round, lanes };
  for (let count = 0; count < 8 * 60; count += 1) round = advanceTraffic(round, 1 / 60, []).round;
  return openFirstLane(round);
}

// 车头所在的 y。heading 为 1 时向下开，y 是车身中心
function vehicleShape(vehicle, tuning) {
  return tuning.vehicles[vehicle.kind];
}

export function overlapsVehicle(position, vehicle, round) {
  const shape = vehicleShape(vehicle, round.tuning);
  const { radius } = round.tuning.worker;
  const nearX = clamp(position.x, round.lanes[vehicle.lane].center - shape.width / 2, round.lanes[vehicle.lane].center + shape.width / 2);
  const nearY = clamp(position.y, vehicle.y - shape.length / 2, vehicle.y + shape.length / 2);
  // 1e-6 只吸收浮点误差，刚好碰到不算重叠
  return Math.hypot(position.x - nearX, position.y - nearY) < radius - 1e-6;
}

// 车沿自己的方向走 distance 之后会不会压到工人；返回碰到之前还能走的距离
function freeDistance(vehicle, distance, position, round) {
  const shape = vehicleShape(vehicle, round.tuning);
  const { radius } = round.tuning.worker;
  const sideDistance = Math.max(0, Math.abs(position.x - round.lanes[vehicle.lane].center) - shape.width / 2);
  if (sideDistance >= radius) return distance;
  const ahead = (position.y - vehicle.y) * vehicle.heading;
  if (ahead <= 0) return distance;
  const contact = ahead - shape.length / 2 - Math.sqrt(radius * radius - sideDistance * sideDistance);
  return Math.min(distance, Math.max(0, contact));
}

// 车流前进一步。车碰到工人时停在碰到的位置，后面的车排队；返回被碰到的工人编号
function advanceTraffic(round, seconds, workers) {
  const { tuning } = round;
  const { entryDistance, queueDistance } = tuning.traffic;
  let { randomSeed, nextVehicleId } = round;
  const hits = [];
  const vehicles = [];
  const lanes = round.lanes.map((lane, laneIndex) => {
    // 关着的车道没有车，下一辆车的时间也停着
    if (laneIndex === 0 && round.closedLane !== null) return lane;
    let frontRear = Infinity;
    for (const vehicle of round.vehicles) {
      if (vehicle.lane !== laneIndex) continue;
      const shape = vehicleShape(vehicle, tuning);
      let distance = shape.speed * seconds;
      const travelled = vehicle.y * lane.heading;
      distance = Math.min(distance, Math.max(0, frontRear - queueDistance - shape.length / 2 - travelled));
      workers.forEach((worker, player) => {
        const free = freeDistance(vehicle, distance, worker, round);
        if (free < distance) {
          distance = free;
          hits.push(player);
        }
      });
      const y = vehicle.y + distance * lane.heading;
      frontRear = y * lane.heading - shape.length / 2;
      const hasLeft = lane.heading > 0 ? y > tuning.view.height + shape.length : y < -shape.length;
      if (!hasLeft) vehicles.push({ ...vehicle, y });
    }
    const nextVehicleSeconds = lane.nextVehicleSeconds - seconds;
    if (nextVehicleSeconds > 0) return { ...lane, nextVehicleSeconds };
    const shape = tuning.vehicles[lane.kind];
    const startDistance = entryDistance + shape.length / 2;
    const y = lane.heading > 0 ? -startDistance : tuning.view.height + startDistance;
    // 入口还排着队时，新车等到队伍前进之后再出发
    if (frontRear - queueDistance - shape.length / 2 < y * lane.heading) return { ...lane, nextVehicleSeconds: 0 };
    vehicles.push({ id: nextVehicleId, lane: laneIndex, kind: lane.kind, heading: lane.heading, y, underPane: false });
    nextVehicleId += 1;
    const gap = drawGap(lane.kind, randomSeed, tuning);
    randomSeed = gap.seed;
    return { ...lane, nextVehicleSeconds: shape.length / shape.speed + gap.seconds };
  });
  return { round: { ...round, lanes, vehicles, randomSeed, nextVehicleId }, hits };
}

function readMove(input) {
  const length = Math.hypot(input.x, input.y);
  return length > 1 ? { x: input.x / length, y: input.y / length } : { x: input.x, y: input.y };
}

// 举起自己这一端：高度、手臂的力气与疲劳
function advanceWorker(worker, input, seconds, tuning) {
  const { lift } = tuning;
  const tiredSecondsLeft = Math.max(0, worker.tiredSecondsLeft - seconds);
  const lifting = Boolean(input.lift) && tiredSecondsLeft === 0;
  const armChange = lifting ? -seconds : seconds * lift.armRecovery;
  const armSecondsLeft = clamp(worker.armSecondsLeft + armChange, 0, lift.armSeconds);
  const heightChange = (lifting ? seconds : -seconds) / lift.raiseSeconds;
  return {
    ...worker,
    lifting,
    liftedSeconds: lifting ? worker.liftedSeconds + seconds : 0,
    height: clamp(worker.height + heightChange, 0, 1),
    armSecondsLeft,
    tiredSecondsLeft: armSecondsLeft === 0 && lifting ? lift.tiredSeconds : tiredSecondsLeft,
  };
}

// 把单位向量转过 angle（弧度），长度保持 1。angle 在一步里不超过 0.04，转过的角度与它相差不到百万分之六
function turned({ x, y }, angle) {
  const half = angle / 2;
  const scale = 1 + half * half;
  const cosine = (1 - half * half) / scale;
  const sine = (2 * half) / scale;
  return { x: x * cosine - y * sine, y: x * sine + y * cosine };
}

// 每个工人想要自己这一端以某个速度移动。两端速度的平均值推动中心，垂直于玻璃的速度差转动玻璃，
// 沿着玻璃的速度差互相抵消。一个人横着走只移动自己这一端，一个人往前拖则两端都以一半的速度前进。
function advancePose(pose, workers, inputs, seconds, tuning, field) {
  const { walkSpeed, liftedWalkFactor, response, radius } = tuning.worker;
  const wishes = inputs.map((input, player) => {
    const move = readMove(input);
    const speed = walkSpeed * (workers[player].lifting ? liftedWalkFactor : 1);
    return { x: move.x * speed, y: move.y * speed };
  });
  const across = { x: -pose.along.y, y: pose.along.x };
  const wantedX = (wishes[0].x + wishes[1].x) / 2;
  const wantedY = (wishes[0].y + wishes[1].y) / 2;
  const wantedSpin = ((wishes[1].x - wishes[0].x) * across.x + (wishes[1].y - wishes[0].y) * across.y) / tuning.pane.length;
  const share = 1 - Math.exp(-response * seconds);
  const next = {
    velocityX: pose.velocityX + (wantedX - pose.velocityX) * share,
    velocityY: pose.velocityY + (wantedY - pose.velocityY) * share,
    spin: pose.spin + (wantedSpin - pose.spin) * share,
  };
  next.along = turned(pose.along, next.spin * seconds);
  next.x = pose.x + next.velocityX * seconds;
  next.y = pose.y + next.velocityY * seconds;
  // 场地的边界只平移中心，长度不变；朝边界的速度归零
  const halfX = Math.abs((next.along.x * tuning.pane.length) / 2) + radius;
  const halfY = Math.abs((next.along.y * tuning.pane.length) / 2) + radius;
  const x = clamp(next.x, field.left + halfX, field.right - halfX);
  const y = clamp(next.y, field.top + halfY, field.bottom - halfY);
  return {
    ...next,
    x,
    y,
    velocityX: x === next.x ? next.velocityX : 0,
    velocityY: y === next.y ? next.velocityY : 0,
  };
}

// 线段（玻璃）与车身矩形相交：Liang-Barsky
export function paneCrossesVehicle(ends, vehicle, round) {
  const shape = vehicleShape(vehicle, round.tuning);
  const { center } = round.lanes[vehicle.lane];
  const deltaX = ends[1].x - ends[0].x;
  const deltaY = ends[1].y - ends[0].y;
  let enter = 0;
  let leave = 1;
  const edges = [
    [-deltaX, ends[0].x - (center - shape.width / 2)],
    [deltaX, center + shape.width / 2 - ends[0].x],
    [-deltaY, ends[0].y - (vehicle.y - shape.length / 2)],
    [deltaY, vehicle.y + shape.length / 2 - ends[0].y],
  ];
  for (const [slope, distance] of edges) {
    if (slope === 0 && distance < 0) return false;
    if (slope < 0) enter = Math.max(enter, distance / slope);
    if (slope > 0) leave = Math.min(leave, distance / slope);
  }
  return enter < leave;
}

// cause：'worker'（工人被车碰到）、'low'（玻璃太低）、'tall'（车太高）、'slide'（一端滑落）
function smash(round, cause, player, events) {
  events.push({ type: 'smash', cause, player });
  const smashedBy = round.smashedBy.map((count, index) => count + (index === player ? 1 : 0));
  return {
    ...round,
    smashed: round.smashed + 1,
    smashedBy,
    lastSmash: { cause, player, ends: round.workers.map(({ x, y }) => ({ x, y })) },
    phase: 'smashed',
    phaseSecondsLeft: round.tuning.pane.smashSeconds,
    workers: round.workers.map((worker) => ({ ...worker, lifting: false, liftedSeconds: 0, height: 0 })),
  };
}

// 倒下的工人滑到最近的路边，离开车道
function slideOut(worker, round, seconds) {
  const { radius, slideOutSpeed } = round.tuning.worker;
  const lane = round.lanes.find(({ left, right }) => worker.x > left - radius && worker.x < right + radius);
  if (lane === undefined) return worker;
  const goalX = worker.x < lane.center ? lane.left - radius : lane.right + radius;
  const distance = clamp(goalX - worker.x, -slideOutSpeed * seconds, slideOutSpeed * seconds);
  return { ...worker, x: worker.x + distance };
}

function startNewPane(round, events) {
  events.push({ type: 'newPane' });
  const pose = depotPose(round.direction, round.tuning);
  return { ...round, phase: 'carry', phaseSecondsLeft: 0, pose, workers: createWorkers(pose, round.tuning), pane: createPane() };
}

function advanceSmashed(round, seconds, events) {
  const workers = round.workers.map((worker) => slideOut(worker, round, seconds));
  const next = advanceTraffic({ ...round, workers }, seconds, workers).round;
  const phaseSecondsLeft = round.phaseSecondsLeft - seconds;
  return phaseSecondsLeft > 0 ? { ...next, phaseSecondsLeft } : startNewPane(next, events);
}

function noteLifts(before, workers, pane, tuning, events) {
  workers.forEach((worker, player) => {
    if (!worker.lifting || before[player].lifting) return;
    const partner = workers[1 - player];
    // 两人在同一步按下时只有玩家 2 的事件带 together，一次合举只响一次
    const isFirstOfTwo = player === 0 && partner.lifting && !before[1].lifting;
    const isSecondOfTwo = !isFirstOfTwo && partner.lifting;
    const isInTime = partner.liftedSeconds <= tuning.lift.togetherSeconds;
    events.push({
      type: 'lift',
      player,
      strength: Math.min(tuning.lift.maxStrength, 1 + pane.vehiclesUnder),
      together: isSecondOfTwo && isInTime,
      late: isSecondOfTwo && !isInTime,
    });
  });
}

// 举着的手臂的力气降到 tiringSeconds：'tiring'，力气恢复到它以上之后才会再有一次。手臂用完了力气：'tired'
function noteTired(before, workers, { tiringSeconds }, events) {
  workers.forEach((worker, player) => {
    if (worker.lifting && before[player].armSecondsLeft > tiringSeconds && worker.armSecondsLeft <= tiringSeconds) events.push({ type: 'tiring', player });
    if (worker.tiredSecondsLeft > 0 && before[player].tiredSecondsLeft === 0) events.push({ type: 'tired', player });
  });
}

function advanceTilt(pane, workers, seconds, tuning, events) {
  const { clearHeight, creakSeconds } = tuning.lift;
  const isHigh = workers.map((worker) => worker.height >= clearHeight);
  if (isHigh[0] === isHigh[1]) return { ...pane, tiltSeconds: 0, tiltPlayer: null };
  // tiltPlayer 是低的那一端
  const tiltPlayer = isHigh[0] ? 1 : 0;
  const tiltSeconds = pane.tiltSeconds + seconds;
  if (pane.tiltSeconds < creakSeconds && tiltSeconds >= creakSeconds) events.push({ type: 'creak', player: tiltPlayer });
  return { ...pane, tiltSeconds, tiltPlayer };
}

// 围栏立着：第一条车道关着，或者刚刚打开
export const isFenced = ({ closedLane, openingSecondsLeft }) => closedLane !== null || openingSecondsLeft > 0;

// 第一条车道关着的一步，round 是走完这一步之后的状态，before 是这一步之前的 pose。
// 一个人沿着玻璃走、搭档没有朝同一个方向走的时候，玻璃移动的距离是他拉动搭档的距离，两个方向都算，谁先拉都算。
// 两个人都拉动过搭档之后，或者时间过了，车道打开，时钟从下一步开始走
function advanceClosedLane(round, before, inputs, seconds, events) {
  const { closedLane, pose, tuning } = round;
  const { pullDistances, tugRate, openingSeconds } = tuning.closedLane;
  const { along } = before;
  const moved = (pose.x - before.x) * along.x + (pose.y - before.y) * along.y;
  const pulls = inputs.map((input) => {
    const move = readMove(input);
    const pull = move.x * along.x + move.y * along.y;
    return Math.abs(pull) < LEAST_PULL ? 0 : Math.sign(pull);
  });
  const pulledDistances = closedLane.pulledDistances.map((distance, player) => {
    const isPulling = pulls[player] * moved > 0 && pulls[1 - player] !== pulls[player];
    const wanted = pullDistances[player];
    const pulled = isPulling ? Math.min(wanted, distance + Math.abs(moved)) : distance;
    if (distance < wanted && pulled >= wanted) events.push({ type: 'pulled', player: 1 - player });
    return pulled;
  });
  const isTug = pulls[0] * pulls[1] < 0;
  const secondsLeft = closedLane.secondsLeft - seconds * (isTug ? tugRate : 1);
  const puller = [FIRST_PULLER, 1 - FIRST_PULLER].find((player) => pulledDistances[player] < pullDistances[player]);
  if (puller === undefined || secondsLeft < 1e-9) {
    events.push({ type: 'laneOpens' });
    return { ...round, closedLane: null, openingSecondsLeft: openingSeconds };
  }
  return { ...round, closedLane: { puller, pulledDistances, secondsLeft } };
}

function advanceCarry(round, inputs, seconds, events) {
  const { tuning } = round;
  const hasFence = isFenced(round);
  const field = hasFence ? { ...tuning.field, right: tuning.closedLane.fieldRight } : tuning.field;
  const lifted = round.workers.map((worker, player) => advanceWorker(worker, inputs[player], seconds, tuning));
  noteLifts(round.workers, lifted, round.pane, tuning, events);
  noteTired(round.workers, lifted, tuning.lift, events);
  const pose = advancePose(round.pose, lifted, inputs, seconds, tuning, field);
  const places = workerPositions(pose, tuning);
  const walkedInto = places.findIndex((place) => round.vehicles.some((vehicle) => overlapsVehicle(place, vehicle, round)));
  if (walkedInto >= 0) {
    // 工人自己走进车身：两人停在上一步的位置，车也不再向前压过去
    const stopped = smash({ ...round, workers: lifted }, 'worker', walkedInto, events);
    return advanceTraffic(stopped, seconds, stopped.workers).round;
  }
  const workers = lifted.map((worker, player) => ({ ...worker, ...places[player] }));
  const traffic = advanceTraffic({ ...round, pose, workers }, seconds, workers);
  // 围栏立着的时候玻璃不会滑落
  let next = { ...traffic.round, pane: hasFence ? round.pane : advanceTilt(round.pane, workers, seconds, tuning, events) };
  if (round.closedLane !== null) return advanceClosedLane(next, round.pose, inputs, seconds, events);
  if (traffic.hits.length > 0) return smash(next, 'worker', traffic.hits[0], events);
  if (next.pane.tiltSeconds > tuning.lift.slideSeconds) return smash(next, 'slide', next.pane.tiltPlayer, events);

  const lowPlayer = workers[0].height <= workers[1].height ? 0 : 1;
  const isClear = workers[lowPlayer].height >= tuning.lift.clearHeight;
  for (const vehicle of next.vehicles) {
    const isCrossing = paneCrossesVehicle(workers, vehicle, next);
    if (isCrossing && !vehicleShape(vehicle, tuning).fitsUnder) return smash(next, 'tall', null, events);
    if (isCrossing && !isClear) {
      const bothLow = workers[1 - lowPlayer].height < tuning.lift.clearHeight;
      return smash(next, 'low', bothLow ? null : lowPlayer, events);
    }
    if (isCrossing === vehicle.underPane) continue;
    const vehiclesUnder = next.pane.vehiclesUnder + (isCrossing ? 0 : 1);
    if (!isCrossing) events.push({ type: 'passedUnder', vehicle: vehicle.id, count: vehiclesUnder });
    next = {
      ...next,
      pane: { ...next.pane, vehiclesUnder },
      vehicles: next.vehicles.map((other) => (other.id === vehicle.id ? { ...other, underPane: isCrossing } : other)),
    };
  }
  return deliverWhenAcross(next, events);
}

function deliverWhenAcross(round, events) {
  const { tuning, workers, direction } = round;
  const lastLane = direction > 0 ? round.lanes[round.lanes.length - 1] : round.lanes[0];
  const edge = direction > 0 ? lastLane.right + tuning.worker.radius : lastLane.left - tuning.worker.radius;
  if (!workers.every((worker) => (worker.x - edge) * direction >= 0)) return round;
  const delivered = round.delivered + 1;
  events.push({ type: 'delivered', count: delivered });
  // 下一块玻璃在这一侧交到同样的手里，方向相反，走在前面的人因此每块换一次
  return { ...round, delivered, direction: -direction, phase: 'handover', phaseSecondsLeft: tuning.pane.handoverSeconds };
}

function advanceHandover(round, seconds, events) {
  const next = advanceTraffic(round, seconds, round.workers).round;
  const phaseSecondsLeft = round.phaseSecondsLeft - seconds;
  if (phaseSecondsLeft > 0) return { ...next, phaseSecondsLeft };
  events.push({ type: 'newPane' });
  const pose = { ...round.pose, velocityX: 0, velocityY: 0, spin: 0 };
  return { ...next, phase: 'carry', phaseSecondsLeft: 0, pose, workers: createWorkers(pose, round.tuning), pane: createPane() };
}

// inputs：[{ x, y, lift }, { x, y, lift }]，x 与 y 在 -1 与 1 之间，lift 表示键正被按住
export function step(state, inputs, seconds) {
  if (state.finished) return { round: state, events: [] };
  const events = [];
  let round = state;
  if (state.phase === 'smashed') round = advanceSmashed(state, seconds, events);
  else if (state.phase === 'handover') round = advanceHandover(state, seconds, events);
  else round = advanceCarry(state, inputs, seconds, events);
  if (state.openingSecondsLeft > 0) round = { ...round, openingSecondsLeft: Math.max(0, state.openingSecondsLeft - seconds) };

  // 车道关着的时候时钟停着
  const secondsLeft = state.closedLane === null ? Math.max(0, state.secondsLeft - seconds) : state.secondsLeft;
  const won = round.delivered >= round.panesNeeded;
  const finished = won || secondsLeft < 1e-9;
  if (finished) events.push({ type: 'roundOver', won });
  return { round: { ...round, elapsedSeconds: state.elapsedSeconds + seconds, secondsLeft, finished, won }, events };
}

export const NO_INPUT = { ...NO_MOVE, lift: false };
