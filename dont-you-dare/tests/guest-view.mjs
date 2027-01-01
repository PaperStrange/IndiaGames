// 在页面里读取客人看到的画面：每一段文字、每一个图形、每一张脸的位置，以及谁遮住了谁。由 guest-view-browser.mjs 使用。
// 图形按它的不透明的像素计算，文字按它的底板计算。脸与嘴的位置来自 texture 的 customData（src/art.js 的 placeFace）。

// 一段文字或者一个图形被遮住超过这个份额、连续超过这么多步（60 步是一秒）的时候，记下一条 finding
const LARGEST_COVERED_SHARE = 0.2;
const LONGEST_COVERED_STEPS = 60;
// 取样的点之间的距离，texture 的像素
const SAMPLE_SPACING = 6;
// 淡到这个透明度以下的文字已经看不见
const LOWEST_ALPHA = 0.05;
// 属于图形自己的部分：猫的前爪，管家的托盘与手臂
const OWN_PARTS = { cat: ['paw'], butler: ['tray', 'tray-left-hand', 'arm'] };

// 写给团队的字：版本、保存记录的键、换人之后重新计数的键、记录的文件名。返回 words 里有这种字的每一段
const TEAM_NOTES = [/\bv?\d+\.\d+\.\d+/, /save the log/i, /記録を保存/, /保存记录/, /\bnew\b[^.!]*:/i, /新しい人/, /换人/, /count from 0/i, /\.json/];
export const findTeamNotes = (words) => words.filter((text) => TEAM_NOTES.some((note) => note.test(text)));

// 在 page.goto 之前调用。faces 是 { texture: { face, mouth } }，没有写出 customData 的文件用它给出脸的位置
export const installGuestView = (page, faces) => page.addInitScript(startGuestView, { faces, LARGEST_COVERED_SHARE, LONGEST_COVERED_STEPS, SAMPLE_SPACING, LOWEST_ALPHA, OWN_PARTS });

