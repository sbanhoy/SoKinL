// Sân khấu studio sáng, rút từ v8-shared/stage.js của skill teardown (MIT, elvarofficial + whaleyxbt): cùng nền xám nhạt,
// hộp sáng cho vật liệu đen bóng, bóng đổ mềm trên sàn vô hình, GTAO. Đổi: khung dọc, vùng bóng rộng cho máy bung cao.
import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {Pass} from 'three/addons/postprocessing/Pass.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';

const V3 = THREE.Vector3;
export const MM = 0.005;

export function createStage({canvas, machine, look, noAO = []}) {
  const renderer = new THREE.WebGLRenderer({canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance'});
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;
  const scene = new THREE.Scene();
  const c = document.createElement('canvas');
  c.width = 4;
  c.height = 512;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512);
  // NeutralToneMapping ép vùng tối về gần đen: nền tối phải bù ngược để ra đúng màu CSS
  const undo = (hex) => {
    if (!look.dark) return hex;
    const q = new THREE.Color(hex);
    const m = Math.min(q.r, q.g, q.b);
    const x = m < 0.04 ? Math.sqrt(m / 6.25) : m + 0.04;
    return `#${new THREE.Color(q.r + x - m, q.g + x - m, q.b + x - m).getHexString()}`;
  };
  gr.addColorStop(0, undo(look.bg[0]));
  gr.addColorStop(0.55, undo(look.bg[1]));
  gr.addColorStop(1, undo(look.bg[2]));
  g.fillStyle = gr;
  g.fillRect(0, 0, 4, 512);
  const bg = new THREE.CanvasTexture(c);
  bg.colorSpace = THREE.SRGBColorSpace;
  scene.background = bg;

  const camera = new THREE.PerspectiveCamera(26, 9 / 16, 0.05, 40);
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, {type: THREE.HalfFloatType, samples: 8}));
  composer.addPass(new RenderPass(scene, camera));
  const gtao = new GTAOPass(scene, camera, 4, 4);
  gtao.blendIntensity = 0.75;
  gtao.updateGtaoMaterial({radius: 0.05, distanceExponent: 1.4, thickness: 0.6, scale: 1.0, samples: 16, distanceFallOff: 1.0, screenSpaceRadius: false});
  gtao.updatePdMaterial({lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16});
  class Toggle extends Pass {
    constructor(fn) {
      super();
      this.needsSwap = false;
      this.fn = fn;
    }
    render() {
      this.fn();
    }
  }
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.ShadowMaterial({color: look.dark ? '#000000' : '#4d535c', opacity: look.dark ? 0.5 : 0.24, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8}));
  shade.rotation.x = -Math.PI / 2;
  shade.receiveShadow = true;
  scene.add(shade);
  const skip = [shade, ...noAO];
  composer.addPass(new Toggle(() => skip.forEach((m) => ((m.userData.v = m.visible), (m.visible = false)))));
  composer.addPass(gtao);
  composer.addPass(new Toggle(() => skip.forEach((m) => (m.visible = m.userData.v))));
  composer.addPass(new OutputPass());

  const env = new THREE.Scene();
  env.background = new THREE.Color('#d9dadd');
  const box = (w, h, pos, k) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: new THREE.Color(1, 1, 1).multiplyScalar(k), side: THREE.DoubleSide}));
    m.position.copy(pos);
    m.lookAt(0, 0, 0);
    env.add(m);
  };
  box(9, 9, new V3(-3, 14, -3), 2.4);
  box(3, 14, new V3(-12, 4, 6), 3.2);
  box(3, 14, new V3(12, 4, -4), 2.2);
  box(18, 2, new V3(0, 2, 14), 1.6);
  // hai tấm chắn tối sau lưng: mặt gương của đĩa có dải đậm nhạt, không tan vào nền sáng
  box(16, 3.4, new V3(2, 6.5, -13), 0.16);
  box(5, 5, new V3(-9, 9, -9), 0.3);
  const fl = new THREE.Mesh(new THREE.CircleGeometry(40, 32), new THREE.MeshBasicMaterial({color: '#c9cacd', side: THREE.DoubleSide}));
  fl.rotation.x = -Math.PI / 2;
  fl.position.y = -2;
  env.add(fl);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(env, 0.015).texture;
  pm.dispose();

  const sun = new THREE.DirectionalLight('#ffffff', 2.1);
  sun.position.set(-1.25, 5.2, 1.5);
  sun.target.position.set(0, 0.7, 0);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {left: -1.5, right: 1.5, top: 1.5, bottom: -1.5, near: 0.5, far: 10});
  sun.shadow.mapSize.set(4096, 4096);
  sun.shadow.radius = 13;
  sun.shadow.blurSamples = 24;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.002;
  scene.add(sun, sun.target, new THREE.HemisphereLight('#ffffff', '#cfd0d3', 0.7));

  machine.scale.setScalar(MM);
  scene.add(machine);

  const size = {w: 1080, h: 1920};
  const resize = (w, h, pr) => {
    Object.assign(size, {w, h});
    renderer.setPixelRatio(pr);
    renderer.setSize(w, h, false);
    composer.setPixelRatio(pr);
    composer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  // cam: đích (mm), az từ +z sang +x, el, d (mm), sx/sy dời khung theo px của bố cục 1080x1920
  const setCam = ({x, y, z, az, el, d, sx = 0, sy = 0}) => {
    camera.position.set((x + d * Math.cos(el) * Math.sin(az)) * MM, (y + d * Math.sin(el)) * MM, (z + d * Math.cos(el) * Math.cos(az)) * MM);
    camera.lookAt(x * MM, y * MM, z * MM);
    const k = size.w / 1080;
    camera.setViewOffset(size.w, size.h, -sx * k, -sy * k, size.w, size.h);
    camera.updateMatrixWorld();
  };
  const pv = new V3();
  /** mm trong máy → px bố cục 1080x1920 */
  const project = (x, y, z) => {
    pv.set(x * MM, y * MM, z * MM).project(camera);
    return [(pv.x * 0.5 + 0.5) * 1080, (-pv.y * 0.5 + 0.5) * 1920];
  };
  return {renderer, scene, camera, composer, resize, setCam, project, render: () => composer.render()};
}
