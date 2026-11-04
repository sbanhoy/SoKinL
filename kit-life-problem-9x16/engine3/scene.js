/* scene.js — thế giới 3D thật cho kit life-problem.
 * Bản đồ: ảnh vệ tinh ESRI ghép theo tile ĐÚNG toạ độ; nhà: footprint OSM extrude;
 * tuyến: tube phát sáng bám hình học OSM của tuyến metro số 1.
 * Mọi thứ là hàm của thời gian T (window.__seek(T)) → render tất định.
 */
const THREE = window.THREE;
const LAT0 = 10.8230, LON0 = 106.7450;
const M_LAT = 110540, M_LON = 111320 * Math.cos((LAT0 * Math.PI) / 180);
const worldOf = (lat, lon) => ({ x: (lon - LON0) * M_LON, z: -(lat - LAT0) * M_LAT });
const latLonOf = (x, z) => ({ lat: LAT0 - z / M_LAT, lon: LON0 + x / M_LON });

const D = window.__DATA__;
const BEATS = D.beats;

/* ---------------- renderer ---------------- */
const canvas = document.getElementById("gl");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, alpha: false });
renderer.setPixelRatio(1);
renderer.setClearColor(0x000000, 0);
renderer.setSize(1080, 1920, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = null;
scene.fog = new THREE.FogExp2(0x16222e, 0.0000072);

const camera = new THREE.PerspectiveCamera(38, 1080 / 1920, 5, 400000);


/* ---------------- hậu kỳ: SSAO + bloom + DOF + grade ---------------- */
const POST_W = 1080, POST_H = 1920;
const sceneRT = new THREE.WebGLRenderTarget(POST_W, POST_H, {
  minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter,
  depthBuffer: true, stencilBuffer: false
});
sceneRT.depthTexture = new THREE.DepthTexture(POST_W, POST_H);
sceneRT.depthTexture.type = THREE.UnsignedShortType;

const bloomRT = new THREE.WebGLRenderTarget(POST_W / 4, POST_H / 4, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
const bloomRT2 = new THREE.WebGLRenderTarget(POST_W / 4, POST_H / 4, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });

const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const quadGeo = new THREE.PlaneGeometry(2, 2);

const brightMat = new THREE.ShaderMaterial({
  uniforms: { tColor: { value: sceneRT.texture }, threshold: { value: 0.72 } },
  vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
  fragmentShader: `uniform sampler2D tColor; uniform float threshold; varying vec2 vUv;
    void main(){ vec3 c = texture2D(tColor, vUv).rgb; float l = max(max(c.r,c.g),c.b);
      gl_FragColor = vec4(c * smoothstep(threshold, threshold + 0.25, l), 1.0); }`
});
const blurMat = new THREE.ShaderMaterial({
  uniforms: { tColor: { value: null }, dir: { value: new THREE.Vector2(1, 0) }, res: { value: new THREE.Vector2(POST_W / 4, POST_H / 4) } },
  vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
  fragmentShader: `uniform sampler2D tColor; uniform vec2 dir; uniform vec2 res; varying vec2 vUv;
    void main(){ vec2 d = dir / res; vec3 s = texture2D(tColor, vUv).rgb * 0.227;
      s += texture2D(tColor, vUv + d * 1.384).rgb * 0.316;
      s += texture2D(tColor, vUv - d * 1.384).rgb * 0.316;
      s += texture2D(tColor, vUv + d * 3.230).rgb * 0.070;
      s += texture2D(tColor, vUv - d * 3.230).rgb * 0.070;
      gl_FragColor = vec4(s, 1.0); }`
});
const compositeMat = new THREE.ShaderMaterial({
  uniforms: {
    tColor: { value: sceneRT.texture },
    tDepth: { value: sceneRT.depthTexture },
    tBloom: { value: bloomRT2.texture },
    res: { value: new THREE.Vector2(POST_W, POST_H) },
    near: { value: camera.near },
    far: { value: camera.far },
    dofStrength: { value: 0.0 },
    aoStrength: { value: 0.85 },
    bloomStrength: { value: 0.55 },
    grain: { value: 0.035 }
  },
  vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
  fragmentShader: `
    uniform sampler2D tColor; uniform sampler2D tDepth; uniform sampler2D tBloom;
    uniform vec2 res; uniform float near; uniform float far;
    uniform float dofStrength; uniform float aoStrength; uniform float bloomStrength; uniform float grain;
    varying vec2 vUv;

    float linearDepth(vec2 uv) {
      float z = texture2D(tDepth, uv).x;
      float ndc = z * 2.0 - 1.0;
      return (2.0 * near * far) / (far + near - ndc * (far - near));
    }
    void main() {
      vec3 col = texture2D(tColor, vUv).rgb;
      float d = linearDepth(vUv);
      vec2 px = 1.0 / res;

      // --- SSAO lite: so sánh độ sâu 8 hướng, tối góc khuất ---
      float occ = 0.0;
      const int N = 8;
      for (int i = 0; i < N; i++) {
        float a = float(i) * 0.785398;
        vec2 o = vec2(cos(a), sin(a));
        float d1 = linearDepth(vUv + o * px * 14.0);
        float d2 = linearDepth(vUv + o * px * 34.0);
        occ += step(d + 0.004 * d, d1) + step(d + 0.004 * d, d2);
      }
      occ = clamp(occ / float(N * 2), 0.0, 1.0);
      float ao = mix(1.0, 1.0 - occ * 0.75, aoStrength);
      col *= ao;

      // --- DOF: nhoè theo độ sâu khi cảnh gần ---
      if (dofStrength > 0.001) {
        float coc = clamp(abs(d - 2600.0) / 9000.0, 0.0, 1.0) * dofStrength;
        vec3 blur = vec3(0.0);
        blur += texture2D(tColor, vUv + vec2(px.x, 0.0) * 6.0).rgb;
        blur += texture2D(tColor, vUv - vec2(px.x, 0.0) * 6.0).rgb;
        blur += texture2D(tColor, vUv + vec2(0.0, px.y) * 6.0).rgb;
        blur += texture2D(tColor, vUv - vec2(0.0, px.y) * 6.0).rgb;
        blur *= 0.25;
        col = mix(col, blur, coc * 0.55);
      }

      // --- bloom + grade ---
      col += texture2D(tBloom, vUv).rgb * bloomStrength;
      float vig = smoothstep(1.15, 0.25, length((vUv - 0.5) * vec2(1.0, 1.15)));
      col *= mix(0.82, 1.0, vig);
      // grain rất nhẹ
      float g = fract(sin(dot(vUv * res, vec2(12.9898, 78.233))) * 43758.5453);
      col += (g - 0.5) * grain;

      col = pow(max(col, vec3(0.0)), vec3(1.0 / 2.2));
      gl_FragColor = vec4(col, 1.0);
    }`
});

const quad = new THREE.Mesh(quadGeo, compositeMat);
const quadScene = new THREE.Scene(); quadScene.add(quad);
const brightScene = new THREE.Scene(); brightScene.add(new THREE.Mesh(quadGeo, brightMat));
const blurScene = new THREE.Scene(); blurScene.add(new THREE.Mesh(quadGeo, blurMat));

function renderPost(dof) {
  renderer.setRenderTarget(sceneRT);
  renderer.render(scene, camera);

  brightMat.uniforms.tColor.value = sceneRT.texture;
  renderer.setRenderTarget(bloomRT);
  renderer.render(brightScene, quadCam);

  blurMat.uniforms.tColor.value = bloomRT.texture;
  blurMat.uniforms.dir.value.set(1, 0);
  renderer.setRenderTarget(bloomRT2);
  renderer.render(blurScene, quadCam);

  blurMat.uniforms.tColor.value = bloomRT2.texture;
  blurMat.uniforms.dir.value.set(0, 1);
  renderer.setRenderTarget(bloomRT);
  renderer.render(blurScene, quadCam);

  compositeMat.uniforms.tBloom.value = bloomRT.texture;
  compositeMat.uniforms.dofStrength.value = dof;
  compositeMat.uniforms.aoStrength.value = Math.max(0, Math.min(1, (7000 - camera.position.y) / 7000)) * 0.9;
  compositeMat.uniforms.near.value = camera.near;
  compositeMat.uniforms.far.value = camera.far;
  renderer.setRenderTarget(null);
  renderer.render(quadScene, quadCam);
}

/* ---------------- nhóm ---------------- */
const satGroup = new THREE.Group(); scene.add(satGroup);
const buildGroup = new THREE.Group(); scene.add(buildGroup);
const routeGroup = new THREE.Group(); scene.add(routeGroup);
const stationGroup = new THREE.Group(); scene.add(stationGroup);
const trainGroup = new THREE.Group(); scene.add(trainGroup);
const cutGroup = new THREE.Group(); scene.add(cutGroup);
function makeClayTexture() {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 512;
  const x = c.getContext("2d");
  x.fillStyle = "#e9edf2"; x.fillRect(0, 0, 512, 512);
  // lô phố so le
  let seed = 11;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let gy = 0; gy < 512; gy += 46) {
    let gx = -rnd() * 40;
    while (gx < 512) {
      const w = 26 + rnd() * 70, h = 34 + rnd() * 8;
      x.fillStyle = rnd() > 0.9 ? "#dfe7ee" : "#e3e9ef";
      x.fillRect(gx, gy + 5, w, h);
      gx += w + 10 + rnd() * 14;
    }
  }
  x.strokeStyle = "rgba(160,178,194,0.55)"; x.lineWidth = 3;
  for (let gy = 0; gy < 512; gy += 46) { x.beginPath(); x.moveTo(0, gy); x.lineTo(512, gy); x.stroke(); }
  for (let gx = 0; gx < 512; gx += 92) { x.beginPath(); x.moveTo(gx, 0); x.lineTo(gx, 512); x.stroke(); }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(260, 260);
  t.anisotropy = 4;
  return t;
}
const clayGround = new THREE.Mesh(new THREE.PlaneGeometry(400000, 400000), new THREE.MeshBasicMaterial({ map: makeClayTexture(), fog: false }));
clayGround.rotation.x = -Math.PI / 2;
clayGround.position.y = -4;
clayGround.visible = false;
clayGround.receiveShadow = true;
scene.add(clayGround);
cutGroup.visible = false;

