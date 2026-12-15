# TOOL AUDIT & POWER ENFORCEMENT: Phán quyết của Gemini & Cơ chế Cưỡng chế Sức mạnh

Ngày đo gốc: 2026-11-05 · Người đo: DSH · Phán quyết & Nâng cấp kiến trúc: **Gemini** · Người duyệt: **anh Long**

---

## 0. Chẩn đoán cốt lõi: Vì sao DSH đòi gỡ nhầm bộ vũ khí mạnh nhất?

Trong bản đo ban đầu, DSH thấy **43/62 skill chưa từng được gọi** và **21 tool chưa chạy**, rồi vội vàng đề xuất **"Gỡ 17/19 skill web/motion (GSAP, Three.js, Emil)"** với lý do: *"Video render bằng ffmpeg/Puppeteer, không chạy DOM animation"*.

**Phán quyết của Gemini: Kết luận đó của DSH là SAI VỀ BẢN CHẤT KỸ THUẬT.**

1. **Engine video của SoKinL AI / HyperFrames CHÍNH LÀ HTML/DOM + GSAP 3.14 + Three.js/WebGL:**
   - Mọi dự án video của Studio (như `co-thon-nu-viet-nam-ban/index.html`, `sokinl-ai/docs/GSAP-CONTRACT.md`, `scenes/motion-tiers.js`) đều dựng cảnh bằng DOM/SVG/Canvas, điều khiển chuyển động qua `gsap.timeline({ paused: true })`, `SplitText`, `DrawSVGPlugin`, `Flip` và chụp từng frame tất định qua Puppeteer (`window.__timelines.main` / `window.renderAt(t)`) trước khi ghép bằng `ffmpeg`.
   - Việc DSH không nạp `motion-design`, `gsap-*`, `threejs-webgl`, `impeccable`, `emil-*`, `quy-luat-content-viet` không phải vì "pipeline không có chỗ dùng", mà vì **DSH làm chay, mức độ cố gắng thấp và thiếu cổng cưỡng chế tự động (Pre-flight Router + Power Gate)**.
2. **Giải pháp đúng không phải là "Gỡ bỏ vũ khí", mà là "Khoá đường lười — Tự động nạp vũ khí vào Pipeline":**
   - Giữ trọn bộ vũ khí chuyển động, 3D, thẩm mỹ và kịch bản Việt ở tầng **HOT** (`tools/skill-tiers.py`).
   - Tự động bơm **POWER BUNDLE** vào mọi lệnh giao việc qua `.agents/bin/gem-task` và `tools/dsh-superpowers/index.js` bằng `bash tools/skill-router.sh --for-task <task.md|dir>`.
   - Chặn đầu ra bằng cổng mới **`node tools/power-gate.mjs --check <project_dir>`** kết hợp `gsap-gate`, `impeccable-agent.sh` và `qc-kit.mjs` (`motionEnergy`).

---

## 1. Bảng Phán Quyết Từng Nhóm Vũ Khí (Giữ / Cưỡng Chế / Phân Tầng Library / Archive)

### 1A. Nhóm Motion, GSAP, 3D & Emil (19 skill cài 01/11)

