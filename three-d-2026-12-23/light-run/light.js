// 纸页单位,与 game/src/ink/engine.ts 相同
export const WIDTH = 840;
export const HEIGHT = 520;
export const LINE_HEIGHT = 18;
const DOT_STEP = 7;
const SHADE_DIRECTION = Math.PI / 4;

const newPlate = () => new OffscreenCanvas(WIDTH, HEIGHT);

// 把 mask 沿 (dx, dy) 拖出的整片区域写进 target:每次绘制让已覆盖的长度加倍,末次步长补足余数
export function sweep(target, scratch, mask, dx, dy) {
  const length = Math.hypot(dx, dy);
  const plate = target.getContext('2d');
  const copy = scratch.getContext('2d');
  plate.globalCompositeOperation = 'copy';
  plate.drawImage(mask, 0, 0);
  plate.globalCompositeOperation = 'source-over';
  let covered = 0;
  let step = 1;
  let draws = 1;
  while (covered < length) {
    const shift = Math.min(step, length - covered);
    copy.globalCompositeOperation = 'copy';
    copy.drawImage(target, 0, 0);
    plate.drawImage(scratch, (dx / length) * shift, (dy / length) * shift);
    covered += shift;
    step = covered + 1;
    draws += 2;
  }
  return draws;
}

export function tint(plate, colour) {
  const context = plate.getContext('2d');
  context.globalCompositeOperation = 'source-in';
  context.fillStyle = colour;
  context.fillRect(0, 0, WIDTH, HEIGHT);
  context.globalCompositeOperation = 'source-over';
}

export function dotPattern(context, radius) {
  const tile = new OffscreenCanvas(DOT_STEP, DOT_STEP);
  const dots = tile.getContext('2d');
  dots.fillStyle = '#1C1C1C';
  dots.arc(DOT_STEP / 2, DOT_STEP / 2, radius, 0, Math.PI * 2);
  dots.fill();
  return context.createPattern(tile, 'repeat');
}

export const shadeVector = (height, lampDegrees) => {
  const length = height / Math.tan((lampDegrees * Math.PI) / 180);
  return [Math.cos(SHADE_DIRECTION) * length, Math.sin(SHADE_DIRECTION) * length];
};

export function makeStage() {
  return { shade: newPlate(), side: newPlate(), scratch: newPlate(), mask: newPlate() };
}
