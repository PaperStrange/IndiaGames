import { DEFAULT_RULE, playRound } from './rule.js';

// 用法：node run.js <dig|snow|gate|aside|window|round|reasons> [rule 的键=值 ...]，C1 到 C3 已经生效
const [mode, ...pairs] = process.argv.slice(2);
const rule = { ...DEFAULT_RULE, clash: 2, margin: 1, keep: 1 };
for (const pair of pairs) {
  const [key, value] = pair.split('=');
  if (!(key in rule)) throw new Error(`unknown rule key ${key}`);
  rule[key] = Number(value);
}
const plan = (kind, more = {}) => ({ kind, act: 'timed5', ...more });
const act = plan('act');
const percent = (count, total) => ((100 * count) / total).toFixed(1);
const sum = (list, pick) => list.reduce((total, item) => total + pick(item), 0);

// 每两局交换一次座位；me 是 planA 的座位
function cell(planA, planB, rounds) {
  const out = { a: 0, b: 0, draw: 0, results: [] };
  for (let i = 0; i < rounds; i += 1) {
    const me = i % 2;
    const result = playRound(me ? [planB, planA] : [planA, planB], 7000 + i, rule);
    if (result.winner < 0) out.draw += 1; else if (result.winner === me) out.a += 1; else out.b += 1;
    out.results.push({ ...result, me });
  }
  out.shareA = (100 * out.a) / rounds;
  out.shareB = (100 * out.b) / rounds;
  out.text = `${percent(out.a, rounds)} to ${percent(out.b, rounds)}, draw ${percent(out.draw, rounds)}`;
  return out;
}

function runDig() {
  for (const [name, digEvery] of [['7.5 a second', 0.133], ['10 a second', 0.1], ['2.5 a second', 0.4], ['none', 99]]) {
    const out = cell(plan('act', { digEvery }), act, 1000);
    console.log(`Act digging ${name} v Act digging five a second: ${out.text}; lead ${(out.shareA - out.shareB).toFixed(1)}`);
  }
}

function countTurned(own = act) {
  let turned = 0;
  for (let i = 0; i < 1000; i += 1) {
    const r = playRound([own, own], 20000 + i, rule);
    if (r.leaderAtTen < 0 || r.winner === r.leaderAtTen) continue;
    if (playRound([own, own], 20000 + i, rule, 1 - r.leaderAtTen).winner === r.leaderAtTen) turned += 1;
  }
  return turned;
}

// aside：看到对手脸红就横向让开，等他冲空之后再蓄力；其余时间与 Act 相同
function runAside() {
  const variants = {
    'aside from the red face, 0.3 s': plan('act', { danger: 'redFace', delay: 0.3, reply: 'aside' }),
    'aside from the return, 0.3 s': plan('act', { danger: 'return', delay: 0.3, reply: 'aside' }),
    'aside from the landing, 0.3 s': plan('act', { danger: 'landing', delay: 0.3, reply: 'aside' }),
  };
  for (const [name, own] of Object.entries(variants)) {
    const both = cell(own, own, 1000);
    const share = (test) => percent(both.results.filter(test).length, 1000);
    console.log(`${name}: v Act ${cell(own, act, 1000).text}; v never ${cell(own, plan('never'), 200).text}; behind v this ${cell(plan('behind'), own, 200).text}`);
    console.log(`  v itself ${both.text}; N2 ${share((r) => r.holes[0] <= 15)}; throws ${(sum(both.results, (r) => r.throws.length) / 1000).toFixed(1)}; warm for each ${(sum(both.results, (r) => r.players[0].warm + r.players[1].warm) / 2000).toFixed(1)}; E2 ${countTurned(own)}`);
    const others = ['quick', 'charge40', 'aheadEarly', 'patient', 'morePatient', 'designer'].map((other) => `${other} ${cell({ kind: 'act', act: other }, own, 200).text}`);
    console.log(`  others v this: ${others.join(' | ')}`);
    const clocks = [0.14, 0.35, 0.7, 1.2, 1.7, 2.2].map((every) => `${every} s ${cell(plan('clockB', { every }), own, 200).shareA.toFixed(1)}`);
    console.log(`  by the clock, plan b, v this: ${clocks.join('; ')}`);
  }
  const names = Object.values(variants);
  console.log(`red face v landing ${cell(names[0], names[2], 1000).text}`);
}

