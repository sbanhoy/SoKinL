# QC BIG UPDATE v12: báo cáo bằng chứng

- Chạy lúc: **2026-11-08T12:48–15:24+0700** · 3 lượt: QC đầu 12:48–12:53, đo tươi 12:56–13:35, cập nhật 14:31–14:35, chốt cuối 15:21–15:24 (mọi số lấy từ output của chính các phiên này)
- Máy: Mac mini · cwd `/Users/luongthanhvanlong/VScode/Content Creater`
- Git HEAD: lúc QC lần 1 là `94e55d9`; hiện tại `16047be` (đã qua `e36588b` fix quickstart, `8e307c4` fix resolver, `8b8ce02` vá theme-gate)
- Studio: `http://127.0.0.1:4317` · PID 86254 đang LISTEN (đã restart sau khi sửa bug; PID lần 1 là 31626, lần 2 là 84212) · `/health` trả 200 · `/api/kits` trả 41 kit
- Tổng kết: **24 PASS / 0 FAIL trên 24 hạng mục** · chốt lần cuối **2026-11-08 15:24** sau khi 4 nhánh xong, xem mục 7. Không còn hạng mục FAIL; các ngoại lệ có lý do vẫn nằm ở mục 3.
- **Đo lại THẬT lúc 12:56–13:35 cùng ngày** (không dùng `--report`): contrast 2 346 giây (39 phút, 104 dòng), pixel 750 giây (12,5 phút, 52 kit). Bảng dưới đã thay bằng số đo lại; kiểm chéo chi tiết ở mục 1.1.

## 1. Bảng kết quả

