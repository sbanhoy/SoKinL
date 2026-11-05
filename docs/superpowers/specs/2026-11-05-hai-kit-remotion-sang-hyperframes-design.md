# Design — Port 2 kit Remotion (kinetic-type, app-teardown) sang HyperFrames

- Ngày: 2026-11-05
- Người quyết: anh Long, chọn **cách 2** (port sang house style) thay vì thêm backend Remotion vào studio
- Trạng thái: chờ duyệt

## 1. Ý định và lý do

Studio hiện có 40 kit trong `KIT_LIST`, 38 kit dựng được, 2 kit nằm trong `HIDDEN_KITS` vì template của chúng là project **Remotion** (`remotion.config.ts`, `src/scenes/*.tsx`), không có `index.html`. Toàn bộ 38 kit còn lại chạy engine house: HTML + CSS + JS, `window.__timelines.main`, render bằng `hyperframes` (Puppeteer chụp từng frame).

Mục tiêu: hai kit này trở thành kit hạng nhất như 38 kit kia — bấm "Dựng video" ra project 201, chạy được chuỗi step, render ra MP4, QC PASS, `HIDDEN_KITS` rỗng.

Vì sao chọn port thay vì thêm backend: hai đường cùng tồn tại nghĩa là studio phải phân nhánh ở 4 chỗ (tạo project, chạy step, render, deliver/QC). Mỗi kit Remotion mới sau này lại nhân đôi bề mặt đó. Port một lần thì engine chỉ còn một.

## 2. Goals

- `kinetic-type` và `app-teardown` ra khỏi `HIDDEN_KITS`, `POST /api/projects` trả 201 cho cả 6 style (3 style × 2 kit).
- Mỗi kit render được ≥1 video mẫu 9:16 1080×1920 @30fps, `qc.mjs` PASS, có `renders/master-9x16.mp4`.
- Giữ nguyên tên kit, id, `skillName`, danh sách style, `primaryIntent`, thời lượng ra (10–25s / 13–32s).
- `theme-gate --strict` PASS 40/40, `power-gate` PASS, `kit-scaffold-check` PASS.

## 3. Non-goals

- Không port 1:1 hiệu ứng Remotion. Cái nào DOM/GSAP làm được thì giữ, cái nào phải WebGL/Canvas nặng thì thay bằng biến thể GSAP gần nghĩa (ghi rõ trong PLAYBOOK).
- Không đổi thông điệp, không đổi cấu trúc 5 cảnh của mỗi kit.
- Không sửa `sokinl-kit-beat-motion`, không đụng tầng đóng băng `~/.claude/skills/**` (chỉ đọc).
- Không thêm kit mới, không mở slot G0.

## 4. Ràng buộc

- Tầng đóng băng read-only: template gốc ở `~/.claude/skills/agentvid-motion-{kinetic-type,app-teardown}-9x16`, chỉ copy ra `kits/kit-<id>/` rồi làm việc ở đó (đúng luật `createMode: "kit-copy"`).
- Music-only: cả hai kit `voiceDefault: null`. Nhạc phải nằm trong kit kèm license (`assets/audio/music/bgm-cc0.mp3` + `MUSIC-LICENSE.md`), không trỏ `~/music-lib`.
- Safe box 9:16 và luật chữ ≤5 từ/dòng của kinetic-type giữ nguyên (`data/aspect.json`, `review` trong theme).
- Một video = một kit; không trộn.

## 5. Các cách đã cân nhắc

| Cách | Được | Mất | Kết luận |
|---|---|---|---|
| 1. Thêm `createMode: "remotion-copy"`, viết `scripts/` chạy ở gốc project | Mở nhanh, giữ chất Remotion | Studio phải phân nhánh engine ở 4 chỗ; mỗi kit Remotion sau này lặp lại vấn đề; `node_modules` 200MB hoặc `npm ci` mỗi lần tạo | Loại (anh chọn 2) |
| **2. Port sang house style (HTML + CSS + JS + hyperframes)** | Một engine duy nhất, 40/40 kit cùng chuẩn, dùng lại bộ `scripts/lib` có sẵn | Viết lại ~4.700 dòng TSX thành ~2.500 dòng DOM/GSAP; mất vài hiệu ứng WebGL | **Chọn** |
| 3. Để yên trong `HIDDEN_KITS` | Không tốn gì | Studio mãi thiếu 2 kit; app-teardown vẫn lỗi migrate theme | Loại |

## 6. Hình dạng đích (theo `kits/kit-beat-motion`)

```
kits/kit-kinetic-type/
├── index.html                  # khung 1080×1920, nạp scenes + runtime
├── kinetic-type.css            # 3 style: neon-signal, ink-editorial, kinetic-brutal
├── fonts.css, brand.json, hyperframes.json, PLAYBOOK.md, MUSIC-LICENSE.md
├── assets/audio/music/bgm-cc0.mp3
├── assets/fonts/…              # Be Vietnam Pro, JetBrains Mono (subset)
├── data/script.json            # từ template Remotion, đổi sang schema house
├── data/timeline.json          # build-timeline.mjs sinh
├── data/storyboard.json, data/theme.json, data/aspect.json, data/timeline-config.json
├── scenes/kinetic-type-scenes.js   # 5 cảnh, mỗi cảnh 3 biến thể style
├── runtime/motion-runtime.js, scene-registry.js, brand-signature.js
├── scripts/                    # chép từ kit-beat-motion (bộ lib/, render-and-verify, snapshot, review-*)
└── renders/master-9x16.mp4
```

