// 从 session log（形状见 src/session-log.js）算出一次游玩的各项数值，纯函数。
// 编号 M1 到 M6、M11、M12 是 docs/ggj-2027/REHEARSAL-2.md 里的编号。时间的单位是秒，都是实际经过的时间，包含暂停。
//
// readMeasures 返回：
//   secondsToStart   M1：从标题画面出现到第一局开始
//   rounds           每一局一项：{ mode, inputs, startedAtSeconds, seconds, reason, result, players }
//                    没有结束的一局 seconds、reason 与 result 是 null
//                    result 是结算画面收到的数据，形状见 src/scenes/play-scene.js 的 createResult
//                    players[index] 是 { firstSteerSeconds, firstActSeconds, acts }，从这一局开始计算；M2、M3、M4
//   isRunning        保存记录的时候，最后一局仍在进行
//   results          每一次结算画面一项：{ seconds, endedBy }，还没有离开时都是 null；M5
//   restarts         结算画面之后开始的每一局一项：结算画面出现之后经过的秒数；M6
//   longestGapMilliseconds, gapCount, playSeconds   M11：一局进行期间的停顿。记录里只有超过 50 毫秒的停顿，
//                    一次也没有时 longestGapMilliseconds 是 null
//   mostKeys         M12：{ codes, atSeconds }，按住的键最多的那一刻
//   languages        页面打开时的语言，以及每一次换成的语言：{ atSeconds, locale }
//   errors           页面错误：{ atSeconds, message }

const seconds = (milliseconds) => milliseconds / 1000;

const describeInput = (entry) => {
  if (entry.type === 'keydown') return entry.code;
  if (entry.type === 'padbutton') return `button ${entry.button} of gamepad ${entry.pad + 1}`;
  return entry.kind;
};

// 一局里每个玩家的操作。heldCodes 是这一局开始时已经按住的键。follow(entry) 处理每一项记录，finish(at) 返回每个玩家的数值。
// 点按画面上的暂停控件与静音控件也算作那一侧玩家的一次动作，记录里没有控件的位置
function followPlayers(startedAt, owners, tapMilliseconds, heldCodes) {
  const players = owners.map(() => ({ firstSteerSeconds: null, firstActSeconds: null, acts: 0 }));
  const steer = (index, at) => {
    players[index].firstSteerSeconds ??= seconds(at - startedAt);
  };
  const act = (index, at) => {
    players[index].firstActSeconds ??= seconds(at - startedAt);
    players[index].acts += 1;
  };
  owners.forEach((keys, index) => {
    if (keys.steer.some((code) => heldCodes.has(code))) steer(index, startedAt);
  });
  const playerOfPad = (pad) => (owners.length === 1 ? 0 : pad);
  // 每个玩家按住的手指或鼠标按钮：held[index] 是 { pointer, at }。它按住期间，同一侧的下一次按下是动作；
  // 它自己很快地抬起也是动作，按住更久就是转向
  const held = owners.map(() => null);

  const follow = (entry) => {
    const { type, at } = entry;
    if (type === 'keydown') {
      owners.forEach((keys, index) => {
        if (keys.steer.includes(entry.code)) steer(index, at);
        if (keys.act.includes(entry.code)) act(index, at);
      });
    } else if (type === 'pointerdown') {
      const index = owners.length === 1 || entry.x < 0.5 ? 0 : 1;
      if (held[index] === null) held[index] = { pointer: entry.pointer, at };
      else act(index, at);
    } else if (type === 'pointerup') {
      const index = held.findIndex((press) => press?.pointer === entry.pointer);
      if (index === -1) return;
      if (at - held[index].at <= tapMilliseconds) act(index, at);
      else steer(index, held[index].at);
      held[index] = null;
    } else if (type === 'padstick' && entry.moved && playerOfPad(entry.pad) < players.length) steer(playerOfPad(entry.pad), at);
    else if (type === 'padbutton' && entry.pressed && entry.button === 0 && playerOfPad(entry.pad) < players.length) act(playerOfPad(entry.pad), at);
  };

  // 这一局结束时仍然按住的手指也是转向
  const finish = (at) => {
    held.forEach((press, index) => {
      if (press !== null && at - press.at > tapMilliseconds) steer(index, press.at);
    });
    return players;
  };
  return { follow, finish };
}