/* ---------------- ánh sáng ---------------- */
scene.add(new THREE.HemisphereLight(0xbcd4e8, 0x141d26, 0.9));
const sun = new THREE.DirectionalLight(0xffe6c8, 1.9);
sun.position.set(-2600, 3400, 1900);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -3000; sun.shadow.camera.right = 3000;
sun.shadow.camera.top = 3000; sun.shadow.camera.bottom = -3000;
sun.shadow.camera.near = 100; sun.shadow.camera.far = 12000;
sun.shadow.bias = -0.0006;
scene.add(sun);
scene.add(sun.target);
const rim = new THREE.DirectionalLight(0x2fa8e0, 0.7);
rim.position.set(8000, 4000, -8000);
scene.add(rim);

/* ---------------- ảnh vệ tinh theo tile ---------------- */
function tileQuad(t) {
  const nw = worldOf(t.north, t.west), se = worldOf(t.south, t.east);
  const g = new THREE.BufferGeometry();
  const y = t.z >= 16 ? 2.2 : 0;      // lớp chi tiết nổi trên lớp nền để không z-fight
  g.setAttribute("position", new THREE.Float32BufferAttribute([
    nw.x, y, nw.z,
    se.x, y, nw.z,
    se.x, y, se.z,
    nw.x, y, se.z
  ], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.computeVertexNormals();
  return g;
}

const texLoader = new THREE.TextureLoader();
texLoader.setCrossOrigin("anonymous");
let pendingTex = 0;

function loadSat(manifest) {
  const mats = new Map();
  for (const layer of manifest.layers) {
    for (const t of layer.tiles) {
      const mat = new THREE.MeshBasicMaterial({ transparent: false, side: THREE.DoubleSide, fog: false });
      const mesh = new THREE.Mesh(tileQuad(t), mat);
      mesh.frustumCulled = true;
      satGroup.add(mesh);
      pendingTex++;
      texLoader.load("../" + t.file, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.anisotropy = 4;
        mat.map = tex;
        mat.color = new THREE.Color(0xd2dce8);   // hạ sáng để chữ overlay nổi
        mat.needsUpdate = true;
        pendingTex--;
      }, undefined, () => { pendingTex--; });
    }
  }
}

/* ---------------- nhà extrude từ OSM ---------------- */
function footprintGeometry(buildings) {
  const pos = [], idx = [], col = [];
  let v = 0;
  for (const b of buildings) {
    const ring = b.pts.map(([lat, lon]) => worldOf(lat, lon));
    if (ring.length < 3) continue;
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const p of ring) { minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x); minZ = Math.min(minZ, p.z); maxZ = Math.max(maxZ, p.z); }
    if (maxX - minX < 3 && maxZ - minZ < 3) continue;
    const h = b.h;
    // tường
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i], c = ring[(i + 1) % ring.length];
      pos.push(a.x, 0, a.z, c.x, 0, c.z, c.x, h, c.z, a.x, h, a.z);
      const shade = 0.34 + 0.16 * ((i % 3) / 2);
      for (let k = 0; k < 4; k++) col.push(shade, shade * 1.06, shade * 1.18);
      idx.push(v, v + 1, v + 2, v, v + 2, v + 3);
      v += 4;
    }
    // mái (fan từ tâm)
    let cx = 0, cz = 0;
    for (const p of ring) { cx += p.x; cz += p.z; }
    cx /= ring.length; cz /= ring.length;
    const roofStart = v;
    pos.push(cx, h, cz);
    const top = 0.62;
    col.push(top, top * 1.02, top * 1.06);
    v++;
    for (const p of ring) {
      pos.push(p.x, h, p.z);
      col.push(top * 0.86, top * 0.88, top * 0.9);
      v++;
    }
    for (let i = 0; i < ring.length; i++) {
      idx.push(roofStart, roofStart + 1 + ((i + 1) % ring.length), roofStart + 1 + i);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

let buildingMesh = null;
let darkMat = null, clayMat = null;
const roadGroup = new THREE.Group(); scene.add(roadGroup);
const waterGroup = new THREE.Group(); scene.add(waterGroup);

function ribbonGeometry(lines, width, color) {
  const pos = [], idx = [], col = [];
  let v = 0;
  for (const line of lines) {
    for (let i = 0; i < line.length - 1; i++) {
      const a = worldOf(line[i][0], line[i][1]);
      const b = worldOf(line[i + 1][0], line[i + 1][1]);
      const dx = b.x - a.x, dz = b.z - a.z;
      const len = Math.hypot(dx, dz);
      if (len < 2) continue;
      const nx = (-dz / len) * (width / 2), nz = (dx / len) * (width / 2);
      pos.push(a.x + nx, 1.6, a.z + nz, a.x - nx, 1.6, a.z - nz, b.x - nx, 1.6, b.z - nz, b.x + nx, 1.6, b.z + nz);
      for (let k = 0; k < 4; k++) col.push(color[0], color[1], color[2]);
      idx.push(v, v + 1, v + 2, v, v + 2, v + 3);
      v += 4;
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function loadRoads(roads) {
  if (!roads) return;
  const mk = (lines, w, c) => {
    if (!lines || !lines.length) return;
    const mesh = new THREE.Mesh(ribbonGeometry(lines, w, c), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
    roadGroup.add(mesh);
  };
  mk(roads.primary, 16, [0.10, 0.13, 0.17]);
  mk(roads.secondary, 9, [0.16, 0.19, 0.23]);
  // mặt nước
  if (roads.water && roads.water.length) {
    const shapes = [];
    for (const ring of roads.water) {
      if (ring.length < 4) continue;
      const sh = new THREE.Shape();
      ring.forEach(([lat, lon], i) => {
        const w = worldOf(lat, lon);
        if (i === 0) sh.moveTo(w.x, w.z); else sh.lineTo(w.x, w.z);
      });
      shapes.push(sh);
    }
    if (shapes.length) {
      const geo = new THREE.ShapeGeometry(shapes);
      const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x3f86ad, transparent: true, opacity: 1, side: THREE.DoubleSide }));
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.y = 1.2;
      waterGroup.add(mesh);
    }
  }
}

function loadBuildings(list) {
  const geo = footprintGeometry(list);
  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true, roughness: 0.82, metalness: 0.12, side: THREE.DoubleSide,
    polygonOffset: true, polygonOffsetFactor: -1, flatShading: true
  });
  const mesh = new THREE.Mesh(geo, mat);
  darkMat = mat;
  clayMat = new THREE.MeshStandardMaterial({ color: 0xf2f5f8, roughness: 0.95, metalness: 0.02, flatShading: true, side: THREE.DoubleSide });
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  buildingMesh = mesh;
  buildGroup.add(mesh);
}

