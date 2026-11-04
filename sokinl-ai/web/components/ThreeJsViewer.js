/**
 * ThreeJsViewer.js - Lightweight WebGL 3D Procedural Model Viewer for SoKinL AI Studio
 * 
 * Trích xuất từ kiến trúc img2threejs & chuẩn hóa cho giao diện web studio SoKinL AI.
 * Cho phép xem trước trực quan các mô hình 3D procedural $0 API ngay trên trình duyệt web.
 * 
 * Bảng màu chuẩn SoKinL AI:
 * - Mint: #52d6a4
 * - Nền tối: #080d10
 * - Amber: #ffc21a
 */

export class ThreeJsViewer {
  /**
   * Khởi tạo WebGL 3D Viewer trên DOM Container
   * @param {HTMLElement|string} container - Phần tử DOM hoặc selector
   * @param {Object} options - Tùy chọn cấu hình
   */
  constructor(container, options = {}) {
    this.container = typeof container === 'string' ? document.querySelector(container) : container;
    if (!this.container) {
      throw new Error('[ThreeJsViewer] Không tìm thấy phần tử DOM container.');
    }

    this.options = {
      preset: options.preset || 'hard-case',
      accentColor: options.accentColor || '#52d6a4',
      secondaryColor: options.secondaryColor || '#ffc21a',
      backgroundColor: options.backgroundColor || '#080d10',
      wireframe: options.wireframe || false,
      autoRotate: options.autoRotate !== false,
      rotationSpeed: options.rotationSpeed || 0.015,
      showControls: options.showControls !== false,
      showGrid: options.showGrid !== false,
      cameraDistance: options.cameraDistance || 5.2,
      ...options,
    };

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.currentModelGroup = null;
    this.gridHelper = null;
    this.animationFrameId = null;
    this.isDragging = false;
    this.prevMousePos = { x: 0, y: 0 };
    this.rotation = { x: 0.1, y: 0 };
    this.disposed = false;

    this.init();
  }

  /**
   * Khởi tạo scene, camera, renderer và nạp Three.js nếu cần
   */
  async init() {
    this.ensureStyles();

    // Kiểm tra Three.js đã có sẵn trong window chưa; nếu chưa, nạp qua CDN an toàn
    if (typeof window.THREE === 'undefined') {
      try {
        await this.loadThreeScript();
      } catch (err) {
        console.warn('[ThreeJsViewer] Không thể nạp Three.js từ CDN, chuyển sang fallback canvas:', err);
        this.renderFallback2D();
        return;
      }
    }

    this.setupThreeScene();
    this.loadPreset(this.options.preset);
    this.setupInteractions();

    if (this.options.showControls) {
      this.buildControlUI();
    }

    this.startAnimationLoop();
  }

  /**
   * Nạp Three.js tự động nếu trang chưa nhúng
   */
  loadThreeScript() {
    return new Promise((resolve, reject) => {
      if (window.THREE) return resolve();
      const existingScript = document.querySelector('script[src*="three"]');
      if (existingScript) {
        existingScript.addEventListener('load', () => resolve());
        existingScript.addEventListener('error', (e) => reject(e));
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
      script.crossOrigin = 'anonymous';
      script.onload = () => resolve();
      script.onerror = (e) => reject(new Error('Lỗi nạp script Three.js: ' + e));
      document.head.appendChild(script);
    });
  }

  /**
   * Thiết lập Three.js Scene, Camera và Renderer
   */
  setupThreeScene() {
    const THREE = window.THREE;
    const width = this.container.clientWidth || 400;
    const height = this.container.clientHeight || 500;

    // Scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(this.options.backgroundColor);

    // Camera
    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    this.camera.position.set(0, 1.2, this.options.cameraDistance);
    this.camera.lookAt(0, 0, 0);

    // Renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Canvas container style
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.borderRadius = '8px';
    this.container.appendChild(this.renderer.domElement);

    // Lights
    const ambientLight = new THREE.AmbientLight(0x162228, 1.2);
    this.scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xf1f5f9, 1.4);
    keyLight.position.set(4, 6, 5);
    keyLight.castShadow = true;
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(this.options.accentColor, 1.2);
    rimLight.position.set(-5, 3, -4);
    this.scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(this.options.secondaryColor, 0.6);
    fillLight.position.set(-4, -1, 3);
    this.scene.add(fillLight);

    // Ground Grid & Rings
    if (this.options.showGrid) {
      this.gridHelper = new THREE.GridHelper(8, 16, this.options.accentColor, 0x1b2a32);
      this.gridHelper.position.y = -1.5;
      this.scene.add(this.gridHelper);
    }

    // Resize observer
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(this.container);
  }

