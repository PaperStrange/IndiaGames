// 一场游玩的账本，纯函数。它放在 Phaser 的 registry 里，重新载入页面之后从头开始。
//
// ledger 的形状：
//   weekNumber  第几个星期，从 1 开始
//   dayNumber   今天是第几天，从 1 开始
//   bricks      现在的砖
//   lines       这个星期过去的每一天，形状见 closeDay
//   keepsakes   这场游玩里找到的纪念物，每一项是 days.js 里的 keepsake；新的星期开始之后它们留下来
//   bestHouse   走完的星期里最大的房子用了多少砖，还没有的时候是 null
import { DAYS, dayOf } from './days.js';

export function createLedger(tuning) {
  return { weekNumber: 1, dayNumber: 1, bricks: tuning.startBricks, lines: [], keepsakes: [], bestHouse: null };
}

// createRoundState 的第一个参数
export function roundSettings(ledger, mode) {
  return { mode, dayNumber: ledger.dayNumber, bricks: ledger.bricks, hasKeepsake: ledger.keepsakes.includes(dayOf(ledger.dayNumber).keepsake) };
}

// 晚上：付工钱，写下一行。付不起的时候大家回家，这个星期结束
export function closeDay(tuning, ledger, round) {
  const isPaid = round.bricks >= tuning.crewWage;
  const bricks = isPaid ? round.bricks - tuning.crewWage : 0;
  const line = {
    dayNumber: round.dayNumber,
    dayId: round.day.id,
    wallCount: round.wallCount,
    fullCount: round.fullCount,
    roofCount: round.roofCount,
    keepsake: round.foundKeepsake ? round.day.keepsake : null,
    // 这一天给房子加上的砖，工钱已经减去；从 startBricks 加上每一行，就是房子现在的砖
    added: bricks - ledger.bricks,
    bricks,
    reason: isPaid ? 'crewPaid' : 'crewLeft',
  };
  const isWholeWeek = isPaid && round.dayNumber === DAYS.length;
  return {
    ...ledger,
    bricks,
    lines: [...ledger.lines, line],
    keepsakes: round.foundKeepsake ? [...ledger.keepsakes, round.day.keepsake] : ledger.keepsakes,
    bestHouse: isWholeWeek ? Math.max(bricks, ledger.bestHouse ?? 0) : ledger.bestHouse,
  };
}

export function isWeekOver({ lines }) {
  const last = lines.at(-1);
  return last !== undefined && (last.reason === 'crewLeft' || last.dayNumber === DAYS.length);
}

// 第二天的早上，或者一个新的星期。纪念物与最大的房子留下来
export function nextDay(tuning, ledger) {
  if (!isWeekOver(ledger)) return { ...ledger, dayNumber: ledger.dayNumber + 1 };
  const { weekNumber, keepsakes, bestHouse } = ledger;
  return { ...createLedger(tuning), weekNumber: weekNumber + 1, keepsakes, bestHouse };
}
