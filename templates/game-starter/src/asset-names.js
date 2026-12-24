// src/assets/ 里的文件名，例如 'mote.png'：名称决定它代替什么，结尾决定它是图画（picture）还是录音（recording）。
// 图画的结尾是 png、jpg、jpeg 或 webp，录音的结尾是 mp3 或 wav，每个浏览器都能读取它们。单元测试在 Node 里 import 这个文件
const FILE_NAME = /^(?<name>[a-z\d]+(?:-[a-z\d]+)*)\.(?:(?<picture>png|jpe?g|webp)|mp3|wav)$/;

export function describeAsset(file) {
  const match = FILE_NAME.exec(file);
  if (match === null) {
    throw new Error(
      `src/assets/${file}: write the name in lower-case letters, digits and dashes, and save a picture as png, jpg or webp and a recording as mp3 or wav`,
    );
  }
  const { name, picture } = match.groups;
  return { file, name, kind: picture === undefined ? 'recording' : 'picture' };
}

// 同时读取 urls（{ 名称: data URI }）里的每一个文件，返回 [名称, 内容] 的列表。read(url) 返回一个文件的内容，kind 见 describeAsset。
// 有读不了的文件时抛出一个错误，它写出这些文件的名称与各自的原因
export async function readFiles(urls, kind, read) {
  const names = Object.keys(urls);
  const results = await Promise.allSettled(names.map((name) => read(urls[name])));
  const unreadable = names.flatMap((name, index) => (results[index].status === 'rejected' ? [`"${name}" (${results[index].reason})`] : []));
  if (unreadable.length > 0) throw new Error(`src/assets/: no ${kind} can be read from the file of ${unreadable.join(', ')}`);
  return names.map((name, index) => [name, results[index].value]);
}