  /**
   * Tạo mô hình 3D Procedural theo preset
   */
  loadPreset(presetName) {
    const THREE = window.THREE;
    if (!this.scene || !THREE) return;

    if (this.currentModelGroup) {
      this.scene.remove(this.currentModelGroup);
      this.disposeObject(this.currentModelGroup);
    }

    this.options.preset = presetName;
    const group = new THREE.Group();
    group.name = 'ProceduralModelRoot';

    const mint = new THREE.Color(this.options.accentColor);
    const amber = new THREE.Color(this.options.secondaryColor);
    const isWire = this.options.wireframe;

    switch (presetName) {
      case 'tech-gadget':
        this.buildTechGadget(group, THREE, mint, amber, isWire);
        break;
      case 'cosmetic-bottle':
        this.buildCosmeticBottle(group, THREE, mint, amber, isWire);
        break;
      case 'parametric-crystal':
        this.buildParametricCrystal(group, THREE, mint, amber, isWire);
        break;
      case 'hard-case':
      default:
        this.buildHardCase(group, THREE, mint, amber, isWire);
        break;
    }

    this.currentModelGroup = group;
    this.scene.add(this.currentModelGroup);

    // Cập nhật nhãn thông tin nếu có
    if (this.infoBadge) {
      this.infoBadge.textContent = `${presetName.toUpperCase()} · $0 API`;
    }
  }

  buildHardCase(group, THREE, mint, amber, isWire) {
    // Thân dưới
    const lowerGeo = new THREE.BoxGeometry(2.2, 0.65, 1.5);
    const lowerMat = new THREE.MeshStandardMaterial({ color: 0x1a1e24, roughness: 0.65, metalness: 0.2, wireframe: isWire });
    const lower = new THREE.Mesh(lowerGeo, lowerMat);
    lower.position.y = -0.25;
    group.add(lower);

    // Nắp trên
    const lidGeo = new THREE.BoxGeometry(2.22, 0.3, 1.52);
    const lidMat = new THREE.MeshStandardMaterial({ color: 0x222831, roughness: 0.55, metalness: 0.25, wireframe: isWire });
    const lid = new THREE.Mesh(lidGeo, lidMat);
    lid.position.y = 0.2;
    group.add(lid);

    // Viền đệm cao su Mint
    const gasketGeo = new THREE.BoxGeometry(2.26, 0.04, 1.56);
    const gasketMat = new THREE.MeshStandardMaterial({ color: mint, emissive: mint, emissiveIntensity: 0.2, roughness: 0.3, wireframe: isWire });
    const gasket = new THREE.Mesh(gasketGeo, gasketMat);
    gasket.position.y = 0.04;
    group.add(gasket);

    // Khóa cài kim loại Amber
    [-0.6, 0.6].forEach((x) => {
      const latchGeo = new THREE.BoxGeometry(0.16, 0.2, 0.06);
      const latchMat = new THREE.MeshStandardMaterial({ color: amber, roughness: 0.2, metalness: 0.85, wireframe: isWire });
      const latch = new THREE.Mesh(latchGeo, latchMat);
      latch.position.set(x, 0.02, 0.78);
      group.add(latch);
    });

    // Quai xách
    const handleGeo = new THREE.TorusGeometry(0.24, 0.05, 12, 24, Math.PI);
    const handleMat = new THREE.MeshStandardMaterial({ color: 0x0d1117, roughness: 0.8, metalness: 0.1, wireframe: isWire });
    const handle = new THREE.Mesh(handleGeo, handleMat);
    handle.rotation.x = Math.PI / 2;
    handle.position.set(0, -0.2, 0.82);
    group.add(handle);
  }