| Skill | Đề xuất cũ của DSH | Phán quyết của Gemini | Cơ chế gắn cứng vào Pipeline |
|---|---|---|---|
| `motion-design` | Giữ | **BẮT BUỘC NẠP (HOT)** | `skill-router.sh --for-task` tự động bơm vào mọi task video để chốt choreography, nhịp 1.2s, Disney 12 principles & easing trước khi code scene. |
| `gsap-core` | Gỡ | **GIỮ & BẮT BUỘC (HOT)** | Nền tảng `fromTo`, `autoAlpha`, `stagger`, `immediateRender: false` theo `GSAP-CONTRACT.md`. Kiểm bằng `tools/gsap-gate/check.mjs`. |
| `gsap-timeline` | Gỡ | **GIỮ & BẮT BUỘC (HOT)** | Quản lý master timeline `paused: true`, labels theo cảnh, position parameter (`"hook+=0.2"`). |
| `gsap-plugins` | Gỡ | **GIỮ & BẮT BUỘC (HOT)** | Vũ khí tạo khác biệt thị giác trong `MotionTiers V5`: `SplitText` (chữ trồi mask từng từ), `DrawSVGPlugin` (vẽ nét/khoanh tròn), `Flip` (shared element morph giữa 2 cảnh), `MotionPathPlugin` (bản đồ/camera). |
| `gsap-utils` | Gỡ | **GIỮ & BẮT BUỘC (HOT)** | Dùng `clamp`, `mapRange`, `interpolate`, `snap`, `distribute`, seeded random thay cho hàm tự viết (rule `G-UTIL-01`). |
| `gsap-performance` | Gỡ | **GIỮ & BẮT BUỘC (HOT)** | Chống rớt tốc độ render frame: chỉ animate `transform`/`opacity`, quản lý `will-change` (rule `G-COMP-01..03`). |
| `threejs-webgl` | Giữ nếu có 3D | **GIỮ & KÍCH HOẠT (HOT)** | Dùng trực tiếp cho slot #38 (`mascot-3d`), cảnh packshot 3D, shader nền và biểu đồ không gian. |
| `design-dna` | (Bỏ sót trong bảng) | **GIỮ & KÍCH HOẠT (HOT)** | Trích xuất hệ màu (`measure-colors.mjs`), style & hiệu ứng từ ảnh mẫu sang JSON 3 tầng trước khi dựng kit/scene mới. |
| `animate` | Gỡ | **GIỮ (HOT)** | Định hình ý đồ chuyển động cho các thẻ UI/widget trong video (`explainer`, `saas-demo`, `tech-brief`). |
| `find-animation-opportunities` | Gỡ | **GIỮ & BẮT BUỘC (HOT)** | Rà soát các cảnh tĩnh > 1.2s để chèn secondary motion (`sheen`, `microPunch`, `ringSweep`, `rhythm`) nhằm vượt cổng `motionEnergy` của `qc-kit.mjs`. |
| `improve-animations` | Gỡ | **GIỮ (HOT)** | Nâng cấp chuyển động phẳng (trượt ngang/fade đơn điệu) lên chuyển động 3 cấp (`enterHero`, `enterCard` 3D clip-path, `enterText` mask). |
| `review-animations` | Đã dùng 1 lần | **GIỮ & BẮT BUỘC (HOT)** | Soi nhịp và đường cong easing trước khi chạy render dài. |
| `animation-performance` | Gỡ | **GIỮ (HOT)** | Phối hợp cùng `gsap-performance` giữ tốc độ render Puppeteer ổn định. |
| `animation-vocabulary` | Gỡ | **GIỮ (HOT)** | Chuẩn hoá thuật ngữ chuyển động khi DSH viết `spec.md` / `storyboard.json` giao cho worker. |
| `remove-animations` | Gỡ | **GIỮ (HOT)** | Dùng khi cảnh bị rối mắt hoặc vi phạm vùng Safe Box cần tiết chế chuyển động thừa. |
| `emil-design-eng` | Gỡ | **GIỮ & BẮT BUỘC (HOT)** | Tiêu chuẩn thẩm mỹ tổng thể cho cả mặt tiền Studio (`sokinl-ai/web`) lẫn bố cục thẻ trong video. |
| `break-ui` | Gỡ | **GIỮ & BẮT BUỘC (HOT)** | Kiểm thử chuỗi tiếng Việt dài, số liệu cực trị, chống tràn khung Safe Box (y: 220..1500) trước khi render. |
| `apple-design`, `mobile-native`, `prototype`, `pick-ui-library` | Đã dùng 1 lần | **GIỮ (HOT)** | Dùng cho giao diện Studio, chọn phương án bố cục (`prototype`) và quay demo app (`saas-demo`). |
| `gsap-scrolltrigger`, `gsap-react`, `gsap-frameworks`, `ask-sonner` | Gỡ | **CHUYỂN TẦNG LIBRARY** | Không xoá file; cất ở tầng `LIBRARY` (`tools/skill-tiers.py`) để không tốn token mỗi turn, gọi lại bằng `--restore` khi làm web React/landing page cuộn. |

### 1B. Nhóm Content & Kịch bản Việt (7 skill)