/* ---------------- tuyến metro ---------------- */
let curve = null, routeMesh = null, routeCore = null, routeLen = 0;
function buildRoute(line) {
  const pts = line.poly.map((p) => {
    const w = worldOf(p.lat, p.lon);
    return new THREE.Vector3(w.x, 8, w.z);
  });
  curve = new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.05);
  routeLen = curve.getLength();
  const tube = new THREE.TubeGeometry(curve, Math.min(3000, Math.round(routeLen / 9)), 10, 6, false);
  const mat = new THREE.MeshStandardMaterial({
    color: 0xff6a1a, emissive: 0xff5a00, emissiveIntensity: 3.6,
    roughness: 0.35, metalness: 0.1, transparent: true, opacity: 0.95
  });
  routeMesh = new THREE.Mesh(tube, mat);
  routeGroup.add(routeMesh);

  // viền tối dưới tuyến để tách khỏi vệ tinh
  const casing = new THREE.Mesh(new THREE.TubeGeometry(curve, Math.min(3000, Math.round(routeLen / 9)), 15, 6, false),
    new THREE.MeshBasicMaterial({ color: 0x06121c, transparent: true, opacity: 0.72 }));
  casing.position.y = -1;
  routeGroup.add(casing);
  const coreGeo = new THREE.TubeGeometry(curve, Math.min(3000, Math.round(routeLen / 9)), 3.4, 5, false);
  routeCore = new THREE.Mesh(coreGeo, new THREE.MeshBasicMaterial({ color: 0xfff1dc }));
  routeCore.position.y = 2.5;
  routeGroup.add(routeCore);

  // chấm sáng dọc tuyến
  const dots = new THREE.Group();
  const dotGeo = new THREE.SphereGeometry(5.5, 8, 8);
  const dotMat = new THREE.MeshBasicMaterial({ color: 0xffd9a8 });
  const N = 260;
  for (let i = 0; i < N; i++) {
    const p = curve.getPointAt(i / (N - 1));
    const d = new THREE.Mesh(dotGeo, dotMat);
    d.position.set(p.x, 9, p.z);
    dots.add(d);
  }
  routeGroup.add(dots);
  window.__routeDots = dots;

  // đế mờ dưới tuyến
  const baseGeo = new THREE.TubeGeometry(curve, 900, 26, 4, false);
  const base = new THREE.Mesh(baseGeo, new THREE.MeshBasicMaterial({ color: 0xff6a1a, transparent: true, opacity: 0.07, depthWrite: false }));
  base.position.y = -6;
  routeGroup.add(base);
}