  buildTechGadget(group, THREE, mint, amber, isWire) {
    // Khung nhôm
    const bodyGeo = new THREE.BoxGeometry(1.4, 2.4, 0.2);
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x161b22, roughness: 0.35, metalness: 0.85, wireframe: isWire });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    group.add(body);

    // Màn hình kính
    const screenGeo = new THREE.BoxGeometry(1.32, 2.28, 0.02);
    const screenMat = new THREE.MeshStandardMaterial({ color: 0x05080c, roughness: 0.06, metalness: 0.95, wireframe: isWire });
    const screen = new THREE.Mesh(screenGeo, screenMat);
    screen.position.z = 0.11;
    group.add(screen);

    // Cụm ống kính quang học
    const lensGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.04, 32);
    const lensMat = new THREE.MeshStandardMaterial({ color: mint, emissive: mint, emissiveIntensity: 0.4, roughness: 0.1, metalness: 0.9, wireframe: isWire });
    const lens = new THREE.Mesh(lensGeo, lensMat);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(-0.25, 0.8, 0.13);
    group.add(lens);

    // Đèn trạng thái lượng tử
    const ledGeo = new THREE.RingGeometry(0.06, 0.09, 32);
    const ledMat = new THREE.MeshBasicMaterial({ color: amber, side: THREE.DoubleSide });
    const led = new THREE.Mesh(ledGeo, ledMat);
    led.position.set(0, -0.8, 0.125);
    group.add(led);
  }

  buildCosmeticBottle(group, THREE, mint, amber, isWire) {
    // Thân trụ thủy tinh
    const bodyGeo = new THREE.CylinderGeometry(0.5, 0.55, 1.5, 32);
    const bodyMat = new THREE.MeshPhysicalMaterial({ color: 0x122320, roughness: 0.15, metalness: 0.1, transmission: 0.6, wireframe: isWire });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = 0.2;
    group.add(body);

    // Cổ và nắp chai Amber
    const neckGeo = new THREE.CylinderGeometry(0.24, 0.4, 0.3, 32);
    const neckMat = new THREE.MeshStandardMaterial({ color: 0x1a2e29, roughness: 0.2, metalness: 0.4, wireframe: isWire });
    const neck = new THREE.Mesh(neckGeo, neckMat);
    neck.position.y = 1.05;
    group.add(neck);

    const capGeo = new THREE.CylinderGeometry(0.22, 0.24, 0.45, 32);
    const capMat = new THREE.MeshStandardMaterial({ color: amber, roughness: 0.25, metalness: 0.85, wireframe: isWire });
    const cap = new THREE.Mesh(capGeo, capMat);
    cap.position.y = 1.4;
    group.add(cap);
  }

  buildParametricCrystal(group, THREE, mint, amber, isWire) {
    // Lõi bát diện Mint
    const coreGeo = new THREE.OctahedronGeometry(0.85, 0);
    const coreMat = new THREE.MeshStandardMaterial({ color: mint, emissive: mint, emissiveIntensity: 0.35, roughness: 0.15, metalness: 0.8, wireframe: isWire });
    const core = new THREE.Mesh(coreGeo, coreMat);
    group.add(core);

    // Lồng khung dây ngoài Amber
    const cageGeo = new THREE.IcosahedronGeometry(1.3, 0);
    const cageMat = new THREE.MeshStandardMaterial({ color: amber, wireframe: true, emissive: amber, emissiveIntensity: 0.3 });
    const cage = new THREE.Mesh(cageGeo, cageMat);
    group.add(cage);
  }

  /**
   * Tương tác chuột kéo xoay và con lăn phóng to/thu nhỏ
   */
  setupInteractions() {
    const el = this.renderer.domElement;

    el.addEventListener('mousedown', (e) => {
      this.isDragging = true;
      this.prevMousePos = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener('mousemove', (e) => {
      if (!this.isDragging || !this.currentModelGroup) return;
      const deltaX = e.clientX - this.prevMousePos.x;
      const deltaY = e.clientY - this.prevMousePos.y;

      this.rotation.y += deltaX * 0.008;
      this.rotation.x += deltaY * 0.008;
      this.rotation.x = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, this.rotation.x));

      this.currentModelGroup.rotation.y = this.rotation.y;
      this.currentModelGroup.rotation.x = this.rotation.x;

      this.prevMousePos = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener('mouseup', () => {
      this.isDragging = false;
    });

    el.addEventListener('wheel', (e) => {
      e.preventDefault();
      if (!this.camera) return;
      this.camera.position.z += e.deltaY * 0.004;
      this.camera.position.z = Math.max(2.5, Math.min(10.0, this.camera.position.z));
    }, { passive: false });
  }

  /**
   * Vòng lặp render mượt mà 60fps
   */
  startAnimationLoop() {
    const animate = () => {
      if (this.disposed) return;
      this.animationFrameId = requestAnimationFrame(animate);

      if (this.currentModelGroup) {
        if (this.options.autoRotate && !this.isDragging) {
          this.rotation.y += this.options.rotationSpeed;
          this.currentModelGroup.rotation.y = this.rotation.y;
        }
        // Nhịp lơ lửng nhẹ
        const time = performance.now() * 0.002;
        this.currentModelGroup.position.y = Math.sin(time) * 0.08;
      }

      if (this.renderer && this.scene && this.camera) {
        this.renderer.render(this.scene, this.camera);
      }
    };

    animate();
  }

  /**
   * Tạo giao diện thanh điều khiển (UI Toolbar Overlay)
   */
  buildControlUI() {
    const toolbar = document.createElement('div');
    toolbar.className = 'threejs-viewer-toolbar';
    toolbar.innerHTML = `
      <div class="threejs-presets">
        <button data-preset="hard-case" class="btn-chip active">Vali Chống Sốc</button>
        <button data-preset="tech-gadget" class="btn-chip">Thiết Bị IoT</button>
        <button data-preset="cosmetic-bottle" class="btn-chip">Chai Mỹ Phẩm</button>
        <button data-preset="parametric-crystal" class="btn-chip">Khối Tinh Thể</button>
      </div>
      <div class="threejs-actions">
        <button id="btn-toggle-wire" class="btn-icon" title="Bật/Tắt Khung Dây (Wireframe)">🕸️</button>
        <button id="btn-toggle-spin" class="btn-icon" title="Tự Động Xoay (Auto-Rotate)">🔄</button>
        <button id="btn-reset-cam" class="btn-icon" title="Khôi Phục Góc Nhìn">🎯</button>
      </div>
      <div class="threejs-badge" id="threejs-info-badge">3D PROCEDURAL // $0 API</div>
    `;

    this.container.style.position = 'relative';
    this.container.appendChild(toolbar);

    this.infoBadge = toolbar.querySelector('#threejs-info-badge');

    // Sự kiện nút chọn preset
    toolbar.querySelectorAll('.btn-chip').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        toolbar.querySelectorAll('.btn-chip').forEach((b) => b.classList.remove('active'));
        e.currentTarget.classList.add('active');
        this.loadPreset(e.currentTarget.dataset.preset);
      });
    });

    // Toggle Wireframe
    const wireBtn = toolbar.querySelector('#btn-toggle-wire');
    wireBtn.addEventListener('click', () => {
      this.options.wireframe = !this.options.wireframe;
      wireBtn.classList.toggle('active', this.options.wireframe);
      this.loadPreset(this.options.preset);
    });

    // Toggle Auto-rotate
    const spinBtn = toolbar.querySelector('#btn-toggle-spin');
    spinBtn.addEventListener('click', () => {
      this.options.autoRotate = !this.options.autoRotate;
      spinBtn.classList.toggle('active', this.options.autoRotate);
    });

    // Reset Camera
    const resetBtn = toolbar.querySelector('#btn-reset-cam');
    resetBtn.addEventListener('click', () => {
      this.rotation = { x: 0.1, y: 0 };
      if (this.currentModelGroup) {
        this.currentModelGroup.rotation.set(0.1, 0, 0);
      }
      if (this.camera) {
        this.camera.position.set(0, 1.2, this.options.cameraDistance);
      }
    });
  }

  /**
   * Đảm bảo CSS giao diện thanh điều khiển
   */
  ensureStyles() {
    if (document.getElementById('threejs-viewer-styles')) return;
    const style = document.createElement('style');
    style.id = 'threejs-viewer-styles';
    style.textContent = `
      .threejs-viewer-toolbar {
        position: absolute;
        top: 10px;
        left: 10px;
        right: 10px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 8px;
        pointer-events: auto;
        z-index: 10;
        font-family: system-ui, -apple-system, sans-serif;
      }
      .threejs-presets {
        display: flex;
        gap: 6px;
      }
      .threejs-viewer-toolbar .btn-chip {
        background: rgba(8, 13, 16, 0.75);
        color: #94a3b8;
        border: 1px solid rgba(82, 214, 164, 0.3);
        border-radius: 4px;
        padding: 4px 10px;
        font-size: 11px;
        font-weight: 600;
        cursor: pointer;
        backdrop-filter: blur(4px);
        transition: all 0.2s ease;
      }
      .threejs-viewer-toolbar .btn-chip:hover {
        border-color: #52d6a4;
        color: #f8fafc;
      }
      .threejs-viewer-toolbar .btn-chip.active {
        background: #52d6a4;
        color: #080d10;
        border-color: #52d6a4;
      }
      .threejs-actions {
        display: flex;
        gap: 6px;
      }
      .threejs-viewer-toolbar .btn-icon {
        background: rgba(8, 13, 16, 0.75);
        border: 1px solid rgba(255, 255, 255, 0.15);
        border-radius: 4px;
        width: 28px;
        height: 28px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        font-size: 13px;
        transition: all 0.2s;
      }
      .threejs-viewer-toolbar .btn-icon:hover {
        border-color: #ffc21a;
      }
      .threejs-viewer-toolbar .btn-icon.active {
        border-color: #ffc21a;
        background: rgba(255, 194, 26, 0.2);
      }
      .threejs-badge {
        font-size: 10px;
        font-family: monospace;
        color: #52d6a4;
        background: rgba(8, 13, 16, 0.85);
        padding: 3px 8px;
        border-radius: 3px;
        border: 1px solid #52d6a4;
        letter-spacing: 0.08em;
      }
    `;
    document.head.appendChild(style);
  }

  /**
   * Fallback 2D Canvas nếu môi trường không có WebGL
   */
  renderFallback2D() {
    const canvas = document.createElement('canvas');
    canvas.width = this.container.clientWidth || 400;
    canvas.height = this.container.clientHeight || 500;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.backgroundColor = this.options.backgroundColor;
    canvas.style.borderRadius = '8px';
    this.container.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = this.options.backgroundColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = this.options.accentColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(40, 40, canvas.width - 80, canvas.height - 80);

    ctx.fillStyle = this.options.accentColor;
    ctx.font = 'bold 16px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText('3D PROCEDURAL ASSET VIEW', canvas.width / 2, canvas.height / 2 - 20);

    ctx.fillStyle = this.options.secondaryColor;
    ctx.font = '12px monospace';
    ctx.fillText(`PRESET: ${this.options.preset.toUpperCase()} ($0 API COST)`, canvas.width / 2, canvas.height / 2 + 15);
  }

  /**
   * Cập nhật kích thước khi khung chứa thay đổi
   */
  resize() {
    if (!this.container || !this.renderer || !this.camera) return;
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    if (width === 0 || height === 0) return;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  /**
   * Giải phóng tài nguyên Three.js
   */
  disposeObject(obj) {
    if (!obj) return;
    obj.traverse((child) => {
      if (child.isMesh) {
        if (child.geometry) child.geometry.dispose();
        if (child.material) {
          if (Array.isArray(child.material)) {
            child.material.forEach((m) => m.dispose());
          } else {
            child.material.dispose();
          }
        }
      }
    });
  }

  /**
   * Hủy Viewer hoàn toàn và gỡ bỏ event listeners
   */
  destroy() {
    this.disposed = true;
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
    if (this.currentModelGroup) {
      this.disposeObject(this.currentModelGroup);
    }
    if (this.renderer && this.renderer.domElement && this.renderer.domElement.parentNode) {
      this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
      this.renderer.dispose();
    }
    const toolbar = this.container.querySelector('.threejs-viewer-toolbar');
    if (toolbar) toolbar.remove();
  }
}

/**
 * Hàm khởi tạo tiện ích để gọi nhanh trong template hoặc HTML
 */
export function createThreeJsViewer(container, options) {
  return new ThreeJsViewer(container, options);
}

if (typeof window !== 'undefined') {
  window.ThreeJsViewer = ThreeJsViewer;
  window.createThreeJsViewer = createThreeJsViewer;
}
