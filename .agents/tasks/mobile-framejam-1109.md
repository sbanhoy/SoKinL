# Task: Vá 3 điểm Mobile — FrameJam review + nút thư mục iOS

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=50
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-11-09T09:30+07:00
write_scope=sokinl-ai/web/framejam-mobile.css
write_scope=sokinl-ai/web/framejam-mobile.js
write_scope=sokinl-ai/web/framejam-dist/index.html
write_scope=sokinl-ai/web/studio-3d-live.js
write_scope=sokinl-ai/web/client-vault.js
qc=node --check sokinl-ai/web/framejam-mobile.js
qc=node --check sokinl-ai/web/client-vault.js
qc=node --check sokinl-ai/web/studio-3d-live.js
qc=bash tools/impeccable-agent.sh check sokinl-ai/web/framejam-mobile.css
qc=grep -q "Tải gói Project về Điện thoại" sokinl-ai/web/studio-3d-live.js
qc=test -f sokinl-ai/web/framejam-mobile.css && test -f sokinl-ai/web/framejam-mobile.js
-->

## Mục tiêu
1. Cửa sổ FrameJam (`/review/<id>`) trên điện thoại: video 9:16 to gần hết bề ngang, cột Comments/Transcript/Scenes **nằm dưới** video (không còn 2 cột ngang, không còn overlay che video).
2. Ô nhập Comment: neo nổi trên bàn phím ảo, không bị bàn phím che.
3. iOS/Safari (không có `showDirectoryPicker`): nút `📂 Gắn thư mục máy / Cloud` đổi thành `📥 Tải gói Project về Điện thoại` và bấm là tải được gói `.zip`, không hẫng.

## Bối cảnh kỹ thuật (đã đo bằng Chrome thật, KHÔNG đoán lại)
- Trang review là SPA build sẵn ở `sokinl-ai/web/framejam-dist/` (bundle `assets/index-*.js|css`). **CẤM sửa file trong `framejam-dist/assets/`** (build lại là mất). Cách đúng: thêm file override của mình (`framejam-mobile.css`, `framejam-mobile.js`) và nhúng vào `sokinl-ai/web/framejam-dist/index.html` **sau** thẻ CSS của bundle. `framejam-skin.css`/`framejam-skin.js` đã được nhúng theo đúng cách đó, làm theo mẫu.
- DOM thật của trang review (đo ở 390×844):
  - `.fc-rshell` (height:100dvh) > header + `.fc-review` (grid `334px 56px`, overflow:hidden)
  - `.fc-review` > `.fc-stage` (chứa `.fc-player` inline `width:100%;aspect-ratio:.5625/1` > `.fc-player-fit` > `.frame` với width/height px do JS đo) + `.fc-dock` (ô comment)
  - `.fc-side` (khi mở) có class `fc-side overlay` và `position:absolute`, phủ lên video; bên trong `.fc-side-h` (tabs Comments/Transcript), `.fc-side-body`
  - `.fc-rail` + `.fc-railbtn`: cột 56px bên phải khi panel đóng → chính nó làm video bé
  - Hiện đo được: player 302×434, frame 244×434, dock ở y=674 tĩnh trong vùng cuộn.
- CSS gốc **không có** media query nào cho layout review (chỉ có vài query cho header/nav) → mọi thứ dưới đây là mới.

## Việc phải làm