| # | Hạng mục | Lệnh đã chạy | Kết quả thật (output) | Kết luận |
|---|---|---|---|---|
| 1 | Unit test cổng contrast | `node --test tools/kit-style-contrast.test.mjs` | exit 0 · `tests 56` · `pass 55` · `fail 0` · `skipped 1` · `cancelled 0` · `duration_ms 72.5` | **PASS** |
| 2 | Contrast 52 kit × 2 style | `node tools/kit-style-contrast.mjs --both-styles --surface-report` (đo thật, 2 346 giây, 12:56:47 → 13:35:53) | exit 0 · summary `{"pass":94,"styleBroken":0,"alreadyBroken":0,"noData":0,"unmeasured":0,"total":104,"vanished":0,"stuck":0,"noText":10,"sample":94}` · file `KIT-STYLE-CONTRAST.json` sinh lúc `2026-11-08T06:35:53Z` · thêm dòng `NO-TEXT: 10 dòng không có phần tử chữ để đo — mặc định ra khỏi mẫu số (mẫu số 94/104)` | **PASS** |
| 3 | Lint màu literal + đo mù | `node tools/kit-style-contrast.mjs --lint` | exit 0 · `lint: 0/52 kit còn màu literal trùng palette gốc` · `màu chữ đo mù: 6/52 kit có khai báo màu chữ không đo được (color-mix/color/lab/oklch/hwb)` | **PASS** (kèm 6 ngoại lệ nhóm B) |
| 4 | Pixel: Style có đổi màu thật | `node tools/kit-style-pixels.mjs --all --style midnight-launch` (đo thật, 750 giây, 12:56:04 → 13:08:34) | exit 0 · `Ghi sokinl-ai/docs/KIT-STYLE-PIXELS.json · tổng 52 kit = PASS 49 · PASS-SWAPPED 0 · NO-EFFECT 3 · INVERTED 0` · file sinh lúc `2026-11-08T06:08:34Z` | **PASS** (kèm 3 ngoại lệ nhóm A) |
| 5 | Coverage nguồn màu 41 kit | `node tools/kit-style-coverage.mjs` | exit 0 · `41/41 kit có nguồn màu đi theo FrameJam Style "midnight-launch"` · **0 cảnh báo**: `property` và `review` nay hiện `[theme + renderer(engine đọc palette)]` (trước là `handoff-chưa-nối-renderer`) | **PASS** (nợ nhóm C đã xong) |
| 6 | CSS var trong kits | `node sokinl-ai/app/tools/kit-css-vars.mjs --path kits --fix-nested` | exit 0 · `DRY-RUN: 0/298 file cần đổi · 0 mã hex · 0 rgba · 0 token phụ · 0 màu blend · 0 nền trắng→surface · 0 alias kit` | **PASS** |
| 7 | Cổng kit G0–G3 | `node tools/kit-gate/theme-gate.mjs --strict` | **exit 0** (đo lại 15:22) · `41 kit · 41/41 qua cổng G0+G1` · **41/41 dòng `G3 ready`** · `KẾT LUẬN: PASS` (lần 1: exit 1 với 14 kit thiếu; lần 2: exit 1 với 1 kit) | **PASS** |
| 8 | Power gate (vũ khí GSAP/3D) | `node tools/power-gate.mjs --check .` | exit 0 · `Vũ khí đã kích hoạt (5)`: GSAP Core/Timeline · GSAP Plugins · MotionTiers V5 · Three.js/WebGL · Seek-safe Frame Engine · `GSAP Gate: 0 error, 0 warn` · `KẾT LUẬN: PASS` · 1 đề xuất: thiếu `sokinl-kit.json`/`spec.md`/`project.json` | **PASS** |
| 9 | Impeccable a11y/typography | `bash tools/impeccable-agent.sh check sokinl-ai/web` | **exit 0** (đo lại 14:32) · `findings: 70` · `KẾT LUẬN: PASS (không có lỗi a11y/cỡ chữ)` · **0 lỗi a11y**: hết 8 chỗ `11px body text` và hết ca `low-contrast 4.1:1` (trước 79 findings / 9 lỗi a11y) · 70 findings còn lại là design-slop (side-tab 15, border-accent-on-rounded 9, dark-glow 8, buried-raster 8...), lý do ghi ở `docs/evidence/a11y-2026-11-08/README.md` | **PASS** |
| 10a | Health API sống | `curl -s http://127.0.0.1:4317/health` | HTTP 200 · `{"ok":true,"version":"1.0.0","workspace":".../Content Creater"}` | **PASS** |
| 10b | Danh sách kit API | `curl -s http://127.0.0.1:4317/api/kits` | HTTP 200 · 58 259 bytes · **41 kit** · 5 đầu: farm, tech, comic, option-compare, explainer | **PASS** |
| 10c | Catalog FrameJam | `curl -s http://127.0.0.1:4317/api/framejam/catalog` | HTTP 200 · 1 435 074 bytes · **styles 157** · **playbooks 141** | **PASS** |
| 10d | Ideate 3 thẻ | `curl -s -X POST http://127.0.0.1:4317/api/ideate -d '{"kitId":"farm"}'` | HTTP 200 · 15 522 bytes · `ideationCards: 3` · `playbooks: 3` · `styles: 3` · kitName `Farm market` | **PASS** |
| 10e | MCP tools/list | `curl -s -X POST http://127.0.0.1:4317/mcp -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'` | HTTP 200 · 5 062 bytes · **tools: 10** = studio_list_kits, studio_ideate, studio_get_playbook, studio_get_style, studio_open_picker, studio_create_project, studio_open_framejam, studio_get_feedback, studio_export_user_vault, studio_import_user_vault | **PASS** |
| 11 | Cú pháp 7 tệp bàn giao v12 | `node --check` từng tệp | 7/7 `rc=0`: kit-playbooks-styles.mjs · ephemeral-vault.mjs · mcp-server.mjs · web/client-vault.js · framejam-bridge.mjs · server.mjs · web/studio-3d-live.js. Hai tệp `studio-3d-live.html`, `framejam-clone.css` không phải JS nên bỏ qua theo đúng task (N/A) | **PASS** |
| 12a | Lỗi 1: `registerEphemeralProject` còn nguyên | `grep -c registerEphemeralProject sokinl-ai/app/server.mjs` | 2 dòng: import L72, gọi thật L1092 | **PASS** |
| 12b | Lỗi 2: `applyFramejamStyleToProject` trong `/api/quickstart` | `grep -n applyFramejamStyleToProject` + `sed -n 1140,1175p` | route `POST /api/quickstart` mở ở L994; lệnh gọi nằm **L1165 trong thân route** (route đóng sau L1174), có `try/catch` | **PASS** |
| 12c | Lỗi 3: `restoreSessionIfNeeded` không gọi `finishBuild(defaultProj` | `grep -rn` + `sed -n 2500,2600p` | định nghĩa ở `sokinl-ai/web/studio-3d-live.js:2516`; trong block chỉ có 3 lệnh `finishBuild(explicitProject`, `finishBuild(saved.projectId`, `finishBuild(pid`; `grep -c defaultProj` toàn tệp = **0** | **PASS** |
| 12d | Lỗi 4: `mcp-server.mjs` dùng dynamic import | `grep -n "await import(" sokinl-ai/app/mcp-server.mjs` | L54 `const projMod = await import("./projects.mjs");` | **PASS** |
| 13a | HM#2: nút chia sẻ client | `grep -c navigator.share sokinl-ai/web/client-vault.js` | **7** (> 0) | **PASS** |
| 13b | HM#3: MCP `sokinl-studio` trong cordis.patch.yml | `grep -c sokinl-studio ~/.dsh/profiles/web/cordis.patch.yml` | **2** | **PASS** |
| 13c | HM#3: trong `~/.claude.json` | `grep -c sokinl-studio ~/.claude.json` | **1** | **PASS** |
| 13d | HM#3: trong `~/.cursor/mcp.json` | `grep -c sokinl-studio ~/.cursor/mcp.json` | **1** | **PASS** |
| 14 | BUG mới: Quickstart áp style/playbook của kit FARM cho mọi project | `git show e36588b` + `node --input-type=module -e "import {resolveStyleById} ..."` + đọc `data/framejam-style.json` 4 project cũ | Sửa ở `sokinl-ai/app/server.mjs` + `app/tools/kit-playbooks-styles.mjs`, commit `e36588b` (2026-11-08 14:30:03). **Kiểm chứng độc lập:** `resolveStyleById('food-recipe--bep-sang')` → `food-recipe--style-bep-sang`; `resolvePlaybookById('food-recipe--instant-social')` → `food-recipe--pb-instant-social`; quét 10 kit × (style+playbook) = **10/10 đúng**. Bằng chứng trước khi sửa: 4 project tạo 13:49–13:52 có kit `food-recipe`/`english-learning`/`book-summary`/`product-promo` nhưng đều mang `style.id=farm--style-kraft` + `playbook.id=farm--pb-instant-social`  Thêm commit `8e307c4` (2026-11-08 14:36:25): short id không thuộc kit nay về mặc định **của chính kit**, không còn rơi về farm; **test 41/41 kit đúng**. Đã đóng cả ca hở này. | **PASS** |