/* ---------------- ga ---------------- */
const stationObjs = [];
function buildStations(line) {
  const orangeMat = new THREE.MeshStandardMaterial({ color: 0xff6a1a, emissive: 0xff4d00, emissiveIntensity: 1.2, roughness: 0.4 });
  const blueMat = new THREE.MeshStandardMaterial({ color: 0x2fa8e0, emissive: 0x1177aa, emissiveIntensity: 0.9, roughness: 0.5 });
  line.stations.forEach((s, i) => {
    const w = worldOf(s.lat, s.lon);
    const g = new THREE.Group();
    g.position.set(w.x, 0, w.z);
    const underground = i < 3;
    const box = new THREE.Mesh(new THREE.BoxGeometry(26, underground ? 26 : 18, 26), underground ? orangeMat : blueMat);
    box.position.y = (underground ? 26 : 18) / 2;
    g.add(box);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(26, 40, 40),
      new THREE.MeshBasicMaterial({ color: underground ? 0xff6a1a : 0x2fa8e0, transparent: true, opacity: 0.7, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 4;
    g.add(ring);
    g.userData = { ring, index: i, world: new THREE.Vector3(w.x, 40, w.z), name: s.name || `Ga ${i + 1}` };
    stationGroup.add(g);
    stationObjs.push(g);
  });
}

/* ---------------- tàu ---------------- */
let trainMesh = null;
function buildTrain() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(26, 20, 120), new THREE.MeshStandardMaterial({ color: 0xe8eef4, emissive: 0x334455, emissiveIntensity: 0.3, roughness: 0.35, metalness: 0.4 }));
  body.position.y = 14;
  g.add(body);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(27, 6, 118), new THREE.MeshBasicMaterial({ color: 0xff6a1a }));
  stripe.position.y = 12;
  g.add(stripe);
  trainMesh = g;
  trainGroup.add(g);
}

