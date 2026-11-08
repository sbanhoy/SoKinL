# QC BIG UPDATE v12: báo cáo bằng chứng

- Chạy lúc: **2026-11-08T12:48–13:35+0700** (lượt QC đầu 12:48–12:53, hai phép đo lại chạy nền 12:56–13:35) (mọi số dưới đây lấy từ output của chính phiên này, không suy từ trí nhớ)
- Máy: Mac mini · cwd `/Users/luongthanhvanlong/VScode/Content Creater`
- Git HEAD: `94e55d9` (workspace có sửa đổi chưa commit sẵn từ trước, không do QC này tạo)
- Studio: `http://127.0.0.1:4317` · PID 31626 đang LISTEN · `/health` trả 200
- Tổng kết: **21 PASS / 2 FAIL trên 23 hạng mục** (13 nhóm lệnh theo task `task-6`)
- **Đo lại THẬT lúc 12:56–13:35 cùng ngày** (không dùng `--report`): contrast 2 346 giây (39 phút, 104 dòng), pixel 750 giây (12,5 phút, 52 kit). Bảng dưới đã thay bằng số đo lại; kiểm chéo chi tiết ở mục 1.1.

## 1. Bảng kết quả

| # | Hạng mục | Lệnh đã chạy | Kết quả thật (output) | Kết luận |
|---|---|---|---|---|
| 1 | Unit test cổng contrast | `node --test tools/kit-style-contrast.test.mjs` | exit 0 · `tests 56` · `pass 55` · `fail 0` · `skipped 1` · `cancelled 0` · `duration_ms 72.5` | **PASS** |
| 2 | Contrast 52 kit × 2 style | `node tools/kit-style-contrast.mjs --both-styles --surface-report` (đo thật, 2 346 giây, 12:56:47 → 13:35:53) | exit 0 · summary `{"pass":94,"styleBroken":0,"alreadyBroken":0,"noData":0,"unmeasured":0,"total":104,"vanished":0,"stuck":0,"noText":10,"sample":94}` · file `KIT-STYLE-CONTRAST.json` sinh lúc `2026-11-08T06:35:53Z` · thêm dòng `NO-TEXT: 10 dòng không có phần tử chữ để đo — mặc định ra khỏi mẫu số (mẫu số 94/104)` | **PASS** |
| 3 | Lint màu literal + đo mù | `node tools/kit-style-contrast.mjs --lint` | exit 0 · `lint: 0/52 kit còn màu literal trùng palette gốc` · `màu chữ đo mù: 6/52 kit có khai báo màu chữ không đo được (color-mix/color/lab/oklch/hwb)` | **PASS** (kèm 6 ngoại lệ nhóm B) |
| 4 | Pixel: Style có đổi màu thật | `node tools/kit-style-pixels.mjs --all --style midnight-launch` (đo thật, 750 giây, 12:56:04 → 13:08:34) | exit 0 · `Ghi sokinl-ai/docs/KIT-STYLE-PIXELS.json · tổng 52 kit = PASS 49 · PASS-SWAPPED 0 · NO-EFFECT 3 · INVERTED 0` · file sinh lúc `2026-11-08T06:08:34Z` | **PASS** (kèm 3 ngoại lệ nhóm A) |
| 5 | Coverage nguồn màu 41 kit | `node tools/kit-style-coverage.mjs` | exit 0 · `41/41 kit có nguồn màu đi theo FrameJam Style "midnight-launch"` · cảnh báo `⚠ property, review chỉ có bàn giao palette (data/theme.json) — renderer chưa đọc, DSH cần nối bước render.` | **PASS** (kèm nợ nhóm C) |
| 6 | CSS var trong kits | `node sokinl-ai/app/tools/kit-css-vars.mjs --path kits --fix-nested` | exit 0 · `DRY-RUN: 0/298 file cần đổi · 0 mã hex · 0 rgba · 0 token phụ · 0 màu blend · 0 nền trắng→surface · 0 alias kit` | **PASS** |
| 7 | Cổng kit G0–G3 | `node tools/kit-gate/theme-gate.mjs --strict` | **exit 1** · `41 kit · 41/41 qua cổng G0+G1` · `Thiếu G3 (14 kit): farm, tech, comic, product-promo, profile-intro, english-learning, life-problem, property, review, saas-demo, website-build-reel, food-recipe, book-summary, science-paper (đều "chưa có mp4")` · `KẾT LUẬN: FAIL 14 lỗi` | **FAIL** |
| 8 | Power gate (vũ khí GSAP/3D) | `node tools/power-gate.mjs --check .` | exit 0 · `Vũ khí đã kích hoạt (5)`: GSAP Core/Timeline · GSAP Plugins · MotionTiers V5 · Three.js/WebGL · Seek-safe Frame Engine · `GSAP Gate: 0 error, 0 warn` · `KẾT LUẬN: PASS` · 1 đề xuất: thiếu `sokinl-kit.json`/`spec.md`/`project.json` | **PASS** |
| 9 | Impeccable a11y/typography | `bash tools/impeccable-agent.sh check sokinl-ai/web` | wrapper exit 0 **nhưng** `findings: 79` · `KẾT LUẬN: FAIL (có lỗi a11y/cỡ chữ)` · 8 lần `11px body text` (index.html 4, workmap.html 4) · 1 `low-contrast` placeholder `4.1:1 (need 4.5:1)` ở studio-scroll-demo.html | **FAIL** |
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

