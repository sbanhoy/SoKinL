/* mascot-3d-scenes.js — linh vật hạt cà phê "Hạt Nhỏ" dựng bằng three.js primitives.
 *
 * Hợp đồng:
 *   window.MascotScenes.build(TIMING, STORYBOARD, BRAND) -> gsap.timeline({ paused: true })
 *   window.__timelines.main = timeline; window.renderAt(t) seek + vẽ lại.
 *
 * Seek-safe: mọi trạng thái suy ra từ `t` (timeline time). Không rAF, không Clock.
 * Hyperframes seek bằng totalTime(t, suppressEvents) nên callback onUpdate KHÔNG chạy;
 * vì vậy mọi hàm đặt thời gian được bọc để tự vẽ lại sau khi seek.
 */
(function () {
  "use strict";

  var D2R = Math.PI / 180;
  var clamp01 = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var lerp = function (a, b, k) { return a + (b - a) * k; };
  var smoothstep = function (a, b, x) {
    var k = clamp01((x - a) / (b - a));
    return k * k * (3 - 2 * k);
  };

  // Chớp mắt: các mốc tuyệt đối (giây), mỗi lần 0.18s.
  var BLINKS = [3.05, 4.62, 6.05, 9.35, 11.12];
  var BLINK_HALF = 0.09;

  function blinkValue(t) {
    var v = 1;
    for (var i = 0; i < BLINKS.length; i++) {
      var d = Math.abs(t - BLINKS[i]);
      if (d < BLINK_HALF) v = Math.min(v, 0.1 + (d / BLINK_HALF) * 0.9);
    }
    return v;
  }

  /* ---------- DOM: câu định vị nhịp 2 ---------- */

  function ensureLine(root, brand, storyboard) {
    var text =
      (storyboard && storyboard.meta && storyboard.meta.tagline) ||
      (brand && brand.tagline) ||
      "Rang nhỏ, thơm lâu.";
    var el = document.getElementById("mascot-line");
    if (!el) {
      el = document.createElement("div");
      el.id = "mascot-line";
      el.innerHTML = '<span class="pill"></span>';
      (root || document.body).appendChild(el);
    }
    var inner = el.querySelector(".pill");
    if (inner) inner.textContent = text;
    if (!document.getElementById("mascot-line-style")) {
      var style = document.createElement("style");
      style.id = "mascot-line-style";
      style.textContent =
        "#mascot-line{" +
        "position:absolute;left:0;right:0;bottom:20.5%;" +
        "text-align:center;pointer-events:none;" +
        "opacity:0;will-change:transform,opacity;}" +
        "#mascot-line .pill{" +
        "display:inline-block;padding:0.42em 1.2em 0.5em;" +
        "border-radius:999px;background:rgba(250,242,227,0.9);" +
        "box-shadow:0 0.28em 1.1em rgba(58,32,14,0.18);" +
        "font-family:'Be Vietnam Pro',system-ui,sans-serif;" +
        "font-weight:700;font-size:1.5em;letter-spacing:0.04em;" +
        "line-height:1.15;color:#5a3520;}";
      document.head.appendChild(style);
    }
    return el;
  }

  /* ---------- Three.js world ---------- */

  function createWorld(width, height, stage) {
    var THREE = window.THREE;
    if (!THREE) throw new Error("THREE chưa được nạp");

    var renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: true
    });
    renderer.setPixelRatio(1);
    renderer.setSize(width, height, false);
    // Nền frame do CSS gradient vẽ khi chạy kit gốc. Khi có Style FrameJam (--paper được tiêm),
    // canvas phải sơn chính --paper đó, nếu không Style không chạm được pixel nào (NO-EFFECT).
    var stylePaper = "";
    try {
      stylePaper = (getComputedStyle(document.documentElement).getPropertyValue("--paper") || "").trim();
    } catch (e) { stylePaper = ""; }
    if (stylePaper) {
      renderer.setClearColor(new THREE.Color(stylePaper), 1);
    } else {
      renderer.setClearColor(0x000000, 0);
    }
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    if ("outputColorSpace" in renderer && THREE.SRGBColorSpace) {
      renderer.outputColorSpace = THREE.SRGBColorSpace;
    }
    if (THREE.ACESFilmicToneMapping) {
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
    }
    if (stage) {
      while (stage.firstChild) stage.removeChild(stage.firstChild);
      stage.appendChild(renderer.domElement);
    }

    var scene = new THREE.Scene();

    // Khung hình: giữ linh vật ~44% chiều cao, khớp bản render cũ.
    var visibleH = 5.8;
    var fov = 34;
    var dist = visibleH / (2 * Math.tan(fov * 0.5 * D2R));

    var camera = new THREE.PerspectiveCamera(fov, width / height, 0.1, 60);
    camera.position.set(0, 0, dist);
    camera.lookAt(0, 0, 0);

    /* ánh sáng: key / fill / rim */
    var hemi = new THREE.HemisphereLight(0xfff6e6, 0x6b4126, 0.58);
    scene.add(hemi);

    var key = new THREE.DirectionalLight(0xfff2da, 1.85);
    key.position.set(1.9, 5.2, 4.6);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 0.8;
    key.shadow.camera.far = 16;
    key.shadow.camera.left = -2.6;
    key.shadow.camera.right = 2.6;
    key.shadow.camera.top = 2.8;
    key.shadow.camera.bottom = -2.8;
    key.shadow.radius = 6;
    key.shadow.bias = -0.0009;
    scene.add(key);
    scene.add(key.target);

    var fill = new THREE.DirectionalLight(0xffd9a8, 0.7);
    fill.position.set(-4.2, 1.6, 3.6);
    scene.add(fill);

    var rim = new THREE.DirectionalLight(0xffd166, 1.95);
    rim.position.set(-2.2, 3.4, -4.6);
    scene.add(rim);

    /* bóng mềm dưới chân: mặt phẳng trong suốt chỉ nhận shadow */
    var ground = new THREE.Mesh(
      new THREE.CircleGeometry(3.0, 64),
      new THREE.ShadowMaterial({ color: 0x2a1408, opacity: 0.32 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -1.34;
    ground.receiveShadow = true;
    scene.add(ground);

    /* vật liệu */
    var beanMat = new THREE.MeshStandardMaterial({
      color: 0x7b4524, roughness: 0.52, metalness: 0.02
    });
    var beanDark = new THREE.MeshStandardMaterial({
      color: 0x4f2f1b, roughness: 0.55, metalness: 0.02
    });
    var eyeWhiteMat = new THREE.MeshStandardMaterial({
      color: 0xf9f1e2, roughness: 0.28, metalness: 0.0
    });
    var pupilMat = new THREE.MeshStandardMaterial({
      color: 0x20130a, roughness: 0.18, metalness: 0.0
    });
    var shineMat = new THREE.MeshStandardMaterial({
      color: 0xfffaf0, emissive: 0xfff6e6, emissiveIntensity: 0.55, roughness: 0.1
    });

    var mascot = new THREE.Group();
    mascot.position.y = 0.1;
    scene.add(mascot);

    /* thân: ellipsoid hạt cà phê */
    var body = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), beanMat);
    body.scale.set(0.92, 1.16, 0.86);
    body.castShadow = true;
    body.receiveShadow = true;
    mascot.add(body);

    /* núm hạt trên đỉnh: vòm tròn nằm trên mặt hạt */
    var nub = new THREE.Mesh(new THREE.SphereGeometry(0.11, 28, 20), beanDark);
    nub.position.set(0.02, 1.155, 0.03);
    nub.scale.set(1, 0.48, 1);
    nub.castShadow = true;
    mascot.add(nub);

    /* rãnh hạt: đường mảnh men theo hông phải, không chạm đỉnh */
    var creaseFrontPts = [
      new THREE.Vector3(0.55, 0.82, 0.3),
      new THREE.Vector3(0.72, 0.5, 0.36),
      new THREE.Vector3(0.74, 0.1, 0.45),
      new THREE.Vector3(0.62, -0.3, 0.55)
    ];
    var creaseMat = new THREE.MeshStandardMaterial({ color: 0x5e3620, roughness: 0.55, metalness: 0.02 });
    var creaseFront = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(creaseFrontPts),
        48, 0.028, 10, false
      ),
      creaseMat
    );
    creaseFront.castShadow = true;
    mascot.add(creaseFront);

    /* mắt */
    function makeEye(sx) {
      var g = new THREE.Group();
      g.position.set(sx * 0.33, 0.18, 0.7);

      var white = new THREE.Mesh(new THREE.SphereGeometry(0.235, 32, 24), eyeWhiteMat);
      white.scale.set(1, 1.05, 0.6);
      white.castShadow = true;
      g.add(white);

      var pupil = new THREE.Mesh(new THREE.SphereGeometry(0.118, 24, 18), pupilMat);
      pupil.position.set(sx * 0.018, -0.012, 0.1);
      pupil.scale.set(1, 1, 0.5);
      g.add(pupil);

      var shine = new THREE.Mesh(new THREE.SphereGeometry(0.042, 16, 12), shineMat);
      shine.position.set(sx * -0.045, 0.062, 0.145);
      g.add(shine);

      mascot.add(g);
      return g;
    }
    var eyeL = makeEye(-1);
    var eyeR = makeEye(1);

    /* miệng: torus nửa vòng (cười) */
    var mouth = new THREE.Mesh(
      new THREE.TorusGeometry(0.155, 0.036, 12, 40, Math.PI),
      beanDark
    );
    mouth.position.set(0, -0.17, 0.78);
    mouth.rotation.z = Math.PI;
    mouth.rotation.x = -0.12;
    mascot.add(mouth);

    /* tay: khớp nằm trong thân, tay thò ra từ silhouette nên không hở vai */
    function makeArm(sx) {
      var pivot = new THREE.Group();
      pivot.position.set(sx * 0.78, 0.05, 0.28);

      var arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.32, 8, 16), beanMat);
      arm.position.set(0, -0.29, 0);
      arm.castShadow = true;
      pivot.add(arm);

      var hand = new THREE.Mesh(new THREE.SphereGeometry(0.155, 24, 18), beanMat);
      hand.position.set(0, -0.6, 0.012);
      hand.castShadow = true;
      pivot.add(hand);

      mascot.add(pivot);
      return pivot;
    }
    var armL = makeArm(-1);
    var armR = makeArm(1);

    /* chân */
    function makeFoot(sx) {
      var foot = new THREE.Mesh(new THREE.SphereGeometry(0.26, 28, 20), beanDark);
      foot.position.set(sx * 0.44, -1.1, 0.24);
      foot.scale.set(1, 0.62, 1.18);
      foot.castShadow = true;
      mascot.add(foot);
      return foot;
    }
    var footL = makeFoot(-1);
    var footR = makeFoot(1);

    return {
      THREE: THREE,
      renderer: renderer,
      scene: scene,
      camera: camera,
      mascot: mascot,
      armL: armL,
      armR: armR,
      eyeL: eyeL,
      eyeR: eyeR,
      mouth: mouth,
      dist: dist
    };
  }

  /* ---------- build ---------- */

  function build(timing, storyboard, brand) {
    timing = timing || {};
    storyboard = storyboard || {};
    brand = brand || {};

    var root = document.getElementById("root");
    var stage = document.getElementById("stage");
    var card = document.querySelector("#endcard .card");
    var tagline = document.getElementById("tagline");
    var duration = Number(timing.duration) || 14;

    var width = Number(root && root.dataset && root.dataset.width) ||
      (timing.aspect && timing.aspect.width) || 1080;
    var height = Number(root && root.dataset && root.dataset.height) ||
      (timing.aspect && timing.aspect.height) || 1920;

    var line = ensureLine(root, brand, storyboard);
    var world = createWorld(width, height, stage);
    var THREE = world.THREE;
    var mascot = world.mascot;

    if (card) gsap.set(card, { opacity: 0, y: 38 });
    if (tagline) gsap.set(tagline, { opacity: 0 });
    gsap.set(line, { opacity: 0, y: 14 });

    /* trạng thái do GSAP điều khiển, mọi thứ khác suy ra từ t */
    var S = {
      enter: 0,
      squash: 0,
      turn: 0,
      wave: 0,
      push: 0,
      scale: 1,
      dip: 0
    };

    var tl = gsap.timeline({ paused: true, defaults: { overwrite: false } });

    /* nhịp 1 — 0–2s: rơi vào khung, chưa chữ */
    tl.to(S, { enter: 1, duration: 1.55, ease: "back.out(1.35)" }, 0);
    tl.to(S, { squash: 1, duration: 0.16, ease: "power1.in" }, 1.28);
    tl.to(S, { squash: 0, duration: 0.34, ease: "power2.out" }, 1.44);

    /* nhịp 2 — 2–8s: nảy + vẫy tay + câu định vị */
    tl.to(line, { opacity: 1, y: 0, duration: 0.45, ease: "power2.out" }, 2.45);
    tl.to(S, { wave: 1, duration: 0.5, ease: "back.out(2)" }, 2.2);
    tl.to(S, { wave: 0, duration: 0.4, ease: "power2.inOut" }, 6.9);
    tl.to(line, { opacity: 0, y: -12, duration: 0.4, ease: "power2.in" }, 6.5);

    /* nhịp 3 — 8–12s: xoay 180° rồi trả về mặt trước */
    tl.to(S, { push: 0.32, duration: 1.3, ease: "power2.out" }, 8.1);
    tl.to(S, { turn: Math.PI, duration: 1.75, ease: "power2.inOut" }, 8.15);
    tl.to(S, { turn: 0, duration: 1.45, ease: "power2.inOut" }, 10.25);
    tl.to(S, { push: 0, duration: 1.2, ease: "power2.inOut" }, 10.3);

    /* nhịp 4 — 12–14s: lùi về giữa, endcard hiện, giữ tĩnh */
    tl.to(S, { scale: 0.94, dip: -0.1, duration: 0.6, ease: "power2.inOut" }, 12.0);
    tl.to(S, { wave: 1, duration: 0.45, ease: "back.out(1.6)" }, 12.35);
    if (card) tl.to(card, { opacity: 1, y: 0, duration: 0.55, ease: "power2.out" }, 12.2);
    if (tagline) tl.to(tagline, { opacity: 1, duration: 0.35, ease: "power2.out" }, 12.4);
    tl.to({ _pad: 0 }, { _pad: 1, duration: 0.001 }, Math.max(0, duration - 0.001));

    /* ---------- vẽ theo t ---------- */

    function drawScene(rawT) {
      var t = Math.max(0, Math.min(duration, Number(rawT) || 0));

      var enterY = lerp(3.6, 0, S.enter);

      // lơ lửng + nảy ở nhịp 2 (hàm thuần của t)
      var hoverAmp = 0.062 * (1 - 0.82 * smoothstep(12.4, 13.4, t));
      var hover = Math.sin(t * 2.25 + 0.4) * hoverAmp;
      var hopWin = smoothstep(2.05, 2.5, t) * (1 - smoothstep(6.85, 7.5, t));
      var hop = Math.abs(Math.sin(((t - 2.2) / 0.95) * Math.PI)) * 0.17 * hopWin;

      var sy = 1 - S.squash * 0.085;
      var sxz = 1 / Math.sqrt(sy);

      mascot.position.y = 0.1 + enterY + hover + hop + S.dip;
      mascot.scale.set(sxz * S.scale, sy * S.scale, sxz * S.scale);
      mascot.rotation.y = S.turn;
      mascot.rotation.z = Math.sin(t * 1.7) * 0.012;

      // tay: nâng đối xứng theo S.wave, vung nhẹ theo t
      var wave = S.wave;
      var swing = Math.sin(t * 7.1) * 0.14 * wave;
      world.armL.rotation.z = -(0.18 + 0.6 * wave + swing);
      world.armR.rotation.z = 0.18 + 0.6 * wave + swing;
      world.armL.rotation.x = -0.08 - Math.sin(t * 5.3) * 0.1 * wave;
      world.armR.rotation.x = -0.08 - Math.sin(t * 5.3) * 0.1 * wave;

      // chớp mắt
      var blink = blinkValue(t);
      world.eyeL.scale.y = blink;
      world.eyeR.scale.y = blink;

      // miệng nhấp nhô rất nhẹ khi nói câu định vị
      var talk = smoothstep(2.5, 2.9, t) * (1 - smoothstep(6.4, 6.9, t));
      world.mouth.scale.set(1 + 0.05 * Math.sin(t * 9.5) * talk, 1, 1);

      world.camera.position.z = world.dist - S.push;
      world.camera.lookAt(0, 0, 0);
      world.renderer.render(world.scene, world.camera);
    }

    // giữ bản gốc trước khi bọc để drawCurrent không đệ quy
    var rawTime = tl.time.bind(tl);

    function drawCurrent() {
      drawScene(rawTime());
    }

    /* Bọc mọi đường đặt thời gian: hyperframes seek bằng totalTime(t, suppressEvents)
       nên onUpdate bị bỏ; sau mỗi lần seek phải tự vẽ lại. */
    ["seek", "time", "totalTime", "progress", "pause", "play", "resume", "restart", "timeScale"].forEach(function (name) {
      var orig = tl[name];
      if (typeof orig !== "function") return;
      tl[name] = function () {
        var out = orig.apply(tl, arguments);
        drawCurrent();
        return out;
      };
    });

    tl.eventCallback("onUpdate", drawCurrent);

    window.renderAt = function (t) {
      tl.time(t, false);
      drawScene(t);
      return Promise.resolve();
    };

    // vẽ khung đầu
    drawScene(0);

    if (typeof ResizeObserver === "function" && stage) {
      var rebuild = function () {
        var w = stage.clientWidth || width;
        var h = stage.clientHeight || height;
        if (!w || !h) return;
        world.renderer.setSize(width, height, false);
        world.camera.aspect = width / height;
        world.camera.updateProjectionMatrix();
        drawCurrent();
        void w; void h;
      };
      var ro = new ResizeObserver(rebuild);
      ro.observe(stage);
    }

    void THREE;
    return tl;
  }

  window.MascotScenes = { build: build };
})();