// 雪的两个数字：每次按键减少的秒数 dig 与总时长 snow
function runSnow() {
  for (const [dig, snow] of [[0.1, 1.2], [0.08, 1.2], [0.06, 1.2], [0.04, 1.2], [0.1, 1.12], [0.08, 1.05], [0.06, 0.98], [0.04, 0.9]]) {
    Object.assign(rule, { dig, snow });
    const quick = cell(plan('act', { digEvery: 0.133 }), act, 1000);
    const none = cell(plan('act', { digEvery: 99 }), act, 1000);
    console.log(`dig ${dig}, snow ${snow}: 7.5 a second v five ${quick.text}, lead ${(quick.shareA - quick.shareB).toFixed(1)}; no digging v five ${none.text}; E2 ${countTurned()}`);
  }
}

function runGate() {
  const both = cell(act, act, 1000);
  const n2 = both.results.filter((r) => r.holes.length > 0 && r.holes[0] <= 15).length;
  const own = (both.shareA + both.shareB) / 2;
  const wait = plan('never');
  const behind = plan('behind');
  const waits = cell(wait, wait, 1000);
  const answer = cell(plan('answer'), act, 1000);
  console.log(`Act v Act ${both.text}, mean of the seats ${own.toFixed(1)}; N2 ${percent(n2, 1000)}; throws ${(sum(both.results, (r) => r.throws.length) / 1000).toFixed(1)}; warm for each ${(sum(both.results, (r) => r.players[0].warm + r.players[1].warm) / 2000).toFixed(1)}`);
  console.log(`condition 1: Act v never ${cell(act, wait, 1000).text}; answer v Act ${answer.text}`);
  console.log(`condition 2: a winner in ${(waits.shareA + waits.shareB).toFixed(1)} of waiting rounds, ${(both.shareA + both.shareB).toFixed(1)} of acting rounds`);
  console.log(`condition 3: behind v Act ${cell(behind, act, 1000).text}, limit ${own.toFixed(1)}`);
  const clocks = [0.14, 0.15, 0.2, 0.35, 0.38, 0.5, 0.6, 0.7, 1.0, 1.2, 1.7, 2.2].map((every) => ({ every, out: cell(plan('clockB', { every }), act, 200) }));
  console.log(`condition 4, plan b, 200 rounds: ${clocks.map(({ every, out }) => `${every} s ${out.shareA.toFixed(1)}`).join('; ')}; limit ${own.toFixed(1)}`);
  console.log(`2.2 s over 1000 rounds: ${cell(plan('clockB', { every: 2.2 }), act, 1000).text}`);
  console.log(`full preparation: small dash at once v Act ${cell({ kind: 'act', act: 'quick' }, act, 200).text}`);
  console.log(`E2 ${countTurned()} of 1000`);
}

const quantile = (list, q) => [...list].sort((a, b) => a - b)[Math.floor((list.length - 1) * q)];
const spread = (list) => `n ${list.length}, 10% ${quantile(list, 0.1).toFixed(2)}, middle ${quantile(list, 0.5).toFixed(2)}, 90% ${quantile(list, 0.9).toFixed(2)}`;

function runWindow() {
  for (const danger of ['landing', 'return', 'redFace', 'redder']) {
    const missed = cell(plan('act', { danger, delay: 99 }), act, 200);
    console.log(`${danger}: uncalled v Act ${missed.text}; dangers a round ${(sum(missed.results, (r) => r.log.dangers.length) / 200).toFixed(1)}`);
    for (const reply of ['act', 'first', 'aside']) {
      if (danger === 'redder' && reply === 'act') continue;
      const gains = [0, 0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 2.5].map((delay) => {
        const called = cell(plan('act', { danger, delay, reply }), act, 200);
        return `${delay} s ${called.shareA.toFixed(1)} (${(called.shareA - missed.shareA).toFixed(1)})`;
      });
      console.log(`  reply ${reply}, rounds won (more than uncalled): ${gains.join('; ')}`);
    }
  }
}

