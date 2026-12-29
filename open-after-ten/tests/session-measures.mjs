// 从 session log（形状见 src/session-log.js）算出一次游玩的各项数值，纯函数。这个游戏由一个人玩，一局是一夜。
// 编号 M1 到 M6、M11、M12 是 docs/ggj-2027/REHEARSAL-2.md 里的编号。时间的单位是秒，都是实际经过的时间，包含暂停。
//
// readMeasures 返回：
//   secondsToFirstPress  从标题画面出现到玩家第一次按下键、手指、鼠标或 gamepad 按钮
//   secondsToStart   M1：从标题画面出现到第一局开始
//   rounds           每一夜一项：{ mode, inputs, startedAtSeconds, seconds, reason, firstSteerSeconds, firstActSeconds, acts, night }
//                    没有结束的一夜 seconds、reason 与 night 是 null；M2、M3、M4
//                    night 是账本的这一行（形状见 src/week.js），加上 tools
//   isRunning        保存记录的时候，最后一夜仍在进行
//   weeksStarted     开始过几个星期
//   answers          对故事客人的每一个回答：{ nightNumber, story, beat, answer }，只有结束了的夜里的回答
//   results          每一次结算画面一项：{ seconds, endedBy }，还没有离开时都是 null；M5
//   restarts         结算画面之后开始的每一夜一项：结算画面出现之后经过的秒数；M6
//   longestGapMilliseconds, gapCount, playSeconds   M11：一夜进行期间的停顿。记录里只有超过 50 毫秒的停顿，
//                    一次也没有时 longestGapMilliseconds 是 null
//   mostKeys         M12：{ codes, atSeconds }，按住的键最多的那一刻
//   languages        页面打开时的语言，以及每一次换成的语言：{ atSeconds, locale }
//   errors           页面错误：{ atSeconds, message }

// 画面高度里柜台上边缘的位置，与 play-scene.js 的 COUNTER_TOP 相同。手指点在它上面是转向，点在它下面是切
const COUNTER_SHARE = 476 / 720;
// 一个星期的夜数
const NIGHTS_PER_WEEK = 7;
// 标准布局里十字键的按钮
const PAD_DIRECTION_BUTTONS = [12, 13, 14, 15];

const seconds = (milliseconds) => milliseconds / 1000;

const describeInput = (entry) => {
  if (entry.type === 'keydown') return entry.code;
  if (entry.type === 'padbutton') return `button ${entry.button} of gamepad ${entry.pad + 1}`;
  return entry.kind;
};

const isPress = (entry) => entry.type === 'keydown' || entry.type === 'pointerdown' || (entry.type === 'padbutton' && entry.pressed);

// 把一项记录算进这一夜的操作。keys 是 { steer: [code], act: [code] }。
// 记录里没有控件与邻居的位置，所以点按暂停控件与静音控件也按它的高度计算
function followPlayer(round, keys, startedAt, entry) {
  const elapsed = seconds(entry.at - startedAt);
  const steer = () => {
    round.firstSteerSeconds ??= elapsed;
  };
  const act = () => {
    round.firstActSeconds ??= elapsed;
    round.acts += 1;
  };
  const { type } = entry;
  if (type === 'keydown') {
    if (keys.steer.includes(entry.code)) steer();
    if (keys.act.includes(entry.code)) act();
  } else if (type === 'pointerdown') {
    if (entry.y < COUNTER_SHARE) steer();
    else act();
  } else if (type === 'padstick' && entry.moved) steer();
  else if (type === 'padbutton' && entry.pressed) {
    if (entry.button === 0) act();
    if (PAD_DIRECTION_BUTTONS.includes(entry.button)) steer();
  }
}

// 一夜开始一个新的星期：第一夜，店关门之后的一夜，或者七夜走完之后的一夜
const startsWeek = (round, index, rounds) => {
  const before = rounds[index - 1];
  return before === undefined || before.night?.reason === 'shopClosed' || before.night?.nightNumber === NIGHTS_PER_WEEK;
};

