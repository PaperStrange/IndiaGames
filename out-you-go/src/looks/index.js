import { houseLights } from './house-lights.js';
import { plain } from './plain.js';
import { slant } from './slant.js';
import { tornSampler } from './torn-sampler.js';

// 全部 look。加入一个 look：在这个文件夹里写它的文件，再把它放进这个列表
export const LOOKS = [plain, slant, houseLights, tornSampler];

// 游戏使用的 look
export const GAME_LOOK_ID = 'torn-sampler';