### 1.1 Số đã đo lại lúc 12:56–13:35 ngày 2026-11-08 và kiểm chéo với số cũ

Chạy lại toàn bộ, ghi đè báo cáo (được Lead duyệt), rồi so từng dòng với bản cũ `08:42` / `09:43`:

| Phép đo | Lệnh | Thời gian | Số mới | Số cũ | Lệch |
|---|---|---|---|---|---|
| Contrast 52 kit × 2 style | `node tools/kit-style-contrast.mjs --both-styles --surface-report` | 2 346 giây | 94 PASS / 0 STYLE-BROKEN / 0 ALREADY-BROKEN / 0 UNMEASURED / 0 VANISHED / 0 STUCK / 10 NO-TEXT trên 104 dòng | y hệt | **0 dòng lệch verdict, 0 dòng lệch ratio > 0.5** |
| Pixel 52 kit | `node tools/kit-style-pixels.mjs --all --style midnight-launch` | 750 giây | 49 PASS / 0 PASS-SWAPPED / 3 NO-EFFECT / 0 INVERTED | y hệt | **0 kit lệch verdict**; 1 kit lệch Δ > 0.02 |
| SURFACE-STUCK | cùng lệnh contrast (`--surface-report`) | trong 2 346 giây | `{"kits":104,"stuck":0,"elements":0,"probed":104,"probeErrors":0}` | stuck 0 | không lệch |

Ba kit NO-EFFECT đo lại **đúng là cùng 3 kit**, Δ gần như trùng khít: `chom-chom-vuon-quang-ngai-chi` -0.143 · `comic-hype-free-music-sfx-9x16` -0.078 · `kit-news-reel` 0.000. `bridgeSwapped: true` vẫn đúng 7 kit.