/* ---------------- mặt cắt ga ngầm (stage riêng) ---------------- */
const CUT_ORIGIN = new THREE.Vector3(0, 0, 0);
let cutParts = {};
function buildCutaway() {
  const W = 2600, Dp = 820;
  const basic = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, depthWrite: o >= 1 });

  // ---- đất: 5 tầng, mỗi tầng có gạch chéo + nhãn ----
  const bands = [
    { h: 90, c: 0x5a6a7b, label: "CÁT LẤP" },
    { h: 170, c: 0x7a684f, label: "SÉT DẺO" },
    { h: 150, c: 0x8d7a5e, label: "SÉT CỨNG" },
    { h: 210, c: 0x6b5c48, label: "CÁT PHA" },
    { h: 320, c: 0x4e4336, label: "SỎI CUỘI" }
  ];
  let y = 0;
  bands.forEach((L, bi) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(W, L.h, Dp), new THREE.MeshBasicMaterial({ color: L.c, transparent: true, opacity: 0.86, depthWrite: false }));
    m.position.set(0, y - L.h / 2, 0);
    m.renderOrder = 1;
    cutGroup.add(m);
    // gạch chéo ranh giới tầng
    const hatch = new THREE.Group();
    for (let x = -W / 2; x < W / 2; x += 90) {
      const p1 = new THREE.Vector3(x, 0, Dp / 2 + 1), p2 = new THREE.Vector3(x + 46, 0, Dp / 2 + 1);
      const gHatch = new THREE.BufferGeometry().setFromPoints([p1, p2]);
      hatch.add(new THREE.Line(gHatch, new THREE.LineBasicMaterial({ color: 0xe8dcc6, transparent: true, opacity: 0.18 })));
    }
    hatch.position.y = y - L.h + 4;
    cutGroup.add(hatch);
    const edge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(W, 1, Dp)), new THREE.LineBasicMaterial({ color: 0xf0e6d2, transparent: true, opacity: 0.3 }));
    edge.position.set(0, y, 0);
    cutGroup.add(edge);
    y -= L.h;
  });

  // ---- nước ngầm ----
  const gw = new THREE.Mesh(new THREE.BoxGeometry(W, 26, Dp), basic(0x2f7fa8, 0.55));
  gw.position.set(0, -430, 0);
  gw.renderOrder = 2;
  cutGroup.add(gw);
  for (let x = -W / 2; x < W / 2; x += 120) {
    const d = new THREE.Mesh(new THREE.BoxGeometry(60, 4, 4), basic(0x9fd8f0));
    d.position.set(x + 30, -430, Dp / 2 + 4);
    cutGroup.add(d);
  }

  // ---- mặt đường ----
  const road = new THREE.Mesh(new THREE.BoxGeometry(W, 30, Dp), basic(0x2a3949));
  road.position.set(0, 15, 0);
  cutGroup.add(road);
  for (let i = 0; i < 17; i++) {
    const dash = new THREE.Mesh(new THREE.BoxGeometry(80, 5, 10), basic(0xbcd4e4));
    dash.position.set(-W / 2 + 110 + i * 150, 31, 0);
    cutGroup.add(dash);
  }
  [[-860, 0xe8eef4], [420, 0xff6a1a], [900, 0x2fa8e0]].forEach(([x, c]) => {
    const car = new THREE.Mesh(new THREE.BoxGeometry(160, 46, 56), basic(c));
    car.position.set(x, 54, 0);
    cutGroup.add(car);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(90, 26, 52), basic(c));
    cab.position.set(x - 10, 88, 0);
    cutGroup.add(cab);
  });
  // nhà phố hai bên
  [[-1180, 300], [-1080, 210], [1080, 260], [1190, 340]].forEach(([x, h]) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(150, h, 220), basic(0x3b4a5a));
    b.position.set(x, 30 + h / 2, 0);
    cutGroup.add(b);
    const win = new THREE.Mesh(new THREE.BoxGeometry(120, 18, 6), basic(0xffe0a8, 0.85));
    win.position.set(x, 30 + h - 40, 112);
    cutGroup.add(win);
  });

  // ---- tường vây (barrette) hai bên hố đào ----
  [-1, 1].forEach((sgn) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(46, 560, Dp * 0.9), basic(0x8d9aa6));
    wall.position.set(sgn * 660, -250, 0);
    cutGroup.add(wall);
    const edge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(46, 560, Dp * 0.9)), new THREE.LineBasicMaterial({ color: 0xdfe8ef, transparent: true, opacity: 0.5 }));
    edge.position.set(sgn * 660, -250, 0);
    cutGroup.add(edge);
  });

  // ---- hộp ga 3 tầng ----
  const st = new THREE.Group();
  const boxW = 1180, boxH = 470, boxD = 470;
  const shell = new THREE.Mesh(new THREE.BoxGeometry(boxW, boxH, boxD), new THREE.MeshBasicMaterial({ color: 0x12314a, transparent: true, opacity: 0.9, depthWrite: false }));
  st.add(shell);
  st.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(boxW, boxH, boxD)), new THREE.LineBasicMaterial({ color: 0xff6a1a })));
  // sàn từng tầng
  for (let i = 0; i < 4; i++) {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(boxW - 12, 16, boxD - 12), basic(i === 0 || i === 3 ? 0xff6a1a : 0xe9e3d4));
    slab.position.y = -boxH / 2 + (boxH / 3) * i;
    st.add(slab);
  }
  // cột
  for (let i = 1; i <= 5; i++) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(16, boxH - 20, 16), basic(0x9db4c6));
    col.position.set(-boxW / 2 + (boxW / 6) * i, 0, 70);
    st.add(col);
  }
  // thang cuốn
  for (let i = 0; i < 2; i++) {
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(240, 16, 70), basic(0xc8d8e4));
    ramp.position.set(-boxW / 2 + 260 + i * 120, -boxH / 6 + 46 + i * 76, 110);
    ramp.rotation.z = 0.34;
    st.add(ramp);
  }
  // ke ga + tàu
  const platform = new THREE.Mesh(new THREE.BoxGeometry(560, 16, 120), basic(0x9db4c6));
  platform.position.set(60, -boxH / 2 + 16, 120);
  st.add(platform);
  const train2 = new THREE.Mesh(new THREE.BoxGeometry(330, 44, 62), basic(0xe8eef4));
  train2.position.set(40, -boxH / 2 + 52, 120);
  st.add(train2);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(332, 11, 64), basic(0xff6a1a));
  stripe.position.set(40, -boxH / 2 + 52, 120);
  st.add(stripe);
  // ray tàu + đèn trần + bảng ga
  for (let i = 0; i < 2; i++) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(330, 7, 8), basic(0xb9c8d4));
    rail.position.set(40, -boxH / 2 + 26, 96 + i * 34);
    st.add(rail);
  }
  for (let i = 0; i < 4; i++) {
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(150, 7, 26), basic(0xfff2d8));
    lamp.position.set(-boxW / 2 + 200 + i * 240, boxH / 2 - 28, 40);
    st.add(lamp);
  }
  const board = new THREE.Mesh(new THREE.BoxGeometry(210, 54, 8), basic(0xff6a1a));
  board.position.set(250, 40, boxD / 2 - 30);
  st.add(board);

  // ống thông gió + thang bộ
  const vent = new THREE.Mesh(new THREE.BoxGeometry(90, boxH - 30, 60), basic(0x2f7fa8, 0.6));
  vent.position.set(-boxW / 2 + 60, 0, 150);
  st.add(vent);
  st.position.set(0, -235, 0);
  st.traverse((o) => { if (o.isMesh) o.renderOrder = 3; });
  cutGroup.add(st);
  cutParts.station = st;
  cutParts.stationBaseY = -235;

  // ---- thước đo ----
  const ruler = new THREE.Group();
  const bar = new THREE.Mesh(new THREE.BoxGeometry(5, 420, 5), basic(0xffc21a));
  bar.position.set(-980, -210, Dp / 2 + 10);
  ruler.add(bar);
  for (let m = 0; m <= 42; m += 2) {
    const major = m % 10 === 0;
    const tick = new THREE.Mesh(new THREE.BoxGeometry(major ? 56 : 26, 4, 4), basic(0xffc21a));
    tick.position.set(-980, -m * 10, Dp / 2 + 10);
    ruler.add(tick);
  }
  cutGroup.add(ruler);
  cutParts.ruler = ruler;

  const back = new THREE.Mesh(new THREE.PlaneGeometry(14000, 9000), basic(0x070d14));
  back.position.set(0, -1000, -1300);
  cutGroup.add(back);
}

