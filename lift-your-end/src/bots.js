// 机器人只从画面能看到的东西决定按键，两个机器人之间不交换任何信息。
// 车与搭档都是 reactionSeconds 之前的样子，自己的位置是现在的。
import { NO_INPUT, nextRandom } from './rules.js';

export const STEP_SECONDS = 1 / 60;

// 熟练的一对、第一次见面的一对、第一次见面而且手忙脚乱的一对。全部是假设的数值。
// gapErrorSeconds 与 pressErrorSeconds 是标准差，slipShare 是忘记按时举起的比例，
// disagreeShare 是一块玻璃开始时其中一人用另一种走法的比例，持续 disagreeSeconds
export const PEOPLE = {
  practised: { reactionSeconds: 0.3, gapErrorSeconds: 0.08, pressErrorSeconds: 0.06, slipShare: 0.03, disagreeShare: 0, disagreeSeconds: [0, 0], marginSeconds: 0.25 },
  strangers: { reactionSeconds: 0.35, gapErrorSeconds: 0.16, pressErrorSeconds: 0.12, slipShare: 0.08, disagreeShare: 0.35, disagreeSeconds: [2, 5], marginSeconds: 0.25 },
  clumsyStrangers: { reactionSeconds: 0.4, gapErrorSeconds: 0.2, pressErrorSeconds: 0.15, slipShare: 0.1, disagreeShare: 0.35, disagreeSeconds: [2, 5], marginSeconds: 0.25 },
};

const LIFT_LEAD_SECONDS = 0.7;
const FOLLOW_LEAD_SECONDS = 0.9;
// 搭档的速度至少是全速的这么多，才算他自己往前走：alone 是自己站着的时候，together 是自己也在走的时候。
// 被玻璃拖着的人是全速的一半
const LEAD_SHARE = { alone: 0.25, together: 0.62 };
const LEAD_MEMORY_SECONDS = 0.2;
const FOLLOWER_MARGIN_SECONDS = -0.05;
const KEY_DEAD_ZONE = 8;
const ALIGNED_DISTANCE = 45;

function createDice(seed) {
  let current = seed >>> 0;
  const draw = () => {
    const result = nextRandom(current);
    current = result.seed;
    return result.value;
  };
  const spread = (deviation) => deviation * Math.sqrt(-2 * Math.log(1 - draw())) * Math.cos(2 * Math.PI * draw());
  return { draw, spread };
}

// 把画面换成“前进方向永远是 +x”的样子，去程与回程共用一套想法
function lookAhead(round, person) {
  const { tuning, direction } = round;
  const width = tuning.view.width;
  const forward = (x) => (direction > 0 ? x : width - x);
  const lanes = (direction > 0 ? round.lanes : [...round.lanes].reverse()).map((lane, order) => {
    const index = direction > 0 ? order : round.lanes.length - 1 - order;
    const shape = tuning.vehicles[lane.kind];
    const center = forward(lane.center);
    const reach = shape.width / 2 + tuning.worker.radius;
    return { index, kind: lane.kind, center, enterX: center - reach, leaveX: center + reach, shape, heading: lane.heading };
  });
  return { forward, lanes, position: (player) => ({ x: forward(round.workers[player].x), y: round.workers[player].y }), person };
}

function zoneOf(x, lanes) {
  const inside = lanes.findIndex((lane) => x > lane.enterX && x < lane.leaveX);
  if (inside >= 0) return { zone: inside, inLane: true };
  return { zone: lanes.filter((lane) => x >= lane.leaveX).length, inLane: false };
}

// 车到达与离开 [low, high] 这一段路面还要多少秒
function vehicleTimes(vehicle, shape, low, high, delaySeconds) {
  const along = vehicle.y * vehicle.heading + shape.speed * delaySeconds;
  const near = vehicle.heading > 0 ? low : -high;
  const far = vehicle.heading > 0 ? high : -low;
  return {
    arrival: (near - along - shape.length / 2) / shape.speed,
    departure: (far - along + shape.length / 2) / shape.speed,
  };
}