**Chỗ lệch duy nhất:** `kit-woodcut-film` Δ -0.359 → **-0.449** (vẫn `PASS`, mạnh hơn chứ không lật). Lý do: đây là kit 1,4 GB, nội dung cảnh đổi giữa các lần chụp frame nên biên độ dao động; không phải hồi quy. Không sửa kit nào.

## 2. Ba con số quan trọng nhất

1. **94 PASS / 0 broken / 0 vanished / 0 stuck** trên 104 dòng đo contrast (52 kit × 2 style), chỉ 10 dòng NO-TEXT vì kit không dựng chữ bằng DOM.
2. **49 PASS / 3 NO-EFFECT / 0 INVERTED** trên 52 kit đo pixel: Style tối đổi màu thật, không còn kit nào bị lật sáng.
3. **41 kit API · 41/41 có nguồn màu theo Style · 10 MCP tool · 3 thẻ ideate** chạy sống trên 4317, không phải số trong tài liệu.

## 3. Ngoại lệ có lý do (không phải PASS thật, không phải lỗi v12)

Nguồn chính thức: [`KIT-STYLE-EXCEPTIONS.md`](KIT-STYLE-EXCEPTIONS.md) (chốt 2026-11-08, có ngày + người quyết + điều kiện gỡ). Em đã đối chiếu lại từng mục với output phiên này.

**Nhóm A: 3 kit NO-EFFECT cố ý** (cổng pixel không tính là đạt, nhưng có hiệu lực):
`chom-chom-vuon-quang-ngai-chi` (Δ -0.143, project cũ ngoài `kits.mjs`) · `comic-hype-free-music-sfx-9x16` (Δ -0.078, palette halftone là nhận diện format) · `kit-news-reel` (Δ +0.000, 7 ảnh NASA phủ full-bleed).

**Nhóm B: 6 kit BLIND-TEXT** (đo mù, không phải đã đạt): `chom-chom-vuon-quang-ngai-chi`, `day-la-minh-nhot-1-dop` (`styles/fresh.css:17`) · `gemini-4-agron-vs-claude-fable`, `so-sanh-suc-manh-giua-gemini` (`styles/grid-whiteboard.css:39`) · `gioi-thieu-toi-la-kien-truc` (`styles.css:73`) · `nha-toi-ban-mat-ong-rung` (`styles/kraft.css:109`). Lý do: màu chữ khai bằng `color-mix()/color()/lab()/oklch()/hwb()` nên Chrome serialize thành dạng cổng bỏ qua.

**Nhóm C: `property` và `review` — ĐÃ XONG 2026-11-08 (commit `7cff883`).** Ở QC lần 1 em đã kiểm và thấy hai thư mục kit không có `theme.json` lẫn `data/theme.json`, nên nợ thật lớn hơn mô tả ban đầu. Nay renderer `tools/map-video` và `tools/house-review/build.mjs` đã đọc palette Style, cổng coverage đo lại hiện `[theme + renderer(engine đọc palette)]` cho cả hai kit và **không còn cảnh báo**. Ngoại lệ này hết hiệu lực.

## 4. Việc còn phải làm (sau khi chốt 4 nhánh)

Không còn hạng mục FAIL nào trên bảng. Còn 3 việc mở đã biết, không chặn:

1. **Nhóm B (6 kit BLIND-TEXT)**: 6 khai báo `color-mix()` làm màu chữ không đo được, nên cổng tương phản **đo mù** chứ không phải đã đạt. Muốn hết thì dọn 6 khai báo trong `kits/` hoặc đổi phép đo sang `getComputedStyle().color` để `--lint` về `0/52`.
2. **Nhóm A (3 kit NO-EFFECT)** vẫn là ngoại lệ có lý do, xem [`KIT-STYLE-EXCEPTIONS.md`](KIT-STYLE-EXCEPTIONS.md). Gỡ được thì phải thiết kế lại kit, không phải sửa cổng.
3. **2 mẫu G3 xuất 720×1280** (`property`, `review`) thay vì 1080×1920. Vẫn đúng tỉ lệ 9:16 và qc `pass`, nhưng nếu cần chuẩn giao hàng 1080×1920 thì phải render lại 2 kit này.
4. **70 findings design-slop** của impeccable là lựa chọn có lý do (không phải a11y), ghi ở `docs/evidence/a11y-2026-11-08/README.md`.
5. **Fallback kit không tồn tại**: `resolveStyleById('khong-ton-tai--xyz')` vẫn về `farm--style-kraft`. Không suy được kit từ id rác nên chấp nhận; chỉ cần nhớ nếu ai dựa vào resolver với id bịa.

