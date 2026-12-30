// 照画面教的做的一对：一个往上一个往下，把玻璃竖起来；并排站到路边；看见一辆车开过去，一起走过这条车道。
// 每个人看到的是 reactionSeconds 以前的样子，起步的早晚每次不同，最多相差 jitterSeconds
import { createRoundState, nextRandom, NO_INPUT, step } from '../src/rules.js';

const STEP_SECONDS = 1 / 60;
const KERB_DISTANCE = 20;
// 松开按键之后人还滑行约 19，再留一点余地
const STOP_DISTANCE = 32;
const TURNED_DISTANCE = 12;
const JUST_LEFT_SECONDS = 0.1;

function createTaughtPerson({ player, seed, jitterSeconds }) {
  let currentSeed = seed;
  const drawWait = () => {
    const { value, seed: nextSeed } = nextRandom(currentSeed);
    currentSeed = nextSeed;
    return jitterSeconds * value;
  };
  let paneNumber = null;
  let isTurned = false;
  let laneBeingCrossed = null;
  let waitSeconds = null;

  return (seen, round) => {
    if (round.phase !== 'carry') return NO_INPUT;
    if (paneNumber !== round.delivered + round.smashed) {
      paneNumber = round.delivered + round.smashed;
      isTurned = false;
      laneBeingCrossed = null;
      waitSeconds = null;
    }
    const { direction, lanes, tuning, workers } = round;
    const { radius } = tuning.worker;
    const [me, other] = [workers[player], workers[1 - player]];
    const forward = { x: direction, y: 0, lift: false };

    isTurned ||= Math.abs(me.x - other.x) < TURNED_DISTANCE;
    if (!isTurned) return { x: 0, y: player === 0 ? -1 : 1, lift: false };

    // 沿着前进方向的距离：正数是还没有走到
    const ahead = (edge, x) => (edge - x) * direction;
    const nearEdge = (lane) => (direction > 0 ? lane.left : lane.right);
    const farEdge = (lane) => (direction > 0 ? lane.right : lane.left);
    if (laneBeingCrossed !== null) {
      const goal = farEdge(laneBeingCrossed) + direction * (radius + KERB_DISTANCE - STOP_DISTANCE);
      if (Math.max(ahead(goal, me.x), ahead(goal, other.x)) > 0) return forward;
      laneBeingCrossed = null;
      waitSeconds = null;
    }

    const lane = (direction > 0 ? lanes : lanes.toReversed()).find((candidate) => ahead(nearEdge(candidate), me.x) >= radius);
    if (lane === undefined) return forward;
    const kerb = nearEdge(lane) - direction * (radius + KERB_DISTANCE);
    if (Math.min(ahead(kerb, me.x), ahead(kerb, other.x)) > STOP_DISTANCE) return forward;

    const top = Math.min(me.y, other.y) - radius;
    const bottom = Math.max(me.y, other.y) + radius;
    const halfLength = ({ kind }) => tuning.vehicles[kind].length / 2;
    const vehicles = seen.vehicles.filter((vehicle) => lanes[vehicle.lane] === lane);
    const isClear = vehicles.every((vehicle) => vehicle.y + halfLength(vehicle) < top || vehicle.y - halfLength(vehicle) > bottom);
    const hasJustLeft = vehicles.some((vehicle) => {
      const past = vehicle.heading > 0 ? vehicle.y - halfLength(vehicle) - bottom : top - vehicle.y - halfLength(vehicle);
      return past >= 0 && past < JUST_LEFT_SECONDS * tuning.vehicles[vehicle.kind].speed;
    });
    if (waitSeconds === null && isClear && hasJustLeft) waitSeconds = drawWait();
    if (waitSeconds === null) return NO_INPUT;
    waitSeconds -= STEP_SECONDS;
    if (waitSeconds > 0) return NO_INPUT;
    laneBeingCrossed = lane;
    return forward;
  };
}

// 这一对玩完一局，返回最后的状态
export function playTaughtRound({ roundName, seed, reactionSeconds, jitterSeconds }) {
  const people = [0, 1].map((player) => createTaughtPerson({ player, seed: seed * 7 + player * 104729, jitterSeconds }));
  const delaySteps = Math.round(reactionSeconds / STEP_SECONDS);
  const past = [];
  let round = createRoundState(roundName, seed);
  while (!round.finished) {
    past.push(round);
    if (past.length > delaySteps + 1) past.shift();
    ({ round } = step(round, people.map((decide) => decide(past[0], round)), STEP_SECONDS));
  }
  return round;
}