/* ---------------- nạp dữ liệu ---------------- */
function loadJSON(rel) {
  // fetch() bị chặn với file:// → dùng XHR (Chrome chạy với --allow-file-access-from-files)
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("GET", "../" + rel, true);
    xhr.onload = () => {
      if (xhr.status === 0 || xhr.status === 200) { try { resolve(JSON.parse(xhr.responseText)); } catch (e) { reject(e); } }
      else reject(new Error(xhr.status + " " + rel));
    };
    xhr.onerror = () => reject(new Error("XHR lỗi: " + rel));
    xhr.send();
  });
}

async function boot() {
  const [manifest, line, buildings] = await Promise.all([
    loadJSON(D.assets.sat),
    loadJSON(D.assets.line),
    loadJSON(D.assets.buildings).catch(() => [])
  ]);
  const roads = await loadJSON("assets/osm/roads.json").catch(() => null);
  loadSat(manifest);
  loadRoads(roads);
  loadBuildings(buildings);
  buildRoute(line);
  buildStations(line);
  buildTrain();
  buildCutaway();
  window.__sceneLine = line;
  window.__sceneReady = true;
}

/* ---------------- camera theo beat ---------------- */
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const easeInOut = (p) => { p = Math.max(0, Math.min(1, p)); return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };

function camOf(b) {
  const c = b.cam || {};
  const p = worldOf(c.lat, c.lon);
  const t = worldOf(c.lookLat, c.lookLon);
  return { pos: new THREE.Vector3(p.x, c.alt, p.z), target: new THREE.Vector3(t.x, c.lookAlt || 0, t.z), fov: c.fov || 38 };
}

