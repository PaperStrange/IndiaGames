// 用法：node not-you-mix.mjs '{"busySeconds":0.9}' [rounds]
// 规则、误差与随机数和 check-2/check.mjs 相同；增加 mix：按 1/3 与 2/3 随机选择、不看对方习惯的人
const RULES = {
  roundSeconds: 60, handSeconds: 0.6, busySeconds: 0.9, ignoredGreeting: 3, answeredGreeting: 1, answeredHair: 1, ignoredHair: 1,
  raiseRestSeconds: 1.5, mutualSeconds: 0.15, largestLead: 8, bikeBusySeconds: 0.8, bikePoints: 2, bikeHitShare: 0.35,
  sightLow: 0.15, sightHigh: 0.55,
  ...JSON.parse(process.argv[2] ?? '{}'),
};
const ROUNDS = Number(process.argv[3] ?? 200);
const TICK = 0.02;
const TRUE_SHARE = 1 / 3;
const ANSWER_SHARE = 2 / 3;
const PLANS = { act: { adapts: true, reach: [0, 0.2] }, mix: { adapts: false, reach: [0, 0.2] }, slowMix: { adapts: false, reach: [0.2, 1.4] } };

function chance(seed, player, purpose, tick) {
  let mixed = Math.imul(seed, 374761393) + Math.imul(player + 1, 668265263) + Math.imul(purpose, 1274126177) + Math.imul(tick + 1, 2147483629);
  mixed = Math.imul(mixed ^ (mixed >>> 13), 1274126177);
  mixed = Math.imul(mixed ^ (mixed >>> 16), 2246822519);
  mixed = Math.imul(mixed ^ (mixed >>> 13), 3266489917);
  return ((mixed ^ (mixed >>> 16)) >>> 0) / 4294967296;
}
const clamp = (value) => Math.min(1, Math.max(0, value));
const recent = (list, prior) => (list.slice(-6).reduce((sum, value) => sum + value, 0) + 4 * prior) / (Math.min(list.length, 6) + 4);

function playRound(plans, seed) {
  const players = [0, 1].map((index) => ({
    freeAt: 0, raiseAt: 0, hand: null, readyAt: null, answer: null, handsSeen: [], answersSeen: [], score: 0, raises: 0,
    bikes: [0, 1].filter((order) => chance(seed, index, 9, order) < RULES.bikeHitShare).map((order) => 12 + 20 * order + 18 * chance(seed, index, 8, order)),
  }));
  const add = (index, points) => {
    players[index].score = Math.min(players[index].score + points, players[1 - index].score + RULES.largestLead);
  };

  const decide = (index, time, tick) => {
    const me = players[index];
    const rival = players[1 - index];
    const plan = plans[index];
    const roll = (purpose) => chance(seed, index, purpose, tick);
    if (rival.hand) {
      me.readyAt = null;
      if (me.answer?.hand !== rival.hand) {
        const share = plan.adapts ? clamp(ANSWER_SHARE + 1.5 * (recent(me.handsSeen, TRUE_SHARE) - TRUE_SHARE)) : ANSWER_SHARE;
        const sight = Math.max(RULES.mutualSeconds, RULES.sightLow + (RULES.sightHigh - RULES.sightLow) * roll(2));
        me.answer = { hand: rival.hand, time: roll(3) < share ? rival.hand.start + sight : Infinity };
      }
      if (time < me.answer.time) return null;
      me.answer.time = Infinity;
      return 'answer';
    }
    if (me.hand || time < me.freeAt || time < me.raiseAt || time < rival.freeAt) {
      me.readyAt = null;
      return null;
    }
    me.readyAt ??= time + plan.reach[0] + (plan.reach[1] - plan.reach[0]) * roll(4);
    if (time < me.readyAt) return null;
    const share = plan.adapts ? clamp(TRUE_SHARE + 1.5 * (ANSWER_SHARE - recent(me.answersSeen, ANSWER_SHARE))) : TRUE_SHARE;
    return roll(5) < share ? 'true' : 'hair';
  };

  for (let tick = 0; tick <= Math.round(RULES.roundSeconds / TICK); tick += 1) {
    const time = tick * TICK;
    players.forEach((player, index) => {
      if (player.bikes.length > 0 && time >= player.bikes[0]) {
        player.bikes.shift();
        add(1 - index, RULES.bikePoints);
        player.freeAt = Math.max(player.freeAt, time + RULES.bikeBusySeconds);
        player.hand = null;
      }
      const { hand } = player;
      if (!hand || time < hand.start + RULES.handSeconds - 1e-9) return;
      const other = 1 - index;
      player.hand = null;
      player.freeAt = time + RULES.busySeconds;
      player.raiseAt = Math.max(player.freeAt, time + RULES.raiseRestSeconds);
      if (hand.isVoid) return;
      players[other].handsSeen.push(hand.isTrue ? 1 : 0);
      player.answersSeen.push(hand.answered ? 1 : 0);
      if (hand.isTrue) add(hand.answered ? other : index, hand.answered ? RULES.answeredGreeting : RULES.ignoredGreeting);
      else add(hand.answered ? index : other, hand.answered ? RULES.answeredHair : RULES.ignoredHair);
    });
    const presses = players.map((_, index) => decide(index, time, tick));
    const freeNow = players.map((player) => !player.hand && time >= player.freeAt);
    presses.forEach((press, index) => {
      const player = players[index];
      const rival = players[1 - index];
      if (press === null || !freeNow[index]) return;
      if (rival.hand && time > rival.hand.start && !rival.hand.isVoid) {
        if (time - rival.hand.start < RULES.mutualSeconds && time >= player.raiseAt) {
          rival.hand.isVoid = true;
          player.hand = { start: time, isTrue: true, isVoid: true };
        } else if (!rival.hand.answered) {
          rival.hand.answered = true;
          player.freeAt = time + RULES.busySeconds;
        }
        return;
      }
      if (time < player.raiseAt) return;
      rival.raiseAt = Math.min(rival.raiseAt, time + RULES.handSeconds);
      const isTogether = rival.hand !== null && rival.hand.start === time;
      if (isTogether) rival.hand.isVoid = true;
      player.hand = { start: time, isTrue: press === 'true', isVoid: !freeNow[1 - index] || isTogether };
      player.raises += 1;
    });
  }
  return { scores: players.map((player) => player.score), raises: players[0].raises + players[1].raises };
}

console.log(JSON.stringify(RULES), ROUNDS);
for (const [row, column] of [['act', 'act'], ['mix', 'act'], ['act', 'mix'], ['mix', 'mix'], ['slowMix', 'act'], ['act', 'slowMix']]) {
  const counts = { win: 0, lose: 0, draw: 0, raises: 0 };
  for (let round = 0; round < ROUNDS; round += 1) {
    const side = round % 2;
    const played = playRound(side ? [PLANS[column], PLANS[row]] : [PLANS[row], PLANS[column]], round + 1);
    const gap = played.scores[side] - played.scores[1 - side];
    counts[gap > 0 ? 'win' : gap < 0 ? 'lose' : 'draw'] += 1;
    counts.raises += played.raises;
  }
  const share = (count) => ((100 * count) / ROUNDS).toFixed(1);
  console.log(`${row} / ${column}: win ${share(counts.win)} lose ${share(counts.lose)} draw ${share(counts.draw)} hands ${(counts.raises / ROUNDS).toFixed(1)}`);
}