export function readMeasures({ entries, keyOwners, tapMilliseconds, savedAtMilliseconds }) {
  const rounds = [];
  const results = [];
  const restarts = [];
  const gaps = [];
  const heldCodes = new Set();
  let mostKeys = { codes: [], atSeconds: null };
  let titleAt = null;
  let secondsToStart = null;
  let playSeconds = 0;
  // 正在进行的一局：{ startedAt, players }；暂停时它仍然在，paused 为 true
  let current = null;
  let paused = false;
  // 正在显示的结算画面：{ shownAt, lastInput }
  let result = null;

  const closeRound = (at) => {
    rounds.at(-1).players = current.players.finish(at);
    playSeconds += seconds(at - current.startedAt);
    current = null;
    paused = false;
  };
  const closeResult = (at) => {
    results.push({ seconds: seconds(at - result.shownAt), endedBy: result.lastInput });
    result = null;
  };

  // 换到另一个 scene 时发生的事。每一项只写需要的 scene，其他的 scene 不影响数值
  const enterScene = {
    title(at) {
      titleAt ??= at;
      if (current !== null) closeRound(at);
      if (result !== null) closeResult(at);
    },
    pause() {
      paused = true;
    },
    play(at, { mode, inputs }) {
      if (paused) {
        paused = false;
        return;
      }
      if (rounds.length === 0) secondsToStart = seconds(at - titleAt);
      if (result !== null) {
        restarts.push(seconds(at - result.shownAt));
        closeResult(at);
      }
      rounds.push({ mode, inputs, startedAtSeconds: seconds(at), seconds: null, reason: null, result: null, players: null });
      current = { startedAt: at, players: followPlayers(at, keyOwners[inputs.length], tapMilliseconds, heldCodes) };
    },
    over(at, data) {
      Object.assign(rounds.at(-1), { seconds: seconds(at - current.startedAt), reason: data.reason, result: data });
      closeRound(at);
      result = { shownAt: at, lastInput: null };
    },
  };

  for (const entry of entries) {
    const { type, at } = entry;
    if (type === 'keydown') heldCodes.add(entry.code);
    else if (type === 'keyup') heldCodes.delete(entry.code);
    else if (type === 'blur') heldCodes.clear();
    if (heldCodes.size > mostKeys.codes.length) mostKeys = { codes: [...heldCodes], atSeconds: seconds(at) };

    if (type === 'scene') enterScene[entry.scene]?.(at, entry.data);
    if (current !== null && !paused) {
      current.players.follow(entry);
      if (type === 'gap') gaps.push(entry.milliseconds);
    }
    if (result !== null && (type === 'keydown' || type === 'pointerup' || (type === 'padbutton' && entry.pressed))) result.lastInput = describeInput(entry);
  }
  const isRunning = current !== null;
  if (isRunning) closeRound(savedAtMilliseconds);
  if (result !== null) results.push({ seconds: null, endedBy: null });

  return {
    secondsToStart,
    rounds,
    isRunning,
    results,
    restarts,
    longestGapMilliseconds: gaps.length === 0 ? null : Math.max(...gaps),
    gapCount: gaps.length,
    playSeconds,
    mostKeys,
    languages: entries.filter(({ type }) => type === 'language').map(({ at, locale }) => ({ atSeconds: seconds(at), locale })),
    errors: entries.filter(({ type }) => type === 'error').map(({ at, message }) => ({ atSeconds: seconds(at), message })),
  };
}

const show = (value) => (value === null ? 'never' : `${value.toFixed(1)} s`);

// 一局在街上发生的事写成一行。tally 的时间与 dragSeconds 是一局自己的时钟，暂停与街名显示的时间不算
function describeStreet({ seed, roundName, secondVersion, won, delivered, panesNeeded, panesGiven, tally }, index) {
  const { smashes, lifts, togetherShare, firstPassedSeconds, dragSeconds } = tally;
  const describeSmash = ({ cause, player, atSeconds }) => `${cause}${player === null ? '' : ` at the end of player ${player + 1}`} at ${show(atSeconds)}`;
  return [
    `round ${index + 1}: ${roundName}, seed ${seed}${secondVersion.length === 0 ? '' : `, with ${secondVersion.join(' and ')}`}, ${won ? 'won' : 'lost'} with ${delivered} of ${panesNeeded} panes${panesGiven > 0 ? ` (${panesGiven} given by the street)` : ''}`,
    `smashed ${smashes.length}${smashes.length === 0 ? '' : ` (${smashes.map(describeSmash).join(', ')})`}`,
    `${lifts} lifts${togetherShare === null ? '' : `, ${Math.round(togetherShare * 100)}% together`}`,
    firstPassedSeconds === null ? 'no car passed under the glass' : `first car under the glass at ${show(firstPassedSeconds)}`,
    `one end dragged the other for ${show(dragSeconds)}`,
  ].join('; ');
}