**Nhóm C: `property` và `review`**: cổng coverage báo "chỉ có bàn giao palette (data/theme.json) — renderer chưa đọc". Em kiểm lại thực tế: **hai thư mục `~/.claude/skills/agentvid-property-9x16` và `~/.claude/skills/agentvid-house-review-9x16` KHÔNG có `theme.json`, không có `data/theme.json`** (chỉ có `template/`, và với review thêm `SKILL.md`). Nghĩa là nợ thật lớn hơn mô tả trong task: phải **tạo** lớp token trước, rồi mới nối renderer. Đây là tầng đóng băng `~/.claude/skills/**` nên chờ lệnh anh Long.

## 4. Việc còn phải làm

1. **Cổng kit FAIL 14 kit thiếu G3** (chưa có mp4 mẫu): farm, tech, comic, product-promo, profile-intro, english-learning, life-problem, property, review, saas-demo, website-build-reel, food-recipe, book-summary, science-paper. Cần render 1 video mẫu/kit rồi chạy lại `theme-gate.mjs --strict` để về exit 0.
2. **Impeccable FAIL**: 79 findings trên `sokinl-ai/web`, nặng nhất là 8 chỗ chữ 11px (index.html, workmap.html) và 1 low-contrast 4.1:1 ở studio-scroll-demo.html. Chưa sửa vì task này là QC, không sửa code.
3. **Nhóm C**: tạo `theme.json` cho `property` + `review` và nối `tools/map-video` / `tools/house-review/build.mjs` đọc token. Chờ anh Long cho lệnh động vào tầng đóng băng.
4. **Nhóm B**: dọn 6 khai báo `color-mix()` ở thuộc tính `color` (hoặc đổi phép đo sang `getComputedStyle().color`) để `--lint` về `0/52`.
5. ~~Lệch tài liệu~~ **ĐÃ SỬA 2026-11-08:** `KIT-STYLE-PIXEL-PROOF.md` từng ghi 7 kit NO-EFFECT (số 07/11), nay đã sửa về **3** theo số đo lại, kèm bảng 4 kit đã lên PASS (website-build-reel, test6-product-promo-9x16, nha-toi-ban-mat-ong-rung, kit-mascot-3d) và số Δ mới. Số BLIND-TEXT trong doc cũng sửa 11/52 → **6/52**.
6. **`classification`/`unsupportedReason` không có trong JSON là có chủ đích, không phải doc sai:** `KIT-STYLE-PIXEL-PROOF.md` §8 đã ghi `mergeReport()` dựng lại toàn bộ object báo cáo nên chạy `--all` sẽ xoá hai khoá đó. Lần đo lại 08/11 xác nhận đúng như vậy. Bảng ở mục 3 của doc là nguồn lâu bền để gắn lại; muốn tự động thì phải sửa `mergeReport()`, không phải sửa doc.

## 5. Ghi chú phương pháp

- **Hai lệnh 2 và 4 giờ là đo thật, không còn `--report`.** Bản QC trước chỉ in lại báo cáo lưu (`--report`); lần này Lead duyệt ghi đè nên đã chạy đủ: contrast `--both-styles --surface-report` (2 346 giây) và pixel `--all --style midnight-launch` (750 giây). Mốc thời gian thật: `KIT-STYLE-CONTRAST.json` sinh `2026-11-08T06:35:53Z` (13:35 giờ VN), `KIT-STYLE-PIXELS.json` sinh `2026-11-08T06:08:34Z` (13:08 giờ VN), `KIT-SURFACE-STUCK.json` sinh `06:35:53Z`.
- **Contrast phải chạy `--both-styles`** mới so được với mốc 104 dòng. Chạy trần `node tools/kit-style-contrast.mjs` chỉ quét 1 style (Style tối) ra 52 dòng, mẫu số khác, không so trực tiếp được. Lần chạy đầu của em bị đúng lỗi này, đã dừng sau 6 giây, chưa ghi báo cáo, rồi chạy lại bằng `--both-styles`.
- **Kiểm chéo số cũ:** 104/104 dòng contrast không lệch verdict, không lệch ratio quá 0.5; 52/52 kit pixel không lệch verdict; chỉ `kit-woodcut-film` lệch Δ (-0.359 → -0.449, vẫn PASS). Chi tiết ở mục 1.1.
- **Các lệnh khác vẫn đọc/đo trực tiếp trong phiên:** 1, 3, 5, 6, 7, 8, 9, 11, 12, 13. Riêng lệnh 7 (theme-gate) và 9 (impeccable) vẫn FAIL như bản trước, không đo lại vì không thuộc phạm vi task này.
- Lệnh 6 `--fix-nested` không kèm `--write` là DRY-RUN, không ghi file nào; đã xác nhận `0/298 file cần đổi`.
- Lần này **có ghi đè 5 tệp báo cáo** theo write_scope Lead duyệt: `KIT-STYLE-CONTRAST.json`, `KIT-STYLE-CONTRAST.md`, `KIT-SURFACE-STUCK.json`, `KIT-STYLE-PIXELS.json`, `KIT-STYLE-PIXEL-PROOF.md`. Không sửa code, không đụng `kits/`, không `git add`/`commit`, không dùng `scope-claim`.