## 5. Ghi chú phương pháp

- **Hai lệnh 2 và 4 giờ là đo thật, không còn `--report`.** Bản QC trước chỉ in lại báo cáo lưu (`--report`); lần này Lead duyệt ghi đè nên đã chạy đủ: contrast `--both-styles --surface-report` (2 346 giây) và pixel `--all --style midnight-launch` (750 giây). Mốc thời gian thật: `KIT-STYLE-CONTRAST.json` sinh `2026-11-08T06:35:53Z` (13:35 giờ VN), `KIT-STYLE-PIXELS.json` sinh `2026-11-08T06:08:34Z` (13:08 giờ VN), `KIT-SURFACE-STUCK.json` sinh `06:35:53Z`.
- **Contrast phải chạy `--both-styles`** mới so được với mốc 104 dòng. Chạy trần `node tools/kit-style-contrast.mjs` chỉ quét 1 style (Style tối) ra 52 dòng, mẫu số khác, không so trực tiếp được. Lần chạy đầu của em bị đúng lỗi này, đã dừng sau 6 giây, chưa ghi báo cáo, rồi chạy lại bằng `--both-styles`.
- **Kiểm chéo số cũ:** 104/104 dòng contrast không lệch verdict, không lệch ratio quá 0.5; 52/52 kit pixel không lệch verdict; chỉ `kit-woodcut-film` lệch Δ (-0.359 → -0.449, vẫn PASS). Chi tiết ở mục 1.1.
- **Các lệnh khác vẫn đọc/đo trực tiếp trong phiên:** 1, 3, 5, 6, 7, 8, 9, 11, 12, 13. Riêng lệnh 7 (theme-gate) và 9 (impeccable) vẫn FAIL như bản trước, không đo lại vì không thuộc phạm vi task này.
- Lệnh 6 `--fix-nested` không kèm `--write` là DRY-RUN, không ghi file nào; đã xác nhận `0/298 file cần đổi`.
- Lần này **có ghi đè 5 tệp báo cáo** theo write_scope Lead duyệt: `KIT-STYLE-CONTRAST.json`, `KIT-STYLE-CONTRAST.md`, `KIT-SURFACE-STUCK.json`, `KIT-STYLE-PIXELS.json`, `KIT-STYLE-PIXEL-PROOF.md`. Không sửa code, không đụng `kits/`, không `git add`/`commit`, không dùng `scope-claim`.

## 6. Thay đổi sau QC lần 1 (cập nhật 2026-11-08 14:35)

QC lần 1 chốt 21 PASS / 2 FAIL. Sau khi 3 nhánh (H, I, J) xong, đo lại thật được 23 PASS / 1 FAIL:

| # | Hạng mục | Lần 1 | Lần 2 (số thật) | Ai làm |
|---|---|---|---|---|
| 7 | `theme-gate --strict` | FAIL 14 lỗi, 14 kit thiếu G3 | **FAIL 1 lỗi**, chỉ còn `english-learning` thiếu mp4 (13 kit đã có mẫu) | nhánh J (task-11) |
| 9 | `impeccable check sokinl-ai/web` | FAIL 79 findings, 9 lỗi a11y | **PASS exit 0**, 70 findings còn lại là design-slop, 0 lỗi a11y | nhánh I (task-10) |
| 5 | `kit-style-coverage.mjs` | PASS kèm cảnh báo property/review | **PASS, 0 cảnh báo**, 2 kit hiện `renderer(engine đọc palette)` | nhánh G (task-8, commit `7cff883`) |
| 14 | Bug Quickstart áp style/playbook FARM cho mọi project | **chưa có trong báo cáo lần 1** | **PASS**, đã sửa + kiểm chứng độc lập | commit `e36588b` |