// 每一项数值写成一行。entries 的最后十秒只在最后一局没有结束时写出来
export function describeMeasures(session) {
  const measures = readMeasures(session);
  const { rounds, results, restarts, mostKeys, languages, errors, playSeconds } = measures;
  const [firstLanguage, ...laterLanguages] = languages;
  const lines = [
    `session of ${session.game} ${session.version}, commit ${session.commit}`,
    `opened ${session.openedAt}, saved after ${show(session.savedAtMilliseconds / 1000)}`,
    `language: ${[firstLanguage.locale, ...laterLanguages.map(({ locale, atSeconds }) => `${locale} from ${show(atSeconds)}`)].join(', ')}`,
    `browser: ${session.browser}`,
  ];
  if (rounds.length === 0) lines.push('M1  no round started');
  else {
    const [first] = rounds;
    const last = rounds.at(-1);
    const eachPlayer = (round, describe) => round.players.map((player, index) => `player ${index + 1} ${describe(player)}`).join(', ');
    lines.push(
      `M1  the first round started ${show(measures.secondsToStart)} after the title showed (${first.mode}, by ${first.inputs.join(' and ')})`,
      `M2  in the first round: ${eachPlayer(first, (player) => `steers at ${show(player.firstSteerSeconds)} and acts at ${show(player.firstActSeconds)}`)}`,
      `M3  actions in the first round: ${eachPlayer(first, (player) => player.acts)}; in the last round (round ${rounds.length}): ${eachPlayer(last, (player) => player.acts)}`,
    );
    const firstFull = rounds.find((round) => round.reason !== null);
    lines.push(
      firstFull === undefined
        ? 'M4  no round was finished'
        : `M4  the first full round is round ${rounds.indexOf(firstFull) + 1}: ${show(firstFull.seconds)} long, ended by "${firstFull.reason}"; ${rounds.filter((round) => round.reason !== null).length} of ${rounds.length} rounds were finished`,
      `M5  seconds on the result screen: ${results.map((result) => (result.seconds === null ? 'still open' : `${show(result.seconds)}, ended by ${result.endedBy}`)).join('; ') || 'none'}`,
      `M6  rounds started after a result: ${restarts.length}${restarts.length === 0 ? '' : ` (${restarts.map(show).join(', ')} after the result showed)`}`,
      measures.gapCount === 0
        ? `M11 no gap between two frames above 50 ms during a round, in ${show(playSeconds)}`
        : `M11 longest gap between two frames during a round: ${measures.longestGapMilliseconds} ms; ${measures.gapCount} above 50 ms in ${show(playSeconds)} (${(measures.gapCount / playSeconds).toFixed(2)} each second)`,
    );
  }
  lines.push(
    `M12 most keys held at once: ${mostKeys.codes.length}${mostKeys.codes.length === 0 ? '' : ` (${mostKeys.codes.join(', ')}) at ${show(mostKeys.atSeconds)}`}`,
    ...rounds.flatMap(({ result }, index) => (result?.tally === undefined ? [] : [describeStreet(result, index)])),
    `page errors: ${errors.length === 0 ? 'none' : errors.map(({ atSeconds, message }) => `${message} at ${show(atSeconds)}`).join('; ')}`,
  );
  if (measures.isRunning) {
    lines.push('the last round was still running when the log was saved. Its last ten seconds:');
    for (const { at, type, ...details } of session.entries.filter((entry) => entry.at > session.savedAtMilliseconds - 10000)) {
      lines.push(`  ${show(at / 1000)} ${type} ${JSON.stringify(details)}`);
    }
  }
  return lines;
}
