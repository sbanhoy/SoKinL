# STUDIO KIT #9 — Big canvas mind map (30/10/2026)

- **Kit**: `agentvid-motion-big-canvas-mindmap-9x16` v1.3.0 · nguồn `~/Downloads/agentvid-motion-big-canvas-mindmap-9x16 (1).zip` (sha256 `3ed4a55de69897118f805f72502280cf3a26cdf93128608c9d2428aa8c8a65a5`, 130 file).
- **Trạng thái**: cài đặt + white-label + đăng ký studio 9 kit + golive public — **xong**, verify bằng lệnh bên dưới.
- **Ai làm**: Gemini worker chạy task `.agents/tasks/kit9-mindmap-install-golive-1030.md` nhưng **blocked** — app Gemini chạy trong sandbox chỉ thấy workspace, không đọc được `~/Downloads` (zip nằm ngoài), nên DSH làm tiếp phần cơ học (rsync kit, white-label, registry, golive) và verify.

## Đã làm
1. **Cài kit**: rsync bản zip 30/10 vào `~/.claude/skills/agentvid-motion-big-canvas-mindmap-9x16` → **134 file** (gồm 21 file mới so bản staging 27/10: `scripts/lib/shared-audio/**`, `compose-synth-music.mjs`, `review_animatic.py`, `review_cuts.py`, `plain_language_checks.py`, `template/runtime/camera-transitions.js`, tests…).
2. **White-label SoKinL AI**: `brand.default.json` giữ nguyên identity SoKinL AI (colors gốc), 3 logo + watermark trong `assets/brand/` **và** `template/assets/brand/` = md5 khớp `sokinl-brand/assets` (`c2393f92…`, `450fc1a4…`, `9a83f1e0…`, `72592486…`); thay text AgentVid → SoKinL AI trong SKILL.md/references/template (22 chỗ), 0 `AgentVid` còn ở SKILL.md/references; các identifier kỹ thuật (`agentvid-motion-*`, env `AGENTVID_HOME`) giữ nguyên theo luật.
3. **Smoke**: `node <kit>/scripts/new-project.mjs /tmp/kit9-smoke-1030 --language=vi` → exit 0, có `data/script.json`, brand "SoKinL AI", voice vieneu/Hải Đăng. `node --check` toàn bộ scripts = 0 lỗi.
4. **Playbook**: `~/.claude/skills/sokinl-kit-big-canvas/SKILL.md` (đã có từ staging 27/10, khớp kit v1.3: 90–180s, 1 hub + 6–10 nhánh, voice VieNeu). Router `~/.claude/skills/sokinl-video/SKILL.md`: **8 → 9 kit** (description, bảng, luật 1 video = 1 kit).
5. **Đăng ký studio**: `app/kits.mjs` (id `big-canvas`, 9 steps thật của kit), `app/router.mjs` (style/label/music/getMissing), `web/index.html` (thẻ 09 "Kiến thức & hướng dẫn" 5 kit), `web/app.js` (badge MINDMAP/BIG CANVAS MIND MAP), `web/simple.js` (style/placeholder/label). **Không sửa `web/studio-3d-live.html`**, 8 kit cũ nguyên vẹn.
6. **Test local 4399**: `/api/kits` = 9; tạo project `big-canvas` OK (`duration 148`, style `sketch-mindmap-canvas`, voice Hải Đăng); xoá project test sau khi verify.
7. **Golive**: `bash sokinl-ai/go-live.sh` (đã kill 4317 cũ trước) → server 4317 + named tunnel; public sống lại.

## Bằng chứng (chạy lại được)
```bash
curl -s http://127.0.0.1:4317/api/kits | python3 -c "import sys,json;ids=[x['id'] for x in json.load(sys.stdin)];print(len(ids),ids)"
# → 9 ['farm','tech','comic','option-compare','explainer','product-promo','profile-intro','english-learning','big-canvas']
curl -s -o /dev/null -w '%{http_code}\n' https://studio.kimminso.com/            # → 200
curl -s -o /dev/null -w '%{http_code}\n' https://studio.kimminso.com/index.html  # → 200
curl -s http://127.0.0.1:4317/api/kits | grep -c big-canvas                      # → 1
test -f ~/.claude/skills/sokinl-kit-big-canvas/SKILL.md && echo OK
node ~/.claude/skills/agentvid-motion-big-canvas-mindmap-9x16/scripts/new-project.mjs /tmp/smoke-bc --language=vi
```
Ảnh chụp trang chủ sau golive: `sokinl-ai/docs/apple-1030-home-1440.png` (bản mới có Apple-design layer).