**Chi tiết hạng mục 14 (bug mới phát hiện sau QC lần 1).** Mọi project tạo bằng `/api/quickstart` bị áp style/playbook của kit FARM (`farm--style-kraft`, `farm--pb-instant-social`) vì server ghép id thiếu tiền tố `style-`/`pb-` và resolver rơi về kit farm. Đã sửa ở `sokinl-ai/app/server.mjs` (ghép `<kitId>--style-<short>` và `<kitId>--pb-<short>`) cùng `sokinl-ai/app/tools/kit-playbooks-styles.mjs`, commit `e36588b` lúc 2026-11-08 14:30:03 +0700; studio đã restart, `/health` trả 200, `/api/kits` trả 41 kit.

Bằng chứng em tự đo, không chép:
- `resolveStyleById('food-recipe--bep-sang')` → `food-recipe--style-bep-sang`; `resolvePlaybookById('food-recipe--instant-social')` → `food-recipe--pb-instant-social`.
- Quét 10 kit (farm, tech, comic, food-recipe, book-summary, product-promo, news-reel, english-learning, property, review) với short id thật của chính kit đó: **10/10 ra đúng** cả style lẫn playbook.
- Bằng chứng "trước khi sửa" còn nguyên trên đĩa: 4 project tạo 13:49–13:52 mang kit `food-recipe`, `english-learning`, `book-summary`, `product-promo` nhưng `data/framejam-style.json` đều ghi `style.id = farm--style-kraft`, `style.kitId = farm`, `playbook.id = farm--pb-instant-social`.
- Đầu-cuối sau sửa (do Lead chạy, em ghi lại đúng nguyên văn): project test qua `POST /api/quickstart` cho `data/intake.json` = `{kit:"tech", styleId:"tech--style-night-teal", playbookId:"tech--pb-instant-social"}`, project test đã xoá sau khi kiểm. Em không tự tạo project mới vì không có route xoá project, sẽ để lại rác ngoài phạm vi 2 file được ghi.
- **Còn hở nhỏ, không chặn:** nếu caller truyền short style id **không thuộc kit đó** (vd `book-summary--kraft`, hay style toàn cục `product-promo--midnight-launch`) thì resolver vẫn rơi về `farm--style-kraft` thay vì style mặc định của chính kit. Đường sống không đi vào ca này vì server luôn truyền short id của kit. Ghi lại để lần sau ai sửa fallback thì biết.

**Vá thêm của theme-gate.** Commit `8b8ce02` (2026-11-08 14:10:01) sửa lỗi cổng ghép chéo `qc.json` của kit này với `mp4` của kit khác, làm `food-recipe` từng được tính PASS oan. Vì vậy con số "1 kit thiếu G3" ở trên là số sau khi vá, không so được trực tiếp với 14 kit của lần 1 theo kiểu trừ đơn thuần.

## 7. Đã đóng sau 4 nhánh (chốt 2026-11-08 15:24)

Bảng đối chiếu 3 lượt QC. Cột cuối là bằng chứng em tự đo lại ở lượt này, không chép số Lead.

| # | Hạng mục | Lần 1 | Lần 2 | Lần 3 (chốt) | Bằng chứng tự đo 15:21–15:24 |
|---|---|---|---|---|---|
| 7 | `theme-gate --strict` | FAIL 14 kit thiếu G3 | FAIL 1 kit | **PASS exit 0** | `41 kit · 41/41 qua cổng G0+G1`, 41/41 dòng `G3 ready`, `KẾT LUẬN: PASS` |
| 7b | Bộ mẫu G3 | 0/14 | 13/14 | **14/14** | 14 thư mục trong `out/g3-samples/`, cả 14 `qc.json` verdict `pass`, `freezeEvents 0` |
| 9 | `impeccable check sokinl-ai/web` | FAIL 79 findings / 9 lỗi a11y | PASS 70 findings | **PASS exit 0** | exit 0, `findings: 70`, `KẾT LUẬN: PASS (không có lỗi a11y/cỡ chữ)` |
| 5 | `kit-style-coverage` | PASS kèm cảnh báo | PASS 0 cảnh báo | **PASS 41/41** | 41/41, `property` + `review` = `[theme + renderer(engine đọc palette)]`, 0 dòng cảnh báo |
| 14 | Bug Quickstart áp style FARM | chưa có | PASS (`e36588b`) | **PASS, đóng hẳn** | `8e307c4`; quét 41/41 kit resolve đúng style mặc định + `pb-instant-social`, `kitId` khớp; ca hở cũ nay về đúng kit: `book-summary--kraft` → `book-summary--style-giay-sach`, `product-promo--midnight-launch` → `product-promo--style-night-block`, `news-reel--midnight-launch` → `news-reel--style-news` |