`app-teardown` cùng khung, thêm `assets/packshot/device-core.png` + `scenes/app-teardown-scenes.js` (5 cảnh: hero-macro, exploded, hud-specs, detail-cut, outro-logo) và `scripts/cutout-packshot.mjs` giữ lại từ kit gốc.

## 7. Hợp đồng dữ liệu

- `data/script.json`: giữ nội dung mẫu của template gốc, chuyển khoá sang schema house (`scenes[]` có `id`, `type`, `start`, `duration`, `text[]`), `language: "vi"`.
- `data/theme.json`: schema chuẩn như `kits/kit-woodcut-film` — `title, defaultLanguage, narration: "none", sceneTypes, fonts, review, base, skill_name, aspect, defaultStyle, styles{3}, brand, transitionTypes`. `voices` rỗng (music-only).
- `data/aspect.json`: copy nguyên từ kit gốc (đã có safe box).
- Timeline: `scripts/build-timeline.mjs` sinh `data/timeline.json` từ script + `timeline-config.json`, cùng định dạng kit khác để `render-and-verify` đọc được.

## 8. Luật tách (G2) so với kit gần nhất

`kit-beat-motion` cũng là chữ động music-only. Khác biệt bắt buộc giữ:

| | beat-motion | kinetic-type |
|---|---|---|
| Đơn vị dựng | cue theo phách, 1 style brutalist | 5 cảnh kể chuyện cố định: hook word → quote → số liệu → payoff → outro |
| Số style | 1 | 3 (neon, mực biên tập, brutal) |
| Ràng buộc chữ | không | ≤5 từ/dòng, safe box, 1 ý/dòng |
| Đầu vào | cue list + beat grid | 1 từ khoá, 1 quote 8–14 từ, 1–3 số, 1 câu chốt |

`app-teardown` tách với `kit-product-launch`/`product-promo` ở chỗ: bắt buộc packshot + ≥3 specs thật + 3–5 lớp bóc tách, camera Z-axis, HUD đo.

## 9. Cổng kiểm (đo được)

1. `node tools/kit-gate/theme-gate.mjs --strict` → 40 kit, PASS.
2. `node tools/power-gate.mjs --check kits/kit-kinetic-type` (và `app-teardown`) → PASS.
3. `node tools/kit-scaffold-check.mjs` (nếu nhận đường dẫn) → PASS.
4. `curl -X POST /api/projects` cho 6 tổ hợp kit×style → tất cả 201, không 409/500.
5. Render thật: mỗi kit 1 video (kinetic-type 15s, app-teardown 20s), `qc.mjs` PASS, có `renders/master-9x16.mp4`.
6. `HIDDEN_KITS` rỗng; `/api/kits` trả 40.
7. `bash tools/impeccable-agent.sh check kits/kit-<id>/index.html` cho phần UI 9:16.

## 10. Chia giai đoạn

- **P1 — kinetic-type (pilot).** Dựng khung + 5 cảnh + 3 style + scripts + nhạc CC0. Chạy đủ 7 cổng. Đây là mẫu để đánh giá chất lượng port.
- **P2 — app-teardown.** Cùng khung, thêm cutout packshot và HUD; migrate theme.
- **P3 — mở cửa.** Xoá 2 id khỏi `HIDDEN_KITS`, chạy lại 6 POST + 1 render/kit, cập nhật PLAYBOOK + `learnings`.

Không làm P2 trước P1: nếu chất lượng port P1 không đạt, cách làm phải sửa, làm trước chỉ nhân đôi công.

## 11. Ai thi công

Worker free đều đang chết: Gemini `gem-task` báo chưa đăng nhập Antigravity; `command-code beam:free` hết hạn mức, reset 7:00. Ba lựa chọn:

- **A (rẻ nhất):** anh chạy `agy` trong Terminal đăng nhập Google một lần, rồi em giao P1 cho `gem-task` (0đ, 2 slot).
- **B:** chờ 7:00 sáng command-code reset.
- **C:** em viết trực tiếp trong chat này — đúng nhưng tốn token anh trả, và dễ vượt ngưỡng context giữa P1.

Đề xuất A. Design này chốt xong thì bước tiếp là `writing-plans` chia P1 thành task nhỏ có acceptance đo được.

## 12. Rủi ro

| Rủi ro | Ứng phó |
|---|---|
| Port mất chất (Remotion dùng filter/WebGL mà GSAP không có) | Ghi rõ trong PLAYBOOK hiệu ứng nào thay bằng gì; QC bằng ảnh frame thật, không tự nhận |
| `hyperframes@0.8.75` render 15s quá lâu trên máy này | Đo trước bằng 1 lần render 5s, chốt ngân sách thời gian trước khi làm P2 |
| Font Be Vietnam Pro + JetBrains Mono chưa có bản subset trong kit | Đóng gói như kit-beat-motion, kiểm license OFL |
| Nhạc CC0 tự sinh nghe dở | Dùng lại quy trình `compose-synth-music.mjs` của kit gốc, đo loudnorm như unboxing |
| Anh đổi ý giữa P1 | Dừng ở ranh giới cảnh, không để nửa vời trong `kits/` |
