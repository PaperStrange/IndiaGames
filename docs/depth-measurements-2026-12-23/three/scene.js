import {
  Color,
  DirectionalLight,
  DoubleSide,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  OrthographicCamera,
  PCFShadowMap,
  PlaneGeometry,
  Scene,
  WebGLRenderer,
} from 'three';

// 一张由代码弯折的纸，一个光，一张 shadow map。返回的 drawOnce 画出一帧并读回一个像素，返回毫秒数
window.buildScene = ({ triangles, shadow, antialias, isLit, width, height }) => {
  const canvas = document.createElement('canvas');
  document.body.replaceChildren(canvas);
  const renderer = new WebGLRenderer({ canvas, antialias });
  renderer.setPixelRatio(1);
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = shadow;
  renderer.shadowMap.type = PCFShadowMap;

  const scene = new Scene();
  scene.background = new Color(0x203040);
  const camera = new OrthographicCamera(-8, 8, 4.5, -4.5, 0.1, 50);
  camera.position.set(0, 9, 9);
  camera.lookAt(0, 0, 0);

  const light = new DirectionalLight(0xffffff, 3);
  light.position.set(5, 8, 2);
  light.castShadow = shadow;
  light.shadow.mapSize.set(1024, 1024);
  Object.assign(light.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 });
  scene.add(light);

  const columns = Math.round(Math.sqrt(triangles));
  const geometry = new PlaneGeometry(12, 8, columns, Math.round(triangles / 2 / columns));
  const { position } = geometry.attributes;
  for (let index = 0; index < position.count; index += 1) position.setZ(index, Math.sin(position.getX(index) * 2) * 0.6);
  geometry.computeVertexNormals();
  const material = isLit ? new MeshLambertMaterial({ color: 0xffe0b0, side: DoubleSide }) : new MeshBasicMaterial({ color: 0xffe0b0, side: DoubleSide });
  const sheet = new Mesh(geometry, material);
  sheet.rotation.x = -Math.PI / 2;
  sheet.castShadow = shadow;
  sheet.receiveShadow = shadow;
  scene.add(sheet);

  const gl = renderer.getContext();
  const pixel = new Uint8Array(4);
  const drawOnce = () => {
    sheet.rotation.z += 0.01;
    const startedAt = performance.now();
    renderer.render(scene, camera);
    gl.readPixels(width / 2, height / 2, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    return performance.now() - startedAt;
  };
  return { drawOnce, trianglesDrawn: () => renderer.info.render.triangles, dispose: () => renderer.dispose() };
};
