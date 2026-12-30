import { houseLights } from './house-lights.js';
import { loudSlant } from './loud-slant.js';
import { negative } from './negative.js';

// 全部 look，C 键按这个次序换。加入一个 look：在这个文件夹里写它的文件，再把它放进这个列表
export const LOOKS = [loudSlant, negative, houseLights];

// 游戏打开时使用的 look
export const GAME_LOOK_ID = 'loud-slant';