| Skill | Đề xuất cũ của DSH | Phán quyết của Gemini | Cơ chế gắn cứng vào Pipeline |
|---|---|---|---|
| `quy-luat-content-viet` | Giữ, gắn vào bước hook | **BẮT BUỘC NẠP (HOT)** | Đã gắn cứng vào `skill-router.sh --for-task` cho mọi task có `script.json` / `spec.md` / `brief.md`. Bắt buộc áp cho 3 giây đầu (Hook), độ dài cụm chữ ≤ 5 từ. |
| `ds-viet-writing` | Giữ | **BẮT BUỘC NẠP (HOT)** | Phối hợp cùng `quy-luat-content-viet` để viết lời thoại có nhịp, có hình ảnh, diệt văn phong dịch máy/AI. |
| `article-writing`, `brand-voice`, `content-engine`, `crosspost` | Gỡ | **CHUYỂN TẦNG LIBRARY** | Không xoá; chuyển sang tầng `LIBRARY` để tra qua `skill-router.sh` khi cần viết bài đa nền tảng hoặc trích xuất giọng thương hiệu mới. |
| `fal-ai-media` | Gỡ hoặc nạp key | **CHUYỂN TẦNG LIBRARY** | Giữ ở `LIBRARY`; khi cần sinh B-roll/asset AI bổ trợ và có `FAL_KEY` trong `.env` thì kích hoạt. |

### 1C. Nhóm Video & Quy trình Superpowers (14 skill)

| Skill | Đề xuất cũ của DSH | Phán quyết của Gemini | Cơ chế gắn cứng vào Pipeline |
|---|---|---|---|
| `ds-tao-video`, `sokinl-video`, `ds-flow-video` | Giữ | **GIỮ (HOT)** | Trục điều phối chính cho 40 slot video và luồng Google Flow. |
| `brainstorming`, `writing-plans`, `executing-plans`, `subagent-driven-development`, `test-driven-development`, `systematic-debugging`, `verification-before-completion`, `diagnosing-superpowers`, `writing-skills`, `using-superpowers`, `skill-stocktake` | Giữ 3, gỡ 6 | **GIỮ TRỌN BỘ CỐT LÕI (HOT)** | Bộ não kỷ luật giúp DSH và Worker lập kế hoạch chuẩn, chia việc subagent, debug có hệ thống và không báo cáo láo khi chưa chạy QC. |
| `requesting-code-review`, `receiving-code-review`, `using-git-worktrees`, `finishing-a-development-branch`, `dispatching-parallel-agents`, `find-skills`, `remotion-video-creation`, `video-editing`, `ui-demo`, `sokinl-custom-formats` | Gỡ | **CHUYỂN TẦNG LIBRARY** | Giữ trong `LIBRARY` (0 token catalog/turn), không xoá để tra cứu khi cần. |
| `impeccable` | Giữ, buộc nạp khi sửa UI | **BẮT BUỘC NẠP (HOT)** | Đã gắn vào cả `skill-router.sh --for-task` (nạp `SKILL.md` để lấy tư duy bố cục/typography) lẫn cổng kiểm `bash tools/impeccable-agent.sh check <scope>` (quét 251 rules). |
| `learned` (thư mục rỗng) | Xoá | **ARCHIVE** | Đưa vào danh sách `ARCHIVE` của `skill-tiers.py`. |

---

## 2. Nâng cấp Hệ thống Tool trong `tools/`: Mở rộng Tool Registry lên 26 Công cụ & Dọn Rác Một Lần

Thay vì để hàng chục công cụ mạnh nằm rời rạc khiến DSH quên gọi, Gemini đã thực hiện 3 nâng cấp cấu trúc:

1. **Mở rộng `tools/tool-registry/registry.json` (từ 8 → 26 tools) và `intents.json` (15 nhóm ý định):**
   - Bổ sung đầy đủ các công cụ chủ lực vào hệ thống định tuyến tự động (`node tools/tool-registry/registry.mjs plan "<câu tiếng Việt>"`):
     - **Điều phối & Cổng chất lượng:** `skill-router`, `power-gate`, `gsap-gate`, `impeccable-check`, `theme-gate`, `qc-kit`, `evolve-video`, `vision-ask`.
     - **Âm thanh & Phụ đề:** `voice-gen`, `voice-qc`, `srt-from-align`, `srt-qc`, `music-pick`, `audio-extract`, `beatcut`, `loudnorm`.
     - **Dựng hình, 3D & Nguyên liệu:** `blender-turntable`, `generate-schematic`, `agentvid-icons`, `product-url-to-shorts`, `auto-edit`, `hypit-render`, `map-video`, `concat`, `poster`, `probe`.
