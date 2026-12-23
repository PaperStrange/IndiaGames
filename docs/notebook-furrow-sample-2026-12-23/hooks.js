// 只在检查中装入样张：给出固定的姿态，读出画面上的像素
{
  const { sample } = window;
  const { state, moving, drawings, relief } = sample;
  const gl = relief.renderer.getContext();
  const [ROOM_X, ROOM_Y] = [24, 40];
  const INK_BYTES = { pink: [255, 79, 163], teal: [0, 135, 143], overprint: [0, 42, 91], ink: [28, 28, 28] };
  const PAPER_BYTES = [231, 229, 222];
  const near = (rgb, wanted) => wanted.every((value, channel) => Math.abs(value - rgb[channel]) <= 1);
  window.nameOf = (rgb) => {
    const ink = Object.keys(INK_BYTES).find((name) => near(rgb, INK_BYTES[name]));
    if (ink) return ink;
    const shade = rgb[0] / PAPER_BYTES[0];
    return PAPER_BYTES.every((value, channel) => Math.abs(value * shade - rgb[channel]) <= 1.6) ? 'paper' : 'other';
  };
  window.pose = ({ lightTilt = null, ...given }) => {
    sample.tweens.clear();
    Object.assign(moving, given);
    relief.lightTilt = lightTilt;
  };
  window.layMarks = (marks) => {
    drawings[state.page] = marks;
    relief.layPage(state.page);
  };
  window.clearPage = () => {
    window.layMarks([]);
    state.result = null;
    state.leaves = [];
    relief.dry(state.page);
  };
  window.test = () => {
    const result = sample.evaluate(state.page, drawings[state.page]);
    state.result = result;
    state.leaves = result.ok ? sample.leavesOf(drawings[state.page]) : [];
    relief.wet(state.page, result);
    relief.printPage(state.page, result.ok);
    return result;
  };
  window.readPicture = () => {
    relief.draw(relief.fullRatio);
    const [width, height] = [gl.drawingBufferWidth, gl.drawingBufferHeight];
    const pixels = new Uint8Array(width * height * 4);
    gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    const place = (x, y) => {
      const column = Math.floor(((x + ROOM_X) / (840 + ROOM_X * 2)) * width);
      const row = Math.floor((1 - (y + ROOM_Y) / (520 + ROOM_Y * 2)) * height);
      return (row * width + column) * 4;
    };
    return { width, height, pixels, at: (x, y) => [...pixels.subarray(place(x, y), place(x, y) + 4)] };
  };
  window.readAcross = (x, y, angle) => {
    const picture = window.readPicture();
    return Array.from({ length: 241 }, (_, index) => {
      const offset = -30 + index * 0.25;
      return { offset, rgb: picture.at(x - Math.sin(angle) * offset, y + Math.cos(angle) * offset).slice(0, 3) };
    });
  };
  window.countColours = () => {
    const { pixels } = window.readPicture();
    const counts = { pink: 0, teal: 0, overprint: 0, ink: 0, paper: 0, other: 0 };
    for (let index = 0; index < pixels.length; index += 4) if (pixels[index + 3] > 0) counts[window.nameOf(pixels.subarray(index, index + 3))] += 1;
    return counts;
  };
  // 画面上的沟（pink 或 overprint）从 from 出发能走到 to 吗
  window.grooveJoins = (from, to) => {
    const { width, height, pixels } = window.readPicture();
    const column = (x) => Math.floor(((x + ROOM_X) / (840 + ROOM_X * 2)) * width);
    const row = (y) => Math.floor((1 - (y + ROOM_Y) / (520 + ROOM_Y * 2)) * height);
    const isGroove = (pixel) => ['pink', 'overprint'].includes(window.nameOf(pixels.subarray(pixel * 4, pixel * 4 + 3)));
    const start = row(from.y) * width + column(from.x);
    const goal = row(to.y) * width + column(to.x);
    if (!isGroove(start) || !isGroove(goal)) throw new Error('the ends of the line show no groove');
    const seen = new Uint8Array(width * height);
    seen[start] = 1;
    const queue = [start];
    for (const pixel of queue) for (const next of [pixel - 1, pixel + 1, pixel - width, pixel + width]) if (next >= 0 && next < seen.length && !seen[next] && isGroove(next)) {
      seen[next] = 1;
      queue.push(next);
    }
    return seen[goal] === 1;
  };
}
