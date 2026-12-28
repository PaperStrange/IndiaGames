// 从一局的记录里算出：领先者什么时候改变，两个玩家之间的第一件事什么时候发生。纯函数，不依赖浏览器。
//
// moments 是一局里按时间排列的各个时刻，每一项是 describeRound（见 game.mjs）的返回值。

// 得分最高的唯一一个玩家的编号；最高分相同时返回 null
function soleLeader({ players }) {
  const best = Math.max(...players.map(({ score }) => score));
  const leaders = players.flatMap(({ score }, index) => (score === best ? [index] : []));
  return leaders.length === 1 ? leaders[0] : null;
}

// 领先者的每一次改变：{ secondsLeft, leader, before, now }，before 与 now 是改变前后的两个时刻。
// 改变是另一个玩家成为唯一的领先者。得分相同的时候，领先者还是上一个；第一个领先者不是改变
export function findLeadChanges(moments) {
  const changes = [];
  let leader = null;
  for (const [index, now] of moments.entries()) {
    const next = soleLeader(now);
    if (next === null || next === leader) continue;
    if (leader !== null) changes.push({ secondsLeft: now.secondsLeft, leader: next, before: moments[index - 1], now });
    leader = next;
  }
  return changes;
}

// 两个玩家之间的第一件事发生的时刻，单位是一局开始之后的秒；没有发生时返回 null。
// isActBetweenPlayers(before, now) 由每个游戏在 game.mjs 里写明
export function findFirstAct(moments, isActBetweenPlayers) {
  const index = moments.findIndex((now, position) => position > 0 && isActBetweenPlayers(moments[position - 1], now));
  return index === -1 ? null : moments[index].elapsedSeconds;
}
