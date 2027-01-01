// 每个游戏怎样由真实的按键玩：标题画面的按键，代替人的 bot，下一局的按键。
// bot 是游戏自己的 src/bots.js 与 model/play.js 里的玩家，从被玩的那个 commit 的源码里读取；它知道规则，所以每一局都是脚本走的路线。
// createPlayer(roundIndex) 返回 (state) => { held: Set, presses: [code] }，每一步调用一次。
import { PEOPLE, pullInput } from '../src/lift-your-end/src/bots.js';
import { PLANS as LIFT_PLANS } from '../src/lift-your-end/model/play.js';
import { BEGINNER, BUTLER_PLANS, CAT_PLANS, createComputer } from '../src/dont-you-dare/src/bots.js';
import { PLANS as RUN_PLANS } from '../src/now-you-run/src/bots.js';
import { createTrader } from '../src/same-potato/src/bots.js';
import { createPlayer as createShopkeeper, HANDS as SHOP_HANDS } from '../src/open-after-ten/src/bots.js';
import { createPlayer as createWrecker, HANDS as WRECK_HANDS } from '../src/mind-the-neighbours/src/bots.js';

const WASD = { up: 'KeyW', left: 'KeyA', down: 'KeyS', right: 'KeyD', act: 'Space' };
const ARROWS = { up: 'ArrowUp', left: 'ArrowLeft', down: 'ArrowDown', right: 'ArrowRight', act: 'Enter' };
const steering = (keys, { x = 0, y = 0 }) => [...(x === 0 ? [] : [x > 0 ? keys.right : keys.left]), ...(y === 0 ? [] : [y > 0 ? keys.down : keys.up])];