function beatAt(T) {
  for (let i = 0; i < BEATS.length; i++) if (T < BEATS[i].t1) return i;
  return BEATS.length - 1;
}

const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3();

function seek(T) {
  const bi = beatAt(T);
  const b = BEATS[bi];
  const lt = T - b.t0;
  const prev = bi > 0 ? camOf(BEATS[bi - 1]) : camOf(b);
  const cur = camOf(b);
  const p = easeInOut(Math.min(1, lt / (b.moveTime || 1.5)));

  tmpA.lerpVectors(prev.pos, cur.pos, p);
  tmpB.lerpVectors(prev.target, cur.target, p);
  // drift nhẹ để khung không chết
  const drift = (b.drift || 0.0009) * lt;
  camera.position.set(tmpA.x, tmpA.y * (1 - drift * 0.5), tmpA.z);
  camera.fov = THREE.MathUtils.lerp(prev.fov, cur.fov, p);
  // nhìn gần như thẳng đứng thì up = +Y bị suy biến → đổi up sang -Z
  const dirV = tmpB.clone().sub(camera.position);
  const vertical = Math.abs(dirV.y) > dirV.length() * 0.985;
  camera.up.set(0, vertical ? 0 : 1, vertical ? -1 : 0);
  camera.lookAt(tmpB);
  window.__lastTarget = tmpB.toArray().map(v => Math.round(v));
  camera.rotateZ((b.roll || 0) * p);
  camera.updateProjectionMatrix();

  // tuyến vẽ dần
  const rev = Math.max(0, Math.min(1, b.reveal ?? 1));
  const prevRev = bi > 0 ? (BEATS[bi - 1].reveal ?? 1) : 0;
  const rr = prevRev + (rev - prevRev) * easeInOut(Math.min(1, lt / 1.6));
  if (routeMesh) {
    const total = routeMesh.geometry.index.count;
    routeMesh.geometry.setDrawRange(0, Math.floor((total * rr) / 3) * 3);
    routeCore.geometry.setDrawRange(0, Math.floor((routeCore.geometry.index.count * rr) / 3) * 3);
    if (window.__routeDots) {
      const n = window.__routeDots.children.length;
      window.__routeDots.children.forEach((d, i) => { d.visible = i / (n - 1) <= rr; });
    }
  }

  // ga hiện dần + ring nhịp
  stationObjs.forEach((g, i) => {
    const ud = g.userData;
    const at = i / Math.max(1, stationObjs.length - 1);
    const vis = rr > at - 0.02 ? 1 : 0;
    g.visible = vis === 1 && !b.hideStations;
    ud.ring.scale.setScalar(1 + 0.12 * Math.sin(T * 2.2 + i));
    ud.ring.material.opacity = 0.4 + 0.25 * (0.5 + 0.5 * Math.sin(T * 2.2 + i));
  });

  // tàu chạy theo tiến độ beat
  if (trainMesh && curve) {
    const prog = Math.max(0, Math.min(1, (b.train ?? 0.5)));
    const pos = curve.getPointAt(prog);
    const tan = curve.getTangentAt(prog);
    trainMesh.position.set(pos.x, 12, pos.z);
    trainMesh.rotation.y = Math.atan2(tan.x, tan.z);
    trainMesh.visible = !b.hideTrain;
  }

  if (sun.target) sun.target.position.set(camera.position.x, 0, camera.position.z);
  if (sun.position) sun.position.set(camera.position.x - 2600, 3400, camera.position.z + 1900);

  // phong cách cảnh: clay (mô hình trắng) vs satellite
  const autoClay = camera.position.y < 4500;
  const clay = b.style === "clay" || (autoClay && b.mode !== "cutaway" && b.style !== "sat");
  satGroup.visible = !clay && b.mode !== "cutaway";
  clayGround.visible = clay;
  roadGroup.visible = clay && b.mode !== "cutaway";
  waterGroup.visible = clay && b.mode !== "cutaway";
  if (buildingMesh && darkMat && clayMat) buildingMesh.material = clay ? clayMat : darkMat;
  if (clay) {
    scene.fog = new THREE.FogExp2(0xdfe6ee, 0.0000055);
  } else if (b.mode !== "cutaway") {
    scene.background = null;
    scene.fog = new THREE.FogExp2(0x16222e, 0.0000072);
  }

  // chế độ mặt cắt
  const isCut = b.mode === "cutaway";
  cutGroup.visible = isCut;
  satGroup.visible = !isCut && b.style !== "clay";
  buildGroup.visible = !isCut;
  routeGroup.visible = !isCut;
  stationGroup.visible = !isCut;
  if (isCut) {
    // camera cố định nhìn ngang mặt cắt
    const k = easeInOut(Math.min(1, lt / 1.2));
    camera.up.set(0, 1, 0);
    camera.position.set(-1080 + 600 * (1 - k), 400 - 70 * (1 - k), 2950);
    camera.lookAt(-30, -250, 0);
    camera.fov = 36;
    camera.updateProjectionMatrix();
    if (cutParts.station) {
      cutParts.station.position.y = cutParts.stationBaseY - (1 - easeInOut(Math.min(1, Math.max(0, (lt - 0.35) / 0.9)))) * 150;
      cutParts.station.visible = lt > 0.35;
    }
    if (cutParts.ruler) cutParts.ruler.visible = false;
  }

  // whip: lực quán tính ngang + blur hướng chuyển động ở đầu beat
  const whip = b.whip;
  const canvas = renderer.domElement;
  if (whip && lt < (whip.dur || 0.34)) {
    const p = clamp01(lt / (whip.dur || 0.34));
    const k = Math.pow(1 - p, 2);
    canvas.style.filter = `blur(${(k * 12).toFixed(2)}px)`;
    canvas.style.transform = `scale(${1 + 0.05 * k}) translateX(${(-(whip.dir || 1) * 46 * k).toFixed(1)}px)`;
  } else if (canvas.style.filter) {
    canvas.style.filter = "";
    canvas.style.transform = "";
  }

  const dofAmt = b.mode === "cutaway" ? 0.0 : Math.max(0, Math.min(1, (6000 - camera.position.y) / 5000));
  try { renderPost(dofAmt); } catch (e) { renderer.setRenderTarget(null); renderer.render(scene, camera); }
  window.__lastBeat = bi;

  // chiếu toạ độ ga ra màn hình cho nhãn HTML
  const out = {};
  if (!isCut) {
    const v = new THREE.Vector3();
    stationObjs.forEach((g, i) => {
      v.set(g.position.x, 60, g.position.z).project(camera);
      out[i] = { x: (v.x * 0.5 + 0.5) * 1080, y: (-v.y * 0.5 + 0.5) * 1920, z: v.z };
    });
  }
  // tuyến 2D chiếu ra màn hình (giữ nét khi ở rất xa)
  const route2d = [];
  if (curve && !isCut) {
    const N = 140;
    for (let i = 0; i < N * rr; i++) {
      const p3 = curve.getPointAt(i / (N - 1));
      const v = new THREE.Vector3(p3.x, 6, p3.z).project(camera);
      if (v.z > 1) continue;
      route2d.push([(v.x * 0.5 + 0.5) * 1080, (-v.y * 0.5 + 0.5) * 1920]);
    }
  }
  window.__route2d = route2d;
  window.__camAlt = camera.position.y;

  // pin địa danh
  const pins = {};
  (b.pins || []).forEach((pin, i) => {
    const w = worldOf(pin.lat, pin.lon);
    const v = new THREE.Vector3(w.x, 30, w.z).project(camera);
    pins[i] = { x: (v.x * 0.5 + 0.5) * 1080, y: (-v.y * 0.5 + 0.5) * 1920, z: v.z };
  });
  out.pins = pins;
  return out;
}

