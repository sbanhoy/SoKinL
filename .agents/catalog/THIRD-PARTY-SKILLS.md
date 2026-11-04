# Tổng Hợp Third-Party Skills Từ Các Repository R&D

Tài liệu hướng dẫn nhận diện, kiểm tra và quy trình tích hợp các AI Agent Skills (`SKILL.md`) từ các repository mã nguồn mở đã được khảo sát và clone về `writings/rd-repos/`.

> [!IMPORTANT]
> **Quy định an toàn tuyệt đối:**
> Theo quy ước tại `COORDINATION.md` và `WORKER.md`, thư mục `~/.claude/skills/**` là **tầng đóng băng** (frozen layer). Worker **KHÔNG ĐƯỢC TỰ Ý GHI HOẶC SYMLINK** vào `~/.claude/skills/**`.
> Tài liệu này đóng vai trò hướng dẫn kỹ thuật (SOP). Mọi thao tác apply chính thức vào thư mục skill người dùng phải do **anh Long hoặc DSH** phê duyệt và thực hiện thủ công bằng lệnh có kiểm soát.

---

## 1. Danh Sách Các Agent Skills Tìm Thấy Trong Repository Clone

Dưới đây là các skill chuẩn đã được kiểm tra tính hợp lệ và cấu trúc `SKILL.md`:

| STT | Tên Skill | Repository Nguồn | Đường dẫn file SKILL.md trong workspace | License | Đánh giá độ sẵn sàng |
| :---: | :--- | :--- | :--- | :--- | :--- |
| 1 | `video-shotcraft` | `Vincentwei1021/video-shotcraft` | `writings/rd-repos/video-shotcraft/SKILL.md` | Apache-2.0 | **Sẵn sàng ngay (`adopt-now`)** |
| 2 | `anatomy` | `wheresryan22/anatomy` | `writings/rd-repos/anatomy/SKILL.md` | MIT | **Sẵn sàng ngay (`adopt-now`)** |
| 3 | `lemo-opuscar` | `lemomo-ai/lemo-opuscar` | `writings/rd-repos/lemo-opuscar/plugin/skills/lemo-opuscar/SKILL.md` | MIT | **Sẵn sàng ngay (`adopt-now`)** |
| 4 | `img2threejs` | `img2threejs/img2threejs` | `writings/rd-repos/img2threejs/SKILL.md` | Apache-2.0 | Sẵn sàng thử nghiệm (`pilot`) |
| 5 | `blender-modeling` | `sixtysevenlf/dsh-blender-plugin` | `writings/rd-repos/dsh-blender-plugin/skills/blender-modeling/SKILL.md` | MIT / BSD | Sẵn sàng thử nghiệm (`pilot`) |
| 6 | `cinedance-seedance` | `yi1108/printfilm` | `writings/rd-repos/printfilm/backend/app/data/agent_skills/cinedance-seedance/SKILL.md` | MIT | Tài liệu tham khảo kịch bản |
| 7 | `quy-luat-content-viet` | `AIClubVN/quy-luat-content-viet` | `~/.agents/skills/quy-luat-content-viet/SKILL.md` (đã cài, symlink `~/.claude/skills/x-quy-luat-content-viet`) | CC BY 4.0 (ghi tên Vincent Vu) | **Đã cài 2026-10-30 (`installed`)** |
| 8 | `emilkowalski/skills` — **9 skill đã cài** (`emil-design-eng`, `animate`, `review-animations`, `animation-vocabulary`, `animation-performance`, `find-animation-opportunities`, `improve-animations`, `remove-animations`, `break-ui`) + 7 skill để LIBRARY | `emilkowalski/skills` | `writings/rd-repos/emilkowalski-skills/skills/<tên>/SKILL.md` → symlink `~/.claude/skills/x-<tên>` | MIT | **Đã cài 2026-10-30 (`installed-9/16`) — chi tiết §2.7** |

---

## 2. Chi Tiết Từng Skill & Quy Trình Áp Dụng (Hướng Dẫn Thủ Công)

### 2.1 `video-shotcraft` (Remotion Cinematic Shot Card Library)
- **Mô tả**: Bộ kỹ năng sản xuất video quảng cáo sản phẩm chuẩn điện ảnh bằng Remotion. Cung cấp 124 công thức shot card, template hoàn chỉnh Ink Press, và quy trình 6 giai đoạn từ brief, styleframe đến render master.
- **Vị trí file**: `writings/rd-repos/video-shotcraft/SKILL.md`
- **License**: Apache-2.0 (thương mại tự do, an toàn 100%).
- **Cách áp dụng an toàn**:
  ```bash
  # Tạo symlink vào tầng skill cá nhân với tiền tố x- để tránh đè kit gốc SoKinL AI
  ln -s "/Users/luongthanhvanlong/Documents/VScode/Content Creater/writings/rd-repos/video-shotcraft" ~/.claude/skills/x-video-shotcraft
  ```