// 同样的随机序列，每一次运行相同
function createRandom(seed) {
  let current = seed >>> 0;
  return () => {
    current = (current + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(current ^ (current >>> 15), 1 | current);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
  };
}

function liftPlayer(people, plan) {
  return (roundIndex) => {
    let bots = null;
    const past = [];
    let inputs = [{ x: 0, y: 0, lift: false }, { x: 0, y: 0, lift: false }];
    return ({ state }) => {
      const person = PEOPLE[people];
      bots ??= LIFT_PLANS[typeof plan === 'string' ? plan : plan[state.roundName]]({ seed: roundIndex + 3, person, roundNumber: roundIndex, roundName: state.roundName });
      past.push(state);
      const seen = past[Math.max(0, past.length - 1 - Math.round(person.reactionSeconds * 60))];
      inputs = state.closedLane !== null ? [0, 1].map((player) => pullInput(state, player)) : bots.map((decide, player) => decide(seen, state, inputs[1 - player]));
      const keys = [WASD, ARROWS];
      return { held: new Set(inputs.flatMap((input, player) => [...steering(keys[player], input), ...(input.lift ? [keys[player].act] : [])])), presses: [] };
    };
  };
}

// 两个人里一个做猫，一个做管家
function darePlayer() {
  return () => {
    let bots = null;
    return ({ state, tuning, roles }) => {
      bots ??= roles.map((role, index) => createComputer(role, role === 'cat' ? CAT_PLANS.baitThenStrike : BUTLER_PLANS.tidyUp, BEGINNER, tuning, 17 + index));
      const keys = [WASD, ARROWS];
      const decisions = bots.map((decide) => decide(state));
      return { held: new Set(decisions.flatMap((decision, index) => [...steering(keys[index], { x: decision.x }), ...(decision.act ? [keys[index].act] : [])])), presses: [] };
    };
  };
}

function runPlayer() {
  return () => ({ state }) => {
    const plans = [RUN_PLANS.runAndEat, RUN_PLANS.turnAndHunt];
    const keys = [WASD, ARROWS];
    const decisions = plans.map((decide, index) => decide(state, index));
    return { held: new Set(decisions.flatMap((decision, index) => steering(keys[index], decision))), presses: decisions.flatMap((decision, index) => (decision.act ? [keys[index].act] : [])) };
  };
}

function potatoPlayer() {
  return () => {
    const traders = [createTrader({ grabBelow: 40, sellFrom: 60, reactionSeconds: 0.4 }), createTrader({ grabBelow: 60, sellFrom: 90, reactionSeconds: 0.55 })];
    return ({ state }) => {
      const { potato } = state;
      const canTrade = !potato.isBurst && potato.flightSecondsLeft === 0;
      const table = { ...state, canTrade, potato: { ...potato, heldSeconds: potato.heldSeconds ?? 1 } };
      return { held: new Set(), presses: traders.flatMap((decide, index) => (decide(table, index).act ? [['Space', 'Enter'][index]] : [])) };
    };
  };
}

function shopPlayer(hand) {
  return (roundIndex) => {
    const random = createRandom(5 + roundIndex);
    const decide = createShopkeeper(SHOP_HANDS[hand], random);
    let morningSteps = 0;
    return ({ state, rules, isMorning }) => {
      if (isMorning) {
        morningSteps += 1;
        // 新来的人读 8 秒早上的文字，然后开门
        return { held: new Set(), presses: morningSteps === 8 * 60 ? ['Space'] : [] };
      }
      const decision = decide(state, rules);
      return { held: new Set(), presses: [...steering(ARROWS, decision), ...(decision.act ? ['Space'] : [])] };
    };
  };
}

function wreckPlayer(hand, way) {
  return (roundIndex) => {
    const decide = createWrecker(WRECK_HANDS[hand], way, createRandom(11 + roundIndex));
    return ({ state }) => {
      const decision = decide(state);
      return { held: new Set(), presses: decision === null ? [] : [{ left: 'ArrowLeft', right: 'ArrowRight', swing: 'Space' }[decision]] };
    };
  };
}

const LIFT_PLAN = { plainStreet: 'under', rushHour: 'under', truckStreet: 'choose' };
const LIFT_TURNED = { plainStreet: 'under', rushHour: 'sideways', truckStreet: 'sideways' };
const readLift = () => {
  const play = window.game.scene.getScene('play');
  return { state: play.state, isReady: play.introSecondsLeft <= 0 };
};
const readPlain = () => ({ state: window.game.scene.getScene('play').state, isReady: true });

export const DRIVERS = {
  'lift-strangers': { game: 'lift', start: ['Space', 'Enter'], again: ['Space'], read: readLift, createPlayer: liftPlayer('strangers', LIFT_PLAN) },
  'lift-turned': { game: 'lift', start: ['Space', 'Enter'], again: ['Space'], read: readLift, createPlayer: liftPlayer('practised', LIFT_TURNED) },
  dare: {
    game: 'dare',
    start: ['Digit2', 'Space', 'Enter'],
    again: ['Space'],
    read: () => {
      const { state, tuning, roles } = window.game.scene.getScene('play');
      return { state, tuning, roles, isReady: true };
    },
    createPlayer: darePlayer(),
  },
  run: { game: 'run', start: ['Digit2', 'Space', 'Enter'], again: ['Space'], read: readPlain, createPlayer: runPlayer() },
  potato: { game: 'potato', start: ['Space', 'Enter'], again: ['Space', 'Enter'], read: readPlain, createPlayer: potatoPlayer() },
  'ten-newcomer': {
    game: 'ten',
    start: ['Space'],
    again: ['Space'],
    read: () => {
      const play = window.game.scene.getScene('play');
      return { state: play.state, rules: play.rules, isMorning: play.morning !== null, isReady: true };
    },
    createPlayer: shopPlayer('newcomer'),
  },
  'neighbours-newcomer': { game: 'neighbours', start: ['Space'], again: ['Space'], read: readPlain, createPlayer: wreckPlayer('newcomer', 'quick') },
  'neighbours-practised': { game: 'neighbours', start: ['Space'], again: ['Space'], read: readPlain, createPlayer: wreckPlayer('practised', 'full') },
};
DRIVERS['ten-practised'] = { ...DRIVERS['ten-newcomer'], createPlayer: shopPlayer('practised') };