2. **Xây dựng mới `tools/power-gate.mjs` (Cổng Cưỡng Chế Sức Mạnh):**
   - Kiểm tra trực tiếp mã nguồn dự án xem có thực sự kích hoạt **GSAP Core/Timeline**, **GSAP 3.14 Plugins (`SplitText`, `DrawSVGPlugin`, `Flip`)**, **`MotionTiers V5`**, **`Three.js/WebGL`**, vượt qua **`gsap-gate` (0 error)** và đạt **`motionEnergy: true`** trong `qc.json` hay không.
3. **Dọn 15 script kiểm thử mốc ngày cũ (23/10–30/10) vào `_archive/oneoff-scripts-2026-10/`:**
   - Đã chuyển gọn 15 file (`e2e-file-picker-1030.mjs`, `e2e-guide-1029.mjs`, `e2e-kit9-carousel-1030.mjs`, `qc-apple-1030.mjs`, `qc-guide-data.mjs`, `qc-ux-home-1029.sh`, `safari-apple-1030.html`, `shot-apple-1030.mjs`, `shot-home-1029.sh`, `shot-kit9-1030.mjs`, `shot-wizard-1030.mjs`, `verify-gd0-1027.sh`, `verify-release-2026-10-23.py`, `icloud-keepalive.sh`, `icloud-keepalive.plist`) vào `_archive/oneoff-scripts-2026-10/` để thư mục `tools/` sạch sẽ, chỉ giữ công cụ tái sử dụng.

---

## 3. Xác minh `co-thon-nu-viet-nam-ban` và Đối chiếu 8 Kit thiếu G3

### 3.1 Xác minh ca `co-thon-nu-viet-nam-ban`
- **Sự thật:** `co-thon-nu-viet-nam-ban` KHÔNG phải nhánh fork tự phát phá vỡ cấu trúc kit. Nó chính là dự án thực tế dựng từ kit `farm` (`agentvid-motion-farm-market-9x16`, style `kraft`), nơi Gemini V5 đã nâng cấp `scenes/motion-tiers.js` (bổ sung `SplitText`, `DrawSVGPlugin`, `Flip.from` seek-safe cho `sharedElement`, `envEmphasis`, và 6 hiệu ứng chuyển cảnh) rồi đồng bộ ngược về `_shared/motion-tiers.js` cho toàn Studio.
- **Khắc phục điểm mù:** Dự án trước đó thiếu file định danh `sokinl-kit.json` nên script kiểm tra tưởng là dự án ngoài luồng. Gemini đã tạo `co-thon-nu-viet-nam-ban/sokinl-kit.json` gắn rõ `kit: "farm"`, `style: "kraft"`, `motionTiers: "v5"` và kiểm tra bằng `node tools/power-gate.mjs --check co-thon-nu-viet-nam-ban` → **PASS (4/4 tín hiệu vũ khí chuyển động, 0 lỗi GSAP Gate)**.

### 3.2 Phán quyết cho 8 Slot Kit còn thiếu G3 (`theme-gate.mjs --strict`)

Hiện tại **32/40 kit đã đạt G3 ready** (và **40/40 kit đã qua G0 + G1 + G2**). Với 8 slot còn thiếu bằng chứng MP4 G3, đối chiếu cùng lộ trình `.agents/state/GOAL-15-11.md` và các dự án thật trong workspace:

