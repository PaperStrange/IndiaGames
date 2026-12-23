import { BoxGeometry, CanvasTexture, DataTexture, DoubleSide, GLSL3, InstancedMesh, LinearFilter, Matrix4, Mesh, OrthographicCamera, PlaneGeometry, RawShaderMaterial, RedFormat, Scene, WebGLRenderer } from 'three';

// 一本缝在上边的纸簿：笔在纸上犁出沟，沟的两边翻起纸唇。URL 参数 width、height、ratio、map
const params = new URLSearchParams(window.location.search);
const numberParam = (name, preset) => Number(params.get(name) ?? preset);
const PAGE_WIDTH = 840;
const PAGE_HEIGHT = 520;
const COLUMNS = 84;
const ROWS = 52;
const MAP_SCALE = numberParam('map', 1);
const INKS = { pink: [255, 79, 163], teal: [0, 135, 143], overprint: [0, 42, 91], ink: [28, 28, 28] };
const PAPER = [231, 229, 222];
const glsl = (rgb) => `vec3(${rgb.map((value) => (value / 255).toFixed(6)).join(',')})`;

const canvas = document.createElement('canvas');
canvas.width = PAGE_WIDTH * MAP_SCALE;
canvas.height = PAGE_HEIGHT * MAP_SCALE;
const pen = canvas.getContext('2d');
pen.scale(MAP_SCALE, MAP_SCALE);
pen.fillRect(0, 0, PAGE_WIDTH, PAGE_HEIGHT);
pen.lineCap = 'round';
pen.lineJoin = 'round';

// R 是纸唇，G 是沟；lighten 逐通道取最大值，所以相交的线共用一条沟
const RAMP = [[26, 60, 0], [24.5, 150, 0], [23, 255, 0], [17, 255, 90], [15.5, 255, 180], [14, 255, 255]];
function strokePoints(points, width) {
  pen.lineWidth = width;
  pen.beginPath();
  points.forEach((point, index) => (index ? pen.lineTo(point.x, point.y) : pen.moveTo(point.x, point.y)));
  pen.stroke();
}
window.layMarks = (marks) => {
  for (const mark of marks) {
    pen.globalCompositeOperation = mark.tool === 'draw' ? 'lighten' : 'source-over';
    if (mark.tool === 'erase') {
      pen.strokeStyle = '#000';
      strokePoints(mark.points, 50);
    } else {
      for (const [width, lip, groove] of RAMP) {
        pen.strokeStyle = `rgb(${lip},${groove},0)`;
        strokePoints(mark.points, width);
      }
    }
  }
  inkMap.needsUpdate = true;
};
window.clearPage = () => {
  pen.globalCompositeOperation = 'source-over';
  pen.fillStyle = '#000';
  pen.fillRect(0, 0, PAGE_WIDTH, PAGE_HEIGHT);
  arrival.fill(255);
  arrivalMap.needsUpdate = true;
  inkMap.needsUpdate = true;
};

const inkMap = new CanvasTexture(canvas);
inkMap.minFilter = LinearFilter;
inkMap.generateMipmaps = false;
inkMap.flipY = false;
const arrival = new Uint8Array(COLUMNS * ROWS).fill(255);
const arrivalMap = new DataTexture(arrival, COLUMNS, ROWS, RedFormat);
arrivalMap.minFilter = LinearFilter;
arrivalMap.magFilter = LinearFilter;
arrivalMap.unpackAlignment = 1;
const uniforms = { inkMap: { value: inkMap }, arrivalMap: { value: arrivalMap }, front: { value: 0 }, tilt: { value: 0 }, curl: { value: PAGE_HEIGHT } };