- **Cảnh báo an toàn**:
  - Repo có dung lượng ~119MB, sử dụng Remotion. Không chạy `npm install` toàn cục hay chạy dev server ngầm nếu chưa cấp phát thư mục dự án riêng.
  - Khi render Remotion, luôn tuân thủ lock `agentvid-kits-2026-10/.claims/render` theo quy định hệ thống.

---

### 2.2 `anatomy` (Isometric Blueprint & Schematic SVG Figure Builder)
- **Mô tả**: Hướng dẫn AI Agent thiết kế và sinh mã sơ đồ kỹ thuật isometric bằng SVG tương tác chi tiết cao (vẽ máy móc cơ khí, động cơ tên lửa, thiết bị bán dẫn, mạch điện). Sử dụng quy chuẩn 4-tone shading, thứ tự vẽ painter's order và thẻ thông tin thông số kỹ thuật.
- **Vị trí file**: `writings/rd-repos/anatomy/SKILL.md`
- **License**: MIT (hoàn toàn tự do cho mục đích thương mại).
- **Cách áp dụng an toàn**:
  ```bash
  ln -s "/Users/luongthanhvanlong/Documents/VScode/Content Creater/writings/rd-repos/anatomy" ~/.claude/skills/x-anatomy
  ```
- **Cảnh báo an toàn**:
  - Rủi ro cực thấp vì đây là kỹ năng thuần code SVG, không gọi server ngoài, không cần cài đặt package.
  - Có thể trích xuất trực tiếp các hàm sinh SVG để nhúng vào Component Remotion của `sokinl-kit-tech-brief`.

---

### 2.3 `lemo-opuscar` (Programmatic Code-First Short Film Director)
- **Mô tả**: Bộ kỹ năng đạo diễn và tạo phim ngắn hoàn toàn bằng code (Canvas / WebGL / TTS) với 51+ phong cách khác nhau (như Satellite Briefing, Exploded Teardown, Ukiyo-e, Oil Painting) mà không phụ thuộc vào API video khuếch tán tốn kém.
- **Vị trí file**: `writings/rd-repos/lemo-opuscar/plugin/skills/lemo-opuscar/SKILL.md`
- **License**: MIT (thương mại tự do).
- **Cách áp dụng an toàn**:
  ```bash
  ln -s "/Users/luongthanhvanlong/Documents/VScode/Content Creater/writings/rd-repos/lemo-opuscar/plugin/skills/lemo-opuscar" ~/.claude/skills/x-lemo-opuscar
  ```
- **Cảnh báo an toàn**:
  - Không tự tiện chạy script `scripts/setup.sh deps` tự động nếu chưa có sự phê duyệt môi trường của anh Long.
  - Khi triển khai một style mới, chỉ cài package cục bộ vào thư mục con của dự án video đó, không ghi vào root workspace.

---

### 2.4 `img2threejs` (Procedural Three.js 3D Model by Code)
- **Mô tả**: Biến ảnh chụp tham chiếu thành vật thể 3D procedural Three.js bằng code thuần, tích hợp vòng lặp tự sửa lỗi (AI vision self-correction) nhiều giai đoạn.
- **Vị trí file**: `writings/rd-repos/img2threejs/SKILL.md`
- **License**: Apache-2.0.
- **Cách áp dụng an toàn**:
  ```bash
  ln -s "/Users/luongthanhvanlong/Documents/VScode/Content Creater/writings/rd-repos/img2threejs" ~/.claude/skills/x-img2threejs
  ```
- **Cảnh báo an toàn**:
  - Cần công cụ duyệt web (agent browser MCP hoặc Playwright) để chạy cơ chế vision self-correction.
  - Giới hạn sử dụng cho các model hình học định hình (hard-surface, stylized), tránh lạm dụng cho organic meshes phức tạp.

---

### 2.5 `blender-modeling` (Blender Headless & GUI Automation)
- **Mô tả**: Quy trình dựng hình và xuất file 3D trong Blender (v2.6) với 15 tools điều khiển tương tác (rt_see, rt_do, rt_watch, rt_worker, rt_headless).
- **Vị trí file**: `writings/rd-repos/dsh-blender-plugin/skills/blender-modeling/SKILL.md`
- **License**: MIT / BSD-3-Clause.
- **Cách áp dụng an toàn**:
  ```bash
  ln -s "/Users/luongthanhvanlong/Documents/VScode/Content Creater/writings/rd-repos/dsh-blender-plugin/skills/blender-modeling" ~/.claude/skills/x-blender-modeling
  ```
