import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// Presentation roles, not story/character IDs. All assets are authored here and
// shipped locally; packs can replace any role without changing this renderer.
export const assetCatalog = Object.freeze([
  { id: 'frame', src: 'art/frame.glb', alt: 'A frame painted in flat sea-mark colours, with a small lamp.' },
  { id: 'portrait', src: 'art/keeper-portrait.svg', alt: 'A keeper holds a white letter, with a blue harbour and a red and white lighthouse behind her.' },
  { id: 'workbench', src: 'art/workbench.glb', alt: 'A workbench painted in flat colours, with a lightbox, timetable, brushes and pencils.' },
  { id: 'postcard', src: 'art/postcard.svg', alt: 'A painted station waiting room beneath a red roof.' },
  { id: 'sketch-underlay', src: 'art/sketch-underlay.svg', alt: 'The plan of an empty waiting room, with doors and windows marked.' },
  { id: 'sketch-overlay', src: 'art/sketch-overlay.svg', alt: 'A second drawing adds shared worktables, tools and chairs.' },
]);

const defaults = Object.fromEntries(assetCatalog.map(asset => [asset.id, asset.src]));
const MAX_TILT = Math.PI / 15; // 12 degrees, never a game-success threshold.
const RESPONSE_MS = 700;

function bounded(value, min, max, fallback = min) {
  return Number.isFinite(value) ? Math.max(min, Math.min(max, value)) : fallback;
}

function resolveAsset(manifest, role, actorId) {
  const castPortrait = role === 'portrait' && manifest.cast?.[actorId]?.portrait;
  const declared = manifest.assets?.find(asset => asset.id === role)?.src;
  const source = castPortrait || declared || defaults[role];
  if (typeof source !== 'string' || !source || source.startsWith('/') || /^(?:[a-z]+:|\/\/)/i.test(source)
      || source.split('/').includes('..')) throw new Error(`Invalid local asset role: ${role}`);
  return new URL(source, new URL(import.meta.env.BASE_URL, document.baseURI)).href;
}

function disposeObject(object) {
  if (!object) return;
  const geometries = new Set();
  const materials = new Set();
  const textures = new Set();
  object.traverse(node => {
    if (node.geometry) geometries.add(node.geometry);
    for (const material of Array.isArray(node.material) ? node.material : node.material ? [node.material] : []) {
      materials.add(material);
      for (const value of Object.values(material)) if (value?.isTexture) textures.add(value);
    }
  });
  for (const texture of textures) {
    texture.dispose();
    if (texture.image instanceof HTMLImageElement) texture.image.src = '';
    else texture.image?.close?.();
  }
  for (const geometry of geometries) geometry.dispose();
  for (const material of materials) material.dispose();
}

// Daymark 调色板（docs/LOOK-KF-50.md）：模型的每个材质换成离它最近的一个平涂颜色，不受光照和 tone mapping 影响
const PALETTE = [0x1746a2, 0xf6f4ec, 0xd7261e, 0xf2c300, 0x111111];
const LAMP_LIT = 0xf2c300;
const LAMP_DIM = 0xf6f4ec;
const LAMP_LIT_INTENSITY = .8;
function nearestPaletteColour(color) {
  const [r, g, b] = [color.r, color.g, color.b];
  let best = PALETTE[0], bestDistance = Infinity;
  for (const hex of PALETTE) {
    const candidate = new THREE.Color(hex);
    const distance = (candidate.r - r) ** 2 + (candidate.g - g) ** 2 + (candidate.b - b) ** 2;
    if (distance < bestDistance) { best = hex; bestDistance = distance; }
  }
  return best;
}
function flattenMaterials(root) {
  root.traverse(node => {
    if (!node.isMesh) return;
    const flat = material => {
      const replacement = new THREE.MeshBasicMaterial({ color: nearestPaletteColour(material.color || new THREE.Color(0x111111)), side: material.side, toneMapped: false });
      replacement.name = material.name;
      material.dispose();
      return replacement;
    };
    node.material = Array.isArray(node.material) ? node.material.map(flat) : flat(node.material);
  });
}
// 场景里没有贴图的材质所用的颜色，写成 #rrggbb 列表供外观检查读取；贴图来自 public/art 的 SVG，由检查另行读取
function paletteInUse(root) {
  const colours = new Set();
  root.traverse(node => {
    if (!node.isMesh) return;
    for (const material of [].concat(node.material)) if (!material.map) colours.add('#' + material.color.getHexString());
  });
  return [...colours].sort();
}

