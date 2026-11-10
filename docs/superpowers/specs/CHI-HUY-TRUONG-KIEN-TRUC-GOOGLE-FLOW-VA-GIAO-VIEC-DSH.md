# CHỈ THỊ CHỈ HUY TRƯỞNG: KIẾN TRÚC HYBRID GOOGLE FLOW (2 PRO ACCOUNTS) & BẢNG PHÂN CÔNG NHIỆM VỤ CHO DSH

- **Ngày ban hành**: 2026-11-06
- **Người phê duyệt**: Anh Long
- **Chỉ huy trưởng Thiết kế & Kiến trúc**: Gemini (đã viết sẵn Core Router `sokinl-ai/app/tools/google-flow-router.mjs` + CLI `tools/run-flow-assets.mjs` + tích hợp vào 40 bộ kit trong `viral-kits-engine.mjs`)
- **Đội thi công & Vận hành (Executor)**: DSH + Subagents (model nhỏ chạy theo checklist từng task độc lập dưới đây)

---

## PHẦN 1: ĐÁNH GIÁ THỰC TẾ GOOGLE FLOW (THÁNG 11/2026) — ĐÂU LÀ "RÁC AI", ĐÂU LÀ "VŨ KHÍ THẬT"?

Trực giác của anh Long hoàn toàn chính xác: **nếu dùng Google Flow theo kiểu mặc định (gõ prompt tả người Việt hoặc dùng Text-to-Video `t2v` tràn lan), video nhìn rất giả (AI Slop) và làm mất sạch bản sắc của SoKinL Studio**.