- **Cảnh báo an toàn**:
  - Yêu cầu môi trường có cài đặt sẵn Blender trên macOS (`/Applications/Blender.app`).
  - Chạy ở chế độ headless worker để tiết kiệm tài nguyên GPU và tránh xung đột cửa sổ hiển thị.

---

### 2.6 `quy-luat-content-viet` (Quy luật viết content video ngắn cho người Việt) — ĐÃ CÀI
- **Mô tả**: Dạy cách người xem Việt suy nghĩ khi lướt feed (xưng hô, vòng tò mò, chất liệu Việt, cắt phần thừa, khung hình) — không phải khuôn mẫu kịch bản. Dùng khi viết/sửa/góp ý kịch bản TikTok, Reels, Shorts, hook, caption tiếng Việt; áp dụng ngầm, không thành checklist.
- **Nguồn**: `https://github.com/AIClubVN/quy-luat-content-viet` (tác giả Vincent Vu — [@vincentvuai](https://beacons.ai/vincentvuai)); lấy cảm hứng từ `aiwithremy/content-principles`.
- **License**: CC BY 4.0 — dùng/sửa/thương mại được, **phải ghi tên Vincent Vu** (file `LICENSE` giữ nguyên trong thư mục skill).
- **Đã cài (2026-10-30, DSH thực hiện theo lệnh anh Long)**:
  ```bash
  # Tầng skill DSH đọc (~/.agents/skills) — bản thật
  ~/.agents/skills/quy-luat-content-viet/{SKILL.md,LICENSE,README.md}
  # Tầng Claude Code (frozen layer) — chỉ symlink, tiền tố x-
  ~/.claude/skills/x-quy-luat-content-viet -> ../../.agents/skills/quy-luat-content-viet
  ```
- **Kiểm chứng**: `SKILL.md` sha256 `0d5913fb35a6f2af61e70ae3632e310182adeca13f95059681ddeadba67484cd` khớp bản upstream; skill nạp live trong session DSH (catalog + `skill` tool trả đúng nội dung).
- **Cảnh báo an toàn**: skill thuần văn bản, không script, không gọi mạng — rủi ro thấp. Không sửa nội dung `SKILL.md` (giữ nguyên để cập nhật về sau); muốn bỏ thì xoá symlink `x-*` là đủ.

---

### 2.7 `emilkowalski/skills` (16 skill gu motion + UI craft) — ĐÃ CÀI 9/16
- **Nguồn**: [github.com/emilkowalski/skills](https://github.com/emilkowalski/skills) · tác giả **Emil Kowalski** (design engineer từng ở Vercel/Linear, tác giả toast lib **Sonner** + **Vaul**, viết animations.dev) · **51,5k sao** · **License MIT** · commit đã cài: `a81dbca` (2026-10-28).
- **Bản gốc trong workspace**: `writings/rd-repos/emilkowalski-skills/` (632 KB, giữ `.git` để `git pull` cập nhật — symlink trỏ thẳng vào đây nên pull là skill tự cập nhật).
- **Toàn bộ 296 KB markdown, 0 dòng code** → không script, không gọi mạng, rủi ro thấp. Đã grep: chỉ có URL thư viện (base-ui, motion, cmdk…), không lệnh cài/hạ tầng.
- **Đã cài 2026-10-30 (lệnh anh Long "cái nào hay thì cài")** — 9 skill, dạng symlink `x-*`:

  | Skill (tên nạp) | Dòng | Vì sao chọn cho workspace content/video |
  | --- | --- | --- |
  | `emil-design-eng` | 674 | Skill mẹ: triết lý polish UI, chọn easing/duration, khi nào KHÔNG animate — bộ quy tắc gốc |
  | `animate` (+`RECIPES.md`) | 207 | Dựng animation từ đầu theo đúng thứ tự quyết định (curve → duration → property) |
  | `review-animations` (+`STANDARDS.md`) | 120 | Gate review khó tính, 10 chuẩn + escalation trigger → dùng làm QC motion, không phải cảm tính |
  | `animation-vocabulary` | 181 | Từ điển ngược: mô tả cảm giác → đúng tên hiệu ứng. Rất hữu dụng khi **viết brief motion cho worker Gemini/thợ render** |
  | `animation-performance` | 222 | 16 mục giữ animation trong frame budget (chỉ transform/opacity) — áp được cho Remotion/CSS |
  | `find-animation-opportunities` | 140 | Tìm chỗ NÊN animate, và chỗ không nên (chống nhồi motion) |
  | `improve-animations` (+`AUDIT.md`,`PLAN-TEMPLATE.md`) | 109 | Audit cả codebase → plan ưu tiên, tự chứa, giao agent nào chạy cũng được |
  | `remove-animations` | 166 | Ngược lại: cắt motion thừa (fade mọi section, delay tooltip…) — chống "AI slop" |
  | `break-ui` (+`CATALOG.md`) | 175 | Test worst-case data: tên dài, email không ngắt, số khổng lồ → **dính đúng bệnh tràn chữ tiếng Việt trong caption/frame** |

- **7 skill còn lại = LIBRARY, chưa cài (lôi ra khi cần)** — lý do giữ ngoài: không khớp việc hiện tại hoặc nặng context.
  | Skill | Lý do chưa cài | Cài khi nào |
  | --- | --- | --- |
  | `animate-expo` (263 dòng + RECIPES 16 KB) | React Native/Expo — mình không làm app native | Khi có job app mobile |
  | `write-swift` (396 dòng, 41 KB) | Swift/iOS — ngoài phạm vi | Khi làm iOS app |
  | `mobile-native` (311 dòng) | Sửa web app cho cảm giác native trên điện thoại | Khi build web demo chạy mobile thật |
  | `pick-ui-library` (85 dòng) | Chọn lib frontend (motion, cmdk, sonner…) | Khi dựng web app mới |
  | `prototype` (98 dòng + PICKER) | Dựng nhiều version UI + switcher | Khi làm UI demo/thumbnail có A/B |
  | `ask-sonner` (88 dòng + API) | Chỉ về toast lib Sonner | Khi code React có toast |
  | `apple-design` (290 dòng) | **Đã có sẵn** `~/.claude/skills/apple-design/SKILL.md` — đã `diff`: IDENTICAL bản repo | Không cần cài lại |
- **Lệnh cài thêm bất kỳ skill nào trong 7 cái trên** (chạy 1 lần, không cần npx/ghi đè 101 skill hiện có):
  ```bash
  R="/Users/luongthanhvanlong/Documents/VScode/Content Creater/writings/rd-repos/emilkowalski-skills"
  ln -s "$R/skills/<tên-skill>" ~/.claude/skills/x-<tên-skill>
  ```
- **Cập nhật bản mới**: `git -C "$R" pull --ff-only` (symlink trỏ thẳng nên content mới áp ngay; ghi lại commit mới vào đây).
- **Kiểm chứng đã chạy (2026-10-30)**: 9 symlink resolve OK, `name:` trong frontmatter khớp tên, **không trùng tên** với 101 skill đang có, mỗi thư mục giữ đủ file phụ trợ.
- **⚠️ ĐÍNH CHÍNH (2026-10-30, đo lại sau khi dọn tầng skill)**: câu "phải mở session mới mới thấy skill" ghi ở bản trước là **sai nguyên nhân**. Sự thật: catalog skill của DSH **chỉ đọc `~/.agents/skills/`**, KHÔNG đọc `~/.claude/skills/` → symlink `x-*` đặt ở `.claude` thì Claude Code thấy nhưng DSH không thấy.
- **Đã sửa**: 9 skill này hiện có trong catalog DSH bằng symlink tại `~/.agents/skills/<tên>` → `~/.claude/skills/x-<tên>`; `review-animations` được bỏ cờ `disable-model-invocation: true` trong **bản local** (khác upstream, có backup `.bak-20261030`) để hiện trong catalog.
- **Phân tầng & lệnh kéo/thả skill**: xem [`SKILLS-MAP.md`](SKILLS-MAP.md) — HOT 41 / LIBRARY 56 / ARCHIVE 56, kéo về bằng `python3 tools/skill-tiers.py --restore <tên>`, tra bằng `bash tools/skill-router.sh "từ khoá"`.
- **Cảnh báo khi dùng**: rất opinionated ("default to flagging") → nếu bật cùng skill design khác (`apple-design`, `ui-ux-pro-max`) có thể cãi tiêu chí; khi làm motion web/Remotion thì **ưu tiên bộ emil**. `emil-design-eng` 674 dòng ≈ 12k token/lần nạp → chỉ gọi khi thật làm motion, đừng nhồi mọi turn.

---

## 3. Quy Ước Đặt Tên & Quản Lý Skill Ngoại Vi

1. **Quy tắc đặt tên**: Tất cả các skill ngoại vi khi symlink vào `~/.claude/skills/` bắt buộc phải có tiền tố `x-` (ví dụ `x-anatomy`, `x-video-shotcraft`, `x-lemo-opuscar`, `x-emil-design-eng`) để phân biệt rạch ròi với các kit cốt lõi của công ty (`sokinl-*` và `ds-*`).
2. **Nguyên tắc đọc quyền**: AI Agent chỉ đọc hướng dẫn trong `SKILL.md` và file tham chiếu trong repo; tuyệt đối không thực thi các file binary `.sh`, `.py` tự động cài đặt hệ thống trừ khi có task spec chỉ định rõ.
3. **Rollback nhanh**: Khi không còn nhu cầu sử dụng, chỉ cần xóa symlink trong `~/.claude/skills/x-*` mà không ảnh hưởng bất kỳ file gốc nào trong workspace.