function runRound() {
  const rounds = cell(act, act, 1000).results;
  const each = (pick) => (sum(rounds, pick) / rounds.length).toFixed(1);
  console.log(`seconds of 60: one alone ${each((r) => r.log.seconds.alone[0] + r.log.seconds.alone[1])}, both inside ${each((r) => r.log.seconds.both)}, nobody ${each((r) => r.log.seconds.nobody)}`);
  console.log(`returns a round: seat 1 ${each((r) => r.log.rises.filter((x) => x.seat === 0).length)}, seat 2 ${each((r) => r.log.rises.filter((x) => x.seat === 1).length)}`);
  // 起身之后，到这个玩家自己的下一次全力冲撞开始为止；中途被扔出去的不计入
  const toDash = [];
  const toFirst = [];
  const gaps = [];
  let answered = 0;
  let returns = 0;
  for (const r of rounds) {
    toFirst.push(r.log.rises[0]?.time ?? 60);
    for (const rise of r.log.rises) {
      const dash = r.log.dashes.filter((d) => d.power && d.time >= rise.time && d.seat === rise.seat)[0];
      const hit = r.log.landings.filter((l) => l.time > rise.time && l.seat === rise.seat)[0];
      returns += 1;
      if (hit && (!dash || hit.time < dash.end)) answered += 1;
      if (dash) toDash.push(dash.time - rise.time);
    }
    const events = [0, ...r.log.landings.map((l) => l.time), 60];
    for (let i = 1; i < events.length; i += 1) gaps.push(events[i] - events[i - 1]);
  }
  console.log(`first rise from the snow at second: ${spread(toFirst)}`);
  console.log(`from the rise to the own next full dash: ${spread(toDash)}`);
  console.log(`returns that end with the next throw of the same player: ${percent(answered, returns)}%`);
  console.log(`seconds between two throws: ${spread(gaps)}`);
  const times = [];
  for (const r of rounds) r.log.landings.forEach((l, i) => { (times[i] ??= []).push(l.time); });
  console.log(`landing 1 to 8 in the middle round: ${times.slice(0, 8).map((list) => quantile(list, 0.5).toFixed(1)).join(', ')}`);
  for (const [name, test] of [
    ['one player makes the first four throws', (r) => r.throws.length > 3 && r.throws.slice(0, 4).every((t) => t === r.throws[0])],
    ['each player has been thrown at least twice by second 50', (r) => [0, 1].every((s) => r.log.landings.filter((l) => l.seat === s && l.time < 50).length >= 2)],
    ['a throw in the last ten seconds', (r) => r.log.landings.some((l) => l.time >= 50)],
    ['the leader at second 50 loses or draws', (r) => r.leaderAtTen >= 0 && r.winner !== r.leaderAtTen],
  ]) console.log(`rounds in which ${name}: ${percent(rounds.filter(test).length, 1000)}%`);
}

function runReasons() {
  const against = { act, mash: plan('mash'), newcomer: plan('newcomer'), newcomerHold: plan('newcomerHold') };
  for (const [name, own] of Object.entries(against)) {
    const out = cell(own, act, 1000);
    const dashes = out.results.flatMap((r) => r.log.dashes.filter((d) => d.seat === r.me));
    const count = {};
    for (const d of dashes) { const key = `${d.power ? 'full' : 'small'} ${d.result}`; count[key] = (count[key] ?? 0) + 1; }
    const landings = out.results.flatMap((r) => r.log.landings.filter((l) => l.seat !== r.me));
    const each = (n) => (n / 1000).toFixed(1);
    console.log(`${name}: dashes a round ${each(dashes.length)}, rounds won ${out.shareA.toFixed(1)}`);
    for (const [key, n] of Object.entries(count).sort((x, y) => y[1] - x[1])) console.log(`  ${key}: ${percent(n, dashes.length)}% (${each(n)} a round)`);
    console.log(`  out of breath ${each(sum(out.results, (r) => r.log.breathLost.filter((b) => b.seat === r.me).length))} a round; presses in a stand or a flight ${each(sum(out.results, (r) => r.players[r.me].presses.ignored))} a round`);
    console.log(`  throws by this player ${each(landings.length)} a round; the rival lands inside ${percent(landings.filter((l) => l.isInside).length, landings.length)}%, of these alone ${percent(landings.filter((l) => l.isInside && !l.isRivalInside).length, landings.length)}% of all`);
    console.log(`  seconds of 60 with both inside ${each(sum(out.results, (r) => r.log.seconds.both))}, with nobody inside ${each(sum(out.results, (r) => r.log.seconds.nobody))}`);
    // 结果画面的数字：输家的数字更高的局所占的比例
    const decided = out.results.filter((r) => r.winner >= 0);
    const perSeat = {
      throws: (r, s) => r.throws.filter((t) => t === s).length,
      thrownOut: (r, s) => r.throws.filter((t) => t !== s).length,
      longestWarm: (r, s) => r.log.longestWarm[s],
      holes: (r, s) => r.log.holesBySeat[s],
    };
    for (const [key, pick] of Object.entries(perSeat)) console.log(`  loser higher in ${key}: ${percent(decided.filter((r) => pick(r, 1 - r.winner) > pick(r, r.winner)).length, decided.length)}% of ${decided.length}`);
  }
}

console.log(`rule ${JSON.stringify(rule)}`);
const modes = { dig: runDig, snow: runSnow, aside: runAside, gate: runGate, window: runWindow, round: runRound, reasons: runReasons };
modes[mode]();