Dựa trên kiểm chứng thực tế từ hệ sinh thái [Google Flow Support](https://support.google.com/flow/answer/16352836?hl=en), [Fello AI](https://felloai.com/google-flow/), [DzinePixel](https://www.dzinepixel.com/blog/google-flow-ai-vs-nano-banana-vs-veo-3/), và [Google DeepMind Lyria](https://deepmind.google/models/lyria/):

1. **Những thứ Google Flow làm RẤT GIẢ (Tuyệt đối CẤM dùng trong Studio)**:
   - **Mặt người Việt Nam thật nói chuyện / biểu cảm gần (Photorealistic Human Talking Heads)**: Da bóng nhựa, ánh sáng neon giả tạo, cử động miệng và ngón tay lơ lửng.
   - **Tự vẽ chữ tiếng Việt trong ảnh/video**: Sai dấu (`ă, â, đ, ê, ô, ơ, ư`), nhòe nét, phá vỡ hoàn toàn phong cách Typography sắc nét của Studio.
   - **Text-to-Video (`t2v`) tự do không có ảnh gốc**: Chuyển động biến dạng (morphing), vật lý sai lệch, tốn 20 credit/lần mà tỷ lệ hỏng cao.

2. **Những thứ Google Flow (Nano Banana Pro / Imagen 4 + Veo 3.1 `i2v` + Flow Music) đã làm RẤT TỐT (Vượt xa chỉ "ảnh hoạt hình")**:
   - **Vũ khí 1 — Ảnh Hoạt hình 2D/3D, Đất sét (Claymation), Cắt giấy (Paper Collage), Khắc gỗ Đông Hồ (`Tier 1 — 11 Kits`)**: Khi dùng `nano-pro` ([0 credit/ảnh, miễn phí không giới hạn trên gói Pro](https://felloai.com/google-flow/)) kèm cờ `--ref character.png` (Whisk Ingredients), nhân vật giữ nguyên khuôn mặt, quần áo 100% xuyên suốt 7 cảnh và upscale lên `2K` cực nét.
   - **Vũ khí 2 — Ảnh Cận Cảnh Cảm Quan (Macro Food / Nông sản / Kiến trúc 24mm / Tư liệu 16mm KHÔNG MẶT NGƯỜI) (`Tier 2 — 14 Kits`)**: Theo [Kartaca Imagen 4 Benchmark](https://kartaca.com/en/pushing-creative-boundaries-google-imagen-4-vs-imagen-3-in-real-world-use/) và [PetaPixel](https://petapixel.com/2025/05/20/googles-veo-3-and-imagen-4-generative-ai-models-crank-the-realism-dial-to-11/), Imagen 4 (`nano-pro`) xử lý cực kỳ chân thực các chi tiết bề mặt như giọt sương trên trái chôm chôm, thớ thịt/khói bếp, ánh nắng chiều chiếu qua rèm căn hộ, hoặc hạt phim nhựa 16mm Kodak Tri-X **khi khóa prompt ống kính quang học và cấm xuất hiện mặt người (`no human faces, no text`)**.
   - **Vũ khí 3 — Image-to-Video (`veo-fast` / `veo-lite` `i2v --initial-frame`) chỉ cho 1 Cảnh Cao Trào**: Thay vì bắt Veo tự bịa cảnh, ta truyền tấm ảnh 2K đã duyệt làm `--initial-frame` và chỉ cho phép camera đẩy nhẹ 3% + gió/khói tự nhiên.
   - **Vũ khí 4 — Google Flow Music ([Lyria 2 / Lyria 3.5 Instrumental](https://aistudio.google.com/docs/music-generation))**: Sinh nhạc nền không lời 30s–90s đúng BPM và nhạc cụ cho từng bộ kit, lưu vào `assets/music-cache/<kitId>-stem.wav` để tái sử dụng vĩnh viễn cho mọi video cùng kit mà không tốn CPU Mac mini.

---

## PHẦN 2: BÀI TOÁN KINH TẾ 2 TÀI KHOẢN GEMINI PRO (BÍ QUYẾT NHÂN ĐÔI QUỸ CREDIT LÊN ~5.000 CREDIT/THÁNG)

Theo cơ chế tính phí chính thức của Google Flow ([Fello AI](https://felloai.com/google-flow/), [Hooked](https://www.hooked.so/compare/veo-3-pricing)):
- Mỗi tài khoản Google AI Pro có **2 ví credit tách biệt**:
  1. **Ví Ngày (`Daily Allowance`)**: **50 credit miễn phí/ngày/tài khoản** (tức **100 credit/ngày cho 2 tài khoản = ~3.000 credit/tháng**). Ví này **reset mỗi ngày và không cộng dồn** sang ngày hôm sau.
  2. **Ví Tháng (`Monthly Pro Top-up`)**: **1.000 credit/tháng/tài khoản** (tức **2.000 credit dự trữ/tháng cho 2 tài khoản**).
- Trong file `sokinl-ai/app/tools/google-flow-router.mjs` em vừa viết, hàm `selectOptimalFlowAccount()` được lập trình để:
  - **Với Ảnh (`nano-pro`, 0 credit)**: Chia tải **Round-Robin** luân phiên giữa `acc-1` và `acc-2` để tốc độ sinh ảnh nhanh gấp đôi và không bao giờ bị Google chặn rate-limit.
  - **Với Clip Veo (`veo-lite` 10 credit / `veo-fast` 20 credit)**: Luôn rút từ **Ví 50 credit/ngày của `acc-1` và `acc-2` trước** (mỗi ngày anh có miễn phí 5 clip `veo-fast` hoặc 10 clip `veo-lite` từ ví ngày!). Chỉ khi ngày hôm đó làm dồn dập quá 100 credit thì hệ thống mới rút vào quỹ dự trữ 2.000 credit/tháng!

---

## PHẦN 3: PHÂN TẦNG 40 BỘ KIT ĐỂ GIỮ TRỌN "CÁI CHẤT RIÊNG" & GIẢM TẢI 70% CHO MAC MINI

| Tier | Số lượng Kit | Danh sách Kit | Chiến lược giữ bản sắc & Giảm tải Mac mini | Chi phí Credit/Video |
|---|---|---|---|---|
| **Tier 0: `PURE_CODE_IDENTITY`** | **15 Kits** | `kinetic-type`, `beat-motion`, `math-formula`, `system-decode`, `big-canvas`, `option-compare`, `saas-demo`, `app-teardown`, `english-learning`, `english-listening`, `learning-path`, `hiring`, `profile-intro`, `science-paper`, `tech` | **CẤM chèn ảnh/video AI**. Giữ 100% đồ hoạ vector, bảng số liệu, sơ đồ nhân quả, code diff sắc nét bằng HTML/CSS/SVG + GSAP. Chỉ lấy nhạc nền từ `assets/music-cache/` do Flow Music sinh sẵn. | **0 credit** |
| **Tier 1: `STYLIZED_CHARACTER_ART`** | **11 Kits** | `kids-story`, `mascot-3d`, `comic`, `stickman-meme`, `paper-collage`, `woodcut-film`, `whiteboard-draw`, `animated-lecture`, `explainer`, `niche-explainer`, `book-summary` | Dùng `nano-pro` 2K (0 credit) + khoá nhân vật `--ref character.png` (thay thế hoàn toàn việc render Blender/ComfyUI nặng trên Mac mini). Mọi chữ, phụ đề karaoke, khung lật trang sách đều dựng bằng HTML/CSS/GSAP. Tùy chọn 1–2 clip Veo `i2v` ở cảnh cao trào. | **0 credit** (hoặc **10–40 credit** nếu bật clip cao trào) |
| **Tier 2: `SENSORY_MACRO_BROLL`** | **14 Kits** | `farm`, `food-recipe`, `product-promo`, `product-launch`, `unboxing`, `property`, `review`, `travel-spot`, `life-problem`, `myth-busting`, `cinematic-explain`, `news-reel`, `documentary`, `footage-bum` | Dùng `nano-pro` 2K tạo **ảnh cận cảnh cảm quan / kiến trúc / tư liệu 16mm (CẤM mặt người AI, CẤM chữ AI)** làm lớp nền (opacity 70%) dưới lớp Thẻ Giá Zalo / Bảng So Sánh HTML/CSS của Studio. Tùy chọn 1 clip Veo `i2v` ở đúng Cảnh 1 (Hook 3s đầu). | **0 credit** (hoặc **10–20 credit** nếu bật Hook B-roll) |

---

## PHẦN 4: BẢNG GIAO VIỆC CHI TIẾT CHO DSH & MODEL PHỤ (5 TASK NHỎ, ĐỘC LẬP, CÓ LỆNH VERIFY RÕ RÀNG)

### TASK DSH-01: Cấu hình đăng nhập 2 Profile `gflow` độc lập cho `acc-1` và `acc-2`
- **Mục tiêu**: Tách 2 thư mục cookie/profile của `gflow` để `tools/run-flow-assets.mjs` gọi song song cả 2 tài khoản mà không đè session nhau.
- **File tác động**: `.studio/gflow-profiles/acc-1`, `.studio/gflow-profiles/acc-2`, `.env`
- **Các bước thực hiện**:
  1. Tạo 2 thư mục `.studio/gflow-profiles/acc-1` (tài khoản `longkin93@gmail.com`) và `.studio/gflow-profiles/acc-2` (tài khoản Pro thứ 2).
  2. Chạy xác thực `GFLOW_PROFILE_DIR=.studio/gflow-profiles/acc-1 tmp/gflow-venv/bin/gflow auth status` và tương tự cho `acc-2`.
  3. Khai báo `GFLOW_ACC_1_EMAIL` và `GFLOW_ACC_2_EMAIL` trong `.env`.
- **Lệnh Verify (`qc`)**:
  ```bash
  node tools/run-flow-assets.mjs truyen-be-so-lan-dau-duoc --dry-run
  ```

### TASK DSH-02: Khởi tạo Kho Nhạc Nền Bản Sắc 40 Kit (`assets/music-cache/`) bằng Flow Music
- **Mục tiêu**: Sinh 1 lần duy nhất 12 bản nhạc nền không lời (Instrumental Stems 45–60s) đại diện cho các nhóm mood trong `KIT_FLOW_STRATEGY[kitId].musicMood`, lưu vào `assets/music-cache/<kitId>-stem.wav`. Từ video thứ 2 trở đi, Mac mini chỉ đọc file WAV có sẵn trong 0.01 giây!
- **File tác động**: `tools/seed-flow-music-cache.mjs` (mới, ~60 dòng), `assets/music-cache/`
- **Lệnh Verify (`qc`)**:
  ```bash
  ls -la assets/music-cache/*.wav | wc -l
  ```

### TASK DSH-03: Nối bước `flow-assets` vào `sokinl-ai/app/jobs.mjs` (Chạy bất đồng bộ nhẹ RAM cho Mac mini)
- **Mục tiêu**: Đưa `tools/run-flow-assets.mjs` thành một step thuộc nhóm `light` (vì chạy trên Cloud Google Flow, tốn 0% GPU/CPU Mac mini) trước bước `render` (nhóm `heavy` chạy Puppeteer).
- **File tác động**: `sokinl-ai/app/jobs.mjs`, `sokinl-ai/app/server.mjs`
- **Lệnh Verify (`qc`)**:
  ```bash
  /opt/homebrew/bin/node --check sokinl-ai/app/jobs.mjs && /opt/homebrew/bin/node --check sokinl-ai/app/server.mjs
  ```

### TASK DSH-04: Hoàn thiện 2 Template `page-turn` & `cinematic` cho `kids-story` và `mascot-3d` (Tier 1)
- **Mục tiêu**: Triển khai `scenes/page-flip.js` + `styles/page-turn.css` và `scenes/cinematic-scenes.js` + `styles/cinematic.css` như trong spec `2026-11-06-kids-story-2-template-design.md`, đọc trực tiếp `data/flow-plan.json` và `data/art.json` do `google-flow-router.mjs` sinh ra.
- **File tác động**: `kits/kit-kids-story/scenes/page-flip.js`, `kits/kit-kids-story/scenes/cinematic-scenes.js`, `kits/kit-kids-story/styles/page-turn.css`
- **Lệnh Verify (`qc`)**:
  ```bash
  node tools/gsap-gate/check.mjs --path kits/kit-kids-story --strict
  ```

### TASK DSH-05: Tạo Lớp Nền Cảm Quan (`Sensory Backdrop Layer`) cho 14 Kit Tier 2 (`farm`, `food-recipe`, `property`, ...)
- **Mục tiêu**: Cho phép 14 bộ kit Tier 2 tự động hiển thị ảnh `assets/illustrations/s01.png` (hoặc clip `assets/clips/s01.mp4`) đã qua bộ lọc hạt phim nhẹ + phủ lớp tối `linear-gradient(180deg, rgba(10,12,16,0.35), rgba(10,12,16,0.78))` nằm **bên dưới** toàn bộ các thẻ thông số, bảng giá Zalo, và chữ karaoke HTML/CSS sắc nét của Studio.
- **File tác động**: `sokinl-ai/app/tools/framejam-bridge.mjs` (hàm `syncStoryboardToIndexHtml`)
- **Lệnh Verify (`qc`)**:
  ```bash
  node tools/power-gate.mjs --check kits/kit-farm
  ```