function artPlane(texture, width, height, { transparent = false, opacity = 1 } = {}) {
  const material = new THREE.MeshBasicMaterial({
    map: texture, transparent, opacity, depthWrite: !transparent, toneMapped: false,
    side: THREE.FrontSide,
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
}

/**
 * A disposable, state-free picture stage. update() resolves only when the
 * selected scene is ready, so the caller can keep its usable flat stage visible.
 * No pointer listener, elapsed time or animation can dispatch a story event.
 */
const nextFrame = () => new Promise(resolve => requestAnimationFrame(() => resolve()));

export async function createRenderer({ container, onUnavailable = () => {} }) {
  if (!(container instanceof HTMLElement)) throw new TypeError('A renderer container is required.');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  } catch (cause) {
    throw new Error('The 3D view is unavailable. The illustrated view remains playable.', { cause });
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.className = 'vivid-world-canvas';
  renderer.domElement.setAttribute('aria-hidden', 'true');
  renderer.domElement.style.cssText = 'display:block;width:100%;height:100%;pointer-events:none';
  container.append(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-3, 3, 3, -3, .1, 30);
  camera.position.set(0, .35, 8);
  camera.lookAt(0, .18, 0);
  const stage = new THREE.Group();
  scene.add(stage);
  // 平涂材质不受光照；这盏 PointLight 只保存灯的强度，由强度决定灯罩的颜色
  const lamp = new THREE.PointLight(LAMP_LIT, .8, 3, 2);
  lamp.position.set(1.05, -.9, 1.05);
  stage.add(lamp);

  const gltfLoader = new GLTFLoader();
  const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let disposed = false;
  let failed = false;
  let epoch = 0;
  let currentKey = null;
  let pending = null;
  let abort = null;
  let model = null;
  let latest = null;
  let tilt = 0;
  let targetTilt = 0;
  let manualReducedMotion = false;
  let frame = 0;
  let sceneKind = 'portrait';
  let overlay = null;
  let underlay = null;
  let postcard = null;
  let portrait = null;
  let visualNodes = {};
  let loadCount = 0;
  // scene.response 的回应动画：{kind, startMs}；seenResponse 是上一次看到的 response key，
  // 新模型的第一次 applyView 只记下 key，不为已保存的旧信号播放
  let response = null;
  let seenResponse;
  let lampBase = .8;

  function fail(reason) {
    if (disposed || failed) return;
    failed = true;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    abort?.abort();
    onUnavailable(reason);
  }

  function fitCamera() {
    if (disposed || failed) return;
    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    const aspect = width / height;
    const contentWidth = sceneKind === 'workbench' ? 5.65 : 3.7;
    const contentHeight = sceneKind === 'workbench' ? 4.2 : 4.65;
    const vertical = Math.max(contentHeight, contentWidth / aspect);
    camera.left = -vertical * aspect / 2;
    camera.right = vertical * aspect / 2;
    camera.top = vertical / 2 + (sceneKind === 'portrait' ? .12 : 0);
    camera.bottom = -vertical / 2 + (sceneKind === 'portrait' ? .12 : 0);
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    requestDraw();
  }

  function draw() {
    frame = 0;
    if (disposed || failed) return;
    const difference = targetTilt - tilt;
    tilt = manualReducedMotion || mediaQuery.matches || Math.abs(difference) < .0004 ? targetTilt : tilt + difference * .2;
    stage.rotation.y = tilt;
    stage.rotation.x = sceneKind === 'workbench' ? -.10 : 0;
    lamp.intensity = lampBase;
    if (response) {
      const progress = (performance.now() - response.startMs) / RESPONSE_MS;
      if (progress >= 1) response = null;
      else {
        const rise = Math.sin(Math.PI * progress);
        // turn-west：视图转向西边的浅滩，灯光变暗；hold：灯光像信号一样闪三下；home：灯光亮起
        if (response.kind === 'turn-west') { stage.rotation.y = tilt - .16 * rise; lamp.intensity = lampBase * (1 - .55 * rise); }
        else if (response.kind === 'hold') lamp.intensity = lampBase * (1 + 1.2 * Math.abs(Math.sin(3 * Math.PI * progress)));
        else lamp.intensity = lampBase * (1 + .7 * rise);
      }
    }
    // 平涂材质不受光照影响：灯的强度决定灯罩是黄色（亮）还是白色（暗），回应动画因此在两个平涂颜色之间切换
    const glow = visualNodes.LampGlow?.material;
    if (glow && sceneKind === 'portrait') glow.color.setHex(lamp.intensity >= LAMP_LIT_INTENSITY ? LAMP_LIT : LAMP_DIM);
    try {
      renderer.render(scene, camera);
    } catch {
      fail('The 3D view stopped drawing. Continue in the illustrated view.');
      return;
    }
    if (response || Math.abs(targetTilt - tilt) > .0004) frame = requestAnimationFrame(draw);
  }

  function requestDraw() {
    if (!disposed && !failed && !frame) frame = requestAnimationFrame(draw);
  }

  async function fetchBytes(url, signal) {
    const result = await fetch(url, { signal, credentials: 'same-origin' });
    if (!result.ok) throw new Error(`Artwork could not load (${result.status}).`);
    return result.arrayBuffer();
  }

  // 用 WebGL2 fence 轮询，不阻塞主线程地等到已提交的 GPU 命令全部完成
  async function gpuFinished() {
    const gl = renderer.getContext();
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    while (gl.getSyncParameter(sync, gl.SYNC_STATUS) !== gl.SIGNALED) await new Promise(resolve => setTimeout(resolve, 16));
    gl.deleteSync(sync);
  }

  async function loadTexture(url, signal) {
    const bytes = await fetchBytes(url, signal);
    if (signal.aborted) throw new DOMException('Asset loading cancelled', 'AbortError');
    const blob = new Blob([bytes], { type: url.endsWith('.svg') ? 'image/svg+xml' : 'image/png' });
    const objectURL = URL.createObjectURL(blob);
    const image = new Image();
    try {
      await new Promise((resolve, reject) => {
        const cancel = () => { image.src = ''; reject(new DOMException('Asset loading cancelled', 'AbortError')); };
        image.onload = () => { signal.removeEventListener('abort', cancel); resolve(); };
        image.onerror = () => { signal.removeEventListener('abort', cancel); reject(new Error('The illustrated artwork could not be decoded.')); };
        signal.addEventListener('abort', cancel, { once: true });
        image.src = objectURL;
      });
      if (signal.aborted) throw new DOMException('Asset loading cancelled', 'AbortError');
      // 先把 SVG 栅格化为 ImageBitmap，上传纹理时不再在主线程栅格化；ImageBitmap 不受 flipY 影响，故在此翻转
      const bitmap = await createImageBitmap(image, { imageOrientation: 'flipY' });
      if (signal.aborted) { bitmap.close(); throw new DOMException('Asset loading cancelled', 'AbortError'); }
      const texture = new THREE.Texture(bitmap);
      texture.flipY = false;
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
      texture.needsUpdate = true;
      return texture;
    } finally {
      image.onload = null;
      image.onerror = null;
      URL.revokeObjectURL(objectURL);
    }
  }

  async function buildScene(kind, manifest, actorId, signal) {
    const group = new THREE.Group();
    const role = kind === 'workbench' ? 'workbench' : 'frame';
    const modelURL = resolveAsset(manifest, role, actorId);
    const bytes = await fetchBytes(modelURL, signal);
    const gltf = await gltfLoader.parseAsync(bytes, modelURL.slice(0, modelURL.lastIndexOf('/') + 1));
    flattenMaterials(gltf.scene);
    group.add(gltf.scene);
    const textures = [];
    try {
      if (signal.aborted) throw new DOMException('Asset loading cancelled', 'AbortError');
      if (kind === 'portrait') {
        const texture = await loadTexture(resolveAsset(manifest, 'portrait', actorId), signal);
        textures.push(texture);
        const picture = artPlane(texture, 2.58, 3.335);
        picture.name = 'PaintedPortrait';
        picture.position.set(0, .25, .142);
        group.add(picture);
      } else {
        // A pack's selected scene loads only its own art. Keeping each load
        // sequential makes cancellation predictable and bounds transient memory.
        for (const [name, assetRole, z] of [
          ['Postcard', 'postcard', .154],
          ['SketchUnderlay', 'sketch-underlay', .163],
          ['SketchOverlay', 'sketch-overlay', .175],
        ]) {
          const texture = await loadTexture(resolveAsset(manifest, assetRole, actorId), signal);
          textures.push(texture);
          const paper = artPlane(texture, 3.48, 2.436, { transparent: name !== 'Postcard' });
          paper.name = name;
          paper.position.set(.05, .03, z);
          group.add(paper);
        }
      }
      return group;
    } catch (error) {
      disposeObject(group);
      // A texture can have loaded just before its plane was attached.
      for (const texture of textures) texture.dispose();
      throw error;
    }
  }

  function applyView() {
    if (!model || !latest || disposed || failed) return;
    const presentation = latest.scene;
    if (sceneKind === 'portrait') {
      const steady = presentation.light === 'steady';
      lamp.visible = true;
      lampBase = steady ? 1.2 : .42;
      const signal = presentation.response ? `${presentation.response.kind}:${presentation.response.id}` : null;
      if (seenResponse !== undefined && signal && signal !== seenResponse && !(manualReducedMotion || mediaQuery.matches)) {
        response = {kind: presentation.response.kind, startMs: performance.now()};
      }
      seenResponse = signal;
      const shade = visualNodes.LampShade;
      if (shade) shade.rotation.z = presentation.notchBraced ? 0 : .065;
      const wedge = visualNodes.Wedge;
      if (wedge) {
        // Do not mutate shared model geometry or author game state from its
        // position. This merely displays a semantic reducer checkpoint.
        wedge.position.x = presentation.wedgePlaced ? .72 : .9;
        wedge.position.z = presentation.wedgePlaced ? .29 : .37;
      }
      const placement = presentation.placement;
      if (visualNodes.LetterProp) visualNodes.LetterProp.visible = ['private', 'letter', 'recess', 'sheltered-recess'].includes(placement);
      if (visualNodes.DedicationProp) visualNodes.DedicationProp.visible = ['archive', 'dedication', 'harbour-edge', 'harbour-facing-edge'].includes(placement);
      if (visualNodes.ClothProp) visualNodes.ClothProp.visible = ['neutral', 'cloth', 'cleaning-cloth', 'cloth-rest', 'ledge'].includes(placement);
    } else {
      lamp.visible = false;
      const alignment = bounded(presentation.alignment, 0, 6, 0);
      const target = bounded(presentation.alignmentTarget, 0, 6, 3);
      // The illustration is only a preview. REVEAL remains a validated story
      // event and is never dispatched here when registration lines coincide.
      if (overlay) {
        overlay.position.x = .05 + (alignment - target) * .12;
        overlay.rotation.z = (alignment - target) * .008;
        overlay.visible = Number(presentation.clueCount) >= 1 || presentation.revealed === true;
        overlay.material.opacity = presentation.revealed ? 1 : .85;
      }
      if (underlay) underlay.visible = Number(presentation.clueCount) >= 1 || presentation.revealed === true;
      if (postcard) postcard.visible = !presentation.revealed && Number(presentation.clueCount) === 0;
    }
    requestDraw();
  }

  async function update(viewModel, manifest) {
    if (disposed || failed) return;
    if (!viewModel?.scene || !['portrait', 'workbench'].includes(viewModel.scene.kind)) {
      fail('This scene needs the illustrated view.');
      return;
    }
    latest = viewModel;
    const kind = viewModel.scene.kind;
    const actorId = viewModel.scene.actorId;
    const roles = kind === 'portrait' ? ['frame', 'portrait'] : ['workbench', 'postcard', 'sketch-underlay', 'sketch-overlay'];
    let key;
    try {
      key = JSON.stringify([kind, roles.map(role => resolveAsset(manifest, role, actorId))]);
    } catch (error) {
      fail(error.message);
      throw error;
    }
    targetTilt = bounded(viewModel.scene.view, -1, 1, 0) * MAX_TILT;
    if (currentKey === key) {
      if (pending) await pending;
      applyView();
      return;
    }
    abort?.abort();
    abort = new AbortController();
    const thisAbort = abort;
    const thisEpoch = ++epoch;
    currentKey = key;
    if (model) {
      stage.remove(model);
      disposeObject(model);
      model = null;
    }
    pending = (async () => {
      let loaded;
      try {
        loaded = await buildScene(kind, manifest, actorId, thisAbort.signal);
        // 每一步之间让出一帧，打开故事时没有一段长时间占住主线程
        await nextFrame();
        // 先提交着色器编译，再等 GPU 进程做完；之后读取 program 状态不再让主线程等待。
        // 没有 KHR_parallel_shader_compile 时 compileAsync 会在主线程上等待编译，所以不用它
        if (!disposed && !failed) { renderer.compile(loaded, camera, scene); await gpuFinished(); await nextFrame(); }
        if (disposed || failed || epoch !== thisEpoch || thisAbort.signal.aborted) {
          disposeObject(loaded);
          return;
        }
        model = loaded;
        sceneKind = kind;
        visualNodes = {};
        model.traverse(node => { if (node.name) visualNodes[node.name] = node; });
        seenResponse = undefined;
        overlay = visualNodes.SketchOverlay;
        underlay = visualNodes.SketchUnderlay;
        postcard = visualNodes.Postcard;
        portrait = visualNodes.PaintedPortrait;
        renderer.domElement.dataset.colours = JSON.stringify(paletteInUse(model));
        stage.add(model);
        loadCount += 1;
        fitCamera();
        applyView();
        // 画布仍隐藏时先画一帧，并等 GPU 做完，显示出来的第一帧不会让主线程等待
        renderer.render(scene, camera);
        await gpuFinished();
      } catch (error) {
        if (error.name === 'AbortError' || disposed || epoch !== thisEpoch) return;
        fail('Some 3D artwork could not load. Continue in the illustrated view.');
        throw error;
      } finally {
        if (epoch === thisEpoch) pending = null;
      }
    })();
    await pending;
  }

  function setTilt(value, { immediate = false } = {}) {
    if (disposed || failed) return;
    targetTilt = bounded(value, -1, 1, 0) * MAX_TILT;
    if (immediate) tilt = targetTilt;
    requestDraw();
  }

  function setReducedMotion(value) {
    if (disposed || failed) return;
    manualReducedMotion = value === true;
    if (manualReducedMotion) tilt = targetTilt;
    requestDraw();
  }

  function contextLost(event) {
    event.preventDefault();
    fail('The 3D view lost its graphics context. Your story continues in the illustrated view.');
  }

  const resize = new ResizeObserver(fitCamera);
  resize.observe(container);
  renderer.domElement.addEventListener('webglcontextlost', contextLost);
  const reducedMotionChanged = () => { tilt = targetTilt; requestDraw(); };
  mediaQuery.addEventListener('change', reducedMotionChanged);
  fitCamera();

  function stats() {
    return {
      activeTriangles: renderer.info.render.triangles,
      drawCalls: renderer.info.render.calls,
      pixelRatio: renderer.getPixelRatio(),
      geometries: renderer.info.memory.geometries,
      textures: renderer.info.memory.textures,
      loadCount,
      sceneKind,
      disposed,
      failed,
      activeAnimation: Boolean(frame),
      tiltRadians: tilt,
      targetTiltRadians: targetTilt,
      reducedMotion: manualReducedMotion || mediaQuery.matches,
    };
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    ++epoch;
    abort?.abort();
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    resize.disconnect();
    mediaQuery.removeEventListener('change', reducedMotionChanged);
    renderer.domElement.removeEventListener('webglcontextlost', contextLost);
    stage.remove(model);
    disposeObject(model);
    model = null;
    latest = null;
    visualNodes = {};
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
    scene.clear();
  }

  return { update, setTilt, setReducedMotion, dispose, stats };
}