### A. `sokinl-ai/web/framejam-mobile.css` (mới) — chỉ trong `@media (max-width: 768px)`
1. `.fc-review` → `display:flex; flex-direction:column; overflow-y:auto; overflow-x:hidden;` (áp cho cả `.fc-review.railed`), `padding-bottom` đủ chỗ cho dock (dùng biến `--fj-dock-h` do JS đặt, fallback 150px) + `env(safe-area-inset-bottom, 0px)`.
2. `.fc-stage` → `flex:0 0 auto; width:100%; padding:8px; overflow:visible;`; `.fc-stage > *` → `max-width:100%`.
3. `.fc-stage > .fc-player` → `width:100%; max-width:100%; max-height: calc(100dvh - 210px);` để frame 9:16 to gần hết bề ngang (mục tiêu frame ≥ 300px rộng ở 390×844, hiện 244px).
4. `.fc-rail` → ra khỏi luồng: `position:fixed; right:12px; bottom:calc(var(--fj-kb,0px) + 168px); width:auto; height:auto; flex-direction:row; padding:6px; background:var(--surface); border-radius:999px; box-shadow:var(--shadow-pop); border:0; z-index:41;` (vẫn bấm mở/đóng panel được).
5. `.fc-side`, `.fc-side.overlay` → `.fc-side` **nằm dưới video**: `position:static !important; inset:auto; width:100% !important; max-height:none; border-left:0; border-top:1px solid var(--border); box-shadow:none; animation:none; z-index:auto; flex:0 0 auto;`. `.fc-side-h` → `position:sticky; top:0; background:var(--bg); z-index:2;`. `.fc-side-body` → `overflow:visible`. `.fc-backdrop` → `display:none !important`.
6. `.fc-stage .fc-dock, .fc-side-foot .fc-dock` → `position:fixed; left:0; right:0; bottom:var(--fj-kb,0px); z-index:40; background:var(--bg); border-top:1px solid var(--border); padding:8px 10px calc(8px + env(safe-area-inset-bottom, 0px));` và `.fc-dock .box{padding:8px}`. Dock phải nổi trên bàn phím: `--fj-kb` là chiều cao bàn phím (JS đặt).
7. Chống iOS tự zoom khi focus: `.fc-dock textarea, .fc-dock input, .fc-edit textarea { font-size:16px !important; }`, `html{-webkit-tap-highlight-color:transparent}`, `.fc-btn, .fc-play, .fc-tab, .fc-railbtn{touch-action:manipulation}`.
8. **Không** đặt `user-select:none` lên body; **không** dùng `maximum-scale`/`user-scalable=no`.
9. Desktop (≥769px) phải y nguyên như trước: toàn bộ rule nằm trong media query.

### B. `sokinl-ai/web/framejam-dist/index.html` (sửa)
- Đổi `<meta name="viewport">` thành `width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content`.
- Nhúng sau CSS bundle: `<link rel="stylesheet" href="/framejam-skin.css">` (đã có) rồi thêm `<link rel="stylesheet" href="/framejam-mobile.css">` và `<script src="/framejam-mobile.js" defer></script>` (đặt cạnh `framejam-skin.js`).

### C. `sokinl-ai/web/framejam-mobile.js` (mới, vanilla, không thư viện)
- Theo dõi `window.visualViewport`: `--fj-kb` = `Math.max(0, innerHeight - vv.height - vv.offsetTop)` px; cập nhật ở `resize` + `scroll` (passive) + `orientationchange`.
- Đo chiều cao `.fc-dock` (ResizeObserver) → đặt `--fj-dock-h`.
- Trên mobile: nếu panel đang đóng (`.fc-side` không tồn tại, có `.fc-railbtn`) thì tự bấm mở **một lần** (`matchMedia('(max-width:768px)').matches`) để Comments/Transcript hiện ngay dưới video.
- Không làm gì khi `innerWidth > 768`. Bao try/catch, không log rác ra console, không sửa `history`.

### D. `sokinl-ai/web/client-vault.js` — bổ sung hàm còn THIẾU
Hiện `studio-3d-live.js` gọi `window.SoKinLClientVault.bindLocalSyncDirectory()` nhưng hàm này **không tồn tại** → bấm là TypeError, không có gì xảy ra. Thêm:
- `async function folderPickSupported()` → `typeof globalScope.showDirectoryPicker === "function"`.
- `async function bindLocalSyncDirectory()`:
  - Nếu có `showDirectoryPicker`: gọi nó (`{mode:"readwrite"}`, bọc try/catch, `AbortError` → `{ok:false, mode:"cancelled"}`), lưu handle vào IndexedDB cùng chỗ đang lưu project nếu dễ, trả `{ok:true, mode:"directory", folderName: dirHandle.name}`.
  - Nếu KHÔNG có (iPhone/Safari): trả `{ok:false, unsupported:true, message:"Trình duyệt trên điện thoại không hỗ trợ gắn thư mục. Bấm 📥 Tải gói Project về Điện thoại để lưu .zip vào Files/Drive."}`.
- `async function downloadProjectPackageToDevice(projectId)`:
  - `projectId` → nếu không có: lấy project mới nhất từ device vault (`listDeviceProjects()`), nếu rỗng thì `fetch('/api/projects')` lấy project mới nhất.
  - Tải `"/api/vault/export/" + encodeURIComponent(id) + ".zip"` bằng thẻ `<a download>` (tạo, click, remove, revoke sau 2s).
  - Trả `{ok:true, mode:"zip", projectId:id, filename}` hoặc `{ok:false, reason:"no-project"}` khi không có project nào.