export function readMeasures({ entries, keyOwners, savedAtMilliseconds }) {
  const [keys] = keyOwners[1];
  const rounds = [];
  const results = [];
  const restarts = [];
  const gaps = [];
  const heldCodes = new Set();
  let mostKeys = { codes: [], atSeconds: null };
  let titleAt = null;
  let secondsToFirstPress = null;
  let secondsToStart = null;
  let playSeconds = 0;
  // 正在进行的一夜开始的时刻；暂停时它仍然在，paused 为 true
  let startedAt = null;
  let paused = false;
  // 正在显示的结算画面：{ shownAt, lastInput }
  let result = null;

  const closeResult = (at) => {
    results.push({ seconds: seconds(at - result.shownAt), endedBy: result.lastInput });
    result = null;
  };

  // 换到另一个 scene 时发生的事。每一项只写需要的 scene，其他的 scene 不影响数值
  const enterScene = {
    title(at) {
      titleAt ??= at;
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
      rounds.push({ mode, inputs, startedAtSeconds: seconds(at), seconds: null, reason: null, firstSteerSeconds: null, firstActSeconds: null, acts: 0, night: null });
      startedAt = at;
    },
    over(at, { nightNumber, sign, income, rent, coins, reason, tools, lostCount, servedWays, told }) {
      Object.assign(rounds.at(-1), {
        seconds: seconds(at - startedAt),
        reason,
        night: { nightNumber, sign, income, rent, coins, reason, tools, lostCount, servedWays, told },
      });
      playSeconds += seconds(at - startedAt);
      startedAt = null;
      result = { shownAt: at, lastInput: null };
    },
  };

  for (const entry of entries) {
    const { type, at } = entry;
    if (type === 'keydown') heldCodes.add(entry.code);
    else if (type === 'keyup') heldCodes.delete(entry.code);
    else if (type === 'blur') heldCodes.clear();
    if (heldCodes.size > mostKeys.codes.length) mostKeys = { codes: [...heldCodes], atSeconds: seconds(at) };
    if (secondsToFirstPress === null && titleAt !== null && isPress(entry)) secondsToFirstPress = seconds(at - titleAt);

    if (type === 'scene') enterScene[entry.scene]?.(at, entry.data);
    if (startedAt !== null && !paused) {
      followPlayer(rounds.at(-1), keys, startedAt, entry);
      if (type === 'gap') gaps.push(entry.milliseconds);
    }
    if (result !== null && (type === 'keydown' || type === 'pointerup' || (type === 'padbutton' && entry.pressed))) result.lastInput = describeInput(entry);
  }
  const isRunning = startedAt !== null;
  if (isRunning) playSeconds += seconds(savedAtMilliseconds - startedAt);
  if (result !== null) results.push({ seconds: null, endedBy: null });

  return {
    secondsToFirstPress,
    secondsToStart,
    rounds,
    isRunning,
    weeksStarted: rounds.filter(startsWeek).length,
    answers: rounds.flatMap(({ night }) =>
      night === null ? [] : night.told.filter(({ answer }) => answer !== null).map((told) => ({ nightNumber: night.nightNumber, ...told })),
    ),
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

const describeNight = ({ night, seconds: length }, index) => {
  if (night === null) return `    round ${index + 1}: not finished when the log was saved`;
  const { nightNumber, sign, income, rent, coins, reason, tools, lostCount, servedWays } = night;
  return `    round ${index + 1}: night ${nightNumber}, sign ${sign}, ${servedWays.length} served, ${lostCount} left in the dark, income ${income}, rent ${rent}, ${coins} coins, tools ${tools.join(', ') || 'none'}, ended by "${reason}" after ${show(length)}`;
};

// 每一项数值写成一行。entries 的最后十秒只在最后一夜没有结束时写出来
export function describeMeasures(session) {
  const measures = readMeasures(session);
  const { rounds, weeksStarted, answers, results, restarts, mostKeys, languages, errors, playSeconds } = measures;
  const [firstLanguage, ...laterLanguages] = languages;
  const lines = [
    `session of ${session.game} ${session.version}, commit ${session.commit}`,
    `opened ${session.openedAt}, saved after ${show(session.savedAtMilliseconds / 1000)}`,
    `language: ${[firstLanguage.locale, ...laterLanguages.map(({ locale, atSeconds }) => `${locale} from ${show(atSeconds)}`)].join(', ')}`,
    `browser: ${session.browser}`,
    `first press: ${measures.secondsToFirstPress === null ? 'none' : `${show(measures.secondsToFirstPress)} after the title showed`}`,
  ];
  if (rounds.length === 0) lines.push('M1  no round started');
  else {
    const [first] = rounds;
    const last = rounds.at(-1);
    const finished = rounds.filter((round) => round.reason !== null);
    lines.push(
      `M1  the first round started ${show(measures.secondsToStart)} after the title showed (${first.mode}, by ${first.inputs.join(' and ')})`,
      `M2  in the first round: turns at ${show(first.firstSteerSeconds)} and cuts at ${show(first.firstActSeconds)}`,
      `M3  presses of the cut in the first round: ${first.acts}; in the last round (round ${rounds.length}): ${last.acts}`,
      finished.length === 0
        ? 'M4  no round was finished'
        : `M4  the first full round is round ${rounds.indexOf(finished[0]) + 1}: ${show(finished[0].seconds)} long, ended by "${finished[0].reason}"; ${finished.length} of ${rounds.length} rounds were finished`,
      `M5  seconds on the result screen: ${results.map((result) => (result.seconds === null ? 'still open' : `${show(result.seconds)}, ended by ${result.endedBy}`)).join('; ') || 'none'}`,
      `M6  rounds started after a result: ${restarts.length}${restarts.length === 0 ? '' : ` (${restarts.map(show).join(', ')} after the result showed)`}`,
      `nights played to the end: ${finished.length}; weeks started: ${weeksStarted}`,
      ...rounds.map(describeNight),
      `answers to the neighbours: ${answers.map(({ nightNumber, story, beat, answer }) => `night ${nightNumber} ${story} ${beat}: ${answer}`).join('; ') || 'none'}`,
      measures.gapCount === 0
        ? `M11 no gap between two frames above 50 ms during a round, in ${show(playSeconds)}`
        : `M11 longest gap between two frames during a round: ${measures.longestGapMilliseconds} ms; ${measures.gapCount} above 50 ms in ${show(playSeconds)} (${(measures.gapCount / playSeconds).toFixed(2)} each second)`,
    );
  }
  lines.push(
    `M12 most keys held at once: ${mostKeys.codes.length}${mostKeys.codes.length === 0 ? '' : ` (${mostKeys.codes.join(', ')}) at ${show(mostKeys.atSeconds)}`}`,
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
