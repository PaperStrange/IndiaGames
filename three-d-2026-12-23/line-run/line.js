import {
  CanvasTexture,
  Color,
  DataTexture,
  DoubleSide,
  Group,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  LinearFilter,
  LinearSRGBColorSpace,
  Mesh,
  NoColorSpace,
  OrthographicCamera,
  PlaneGeometry,
  RedFormat,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderer,
} from './three.module.js';

// 测量用：玩家的线作为高度图，由叠起来的平面画出身体，阴影在纸面的 shader 里沿光的方向逐步求出。
// 平面只铺在有墨的方块（tile）上，所以画面的代价随墨的面积增长。
const params = new URLSearchParams(window.location.search);
const width = Number(params.get('width') ?? 630);
const height = Number(params.get('height') ?? 390);
const pixelRatio = Number(params.get('dpr') ?? 1);
const LAYER_COUNT = Number(params.get('layers') ?? 16);
const SHADE_STEPS = Number(params.get('shade') ?? 16);
const PAGE_WIDTH = 840;
const PAGE_HEIGHT = 520;
const MAX_HEIGHT = 20;
const TILE_SIZE = 20;
const TILE_COLUMNS = PAGE_WIDTH / TILE_SIZE;
const TILE_ROWS = PAGE_HEIGHT / TILE_SIZE;
const UNREACHED = 255;

const renderer = new WebGLRenderer({ antialias: false, alpha: true });
renderer.outputColorSpace = LinearSRGBColorSpace;
renderer.setPixelRatio(pixelRatio);
renderer.setSize(width, height);
renderer.setClearColor(new Color().setRGB(231 / 255, 229 / 255, 222 / 255, LinearSRGBColorSpace));
document.body.append(renderer.domElement);

// 高度图：alpha 是有没有墨，red 是玩家给的高度，green 是线的中心
const inkCanvas = document.createElement('canvas');
inkCanvas.width = PAGE_WIDTH;
inkCanvas.height = PAGE_HEIGHT;
const ink = inkCanvas.getContext('2d');
ink.lineCap = 'round';
ink.lineJoin = 'round';

const inkTexture = new CanvasTexture(inkCanvas);
inkTexture.colorSpace = NoColorSpace;
inkTexture.generateMipmaps = false;
inkTexture.minFilter = LinearFilter;
inkTexture.magFilter = LinearFilter;

const arrivals = new Uint8Array(84 * 52).fill(UNREACHED);
const arrivalTexture = new DataTexture(arrivals, 84, 52, RedFormat);
arrivalTexture.minFilter = LinearFilter;
arrivalTexture.magFilter = LinearFilter;
arrivalTexture.needsUpdate = true;

const uniforms = {
  uInk: { value: inkTexture },
  uArrival: { value: arrivalTexture },
  uRise: { value: 1 },
  uClock: { value: 0 },
  uLight: { value: new Vector2(0.8, -0.6) },
};
const common = `
  precision highp float;
  uniform sampler2D uInk; uniform sampler2D uArrival;
  uniform float uRise; uniform float uClock; uniform vec2 uLight;
  const vec3 PINK = vec3(255.0, 79.0, 163.0) / 255.0;
  const vec3 TEAL = vec3(0.0, 135.0, 143.0) / 255.0;
  const vec3 OVERPRINT = vec3(0.0, 42.0, 91.0) / 255.0;
  float behindFront(vec2 at) { return uClock - texture2D(uArrival, vec2(at.x, 1.0 - at.y)).r * 255.0; }
  float bodyHeight(vec2 at) {
    vec4 mark = texture2D(uInk, at);
    if (mark.a < 0.5) return -1.0;
    float share = mix(0.5, 1.0, smoothstep(0.0, 3.0, behindFront(at)));
    return mark.r * uRise * share * ${MAX_HEIGHT.toFixed(1)};
  }
`;

const makeTiles = () => {
  const quad = new PlaneGeometry(1, 1).translate(0.5, 0.5, 0);
  const tiles = new InstancedBufferGeometry();
  tiles.index = quad.index;
  tiles.setAttribute('position', quad.attributes.position);
  return tiles;
};
const placeOnPage = `vUv = (tile.xy + position.xy) * ${TILE_SIZE.toFixed(1)} / vec2(${PAGE_WIDTH}.0, ${PAGE_HEIGHT}.0);
  vec2 onPage = (vUv - 0.5) * vec2(${PAGE_WIDTH}.0, ${PAGE_HEIGHT}.0);`;