| Slot | Kit ID | Dự án / Nguồn thực tế trong Workspace | Quyết định thực thi (Dựng tiếp theo chuẩn Power Stack, KHÔNG bỏ slot) |
|---|---|---|---|
| **#29** | `science-paper` | Đã có `kits/kit-science-paper/` (đã có `index.html`, `PLAYBOOK.md`, `renders/qc.json` verdict `pass` lúc 08:56 sáng 05/11) + `kits/human-evolution-10min/` | **Ưu tiên #1 (Đang hoàn tất):** Đóng gói bản render chuẩn từ `kits/kit-science-paper` sang `out/science-paper/master-9x16.mp4` kèm `qc.json` ngay khi tiến trình render hiện tại kết thúc, đăng ký vào `sokinl-ai/app/kits.mjs`. |
| **#18** | `news-reel` | Đã có `kits/kit-news-reel/PLAYBOOK.md` + research G1/G2 | **Dựng Đợt 1:** Dùng engine ảnh dọc + chữ `SplitText` + `DrawSVG` gạch chân trích dẫn báo chí + `MotionTiers.magnifier` soi vào tiêu đề nguồn tin. |
| **#27** | `cinematic-explain` | Đã có research G1 + luật tách rõ với `explainer` (điện ảnh tối, đại cảnh, hiệu ứng ánh sáng/chiều sâu thay vì giấy bút notebook) | **Giữ slot & Dựng Đợt 2:** Không trùng `explainer`; bắt buộc dùng `MotionTiers` (`zoomThrough`, `sheen`, `ringSweep`) + phân tầng ánh sáng chiều sâu. |
| **#28** | `animated-lecture` | Đã có `kits/kit-animated-lecture/PLAYBOOK.md` (bài giảng 3–4 phút chia chương mục, khác hoàn toàn `english-learning` 60s sửa lỗi từ vựng) | **Giữ slot & Dựng Đợt 3:** Dùng `DrawSVGPlugin` + `generate-schematic.mjs` + `MotionTiers` để vẽ sơ đồ bài giảng theo giọng đọc. |
| **#31** | `woodcut-film` | Đã có research G1/G2 (phong cách khắc gỗ biên tập sepia 2.5–3 phút, khác hoàn toàn `comic-hype` halftone sôi động) | **Giữ slot & Dựng Đợt 4:** Áp `design-dna` lấy bảng màu sepia/mực khắc + `gsap-plugins` (`DrawSVG`, `Flip`). |
| **#32** | `paper-collage` | Đã có research G1/G2 (cắt dán giấy kiểu Vox, lớp lang parallax) | **Giữ slot & Dựng Đợt 4:** Dùng `enterCard` 3D rotation + shadow tách lớp + `whipPan` / `flipMorph` trong `MotionTiers`. |
| **#33** | `documentary` | Đã có research G1/G2 + kinh nghiệm từ `kits/human-evolution-10min` (phim tư liệu dài 8–10 phút theo dòng thời gian lịch sử) | **Giữ slot & Dựng Đợt 4:** Kết hợp bản đồ (`map-video`), timeline năm tháng (`counterRoll`) và ảnh tư liệu có nguồn. |
| **#38** | `mascot-3d` | Đã có research G1/G2 + công cụ `threejs-webgl` skill & `tools/blender-turntable.sh` | **Giữ slot & Dựng Đợt 5:** Đây chính là nơi phát huy 100% công lực của skill `threejs-webgl` (GLB/Three.js seek-safe theo `window.renderAt(t)`) và `blender-turntable.sh`. |

---

## 4. Trả lời dứt điểm 3 Câu hỏi mở & Checklist mục 7

1. **Câu hỏi 1: Có nên giữ `threejs-webgl` và `motion-design` (cùng bộ GSAP/Emil) dù DSH chưa gọi?**
   - **Trả lời:** **BẮT BUỘC GIỮ VÀ CƯỠNG CHẾ NẠP.** Không những giữ `motion-design` và `threejs-webgl`, mà toàn bộ 5 skill GSAP (`gsap-core`, `gsap-timeline`, `gsap-plugins`, `gsap-utils`, `gsap-performance`), `design-dna`, `impeccable` và bộ skill animation của Emil (`animate`, `find-animation-opportunities`, `improve-animations`, `review-animations`, `emil-design-eng`, `break-ui`) đã được khoá cứng vào tầng `HOT` và tự động bơm vào prompt worker qua `gem-task` + `skill-router.sh --for-task`.
2. **Câu hỏi 2: `ds-flow-video` và `fal-ai-media` cần account/API key; có nạp không hay gỡ?**
   - **Trả lời:** **KHÔNG GỠ.** `ds-flow-video` giữ ở tầng `HOT` (đã có thư mục `flow-projects/` và `sokinl-ai-flow/` trong workspace); `fal-ai-media` đặt ở tầng `LIBRARY` (không tốn token hàng ngày, khi anh nạp `FAL_KEY` để sinh B-roll là gọi được ngay qua `skill-router.sh`).
