// 让两个机器人打完一局，并记下表格需要的数。
import { createRoundState, overlapsVehicle, step } from '../src/rules.js';
import { createEchoBot, createHoldingBot, createIdleBot, createRandomBot, createWorkerBot, PEOPLE, STEP_SECONDS } from '../src/bots.js';
import { bestPlanFor, createPartner } from '../src/partner.js';

function pairOf(plan, lifts = 'timed') {
  return ({ seed, person }) => [0, 1].map((player) => createWorkerBot({ plan, player, seed: seed * 7 + player * 104729, person, lifts }));
}

// 一个人玩、另一个人不帮忙：leaderPlan 是带头的人的做法，每两局换一次边
function soloWith(leaderPlan, createPartner, speedShare, lifts = 'never') {
  return ({ seed, person, roundNumber }) => {
    const leader = roundNumber % 2;
    const bots = [];
    bots[leader] = createWorkerBot({ plan: leaderPlan, player: leader, seed: seed * 7, person, lifts, speedShare, leadsAlone: true });
    bots[1 - leader] = createPartner(seed);
    return bots;
  };
}

// 玩家 1 是人，玩家 2 是电脑担任的搭档。这个人自己带头：站在后面的时候也先迈步
function withPartner({ seed, person, roundName }) {
  const partner = createPartner({ roundName, seed });
  return [createWorkerBot({ plan: bestPlanFor(roundName), player: 0, seed: seed * 7, person, leadsAlone: true }), (seen, now) => partner(now)];
}

export const PLANS = {
  withPartner,
  under: pairOf('under'),
  sideways: pairOf('sideways'),
  choose: pairOf('choose'),
  underWatch: pairOf('underWatch'),
  dash: pairOf('dash'),
  underHoldAlways: pairOf('under', 'always'),
  sidewaysNoLift: pairOf('sideways', 'never'),
  chooseNoLift: pairOf('choose', 'never'),
  dragHolderFile: soloWith('under', createHoldingBot, 0.4, 'always'),
  standStill: () => [createIdleBot(), createIdleBot()],
  dragIdleDash: soloWith('dash', createIdleBot, 0.5),
  leadFollowerDash: soloWith('dash', () => createEchoBot(0.3), 0.9),
  dragIdleFile: soloWith('under', createIdleBot, 0.5),
  dragIdleSide: soloWith('sideways', createIdleBot, 0.5),
  leadFollowerFile: soloWith('under', () => createEchoBot(0.3), 1),
  leadFollowerSide: soloWith('sideways', () => createEchoBot(0.3), 1),
  leadRandomFile: soloWith('under', (seed) => createRandomBot(seed * 13 + 5), 1),
  leadRandomSide: soloWith('sideways', (seed) => createRandomBot(seed * 13 + 5), 1),
};

export function playRound({ roundName, plan, people, seed, roundNumber, secondVersion = [], panesGiven = 0, watch }) {
  const person = PEOPLE[people];
  const bots = PLANS[plan]({ seed, person, roundNumber, roundName });
  const delaySteps = Math.round(person.reactionSeconds / STEP_SECONDS);
  let round = createRoundState(roundName, seed, secondVersion, panesGiven);
  const past = [round];
  const report = { firstResultSeconds: Infinity, firstActSeconds: Infinity, longestIdleSeconds: 0, causes: {}, together: 0, lifts: 0 };
  let idleSeconds = 0;
  let inputs = [{ x: 0, y: 0, lift: false }, { x: 0, y: 0, lift: false }];
  while (!round.finished) {
    const seen = past.length > delaySteps ? past[past.length - 1 - delaySteps] : past[0];
    inputs = bots.map((decide, player) => decide(seen, round, inputs[1 - player]));
    const result = step(round, inputs, STEP_SECONDS);
    if (watch !== undefined) watch(round, result.round, result.events, inputs);
    round = result.round;
    past.push(round);
    if (past.length > 60) past.shift();
    const isIdle = round.phase !== 'carry' && !round.finished;
    idleSeconds = isIdle ? idleSeconds + STEP_SECONDS : 0;
    report.longestIdleSeconds = Math.max(report.longestIdleSeconds, idleSeconds);
    for (const event of result.events) {
      if (['delivered', 'smash', 'passedUnder'].includes(event.type)) report.firstActSeconds = Math.min(report.firstActSeconds, round.elapsedSeconds);
      if (event.type === 'delivered' || event.type === 'smash') report.firstResultSeconds = Math.min(report.firstResultSeconds, round.elapsedSeconds);
      if (event.type === 'smash') report.causes[event.cause] = (report.causes[event.cause] ?? 0) + 1;
      if (event.type === 'lift') report.lifts += 1;
      if (event.type === 'lift' && event.together) report.together += 1;
    }
  }
  return { round, report };
}

export function playMany({ roundName, plan, people, rounds, seed, secondVersion = [], panesGiven = 0 }) {
  const total = { rounds, wins: 0, delivered: 0, smashed: 0, resultBySecondTen: 0, actBySecondTen: 0, longestIdleSeconds: 0, causes: {}, winSeconds: 0, lifts: 0, together: 0 };
  for (let roundNumber = 0; roundNumber < rounds; roundNumber += 1) {
    const { round, report } = playRound({ roundName, plan, people, seed: seed + roundNumber * 7919, roundNumber, secondVersion, panesGiven });
    if (round.won) {
      total.wins += 1;
      total.winSeconds += round.elapsedSeconds;
    }
    total.delivered += round.delivered;
    total.smashed += round.smashed;
    total.lifts += report.lifts;
    total.together += report.together;
    if (report.firstResultSeconds <= 10) total.resultBySecondTen += 1;
    if (report.firstActSeconds <= 10) total.actBySecondTen += 1;
    total.longestIdleSeconds = Math.max(total.longestIdleSeconds, report.longestIdleSeconds);
    for (const [cause, count] of Object.entries(report.causes)) total.causes[cause] = (total.causes[cause] ?? 0) + count;
  }
  return total;
}

export function countOverlaps(round) {
  return round.workers.filter((worker) => round.vehicles.some((vehicle) => overlapsVehicle(worker, vehicle, round))).length;
}