const body = makeTiles();
const shade = makeTiles();
const bodyMaterial = new ShaderMaterial({
  uniforms,
  side: DoubleSide,
  vertexShader: `attribute vec3 tile; varying float vZ; varying vec2 vUv;
    void main() { ${placeOnPage} vZ = tile.z * ${MAX_HEIGHT.toFixed(1)}; gl_Position = projectionMatrix * modelViewMatrix * vec4(onPage, vZ, 1.0); }`,
  fragmentShader: `${common} varying float vZ; varying vec2 vUv;
    void main() {
      float top = bodyHeight(vUv);
      if (top < vZ) discard;
      bool isCrest = vZ + ${(MAX_HEIGHT / LAYER_COUNT).toFixed(4)} > top;
      float behind = behindFront(vUv);
      bool isWet = behind >= 0.0 && texture2D(uInk, vUv).g > 0.5;
      gl_FragColor = vec4(!isCrest ? OVERPRINT : !isWet ? PINK : behind < 3.0 ? TEAL : OVERPRINT, 1.0);
    }`,
});
const shadeMaterial = new ShaderMaterial({
  uniforms,
  vertexShader: `attribute vec3 tile; varying vec2 vUv;
    void main() { ${placeOnPage} gl_Position = projectionMatrix * modelViewMatrix * vec4(onPage, -0.05, 1.0); }`,
  fragmentShader: `${common} varying vec2 vUv;
    void main() {
      vec2 dot = mod(vUv * vec2(${PAGE_WIDTH}.0, ${PAGE_HEIGHT}.0), 8.0) - 4.0;
      if (length(dot) > 2.6) discard;
      for (int step = 1; step <= ${SHADE_STEPS}; step++) {
        float up = float(step) / ${SHADE_STEPS}.0 * ${MAX_HEIGHT.toFixed(1)};
        vec2 at = vUv - uLight * up / vec2(${PAGE_WIDTH}.0, ${PAGE_HEIGHT}.0);
        if (bodyHeight(at) >= up) { gl_FragColor = vec4(OVERPRINT, 1.0); return; }
      }
      discard;
    }`,
});

const page = new Group();
const bodyMesh = new Mesh(body, bodyMaterial);
const shadeMesh = new Mesh(shade, shadeMaterial);
bodyMesh.frustumCulled = false;
shadeMesh.frustumCulled = false;
page.add(bodyMesh);
if (SHADE_STEPS) page.add(shadeMesh);
const scene = new Scene();
scene.add(page);
const camera = new OrthographicCamera(-PAGE_WIDTH / 2, PAGE_WIDTH / 2, PAGE_HEIGHT / 2, -PAGE_HEIGHT / 2, -1000, 1000);

const inkTiles = new Set();
const shadeTiles = new Set();
const noteTiles = (points, radius, set) => {
  let isNew = false;
  points.forEach(([x, y]) => {
    for (let row = Math.floor((PAGE_HEIGHT - y - radius) / TILE_SIZE); row <= (PAGE_HEIGHT - y + radius) / TILE_SIZE; row += 1) {
      for (let column = Math.floor((x - radius) / TILE_SIZE); column <= (x + radius) / TILE_SIZE; column += 1) {
        if (row < 0 || column < 0 || row >= TILE_ROWS || column >= TILE_COLUMNS || set.has(row * TILE_COLUMNS + column)) continue;
        set.add(row * TILE_COLUMNS + column);
        isNew = true;
      }
    }
  });
  return isNew;
};
const layTiles = (geometry, set, levels) => {
  // 最高的一层先画，下面被盖住的像素由深度测试挡掉
  const list = levels.flatMap((level) => [...set].flatMap((tile) => [tile % TILE_COLUMNS, Math.floor(tile / TILE_COLUMNS), level]));
  geometry.setAttribute('tile', new InstancedBufferAttribute(new Float32Array(list), 3));
  geometry.instanceCount = list.length / 3;
};
const LEVELS = Array.from({ length: LAYER_COUNT }, (_, index) => (LAYER_COUNT - 1 - index) / LAYER_COUNT);

const trace = (points, lineWidth, style, mode) => {
  ink.globalCompositeOperation = mode;
  ink.strokeStyle = style;
  ink.lineWidth = lineWidth;
  ink.beginPath();
  points.forEach(([x, y], index) => (index ? ink.lineTo(x, y) : ink.moveTo(x, y)));
  ink.stroke();
};
window.lineTool = {
  draw(points, pressure = 0.7) {
    trace(points, 26, `rgb(${Math.round(pressure * 255)} 0 0)`, 'source-over');
    trace(points, 14, `rgb(${Math.round(pressure * 255)} 255 0)`, 'source-over');
    if (noteTiles(points, 13, inkTiles)) layTiles(body, inkTiles, LEVELS);
    if (noteTiles(points, 13 + MAX_HEIGHT, shadeTiles)) layTiles(shade, shadeTiles, [0]);
    inkTexture.needsUpdate = true;
  },
  erase(points) {
    trace(points, 62, 'rgb(178 0 0)', 'source-atop');
    trace(points, 50, '#000', 'destination-out');
    inkTexture.needsUpdate = true;
  },
  setArrivals(values) {
    arrivals.set(values);
    arrivalTexture.needsUpdate = true;
  },
  view({ tilt = 0, turn = 0, rise = 1, clock = 0 }) {
    page.rotation.set((-tilt * Math.PI) / 180, 0, (turn * Math.PI) / 180);
    uniforms.uRise.value = rise;
    uniforms.uClock.value = clock;
    renderer.render(scene, camera);
  },
  pixels() {
    const gl = renderer.getContext();
    const { width: columns, height: rows } = renderer.domElement;
    const data = new Uint8Array(columns * rows * 4);
    gl.readPixels(0, 0, columns, rows, gl.RGBA, gl.UNSIGNED_BYTE, data);
    return { columns, rows, data };
  },
  stats: () => ({ triangles: renderer.info.render.triangles, calls: renderer.info.render.calls, error: renderer.getContext().getError() }),
  inkAlpha: () => ink.getImageData(0, 0, PAGE_WIDTH, PAGE_HEIGHT).data,
};
window.isReady = true;