## Backup / rollback
- **Backup studio trước khi sửa**: `agentvid-kits-2026-10/backup/sokinl-ai-code-pre9kit-20261030-1156.tgz` (tar `sokinl-ai/app` + `sokinl-ai/web`).
- **Rollback studio** (nếu kit #9 làm hỏng registry):
  ```bash
  cd "Content Creater"
  tar xzf agentvid-kits-2026-10/backup/sokinl-ai-code-pre9kit-20261030-1156.tgz -C .
  lsof -ti tcp:4317 | xargs kill; bash sokinl-ai/go-live.sh
  ```
- **Rollback tầng skill**: `mv ~/.claude/skills/agentvid-motion-big-canvas-mindmap-9x16{,.bak}` + `mv ~/.claude/skills/sokinl-kit-big-canvas{,.bak}` (router `sokinl-video` phục hồi bằng git nếu cần — file ngoài repo nên không có git).
- **Lưu ý**: studio home `sokinl-ai/web/studio-3d-live.html` đã được DSH sửa (Apple-design layer) **sau** backup → rollback tgz sẽ mất layer đó; muốn rollback UI thì lấy bản `apple-design` trong git/session khác, không dùng tgz pre9kit cho file này.

## Rủi ro / lưu ý
- Zip trùng tải hôm nay (`product-promo (1)`, `explainer (1)`) **byte-identical** với bản đã cài → không cài lại (md5 `81adcf88…`, `65e43ce8…`).
- Kit #9 không xuất hiện trên lưới 8 thẻ trang chủ (giữ nguyên bố cục đã chốt); nó nằm trong registry `/api/kits`, wizard `/index.html` và trang chuyên sâu.
- Kênh public sống phụ thuộc Mac bật + tunnel; nếu 530 → chạy lại `bash sokinl-ai/go-live.sh`.
- Render thật của kit #9 cần HyperFrames + VieNeu (đã có sẵn trên máy); chưa render video mẫu — nếu muốn có ảnh bìa cho thẻ/wizard cần render 1 video mẫu ~90–180s (chưa làm trong task này).

## 8. Video mẫu + poster thẻ 09 — XONG 2026-10-30 12:5x

- Project: `big-canvas-sample-9x16/` (kit #9, brand SoKinL AI, voice VieNeu Hải Đăng). Nội dung tự viết: **"Một video AI gồm những gì"** — hub + 6 nhánh (ý tưởng, kịch bản, giọng đọc, nhạc nền, hình, kiểm tra), 402 từ ≈ 96,6 s voice một take, 8 scene.
- Artifact: `out/master-9x16.mp4` (1080×1920 · 30 fps · **100,5 s** · H.264/AAC 48k) + `out/master-9x16-social.mp4` + `out/poster.jpg` (frame t=86,0) + `out/qc-report.txt` + `out/qc/contact-sheet.jpg`; poster thẻ: **`sokinl-ai/web/thumbs/big-canvas.jpg`** (618×1100, crop 900×1600 quanh bản đồ) — HTTP 200 cả `127.0.0.1:4317` và `studio.kimminso.com`.
- QC: `build-timeline` → "storyboard: all anchors spoken"; `hyperframes check` **0 error, 0 warning** (13 info = sticky recap che map, chủ đích); render gates **ok hết** (size/fps/duration/audio/loudness −14,2 LUFS/true peak −2,3 dBTP/no black); `qc-video.sh` 9 pass, 1 warn (bitrate 833 kbps — giấy tĩnh, chấp nhận).
- Mix: lần đầu `musicDb=0.5` (theo example) → nhạc chỉ **1,8 dB** dưới giọng; sửa `musicDb=-3` → **5,3 dB** (đúng 4–6 dB), remux audio vào master + social, verify lại −14,2 LUFS.
- Chưa lên lưới 8 thẻ (giữ bố cục đã chốt) — cần anh duyệt nếu muốn hiện.
- Lệnh dựng lại + thời gian: xem `big-canvas-sample-9x16/README.md` (~6–8 phút).

## 9. Test Safari thật cho Apple layer — XONG 2026-10-30 12:5x

- **Safari thật** (không phải Chromium): Safari 27 / WebKit 605.1.15 trên macOS 26. WebDriver bị chặn ("Allow remote automation" phải bật tay) nên dùng **harness same-origin iframe** (`tools/safari-apple-1030.html`) tự chạy assert và ghi `document.title` → đọc bằng AppleScript.
- Kết quả: **26 PASS / 0 FAIL**. blur(22px) saturate(180%) áp thật lên header; `@supports (transition-timing-function:linear(0,1))` đúng (easing `linear(0 0%, 0.29 9%, 0.65 …)`); apple-rise chạy; `:has()` hỗ trợ; focus-visible; 8 thẻ/4 cột desktop, 390px dồn 1 cột, `scrollWidth == innerWidth`; footer trong khung; 3 block prefers-reduced-motion/-transparency/-contrast parse được; `:active` press feedback có.
- Bằng chứng: `sokinl-ai/docs/safari-1030-real-harness.png` (harness + 2 iframe), `sokinl-ai/docs/safari-1030-home-1440.png` (home trong Safari thật).
- **Chưa test iOS thật**: máy không có Xcode/iOS Simulator (`xcode-select` = CommandLineTools), không có iPhone/iPad cắm qua USB. Audit CSS (WebKit-safe) cho iOS: **thiếu `safe-area-inset`** (notch/home bar) và **input 15px** ở 390px → iOS sẽ tự zoom khi focus. Đề xuất khi có thiết bị: cắm iPhone → Safari trên Mac → Develop ▸ [iPhone] ▸ trang; hoặc thêm 2 fix trên (đổi CSS mobile, cần duyệt vì đụng bố cục mobile).

## 10. Poster thẻ 09 hiện trong wizard + fix iOS — XONG 2026-10-30 13:0x (anh duyệt "b")

- **Poster lên thẻ 09** (`web/index.html` + `web/simple.css`): khối `.kit-preview` của riêng `data-kit="big-canvas"` dùng ảnh `/thumbs/big-canvas.jpg` (9:16) làm nền, ẩn `kp-word`/`kp-rule`, `kp-index` + `kp-meta` thành plate tối (`9:16` / `90–180s` 2 dòng). Thẻ 09 nằm riêng một hàng nên nới cột preview **74 → 130 px** (grid `132px minmax(0,1fr)`) cho bản đồ đọc được; 8 thẻ còn lại **không đổi**. Ảnh: `sokinl-ai/docs/apple-1030-wizard-card9-1440.png`, `…-390.png`; Safari thật: `docs/safari-1030-card9.png`.
- **iOS hardening** (`web/studio-3d-live.html`, chèn cuối block Apple layer, không đổi desktop): `html{-webkit-text-size-adjust:100%;text-size-adjust:100%}`; `@media (max-width:700px){.chat .chatbar input{font-size:16px}}` (hết auto-zoom khi focus); `touch-action:manipulation` cho nút/thẻ (bỏ trễ 300 ms). **Không** thêm `viewport-fit=cover`/`env(safe-area-inset)` vì máy chưa test được iOS thật — làm khi có thiết bị (đổi bố cục mobile cần đo lại).
- **Verify lại toàn bộ**: Safari thật **26 PASS / 0 FAIL**, note `input font ≥16px · 16px` (trước là 15px); `qc-ux-home-1029.sh` PASS, `qc-apple-1030.mjs` PASS, `e2e-guide-1029.mjs` ALL PASS, `qc-guide-data.mjs` ok (8 kiểu/32 bước). Harness giữ ở `tools/safari-apple-1030.html`; ảnh wizard chụp bằng `tools/shot-wizard-1030.mjs` (mới).

## 11. Review gate A+B độc lập cho video mẫu — XONG 2026-10-30 13:38

- Cầu worker Gemini Flash sống lại (probe `PONG-C`); giao 2 task: `bigcanva-review-gates-1030` (tự chạy gate script — **fail**: worker đẩy `review-ui.py --capture` ra nền rồi hết lượt, status `unparsed`) → sửa chiến thuật: DSH chạy capture trước, giao `bigcanva-review-stamp-1030` (chỉ đọc + tick + stamp) → **done**.
- Kết quả: `review/gates.json` có **A: pass**, **B: pass** (reviewer `gemini-3.8-flash-high (worker)`, `reviewer-kind model`, author `lead (DSH)`, 13:38); `content-review.md` 6/6 mục + `ui-review.md` 5/5 mục đã tick kèm bằng chứng; `plain-retell.json` 8 scene. Gate A/B script gốc: 0 error / 0 warning.
- Verify độc lập (không tin lời worker): `python3 scripts/review-gate.py require --project . --gates A,B` → `review gates OK` (exit 0); `status` = `A: pass; B: pass; C: stale/missing`.
- **Bẫy gặp phải**: ① `review-ui.py` cần **Pillow** — system `python3` không có, phải chạy bằng bundled python (`~/.dsh/dsh-runtimes/.../python3`); ② worker tự chạy script dài/nền là hỏng lượt → luôn tách: DSH chạy script cơ học, worker chỉ đọc + kết luận + stamp.
- Còn lại: **gate C** (xem frame MP4 + đối chiếu gate B) — khuyến nghị, chưa stamp.

## Việc tiếp theo
1. [x] Render video mẫu big-canvas + poster (mục 8).
2. [x] Handoff `HO-20261030-1146-studio-attach-images` (đã đóng, ALL PASS 9/9).
3. [x] Test Safari thật cho Apple layer + fix iOS verifiable (mục 9–10).
4. Còn lại: **iOS thật** (cần iPhone/iPad hoặc Xcode Simulator) để chốt safe-area/`viewport-fit=cover`; **nạp credit Gemini worker** (429 toàn bộ 30/10).

## 12. Gate C + review đủ A/B/C — XONG 2026-10-30 13:53

- **Điều kiện**: gate C chỉ stamp được trên MP4 do `review-gate.py render` / `render-and-verify --require-review` tạo (có `review/render-receipt.json` với `artifactSha` + `inputsSha`). Vì vậy đã **render lại** với guard (A/B đã pass): gates ok hết (1080×1920 · 30 fps · 100,5 s · −14,2 LUFS · peak −2,3 dBTP · 0 black), `receipt written`, social; cập nhật `out/master-9x16.mp4`, `out/master-9x16-social.mp4`, `out/poster.jpg` (t=86,0), qc-video 9 pass/1 warn.
- **Bundle gate C** (`scripts-local/make-gatec-bundle.py` → `review/gatec/`): 9 frame thật từ MP4 (hook t=2,0 · 7 scene ở cuối scene · recap t=88,8 · outro t=98,9) + `transcript.txt` (thoại từng scene + 84 caption chunk kèm mốc) + `gateB-approved.txt`.
- **Worker** (`bigcanva-gateC-1030`, done 252 s): đọc 9 frame + transcript, đối chiếu gate B, ghi `review/gatec/gate-c-review.md` (11/11 mục tick), **stamp C pass** (reviewer `gemini-3.8-flash-high (worker)`, kind model ≠ author `lead (DSH)`, artifact `renders/sokinl-ai.mp4`).
- **Verify độc lập**: `status` = `A: pass; B: pass; C: pass`; `require --gates A,B,C` → `review gates OK` (exit 0); `artifactSha` khớp file thật; receipt tồn tại.
- Video mẫu giờ **đủ 3 gate độc lập** — đủ điều kiện dùng cho demo công khai/owned channel, và đủ `--purpose sale` nếu sau này bán kit.
