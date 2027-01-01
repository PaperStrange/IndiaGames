// 在页面里执行，probe.js 之后。每一步记下：新出现的文字，对象在一步里移动的距离，文字与贴图改变的次数。
// window.advance(count) 前进最多 count 步，出现新的文字或者 scene 改变的时候提前停下，返回 { steps, reasons }。
window.watcher = (() => {
  const JUMP_PIXELS = 40;
  const normalize = (text) => text.replaceAll('\n', ' / ').replaceAll(/\d+/g, '0');
  let shownTexts = new Set();
  let sceneKeys = '';
  let places = new Map();
  const jumps = [];
  const changes = new Map();

  function look() {
    const reasons = [];
    const leaves = window.probe.listLeaves().filter(({ isShown }) => isShown);
    const keys = window.probe.activeScenes().join('+');
    if (keys !== sceneKeys) reasons.push(`scene ${keys}`);
    const isNewScene = keys !== sceneKeys;
    sceneKeys = keys;
    const texts = new Set();
    const now = new Map();
    for (const { object, name } of leaves) {
      if (object.type === 'Text' && object.text.trim() !== '') {
        const words = normalize(object.text);
        texts.add(words);
        if (!shownTexts.has(words)) reasons.push(`text ${object.text.replaceAll('\n', ' / ')}`);
      }
      // Layer 与粒子没有自己的位置
      if (typeof object.getWorldTransformMatrix !== 'function') continue;
      const matrix = object.getWorldTransformMatrix();
      const place = { x: matrix.tx, y: matrix.ty, texture: object.texture?.key ?? null, flipX: object.flipX ?? null };
      now.set(object, place);
      const before = places.get(object);
      if (before === undefined || isNewScene) continue;
      const distance = Math.hypot(place.x - before.x, place.y - before.y);
      if (distance > JUMP_PIXELS) jumps.push({ step: window.stepCount, name, texture: place.texture, text: object.type === 'Text' ? object.text : null, distance: Math.round(distance), from: [Math.round(before.x), Math.round(before.y)], to: [Math.round(place.x), Math.round(place.y)] });
      if (place.texture !== before.texture && object.type === 'Image') changes.set(name, (changes.get(name) ?? 0) + 1);
    }
    shownTexts = texts;
    places = now;
    return reasons;
  }

  window.advance = (count) => {
    for (let index = 1; index <= count; index += 1) {
      window.stepGame();
      const reasons = look();
      if (window.eachStep !== undefined) window.eachStep();
      if (reasons.length > 0) return { steps: index, reasons };
    }
    return { steps: count, reasons: [] };
  };

  return { jumps, changes, look };
})();
