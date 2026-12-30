// 由电脑担任的搭档，永远是玩家 2。它只读取画面上看得到的状态，用熟练的人的反应时间与误差，
// 等玩家 1 往前走才过马路，跟着玩家 1 一起举起；车来的时候它自己也会举起。
// 玩家 1 往哪一边转玻璃，它就往那一边帮忙，然后并排走；两个人在安全岛上站久了，它先走过小车道。
import { createWorkerBot, PEOPLE, STEP_SECONDS } from './bots.js';
import { NO_INPUT } from './rules.js';
import { ROUNDS } from './tuning.js';

const PARTNER = 1;
const PERSON = PEOPLE.practised;
const DELAY_STEPS = Math.round(PERSON.reactionSeconds / STEP_SECONDS);

// 每条街上赢得最多的走法，见 model/TABLES.md：有卡车时转玻璃，其他街上一前一后
export const bestPlanFor = (roundName) => (ROUNDS[roundName].laneKinds.includes('truck') ? 'choose' : 'under');

// 返回的函数每一步调用一次，收到这一步之前的 round，给出搭档的操作。seed 是这一局的 seed
export function createPartner({ roundName, seed }) {
  const decide = createWorkerBot({ plan: bestPlanFor(roundName), player: PARTNER, seed: seed * 7 + 104729, person: PERSON, followsPartner: true });
  const past = [];
  return (round) => {
    past.push(round);
    if (past.length > DELAY_STEPS + 1) past.shift();
    return decide(past[0], round);
  };
}

// 标题画面上的搭档：把玩家 1 的按键在反应时间之后照样按一遍
export function createPracticePartner() {
  const heard = Array.from({ length: DELAY_STEPS }, () => NO_INPUT);
  return (personInput) => {
    heard.push(personInput);
    return heard.shift();
  };
}
