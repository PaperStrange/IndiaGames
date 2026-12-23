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
