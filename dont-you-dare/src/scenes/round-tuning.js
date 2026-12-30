import { roundNameOf, tuneRound } from '../tuning.js';

// 第 roundNumber 局的全部数值。URL 里的 ?change=<名称> 换上 tuning.js 的 SECOND_VERSIONS 里的一项
export const tuningOfRound = (roundNumber) => tuneRound(roundNameOf(roundNumber), new URLSearchParams(window.location.search).get('change'));
