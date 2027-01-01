// 在页面里执行（addInitScript）。window.probe 读出 Phaser 游戏此刻画着的每一个对象，以及它们真正盖住的像素。
// 它只改变对象的 visible，读完之后放回原来的值；游戏的规则与时间不前进。
window.probe = (() => {
  const SKIPPED_KEYS = new Set(['sys', 'game', 'anims', 'cache', 'registry', 'sound', 'textures', 'events', 'cameras', 'add', 'make', 'scene', 'children', 'lights', 'data', 'input', 'load', 'time', 'tweens', 'renderer', 'scale', 'plugins', 'physics', 'parentContainer', 'displayList', 'frame', 'texture']);
  const isGameObject = (value) => value !== null && typeof value === 'object' && typeof value.type === 'string' && typeof value.setVisible === 'function';

  // 对象的名称来自 scene 里指向它的那个属性，例如 street.figures.0
  function nameObjects(scene) {
    const names = new Map();
    const seen = new Set();
    const walk = (value, path, depth) => {
      if (value === null || typeof value !== 'object' || depth > 5) return;
      if (isGameObject(value)) {
        if (!names.has(value)) names.set(value, path);
        if (value.type !== 'Container') return;
      }
      if (seen.has(value)) return;
      seen.add(value);
      if (ArrayBuffer.isView(value) || value instanceof Node) return;
      const entries = value instanceof Map ? [...value] : Object.entries(value);
      for (const [key, child] of entries) if (!SKIPPED_KEYS.has(String(key))) walk(child, path === '' ? String(key) : `${path}.${String(key)}`, depth + 1);
    };
    for (const key of Object.keys(scene)) if (!SKIPPED_KEYS.has(key)) walk(scene[key], key, 1);
    return names;
  }

  // 画着的全部叶子对象，按画出的次序排列。Container 展开成它的子对象
  function listLeaves() {
    const { scene: manager } = window.game;
    const leaves = [];
    for (const scene of manager.scenes) {
      const { sys } = scene;
      if (!sys.settings.visible || sys.settings.status < 5 || sys.settings.status > 7) continue;
      const names = nameObjects(scene);
      sys.displayList.depthSort();
      const visit = (object, parents, baseName) => {
        const name = names.get(object) ?? `${baseName}${object.type}`;
        if (object.type === 'Container') {
          if (object.visible) object.list.forEach((child, index) => visit(child, [...parents, object], `${name}.${index}:`));
          return;
        }
        leaves.push({ object, scene: sys.settings.key, name, isShown: object.visible && object.alpha > 0.02 && parents.every(({ visible, alpha }) => visible && alpha > 0.02) });
      };
      sys.displayList.list.forEach((object, index) => visit(object, [], `#${index}:`));
    }
    return leaves;
  }

  const textOf = (object) => (object.type === 'Text' ? object.text.replaceAll('\n', ' / ') : null);
  const textureOf = (object) => (object.type === 'Image' || object.type === 'Sprite' ? object.texture.key : null);

  function boundsOf(object) {
    if (typeof object.getBounds !== 'function' || object.type === 'Graphics' || object.type === 'ParticleEmitter') return null;
    const { left, top, right, bottom } = object.getBounds();
    return [left, top, right, bottom].map((value) => Math.round(value * 10) / 10);
  }

  function renderNow() {
    const { game } = window;
    game.renderer.preRender();
    game.scene.render(game.renderer);
    game.renderer.postRender();
  }

  function readPixels() {
    const { renderer, canvas } = window.game;
    const { width, height } = canvas;
    const { gl } = renderer;
    const data = new Uint8Array(width * height * 4);
    gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, data);
    return new Uint32Array(data.buffer);
  }

  const channelGap = (one, other) =>
    Math.max(Math.abs((one & 255) - (other & 255)), Math.abs(((one >>> 8) & 255) - ((other >>> 8) & 255)), Math.abs(((one >>> 16) & 255) - ((other >>> 16) & 255)));

  // 每个画着的对象单独画一次，与空的画面比较，得到它盖住的像素。
  // 返回 { objects, overlaps, width, height }：
  //   objects   { index, name, scene, type, text, texture, depth, bounds, box, area, coveredBy }，index 是画出的次序，
  //             area 是它自己的像素数，coveredBy 是画在它上面的对象盖住的像素 { index: 数目 }，coveredShare 是被盖住的比例
  function readMasks({ smallestAlpha = 0.3, backgroundShare = 0.5 } = {}) {
    const { renderer, canvas } = window.game;
    const { width, height } = canvas;
    const leaves = listLeaves();
    const shown = leaves.filter(({ isShown, object }) => isShown && object.alpha >= smallestAlpha);
    const before = leaves.map(({ object }) => object.visible);
    const color = renderer.config.backgroundColor;
    const usual = [color.red, color.green, color.blue, color.alpha];
    color.setTo(1, 254, 127, 255);
    for (const { object } of leaves) object.visible = false;
    renderNow();
    const empty = readPixels();
    const objects = [];
    for (const [index, { object, name, scene }] of shown.entries()) {
      object.visible = true;
      renderNow();
      object.visible = false;
      const pixels = readPixels();
      const mask = new Uint8Array(pixels.length);
      let [left, top, right, bottom, area] = [width, height, -1, -1, 0];
      for (let at = 0; at < pixels.length; at += 1) {
        if (pixels[at] === empty[at] || channelGap(pixels[at], empty[at]) < 24) continue;
        mask[at] = 1;
        area += 1;
        const x = at % width;
        const y = height - 1 - (at - x) / width;
        if (x < left) left = x;
        if (x > right) right = x;
        if (y < top) top = y;
        if (y > bottom) bottom = y;
      }
      if (area === 0) continue;
      objects.push({ index, name, scene, type: object.type, text: textOf(object), texture: textureOf(object), depth: object.depth, bounds: boundsOf(object), box: [left, top, right, bottom], area, mask, isBackground: area > width * height * backgroundShare });
    }
    leaves.forEach(({ object }, at) => {
      object.visible = before[at];
    });
    color.setTo(...usual);
    renderNow();
    for (const [at, item] of objects.entries()) {
      item.coveredBy = {};
      const covered = new Uint8Array(item.mask.length);
      for (const other of objects.slice(at + 1)) {
        if (other.isBackground && other.scene === item.scene) continue;
        const [left, top, right, bottom] = [Math.max(item.box[0], other.box[0]), Math.max(item.box[1], other.box[1]), Math.min(item.box[2], other.box[2]), Math.min(item.box[3], other.box[3])];
        if (left > right || top > bottom) continue;
        let count = 0;
        for (let y = top; y <= bottom; y += 1) {
          const row = (height - 1 - y) * width;
          for (let x = left; x <= right; x += 1) {
            if (item.mask[row + x] === 1 && other.mask[row + x] === 1) {
              count += 1;
              covered[row + x] = 1;
            }
          }
        }
        if (count > 0) item.coveredBy[other.index] = count;
      }
      let coveredArea = 0;
      for (const value of covered) coveredArea += value;
      item.coveredShare = Math.round((coveredArea / item.area) * 1000) / 1000;
    }
    for (const item of objects) delete item.mask;
    return { width, height, objects };
  }

  // 每个画着的对象的位置，不读像素。检查动作的时候每一步读一次
  function readPlaces() {
    return listLeaves()
      .filter(({ isShown }) => isShown)
      .map(({ object, name, scene }) => ({ name, scene, type: object.type, text: textOf(object), texture: textureOf(object), x: object.x, y: object.y, angle: object.angle, scaleX: object.scaleX, flipX: object.flipX ?? null, alpha: object.alpha, depth: object.depth, bounds: boundsOf(object) }));
  }

  const activeScenes = () => window.game.scene.scenes.filter((scene) => scene.sys.settings.visible && scene.sys.settings.status >= 5 && scene.sys.settings.status <= 7).map(({ sys }) => sys.settings.key);

  return { readMasks, readPlaces, listLeaves, activeScenes, renderNow };
})();