- Export cả 3 hàm trong object `globalScope.SoKinLClientVault` (giữ nguyên các hàm cũ).

### E. `sokinl-ai/web/studio-3d-live.js` — nút thư mục theo năng lực trình duyệt
Tại chỗ wire `#wsBtnBindLocalFolder` (quanh dòng 2488):
- Nếu `typeof window.showDirectoryPicker !== "function"` (hoặc `shareCapability().directoryPicker === false`):
  - Đổi nhãn nút thành `📥 Tải gói Project về Điện thoại`, `title` giải thích Safari iPhone không gắn được thư mục → tải .zip về máy.
  - Handler: gọi `downloadProjectPackageToDevice()`; nếu `{ok:false, reason:"no-project"}` thì báo người dùng bằng hộp thoại/toast hiện có (`suToast` nếu có, không thì `alert`): "Chưa có Project nào để tải. Tạo video trước rồi bấm lại — gói .zip sẽ lưu vào Files/Drive." **Không được im lặng.**
  - Thành công thì đổi nhãn tạm `✓ Đã tải gói Project (.zip)`.
- Nếu CÓ `showDirectoryPicker`: giữ nguyên hành vi cũ (gắn thư mục), nhưng nếu hàm trả `{ok:false, unsupported:true}` thì rơi xuống nhánh tải .zip thay vì `alert` chết.
- Không đổi bố cục/nhãn nào khác của Studio.

## Acceptance (đo được — bắt buộc chạy và dán output vào báo cáo)
1. `node tools/browse.mjs "http://127.0.0.1:4317/review/<id>" tmp/eyes/w-m390.png --w 390 --h 844 --wait 4000 --js "<probe>"` với probe trả về box của `.fc-stage`, `.fc-player .frame`, `.fc-side`, `.fc-dock`, phải thoả:
   - `.fc-side` có `y > player.y + player.h` (nằm dưới video) và `position` không phải absolute/fixed.
   - `.fc-dock` có `position: fixed` và `bottom` = `0px` khi không có bàn phím.
   - `.fc-player .frame` width ≥ 300 ở 390×844.
   - Không còn phần tử `.fc-rail` chiếm 56px trong `.fc-review` (grid/flex column).
   `<id>` lấy bằng: `curl -s http://127.0.0.1:4317/api/reviews | python3 -c 'import json,sys;print(json.load(sys.stdin)[0]["id"])'`. Nếu trang báo "This project isn't here" thì lấy id kế tiếp.
2. Chứng minh mục 2 (bàn phím): dán output probe chứng minh `--fj-kb` được đặt từ `visualViewport` (ví dụ tự gọi trong `--js`: giả lập `window.visualViewport` khó → thay bằng chứng minh trực tiếp: `getComputedStyle(dock).bottom` phản ứng theo biến — chạy `--js "document.documentElement.style.setProperty('--fj-kb','300px'); ..."` rồi đọc lại `dock.getBoundingClientRect().bottom` phải giảm ~300px).
3. Chứng minh mục 3: chạy 1 script puppeteer tạm trong `tmp/` (dùng `hypit-lab/probe/node_modules/puppeteer-core`, Chrome `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`) mở trang Kit Studio với `page.evaluateOnNewDocument(() => { Object.defineProperty(window, 'showDirectoryPicker', { value: undefined }); })`, chụp ảnh `tmp/eyes/w-ios-vault.png` và in `document.querySelector('#wsBtnBindLocalFolder').textContent` → phải chứa `Tải gói Project về Điện thoại`. Dán output.
4. Desktop không đổi: `node tools/browse.mjs "http://127.0.0.1:4317/review/<id>" tmp/eyes/w-d1440.png --w 1440 --h 900` → `.fc-review` vẫn là grid 2 cột (dán output probe).
5. Tất cả `qc=` trong meta pass. `impeccable check` FAIL thì sửa cho pass, không được bỏ qua.

## Ràng buộc
- Chỉ ghi trong `write_scope`. Không sửa `sokinl-ai/web/framejam-dist/assets/**`, không sửa `sokinl-ai/app/server.mjs`, không sửa CSS/JS khác của Studio.
- Không restart/kill server 4317 (đang chạy, phục vụ file tĩnh đọc lại mỗi request).
- Ảnh chụp để trong `tmp/eyes/` (không đưa vào git).
- Không commit git.
- Báo cáo: dán lệnh + output thật cho 5 mục Acceptance, nêu rõ mục nào **cần kiểm trên iPhone thật** (bàn phím ảo) vì Chrome headless không mô phỏng được.