const CURL_RADIUS = 46;
const leafMaterial = new RawShaderMaterial({
  glslVersion: GLSL3,
  side: DoubleSide,
  uniforms,
  vertexShader: `precision highp float; in vec3 position; in vec2 uv; out vec2 onPage; out float bend;
    uniform mat4 projectionMatrix; uniform mat4 modelViewMatrix; uniform float curl;
    void main() {
      float d = (1.0 - uv.y) * ${PAGE_HEIGHT}.0;
      onPage = vec2(uv.x * ${PAGE_WIDTH}.0, d);
      float past = max(d - curl, 0.0);
      bend = min(past / ${CURL_RADIUS}.0, 3.14159265);
      float rest = past - bend * ${CURL_RADIUS}.0;
      float down = min(d, curl) + ${CURL_RADIUS}.0 * sin(bend) - rest;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position.x, ${PAGE_HEIGHT / 2}.0 - down, ${CURL_RADIUS}.0 * (1.0 - cos(bend)), 1.0);
    }`,
  fragmentShader: `precision highp float; precision highp sampler2D; in vec2 onPage; in float bend; out vec4 colour;
    uniform sampler2D inkMap; uniform sampler2D arrivalMap; uniform float front; uniform float tilt;
    const vec2 PAGE = vec2(${PAGE_WIDTH}.0, ${PAGE_HEIGHT}.0); const float LIP = 7.0; const float DEEP = 5.0;
    vec2 ink(vec2 p) { return texture(inkMap, p / PAGE).rg; }
    float side;
    float heightAt(vec2 p) { vec2 t = ink(p); return side > 0.0 ? t.r * LIP - t.g * (LIP + DEEP) : t.g * DEEP; }
    void main() {
      side = gl_FrontFacing ? 1.0 : -1.0;
      float seen = tilt + bend;
      vec2 p = onPage;
      if (abs(sin(seen)) > 0.02) {
        float slope = clamp(sin(seen) / (side * cos(seen)), -2.0, 2.0);
        for (int i = 0; i < 12; i++) {
          float level = LIP - float(i);
          p = onPage + vec2(0.0, slope * level);
          if (heightAt(p) >= level) break;
        }
      }
      vec2 t = ink(p);
      float gx = heightAt(p + vec2(1.5, 0.0)) - heightAt(p - vec2(1.5, 0.0));
      float gd = heightAt(p + vec2(0.0, 1.5)) - heightAt(p - vec2(0.0, 1.5));
      vec3 n = normalize(vec3(-gx, -gd, 3.0));
      n.z *= side;
      vec3 world = vec3(n.x, n.y * cos(bend) - n.z * sin(bend), n.y * sin(bend) + n.z * cos(bend));
      vec3 light = normalize(vec3(-0.5, -0.62, 0.8));
      float shade = clamp(1.0 + 1.1 * (dot(world, light) - light.z), 0.5, 1.06);
      float base = heightAt(p);
      for (int i = 1; i <= 5; i++) if (heightAt(p + light.xy / light.z * float(i) * 2.0) > base + float(i) * 2.0) { shade = min(shade, 0.62); break; }
      if (side > 0.0 && t.g > 0.1 && t.g < 0.55) shade = 0.5;
      bool wet = texture(arrivalMap, p / PAGE).r < front;
      bool channel = side > 0.0 && t.g >= 0.55;
      colour = vec4(channel ? (wet ? ${glsl(INKS.overprint)} : ${glsl(INKS.pink)}) : ${glsl(PAPER)} * shade, 1.0);
    }`,
});
// 纯色零件：纸叠、缝线、立起的叶片
const flat = (rgb) => new RawShaderMaterial({
  glslVersion: GLSL3,
  side: DoubleSide,
  vertexShader: 'precision highp float; in vec3 position; in mat4 instanceMatrix; uniform mat4 projectionMatrix; uniform mat4 modelViewMatrix; void main() { gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }',
  fragmentShader: `precision highp float; out vec4 colour; void main() { colour = vec4(${glsl(rgb)}, 1.0); }`,
});
const scene = new Scene();
const matrix = new Matrix4();
function addCopies(geometry, rgb, places) {
  const mesh = new InstancedMesh(geometry, flat(rgb), places.length);
  places.forEach((place, index) => mesh.setMatrixAt(index, place(matrix)));
  mesh.frustumCulled = false;
  scene.add(mesh);
}
const leaf = new Mesh(new PlaneGeometry(PAGE_WIDTH, PAGE_HEIGHT, 1, 96), leafMaterial);
leaf.frustumCulled = false;
scene.add(leaf);
addCopies(new BoxGeometry(PAGE_WIDTH, PAGE_HEIGHT, 3), PAPER, [0, 1, 2].map((index) => (m) => m.makeTranslation(0, 0, -3 - index * 5)));
addCopies(new BoxGeometry(PAGE_WIDTH, PAGE_HEIGHT, 2), PAPER.map((value) => Math.round(value * 0.5)), [0, 1, 2].map((index) => (m) => m.makeTranslation(0, 0, -5.5 - index * 5)));
addCopies(new BoxGeometry(44, 3, 3), INKS.ink, Array.from({ length: 9 }, (_, index) => (m) => m.makeTranslation(-352 + index * 88, 250, 1)));
addCopies(new PlaneGeometry(26, 34), INKS.teal, [0, 1, 2, 3].map((index) => (m) => m.makeRotationX(0.9).setPosition(300 + index * 30, -20, 14)));