3. **Câu hỏi 3: `impeccable` skill có nên bắt buộc nạp trong mọi task sửa `*.html/*.css` không, hay chỉ cần cầu `impeccable-agent.sh`?**
   - **Trả lời:** **BẮT BUỘC CẢ HAI — NẠP TRƯỚC KHI VIẾT & CHẤM SAU KHI VIẾT.** Nếu chỉ chạy `impeccable-agent.sh check` ở cuối, worker sẽ viết code xấu rồi mới loay hoay sửa lỗi. Khi `skill-router.sh --for-task` buộc nạp `impeccable/SKILL.md` + `emil-design-eng` ngay từ đầu, worker thiết kế đúng chuẩn typography/contrast/layout ngay từ nhát đầu tiên, sau đó `impeccable-agent.sh check` đóng vai trò cổng chặn cuối (251 rules).

### Trạng thái hoàn thành Checklist mục 7
- [x] **19 skill web/motion:** Đã phân tích chuẩn xác bản chất DOM/GSAP/Puppeteer của engine; giữ 15 skill chủ lực ở `HOT`, chuyển 4 skill thuần React/scroll (`gsap-react`, `gsap-frameworks`, `gsap-scrolltrigger`, `ask-sonner`) sang `LIBRARY` (không xoá).
- [x] **7 skill content:** Giữ `quy-luat-content-viet` + `ds-viet-writing` ở `HOT` và gắn cứng vào bước viết kịch bản/hook; chuyển 5 skill phụ trợ sang `LIBRARY`.
- [x] **9 skill dev (Superpowers):** Giữ trọn bộ kỷ luật cốt lõi (`brainstorming`, `writing-plans`, `executing-plans`, `subagent-driven-development`, `test-driven-development`, `systematic-debugging`, `verification-before-completion`, `diagnosing-superpowers`, `writing-skills`, `skill-stocktake`) ở `HOT`; chuyển nhóm PR/worktree sang `LIBRARY`.
- [x] **Nâng cấp `skill-router.sh` & gắn vào quy trình:** Đã thêm `--for-task` tự động bơm **Power Bundle** vào `.agents/bin/gem-task`, `.agents/WORKER.md`, `.agents/task-template.md` và `tools/dsh-superpowers/index.js`.
- [x] **Mở rộng `tool-registry` & tạo `power-gate.mjs`:** Đã nâng `tools/tool-registry/registry.json` lên 26 tools và tạo `tools/power-gate.mjs` để chấm mức độ tận dụng vũ khí thực tế của từng dự án.
- [x] **Xác minh `co-thon-nu-viet-nam-ban` & 8 kit thiếu G3:** Đã gắn `co-thon-nu-viet-nam-ban/sokinl-kit.json` (PASS Power Gate) và chốt phương án thi công 8 kit còn lại theo đúng lộ trình 15/11.
- [x] **Cơ chế kiểm kê định kỳ:** Chạy `node tools/power-gate.mjs --audit-monthly` mỗi tháng 1 lần (chỉ chuyển script một lần vào `_archive/`, tuyệt đối không gỡ nhầm vũ khí chiến lược).

---

## 5. Lệnh kiểm tra nhanh hệ thống Cưỡng Chế Sức Mạnh

```bash
# 1. Xem Power Bundle tự động kê đơn cho bất kỳ dự án hoặc task nào
bash tools/skill-router.sh --for-task co-thon-nu-viet-nam-ban

# 2. Chấm điểm vận dụng sức mạnh (GSAP 3.14 plugins, MotionTiers V5, GSAP Gate, QC Motion Energy)
node tools/power-gate.mjs --check co-thon-nu-viet-nam-ban

# 3. Kiểm tra toàn bộ 26 công cụ trong Tool Registry v2
node tools/tool-registry/registry.mjs validate
node tools/tool-registry/registry.mjs list

# 4. Chạy kiểm kê định kỳ (Power Arsenal Monthly Audit)
node tools/power-gate.mjs --audit-monthly
```