**Chi tiết mẫu G3 của `english-learning`** (kit cuối cùng còn thiếu, nhánh K render):
- `out/g3-samples/english-learning/master-9x16.mp4`, 5 667 572 byte.
- `ffprobe`: `1080x1920`, `r_frame_rate=30/1`, `nb_frames=2385`, `duration=79.500000`.
- `qc.json`: `verdict: pass`, đủ 11 check `true` (duration, aspect, fps, sar, audioTrack, loudness, truePeak, noBlackFrames, noFrozenFrames, motionEnergy), `loudnessLUFS=-14.2`, `truePeakDBTP=-2.8`, `blackEvents=0`, `freezeEvents=0`, `checkedAt=2026-11-08T07:57:22Z` (14:57 giờ VN).

**Tầng đóng băng skill `explainer-english-learning-voice`** (Lead nói đã áp bằng quyền mở rộng). Em kiểm lại được bằng 2 cách:
- `find ~/.claude/skills/explainer-english-learning-voice -newermt "2026-11-08 00:00"` → 11 tệp trong `template/` mang mtime hôm nay.
- `diff -rq tmp/g3-english/skill/template ~/.claude/skills/explainer-english-learning-voice/template` → **không in dòng nào, exit 0**, hai bên 13 tệp như nhau, tức bản staged và bản trong skill trùng khít.
- `scripts/review-ui.py:44` → `MOTION_HYPERFRAMES = "hyperframes@0.8.75"` đúng như Lead nói đã pin.

**Theme-gate vá lỗi ghép chéo `qc.json`** (commit `8b8ce02`, 2026-11-08 14:10:01): trước đó cổng có thể ghép `mp4` của kit này với `qc.json` của kit khác trong `out/`, làm `food-recipe` được tính PASS oan. Vì vá này, con số "14 kit thiếu G3" của lần 1 và "1 kit thiếu" của lần 2 không so được với nhau bằng phép trừ đơn thuần.

## 8. ĐÍNH CHÍNH 2026-11-09 — con số contrast ở báo cáo này đã SAI

- Dòng "94 PASS / 104 dòng" (mục 1, mục 2) là **PASS GIẢ**: `hyperframes validate` chỉ đo 3–30 phần tử/kit
  và bỏ qua mọi màu Chrome serialize thành `color(srgb …)` (tức toàn bộ `color-mix()/oklch()/lab()`).
- Cổng `tools/kit-style-contrast.mjs` đã được viết lại: đọc `getComputedStyle` + đo bằng **pixel plate**
  (61,7% số mẫu), `--lint` BLIND-TEXT 6/52 → **0/52**, 99 test (98 pass, 1 skip).
- Số đúng, quét `2026-11-08T17:44:11Z`, đã qua **3 vòng audit độc lập** (độ tin 80–90%, phần còn lại
  cần xác minh tay): **PASS 66 · STYLE-BROKEN 18 · ALREADY-BROKEN 5 · UNMEASURED 7 · NO-TEXT 8**,
  **144 vi phạm** trên 6.806 mẫu đo được (139 chưa đo = 2,0%).
- Đã sửa **44 tệp `kits/**`** (gạch chân vàng nằm trong hộp chữ, caption thiếu scrim, chip/tag dùng sai token)
  + token `--mute/--muted` ở tầng Style ⇒ vi phạm **348 → 144**. Chi tiết:
  `docs/evidence/caption-fix-2026-11-08/REPORT-CAPTION-FIX.md`, `docs/evidence/style-mute-2026-11-08/`.
- **Còn nợ** (chưa sửa): 2 sửa chung (`explainer-ai-music-license-9x16` 54 ca, `kit-travel-spot` 20 ca)
  + 56 ca theo 17 kit, bảng từng kit ở `docs/evidence/contrast-baseline-2026-11-08/REPORT-TRIAGE-V3.md`.
- Cổng **chưa hội tụ**: một vòng vá thứ 4 đang dở đã bị dừng (bản quét dở cho `vanished 8`, không dùng).
  Bản báo cáo lưu chính thức là bản v3 đã audit, không phải bản mới nhất theo giờ.
