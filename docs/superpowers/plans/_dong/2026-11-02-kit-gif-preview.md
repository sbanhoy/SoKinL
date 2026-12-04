> **ĐÓNG 04/12/2026** (P3.4, anh Long duyệt dọn plan): 0 mục xong, không đổi từ 11/2026, không gắn mốc trong map/kenh/lo-trinh.md. Có thể mở lại bằng cách chuyển ra khỏi `_dong/`.

# Kit GIF Preview Implementation Plan

> Đóng: 2026-11-03 — chốt sổ lịch sử, không còn theo dõi. Ô checkbox giữ nguyên làm dấu vết thi công, không tick lại.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Thay ảnh bìa tĩnh của 13 kit có video mẫu bằng GIF động ngay trên trang chủ studio, nhẹ và đúng hành vi hover/autoplay anh Long đã chọn.

**Architecture:** Một script ffmpeg local sinh `web/thumbs/<id>.gif` từ video mẫu (bảng map kit → file + cửa sổ 4s). Server thêm MIME `image/gif`. `studio-3d-live.js` render `<img data-still data-gif>` và gắn hành vi: pointer thô (desktop) đổi `src` khi hover/focus, cảm ứng thì gán GIF ngay.

**Tech Stack:** ffmpeg (palettegen/paletteuse), Node 20 (ESM), HTML/CSS/JS thuần, không thêm dependency.

**Spec:** `sokinl-ai/docs/specs/2026-11-02-kit-gif-preview-design.md`

## Global Constraints

- GIF: 480×270 (16:9), 4.0 s, 12 fps, palette ≤128 màu, mỗi file ≤850 KB, tổng ≤11 MB.
- Cắt dọc theo `object-position: 50% 26%` của thẻ hiện tại.
- Chỉ 13 id: farm, tech, comic, option-compare, explainer, product-promo, big-canvas, life-problem, property, kinetic-type, saas-demo, app-teardown, footage-bum.
- Không đụng `.ap-shot` trong popup, không đụng `english-learning` / `profile-intro` / `review`.
- Không thêm thư viện, không đổi bố cục thẻ, không đổi `--v=` cache key bằng tay (server tự hash).

## Review Focus

- GIF tải xong nhưng đứng ở frame trống (cửa sổ rơi vào chỗ chuyển cảnh) → test: soi contact sheet frame giữa 13 cửa sổ.
- iOS Safari không hover → GIF phải tự chạy, không kẹt ở JPG.
- Desktop hover rồi rời chuột → phải trả lại JPG, không nhấp nháy.
- Thẻ "Chưa có video mẫu" (english-learning, profile-intro) không được vỡ layout khi không có ảnh.
- GIF nặng quá → trang chậm; test: đo tổng bytes 13 file.

---

### Task 1: Script sinh GIF

**Files:**
- Create: `tools/kit-gifs/build.sh`
- Output: `sokinl-ai/web/thumbs/<id>.gif` (13 file)

**Interfaces:**
- Produces: file `sokinl-ai/web/thumbs/<id>.gif` cho đúng 13 id ở Global Constraints; exit 0 khi mọi file ≤850 KB.

- [ ] **Step 1: Viết script với bảng map**

Bảng `id|đường_dẫn_video|start` (start = giây bắt đầu cửa sổ 4s):

```
farm|releases/2026-10-23/master/01-farm-market-chanh-mat-ong.mp4|8
tech|releases/2026-10-23/master/02-tech-brief-wifi7.mp4|12
comic|releases/2026-10-23/master/03-comic-hype-5-kit-len-studio.mp4|7
option-compare|releases/2026-10-23/master/04-option-compare-editors.mp4|10
explainer|releases/2026-10-23/master/05-explainer-ai-inbox.mp4|12
product-promo|releases/2026-10-23/master/06-product-promo-nha-vuon.mp4|4
big-canvas|sokinl-ai/kits/kit10-study-roadmap/out/master-9x16.mp4|8
life-problem|out/life-problem/life-problem-metro-dab17194-011126.v9-tg.mp4|8
property|out/map-video/property-vanquan/property-vanquan.mp4|8
kinetic-type|concepts/kit10e-kinetic/proof-kinetic-10s.mp4|2
saas-demo|out/saas-demo/master-9x16.mp4|3
app-teardown|out/app-teardown/master-9x16.mp4|4
footage-bum|out/footage-bum/master.mp4|10
```

Thang chất lượng `480:12 420:10 360:8`: encode, nếu >850 KB thì xuống mức sau.

- [ ] **Step 2: Chạy script**

Run: `bash tools/kit-gifs/build.sh`
Expected: 13 dòng `OK <id> <kb>KB`, exit 0.

- [ ] **Step 3: Kiểm tổng dung lượng**

Run: `du -ch sokinl-ai/web/thumbs/*.gif | tail -1`
Expected: ≤11 MB.

- [ ] **Step 4: QC contact sheet**

Run: `ffmpeg` cắt frame giữa 13 cửa sổ → `sokinl-ai/qc/kit-gif-sheet.jpg`, soi bằng vision, mọi ô phải có nội dung (không trắng/đen trơn).

### Task 2: MIME `.gif`

**Files:**
- Modify: `sokinl-ai/app/server.mjs:187-201`

**Interfaces:**
- Produces: `GET /thumbs/<id>.gif` trả `Content-Type: image/gif`.

- [ ] **Step 1: Thêm dòng** `".gif": "image/gif",` vào object `MIME`.
- [ ] **Step 2: Verify** — khởi động server tạm, `curl -sI localhost:<port>/thumbs/farm.gif` phải có `content-type: image/gif` và `content-length` > 100000.

### Task 3: Markup + hành vi trong studio

**Files:**
- Modify: `sokinl-ai/web/studio-3d-live.js:1055-1100` (`KIT_PHOTO`, `vcardMedia`, `renderListRow`)

**Interfaces:**
- Produces: `kitMediaImg(id, name)` trả `<img>` có `data-still`, `data-gif`, `loading="lazy"`; `wireKitGifs(root)` gắn hover (pointer fine) hoặc autoplay (pointer thô); gọi `wireKitGifs` sau mỗi lần render lưới/danh sách.

- [ ] **Step 1:** `KIT_PHOTO` → `KIT_VIDEO = new Set([...13 id])`; `vcardMedia` dùng `kitMediaImg` khi id thuộc `KIT_VIDEO`, còn lại giữ `<div class="noimg">`.
- [ ] **Step 2:** `renderListRow` dùng cùng `kitMediaImg` (bỏ `style` inline trùng).
- [ ] **Step 3:** `wireKitGifs`: nếu `matchMedia("(hover:hover) and (pointer:fine)")` → `mouseenter`/`focus` đặt `src=data-gif`, `mouseleave`/`blur` đặt lại `src=data-still`; ngược lại gán `src=data-gif` ngay. Gọi lại sau render lưới, render danh sách, và khi mở trang.
- [ ] **Step 4: Verify** — mở trang, desktop: rê chuột 1 thẻ → ảnh động; rời → đứng. Giả lập mobile (DevTools) → mọi thẻ tự chạy.
- [ ] **Step 5: Verify không hồi quy** — `english-learning` và `profile-intro` vẫn hiện "Chưa có video mẫu", popup vẫn ảnh tĩnh.
