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

// 同时读取全部文件。groups 的每一项是 { kind, urls, read }：kind 见 describeAsset，urls 是 { 名称: data URI }，read(url) 返回一个文件的内容。
// 按 groups 的顺序返回，每一项是 [名称, 内容] 的列表。有读不了的文件时抛出一个错误，它写出全部这样的文件的名称与各自的原因
export async function readFiles(groups) {
  const settledGroups = await Promise.all(
    groups.map(async ({ kind, urls, read }) => {
      const names = Object.keys(urls);
      const results = await Promise.allSettled(names.map((name) => read(urls[name])));
      return { kind, files: names.map((name, index) => ({ name, ...results[index] })) };
    }),
  );
  const problems = settledGroups.flatMap(({ kind, files }) => {
    const unreadable = files.filter(({ status }) => status === 'rejected').map(({ name, reason }) => `"${name}" (${reason})`);
    return unreadable.length > 0 ? [`no ${kind} can be read from the file of ${unreadable.join(', ')}`] : [];
  });
  if (problems.length > 0) throw new Error(`src/assets/: ${problems.join('; ')}`);
  return settledGroups.map(({ files }) => files.map(({ name, value }) => [name, value]));
}