// styles：每条车道怎么过，'file' 是一前一后并举起玻璃，'side' 是并排走
const STYLE_PLANS = {
  under: () => 'file',
  sideways: () => 'side',
  choose: (kind) => (kind === 'truck' ? 'side' : 'file'),
  // 排成一排，等三条车道都来得及，一口气跑过去
  dash: () => 'file',
  // 与 under 相同，但是在开进一条卡车道之前，要等到整块玻璃都过得去
  underWatch: () => 'file',
};

// lifts：'timed' 看车举起，'always' 一直按住，'never' 从不举起
// followsPartner：由搭档带头，见 keysFor
export function createWorkerBot({ plan, player, seed, person, lifts = 'timed', speedShare = 1, leadsAlone = false, followsPartner = false }) {
  const dice = createDice(seed);
  const memory = { seenPartnerX: undefined, leadSeconds: 0, restSeconds: 0, goal: null, restX: 0, partnerRestX: 0, paneCount: -1, otherSeconds: 0, vehicleLead: new Map(), gapError: 0, gapErrorSeconds: 0, together: false };

  function styleFor(kind) {
    const style = STYLE_PLANS[plan](kind);
    if (memory.otherSeconds <= 0) return style;
    return style === 'file' ? 'side' : 'file';
  }

  function startPane(round) {
    const paneCount = round.delivered + round.smashed;
    if (paneCount === memory.paneCount) return;
    memory.paneCount = paneCount;
    memory.goal = null;
    const [low, high] = person.disagreeSeconds;
    memory.otherSeconds = dice.draw() < person.disagreeShare ? low + (high - low) * dice.draw() : 0;
  }

  // 横穿 lane 的时候，[low, high] 这一段路面会不会有车
  // lastX 是最后离开车道的人的位置，只有一个人横穿时与 fromX 相同
  function isClear(view, seen, lane, fromX, low, high, extraMargin, lastX = fromX) {
    const { walkSpeed, radius, response } = seen.tuning.worker;
    const speed = walkSpeed * speedShare;
    const enterSeconds = Math.max(0, lane.enterX - fromX) / speed;
    const leaveSeconds = Math.max(0, lane.leaveX - lastX) / speed + 1 / response;
    return seen.vehicles.filter((vehicle) => vehicle.lane === lane.index).every((vehicle) => {
      const times = vehicleTimes(vehicle, lane.shape, low - radius, high + radius, person.reactionSeconds);
      return times.departure < enterSeconds - 0.05 + memory.gapError || times.arrival > leaveSeconds + extraMargin + memory.gapError;
    });
  }

  function leadFor(vehicle) {
    if (!memory.vehicleLead.has(vehicle.id)) {
      const slips = dice.draw() < person.slipShare;
      memory.vehicleLead.set(vehicle.id, slips ? 0 : LIFT_LEAD_SECONDS + dice.spread(person.pressErrorSeconds));
    }
    return memory.vehicleLead.get(vehicle.id);
  }

  // 有车就要开到玻璃所在的地方时举起
  function wantsLift(view, seen, me, partner) {
    if (lifts !== 'timed') return lifts === 'always';
    const [left, right] = me.x < partner.x ? [me, partner] : [partner, me];
    const heightAt = (x) => (right.x - left.x < 1 ? left.y : left.y + ((right.y - left.y) * (x - left.x)) / (right.x - left.x));
    return view.lanes.some((lane) => {
      const from = Math.max(left.x, lane.center - lane.shape.width / 2);
      const to = Math.min(right.x, lane.center + lane.shape.width / 2);
      if (from >= to || !lane.shape.fitsUnder) return false;
      const isUpright = right.x - left.x < 1;
      const ys = isUpright ? [left.y, right.y] : [heightAt(from), heightAt(to)];
      return seen.vehicles.filter((vehicle) => vehicle.lane === lane.index).some((vehicle) => {
        const times = vehicleTimes(vehicle, lane.shape, Math.min(...ys), Math.max(...ys), person.reactionSeconds);
        // 看见搭档已经举起，自己也跟着举
        const lead = seen.workers[1 - player].lifting ? Math.max(leadFor(vehicle), FOLLOW_LEAD_SECONDS) : leadFor(vehicle);
        return times.arrival < lead && times.departure > -0.08;
      });
    });
  }

  function keysToward(me, goal) {
    const deltaX = goal.x - me.x;
    const deltaY = goal.y - me.y;
    return {
      x: Math.abs(deltaX) < KEY_DEAD_ZONE ? 0 : Math.sign(deltaX),
      y: Math.abs(deltaY) < KEY_DEAD_ZONE ? 0 : Math.sign(deltaY),
    };
  }

  // 站得住的地方：出发的路边、每个安全岛的中间、对面的路边
  function stationX(view, zone) {
    const { lanes } = view;
    if (zone === 0) return lanes[0].enterX - 14;
    if (zone === lanes.length) return lanes[zone - 1].leaveX + 50;
    return (lanes[zone - 1].leaveX + lanes[zone].enterX) / 2;
  }

  function chooseGoal(view, seen, me, partner) {
    const { lanes } = view;
    const mine = zoneOf(me.x, lanes);
    const other = zoneOf(partner.x, lanes);
    const lastZone = lanes.length;
    const partnerMoves = other.inLane || partner.x - memory.partnerRestX > 14;
    // 先走的人要多留一点时间：搭档看见之前，玻璃只有一半的速度
    // 跟着走的人相信带头的人为自己那条车道做的判断，只看自己面前的这一条，并且只在一定来不及的时候留下
    const margin = followsPartner ? FOLLOWER_MARGIN_SECONDS : partnerMoves ? 0.05 : person.marginSeconds;
    const upright = { top: seen.tuning.field.top + 60, bottom: seen.tuning.field.top + 60 + seen.tuning.pane.length };
    const sideY = player === 0 ? upright.top : upright.bottom;
    const cross = (zone, y) => ({ x: stationX(view, zone), y, zone });

    if (mine.inLane) {
      // 已经在车道里：来得及就往前，来不及就走较近的一边
      const lane = lanes[mine.zone];
      const canPass = isClear(view, seen, lane, me.x, me.y, me.y, 0);
      const isPastMiddle = me.x > lane.center;
      return canPass || isPastMiddle ? cross(mine.zone + 1, me.y) : cross(mine.zone, me.y);
    }
    // 站住的人被玻璃拉离安全的位置时往回顶
    const lowX = mine.zone === 0 ? 0 : stationX(view, mine.zone) - 25;
    const highX = mine.zone === lastZone ? Infinity : stationX(view, mine.zone) + (mine.zone === 0 ? 0 : 25);
    const hold = { x: Math.min(highX, Math.max(lowX, me.x)), y: me.y };
    if (plan === 'dash') {
      const frontX = Math.max(me.x, partner.x);
      const backX = Math.min(me.x, partner.x);
      // 两人都会举起时，普通车只会碰到人；没有人举起或车太高时，玻璃经过车道的整段时间都要空着
      const isOpen = lanes.every((lane) => {
        if (lifts !== 'never' && lane.shape.fitsUnder) return isClear(view, seen, lane, frontX, me.y, me.y, margin) && isClear(view, seen, lane, backX, me.y, me.y, margin);
        return isClear(view, seen, lane, frontX, me.y, me.y, margin, backX);
      });
      return isOpen || partnerMoves ? { x: me.x + 2000, y: me.y, zone: lastZone } : hold;
    }
    const canEnter = (lane) => {
      const waitsForPane = plan === 'underWatch' && !lane.shape.fitsUnder;
      return isClear(view, seen, lane, me.x, me.y, me.y, margin, waitsForPane ? me.x - seen.tuning.pane.length : me.x);
    };
    const leader = seen.direction > 0 ? 1 : 0;
    const isAhead = Math.abs(me.x - partner.x) > 40 ? me.x > partner.x : player === leader;
    const partnerZone = other.inLane ? (other.zone < mine.zone ? other.zone : other.zone + 1) : other.zone;

    if (partnerZone === mine.zone) {
      if (mine.zone === lastZone) return { x: me.x + 60, y: me.y };
      const lane = lanes[mine.zone];
      if (styleFor(lane.kind) === 'side') {
        const standX = stationX(view, mine.zone);
        if (Math.abs(me.x - partner.x) > ALIGNED_DISTANCE && !partnerMoves) return { x: standX, y: sideY };
        const low = Math.min(me.y, partner.y);
        const high = Math.max(me.y, partner.y);
        return isClear(view, seen, lane, me.x, low, high, margin) ? cross(mine.zone + 1, me.y) : { x: standX, y: sideY };
      }
      if (isAhead) return canEnter(lane) ? cross(mine.zone + 1, me.y) : { x: stationX(view, mine.zone), y: me.y };
      // 独自带头的人站在后面时，由他把搭档推过车道
      const pushes = leadsAlone && isClear(view, seen, lane, partner.x, partner.y, partner.y, margin);
      return partnerMoves || pushes ? { x: Math.min(me.x + 60, stationX(view, mine.zone)), y: partner.y } : hold;
    }

    if (partnerZone < mine.zone) {
      // 我在前面，搭档还在后一条车道的那一边
      if (mine.zone === lastZone) return other.inLane ? { x: me.x + 60, y: me.y } : hold;
      const lane = lanes[mine.zone];
      if (styleFor(lane.kind) === 'side') return hold;
      const partnerClear = followsPartner || other.inLane || isClear(view, seen, lanes[partnerZone], partner.x, partner.y, partner.y, margin);
      return partnerClear && canEnter(lane) ? cross(mine.zone + 1, partner.y) : hold;
    }
    // 我在后面。搭档正走在我面前的车道里：跟到路边，不让他独自拖着玻璃
    const lane = lanes[mine.zone];
    if (other.inLane && other.zone === mine.zone && styleFor(lane.kind) === 'file') {
      return { x: Math.min(me.x + 60, stationX(view, mine.zone)), y: partner.y };
    }
    if (!isClear(view, seen, lane, me.x, me.y, me.y, margin)) return hold;
    if (mine.zone + 1 === lastZone) return cross(lastZone, me.y);
    if (partnerZone > mine.zone + 1 || other.inLane) return cross(mine.zone + 1, me.y);
    const next = lanes[mine.zone + 1];
    if (styleFor(next.kind) === 'side') return cross(mine.zone + 1, me.y < partner.y ? upright.top : upright.bottom);
    return followsPartner || isClear(view, seen, next, partner.x, partner.y, partner.y, margin) ? cross(mine.zone + 1, me.y) : hold;
  }

  // 搭档此刻有没有自己往前走：看他在画面上的速度。玻璃会拖着他走，所以自己当时也在走的时候，要求的速度更高
  const ownMoves = [];
  function watchLead(seen, partner) {
    const { walkSpeed, liftedWalkFactor } = seen.tuning.worker;
    const fullSpeed = (walkSpeed * seen.workers.reduce((sum, { lifting }) => sum + (lifting ? liftedWalkFactor : 1), 0)) / seen.workers.length;
    const hadMoved = ownMoves.length > 0 && ownMoves[0] > 0;
    const isLeading = (partner.x - memory.seenPartnerX) / STEP_SECONDS > fullSpeed * (hadMoved ? LEAD_SHARE.together : LEAD_SHARE.alone);
    memory.seenPartnerX = partner.x;
    memory.leadSeconds = isLeading ? LEAD_MEMORY_SECONDS : memory.leadSeconds - STEP_SECONDS;
  }

  function noteOwnMove(forward) {
    ownMoves.push(forward);
    if (ownMoves.length > Math.round(person.reactionSeconds / STEP_SECONDS)) ownMoves.shift();
  }

  // 车刚刚开过，自己放下了：搭档在画面上还举着，是因为画面晚了一个反应时间，这段时间里不跟着举
  function followsLift(seen, ownLift) {
    memory.restSeconds = ownLift ? person.reactionSeconds + 0.05 : memory.restSeconds - STEP_SECONDS;
    return ownLift || (memory.restSeconds <= 0 && seen.workers[1 - player].lifting);
  }

  // 朝 goal 走的按键。followsPartner 的人只有在搭档往前走的时候才开进下一条车道，并且跟着搭档举起
  function keysFor(view, seen, now, me, partner, goal) {
    const move = keysToward(me, goal);
    const lift = wantsLift(view, seen, me, partner);
    if (!followsPartner) return { x: move.x * now.direction, y: move.y, lift };
    const { zone, inLane } = zoneOf(me.x, view.lanes);
    // 搭档已经走完全部车道，或者站在前面等着并排走下一条车道：这时由我走到他旁边去
    const other = zoneOf(partner.x, view.lanes);
    const isExpected = other.zone === view.lanes.length || (!other.inLane && other.zone > zone && styleFor(view.lanes[other.zone].kind) === 'side');
    // 出发的路边上，连走近第一条车道也等他带头；第一条车道要并排走的时候，自己先走到他旁边
    const leavesPlace = goal.zone > zone || (zone === 0 && styleFor(view.lanes[0].kind) === 'file');
    const isWaiting = !inLane && !isExpected && leavesPlace && memory.leadSeconds <= 0;
    const forward = isWaiting ? Math.min(0, move.x) : move.x;
    noteOwnMove(forward);
    return { x: forward * now.direction, y: move.y, lift: followsLift(seen, lift) };
  }

  return function decide(seen, now) {
    startPane(now);
    if (now.phase !== 'carry' || seen.phase !== 'carry' || seen.direction !== now.direction) {
      memory.seenPartnerX = undefined;
      memory.leadSeconds = 0;
      ownMoves.length = 0;
      return NO_INPUT;
    }
    memory.otherSeconds -= STEP_SECONDS;
    memory.gapErrorSeconds -= STEP_SECONDS;
    if (memory.gapErrorSeconds <= 0) {
      memory.gapErrorSeconds = 1;
      memory.gapError = dice.spread(person.gapErrorSeconds);
    }
    const view = lookAhead(seen, person);
    const me = lookAhead(now, person).position(player);
    const partner = view.position(1 - player);
    if (followsPartner) watchLead(seen, partner);

    if (memory.goal !== null && me.x >= memory.goal.x - KEY_DEAD_ZONE) memory.goal = null;
    if (memory.goal !== null && memory.goal.zone > 0) {
      // 车来得比想的早：还没过半就重新决定
      const lane = view.lanes[memory.goal.zone - 1];
      if (me.x < lane.center && !isClear(view, seen, lane, me.x, me.y, me.y, -0.05)) memory.goal = null;
    }
    if (memory.goal === null) {
      const partnerZone = zoneOf(partner.x, view.lanes);
      const partnerSpeed = Math.abs(partner.x - memory.lastPartnerX);
      if (!partnerZone.inLane && !(partnerSpeed > 0.8)) memory.partnerRestX = partner.x;
      const goal = chooseGoal(view, seen, me, partner);
      if (goal.zone !== undefined) memory.goal = goal;
      memory.lastPartnerX = partner.x;
      return keysFor(view, seen, now, me, partner, goal);
    }
    memory.lastPartnerX = partner.x;
    return keysFor(view, seen, now, me, partner, memory.goal);
  };
}

export function createIdleBot() {
  return () => NO_INPUT;
}

// 只按住举起键的人
export function createHoldingBot() {
  return () => ({ ...NO_INPUT, lift: true });
}

// 随意按键的人：每 0.2 到 0.8 秒换一组键
export function createRandomBot(seed) {
  const dice = createDice(seed);
  let secondsLeft = 0;
  let input = NO_INPUT;
  return () => {
    secondsLeft -= STEP_SECONDS;
    if (secondsLeft > 0) return input;
    secondsLeft = 0.2 + 0.6 * dice.draw();
    input = { x: Math.floor(dice.draw() * 3) - 1, y: Math.floor(dice.draw() * 3) - 1, lift: dice.draw() < 0.3 };
    return input;
  };
}

// 跟着走的人：把搭档 delaySeconds 之前的方向键照样按一遍，从不举起
export function createEchoBot(delaySeconds) {
  const heard = [];
  const delaySteps = Math.round(delaySeconds / STEP_SECONDS);
  return (seen, now, partnerInput) => {
    heard.push(partnerInput);
    const past = heard[heard.length - 1 - delaySteps];
    return past === undefined ? NO_INPUT : { ...past, lift: false };
  };
}
