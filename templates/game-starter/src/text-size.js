// 文字的尺寸有两种：
//   usual   玩家坐在屏幕前面
//   large   大屏幕，观众坐在房间的后面。重要的文字变大，只有玩家自己需要的说明省略。结算画面一直停留到有人按 T 键，
//           除了标题画面，没有一个画面因为没有人操作而改变
// URL 开关 ?size=large 选择一种，标题画面上的 B 键换成另一种，页面关闭之后不保留。
// 每个 scene 在 create 里用 bySize 取出自己的版面；换成新游戏时改写各个 scene 里的版面
export const TEXT_SIZES = ['usual', 'large'];

// 每一种尺寸的名称在 locales.js 里的 key
export const TEXT_SIZE_NAME_KEYS = { usual: 'textSizeUsual', large: 'textSizeLarge' };

// search 是 URL 的查询部分
export function chooseTextSize(search) {
  const size = new URLSearchParams(search).get('size') ?? TEXT_SIZES[0];
  if (!TEXT_SIZES.includes(size)) throw new Error(`Unknown text size "${size}", expected one of ${TEXT_SIZES.join(', ')}`);
  return size;
}

// 单元测试在 Node 里 import 这个文件，那里没有 location
let current = chooseTextSize(globalThis.location?.search);

export const currentTextSize = () => current;

export function switchTextSize() {
  current = TEXT_SIZES[(TEXT_SIZES.indexOf(current) + 1) % TEXT_SIZES.length];
}

// choices 是 { usual, large }，返回现在使用的那一项
export const bySize = (choices) => choices[current];

// 有人在大屏幕上向观众介绍游戏：画面由他改变
export const hasAudience = () => current === 'large';