// 在页面里执行。window.guestView 是 { look, findings, readTitle, readTexts }：
//   look()       读取此刻的画面，每一步之后执行一次
//   findings     { touchedFaces, coveredThings, coveredMouths }，每一项是 { 说明: { steps, share, scene } }
//   readTitle()  标题画面上每一段文字、名称与最大的图形各占画面的多少
//   readTexts()  此刻画面上的全部文字，也包括页面自己的文字
function startGuestView({ faces, LARGEST_COVERED_SHARE: largestShare, LONGEST_COVERED_STEPS: longestSteps, SAMPLE_SPACING: spacing, LOWEST_ALPHA: lowestAlpha, OWN_PARTS: ownParts }) {
  const findings = { touchedFaces: {}, coveredThings: {}, coveredMouths: {} };
  const masks = new Map();
  // 不透明的像素。由 graphics 生成的 texture 没有 canvas，它们按整个矩形计算
  const readMask = (texture) => {
    if (masks.has(texture.key)) return masks.get(texture.key);
    const source = texture.getSourceImage();
    let mask = null;
    if (source instanceof HTMLCanvasElement) {
      const { width, height } = source;
      mask = { width, height, pixels: source.getContext('2d').getImageData(0, 0, width, height).data };
    }
    masks.set(texture.key, mask);
    return mask;
  };

  // 一个对象在 world 里的样子：isText、它的 matrix、order（画出来的次序）与四周的矩形
  const describe = (object, sceneIndex, listIndex) => {
    const { a, b, c, d, tx, ty } = object.getWorldTransformMatrix();
    const { left, right, top, bottom } = object.getBounds();
    const isText = object.type === 'Text';
    return { object, isText, name: isText ? `"${object.text}"` : object.texture.key, mask: isText ? null : readMask(object.texture), a, b, c, d, tx, ty, left, right, top, bottom, order: [sceneIndex, object.depth, listIndex] };
  };
  const isOpaqueAt = ({ object, mask, a, b, c, d, tx, ty }, x, y) => {
    const determinant = a * d - b * c;
    const [fromX, fromY] = [x - tx, y - ty];
    const localX = (d * fromX - c * fromY) / determinant + object.displayOriginX;
    const localY = (a * fromY - b * fromX) / determinant + object.displayOriginY;
    if (localX < 0 || localY < 0 || localX >= object.width || localY >= object.height) return false;
    if (mask === null) return true;
    const column = Math.floor(object.flipX ? mask.width - 1 - localX : localX);
    return mask.pixels[(Math.floor(localY) * mask.width + column) * 4 + 3] > 127;
  };
  const toWorld = ({ object, a, b, c, d, tx, ty }, localX, localY) => {
    const x = (object.flipX ? object.width - localX : localX) - object.displayOriginX;
    const y = localY - object.displayOriginY;
    return [a * x + c * y + tx, b * x + d * y + ty];
  };
  // texture 里的矩形 box（没有写出时是整个图形）里的不透明的点，换成 world 坐标
  const samplePoints = (thing, box = { x: 0, y: 0, width: thing.object.width, height: thing.object.height }) => {
    const points = [];
    for (let localY = box.y + spacing / 2; localY < box.y + box.height; localY += spacing) {
      for (let localX = box.x + spacing / 2; localX < box.x + box.width; localX += spacing) {
        const point = toWorld(thing, localX, localY);
        if (isOpaqueAt(thing, ...point)) points.push(point);
      }
    }
    return points;
  };
  const isAbove = ({ order: first }, { order: second }) => {
    const index = first.findIndex((value, position) => value !== second[position]);
    return index >= 0 && first[index] > second[index];
  };
  const meets = (first, second) => first.left < second.right && first.right > second.left && first.top < second.bottom && first.bottom > second.top;
  const coveredShare = (points, coverers) => points.filter(([x, y]) => coverers.some((coverer) => isOpaqueAt(coverer, x, y))).length / points.length;
  const partsOf = ({ object, isText }) => (isText ? undefined : (object.texture.customData?.face === undefined ? faces[object.texture.key] : object.texture.customData));
  // 脸在 world 里的矩形。图形左右翻转的时候，脸也翻转
  const placeBox = (thing, { x, y, width, height }) => {
    const [[oneX, oneY], [twoX, twoY]] = [toWorld(thing, x, y), toWorld(thing, x + width, y + height)];
    return { left: Math.min(oneX, twoX), right: Math.max(oneX, twoX), top: Math.min(oneY, twoY), bottom: Math.max(oneY, twoY) };
  };
  const roleOf = (name) => Object.keys(ownParts).find((role) => name.includes(role));

  // 此刻看得见的文字与图形，按画出来的次序排列
  const listThings = () =>
    window.game.scene
      .getScenes(true)
      .flatMap((scene, sceneIndex) =>
        scene.children.list
          .filter(({ type, visible, alpha, scaleX }) => visible && alpha > lowestAlpha && scaleX > 0 && (type === 'Text' || type === 'Image'))
          .map((object) => ({ ...describe(object, sceneIndex, scene.children.list.indexOf(object)), scene: scene.scene.key })),
      )
      .filter(({ isText, object }) => !isText || object.text !== '');

  const note = (group, words, { scene, share, steps }) => {
    const known = findings[group][words];
    findings[group][words] = { scene, steps: Math.max(steps, known?.steps ?? 0), share: Math.max(share, known?.share ?? 0) };
  };
  // 每一对“谁遮住谁”已经连续多少步。一对由两个对象的编号组成，所以文字或者 texture 换了以后它仍然是同一对
  const ids = new Map();
  const idOf = ({ object }) => {
    if (!ids.has(object)) ids.set(object, ids.size);
    return ids.get(object);
  };
  let runs = new Map();
  let touches = new Map();
  const look = () => {
    const things = listThings();
    const texts = things.filter(({ isText }) => isText);
    const nextRuns = new Map();
    const nextTouches = new Map();
    const follow = (pair, words, { scene }, share) => {
      const steps = (runs.get(pair) ?? 0) + 1;
      nextRuns.set(pair, steps);
      if (steps > longestSteps) note('coveredThings', words, { scene, share, steps });
    };
    for (const thing of things) {
      const above = things.filter((other) => other !== thing && isAbove(other, thing) && meets(other, thing));
      const parts = partsOf(thing);
      const textsAbove = above.filter(({ isText }) => isText);
      const own = parts === undefined ? [] : ownParts[roleOf(thing.name)];
      const coverers = parts === undefined ? textsAbove : above.filter(({ name }) => !own.includes(name));
      if (coverers.length > 0) {
        const points = samplePoints(thing);
        for (const text of textsAbove) {
          const share = coveredShare(points, [text]);
          if (share >= largestShare) follow(`${idOf(text)} on ${idOf(thing)}`, `${text.name} on ${thing.name}`, thing, share);
        }
        if (parts !== undefined) {
          const share = coveredShare(points, coverers);
          if (share >= largestShare) follow(`everything on ${idOf(thing)}`, `${[...new Set(coverers.map(({ name }) => name))].join(', ')} on the figure of the ${roleOf(thing.name)}`, thing, share);
        }
      }
      if (parts === undefined) continue;
      const face = placeBox(thing, parts.face);
      for (const text of texts.filter((other) => meets(other, face))) {
        const words = `${text.name} meets the face of the ${roleOf(thing.name)}`;
        const pair = `${idOf(text)} on ${idOf(thing)}`;
        const steps = (touches.get(pair) ?? 0) + 1;
        nextTouches.set(pair, steps);
        note('touchedFaces', words, { scene: thing.scene, share: 0, steps });
      }
      if (roleOf(thing.name) !== 'cat' || coverers.length === 0) continue;
      const share = coveredShare(samplePoints(thing, parts.mouth), coverers);
      if (share === 0) continue;
      const pair = `mouth of ${idOf(thing)}`;
      const steps = (touches.get(pair) ?? 0) + 1;
      nextTouches.set(pair, steps);
      note('coveredMouths', `${coverers.map(({ name }) => name).join(', ')} on the mouth of the cat`, { scene: thing.scene, share, steps });
    }
    runs = nextRuns;
    touches = nextTouches;
  };

  const readTitle = (gameName) => {
    const things = listThings();
    const { width, height } = window.game.scale;
    const name = things.find(({ isText, object }) => isText && object.text === gameName);
    const figures = things
      .filter(({ isText }) => !isText)
      .map((thing) => {
        const points = samplePoints(thing);
        const above = things.filter((other) => isAbove(other, thing) && meets(other, thing));
        const seen = points.filter(([x, y]) => x >= 0 && y >= 0 && x < width && y < height && !above.some((other) => isOpaqueAt(other, x, y)));
        const pointArea = (spacing * thing.object.scaleX) ** 2;
        return { name: thing.name, share: (seen.length * pointArea) / (width * height) };
      })
      .toSorted((first, second) => second.share - first.share);
    return {
      largest: figures[0],
      nameShare: ((name.right - name.left) * (name.bottom - name.top)) / (width * height),
      texts: things.filter((thing) => thing.isText && thing !== name && !thing.object.getData('isKeyCap')).map(({ object }) => object.text),
      keyCaps: things.filter(({ isText, object }) => isText && object.getData('isKeyCap')).map(({ object }) => object.text),
      smallestText: Math.min(...things.filter(({ isText }) => isText).map(({ object }) => Number.parseFloat(object.style.fontSize))),
    };
  };
  const readTexts = () => [
    ...window.game.scene.getScenes(true).flatMap(({ children }) => children.list.filter(({ type, visible, text }) => type === 'Text' && visible && text !== '').map(({ text }) => text)),
    ...document.body.innerText.split('\n').filter((line) => line.trim() !== ''),
  ];

  window.guestView = { look, findings, readTitle, readTexts };
  window.afterStep = look;
}