const renderer = new WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(numberParam('ratio', 1));
renderer.setSize(numberParam('width', 630), numberParam('height', 390));
renderer.setClearColor(0xe7e5de);
renderer.info.autoReset = false;
document.body.append(renderer.domElement);
const camera = new OrthographicCamera(-420, 420, 260, -260, 1, 4000);
window.pose = ({ tilt, curl, front }) => {
  const radians = (tilt * Math.PI) / 180;
  uniforms.tilt.value = radians;
  uniforms.curl.value = curl;
  uniforms.front.value = front;
  camera.position.set(0, -1000 * Math.sin(radians), 1000 * Math.cos(radians));
  camera.lookAt(0, 0, 0);
};
const gl = renderer.getContext();
const onePixel = new Uint8Array(4);
function draw() {
  renderer.info.reset();
  renderer.render(scene, camera);
}
// 从起点格数步数，再向外抹两格，使线性插值不在沟边断开
window.flood = (grid, start) => {
  const steps = new Int32Array(grid.length).fill(-1);
  const near = (index) => [index % COLUMNS ? index - 1 : -1, index % COLUMNS < COLUMNS - 1 ? index + 1 : -1, index - COLUMNS, index + COLUMNS].filter((cell) => cell >= 0 && cell < grid.length);
  const queue = [start];
  steps[start] = 0;
  for (const index of queue) {
    for (const cell of near(index)) {
      if (!grid[cell] || steps[cell] >= 0) continue;
      steps[cell] = steps[index] + 1;
      queue.push(cell);
    }
  }
  const last = steps[queue.at(-1)];
  queue.forEach((cell) => (arrival[cell] = Math.round((steps[cell] / last) * 250)));
  for (let ring = 0; ring < 2; ring += 1) {
    const before = arrival.slice();
    before.forEach((value, index) => {
      if (value === 255) arrival[index] = Math.min(...near(index).map((cell) => before[cell]));
    });
  }
  arrivalMap.needsUpdate = true;
};
window.timeDrawing = (count, changesInk) =>
  Array.from({ length: count }, () => {
    const startedAt = performance.now();
    if (changesInk) inkMap.needsUpdate = true;
    draw();
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, onePixel);
    return performance.now() - startedAt;
  });
// 每个像素归入一种油墨、paper 的某个明暗，或 other
window.readColours = () => {
  draw();
  const { drawingBufferWidth: width, drawingBufferHeight: height } = gl;
  const pixels = new Uint8Array(width * height * 4);
  gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
  const counts = { pink: 0, teal: 0, overprint: 0, ink: 0, litPaper: 0, shadedPaper: 0, other: 0 };
  let darkest = 1;
  let lightest = 1;
  for (let index = 0; index < pixels.length; index += 4) {
    const rgb = pixels.subarray(index, index + 3);
    const name = Object.keys(INKS).find((key) => INKS[key].every((value, channel) => value === rgb[channel]));
    const shade = rgb[0] / PAPER[0];
    if (name) counts[name] += 1;
    else if (PAPER.every((value, channel) => Math.abs(value * shade - rgb[channel]) <= 1.5)) {
      counts[shade > 0.98 ? 'litPaper' : 'shadedPaper'] += 1;
      darkest = Math.min(darkest, shade);
      lightest = Math.max(lightest, shade);
    } else counts.other += 1;
  }
  return { counts, darkest, lightest, triangles: renderer.info.render.triangles, calls: renderer.info.render.calls, error: gl.getError() };
};
// 沿一条直线的法线方向读颜色，返回线两侧最暗与最亮的 paper 明暗
window.readAcross = (x, y, angle) => {
  draw();
  const { drawingBufferWidth: width, drawingBufferHeight: height } = gl;
  const values = [];
  for (let offset = -20; offset <= 20; offset += 0.5) {
    const column = Math.floor(((x - Math.sin(angle) * offset) / PAGE_WIDTH) * width);
    const row = Math.floor((1 - (y + Math.cos(angle) * offset) / PAGE_HEIGHT) * height);
    gl.readPixels(column, row, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, onePixel);
    values.push({ offset, rgb: [...onePixel.subarray(0, 3)] });
  }
  return values;
};
window.isReady = true;