window.__sceneStats = () => {
  let withMap = 0, meshes = 0;
  satGroup.traverse((o) => { if (o.isMesh) { meshes++; if (o.material && o.material.map) withMap++; } });
  return { satMeshes: meshes, withMap, buildings: buildGroup.children.length, stations: stationObjs.length, routeLen: Math.round(routeLen) };
};
window.__probe = () => {
  const fr = new THREE.Frustum();
  const m = new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  fr.setFromProjectionMatrix(m);
  let inView = 0, total = 0;
  satGroup.children.forEach((o) => { total++; const sp = new THREE.Sphere(); o.geometry.computeBoundingSphere(); sp.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld); if (fr.intersectsSphere(sp)) inView++; });
  return { cam: camera.position.toArray().map(v => Math.round(v)), target: window.__lastTarget, fov: camera.fov, satInView: inView, satTotal: total, cameraUp: camera.up.toArray(), near: camera.near, far: camera.far };
};
window.__cutProbe2 = () => {
  const pr = (v) => { const t = v.clone().project(camera); return [Math.round((t.x * 0.5 + 0.5) * 1080), Math.round((-t.y * 0.5 + 0.5) * 1920)]; };
  return {
    rulerX: pr(new THREE.Vector3(-1130, -100, 410)),
    at10: pr(new THREE.Vector3(-780, -100, 410)),
    at20: pr(new THREE.Vector3(-780, -200, 410)),
    at30: pr(new THREE.Vector3(-780, -300, 410)),
    ground: pr(new THREE.Vector3(0, 30, 0)),
    stationCenter: pr(new THREE.Vector3(0, -250, 0)),
    stationTop: pr(new THREE.Vector3(0, -15, 0)),
    stationBottom: pr(new THREE.Vector3(0, -485, 0))
  };
};
window.__cutProbe = () => {
  const cam = camera;
  const box = new THREE.Box3().setFromObject(cutGroup);
  const c = box.getCenter(new THREE.Vector3());
  const proj = (v) => { const t = v.clone().project(cam); return [Math.round((t.x * 0.5 + 0.5) * 1080), Math.round((-t.y * 0.5 + 0.5) * 1920), +t.z.toFixed(3)]; };
  return {
    camPos: cam.position.toArray().map(Math.round), fov: cam.fov,
    boxCenter: proj(c),
    boxMin: proj(new THREE.Vector3(box.min.x, box.min.y, box.min.z)),
    boxMax: proj(new THREE.Vector3(box.max.x, box.max.y, box.max.z)),
    stationPos: cutParts.station ? cutParts.station.position.toArray().map(Math.round) : null,
    stationWorldY: cutParts.station ? cutParts.station.position.y : null,
    stationVisible: cutParts.station ? cutParts.station.visible : null
  };
};
window.__seek3 = seek;
window.__pendingTex = () => pendingTex;
boot();
