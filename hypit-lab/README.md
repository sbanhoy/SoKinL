# HYPIT LAB — trạng thái dựng lại (2026-10-31 21:40)

## Chuyện đã xảy ra
- 30/10: Hypit chạy được, đã ra **video Wi‑Fi 7 86s** (`scratch/hypit-v2/output/final-86s.mp4`, 68MB) +
  **thư viện 12 component** (`scratch/hypit-lib/`, generator `bin/generate.mjs` + QC `bin/qc.mjs`).
- 31/10 16:35: dọn máy xoá `scratch/` (2,2GB) → **mất sạch** lib + video + project.
  Không có Time Machine, không có APFS snapshot, iCloud trash rỗng → **không khôi phục được**.
- Còn lại: task spec `.agents/tasks/hypit-*.md` + RESULT trong `.agents/runs/hypit-*` (đủ để dựng lại).

## Đã dựng lại (31/10 21:35)
| Thứ | Ở đâu | Số đo |
|---|---|---|
| Source Hypit v0.3.1 | `vendor/hypit-src/` (shallow clone) | 36 MB |
| Project probe | `hypit-lab/probe/` | node_modules 136 MB |
| CLI | `@hypit/hypit@0.3.1` (local, npx --no-install) | `hypit 0.3.1` |
| Browser rasterizer | `~/.cache/hypit/` (tự tải) | 196 MB |
| Render thử | `hypit-lab/probe/output/final.mp4` | 540×960 · 8s · 30fps · h264+aac · **7,5s wall/240 frame** |

Script tái lập: `tools/hypit/bootstrap-probe.sh` (cài + copy example + build component)
rồi `tools/hypit/runtime-probe.sh` (runtime up + check + build + export).

## Bẫy phải nhớ (từ RESULT 30/10)
1. `package.json` phải có `"hypit": { "project": true }` — không thì CLI báo "No Hypit project".
2. Component trong `packages/` phải đổi `workspace:*` → version npm thật rồi `tsc` (dist/).
3. **Không** dùng `typo:Stroke` / `typo:Shadow` (phủ đen kín chữ) — vẽ chữ bằng HTML/CSS.
4. Track ID trong package là static → **không gọi lặp cùng 1 component** trong 1 timeline
   (mỗi cảnh phải dùng component khác nhau, hoặc sửa package cho id động).
5. WhisperX tiếng Việt local **hỏng** (dồn từ) → caption lấy từ SRT của kit, word-timing chia theo ký tự.
6. Output Hypit từng **tối hơn source ~40%** (nghi color range) — bản v2 đã xử lý, cần kiểm lại khi làm master.
7. Build local 0đ, không cần API key; rasterize ~30fps (86s video ≈ 88s wall).

## Đã dựng lại xong (31/10 22:00) — worker gemini-3.8-flash-high, 887s
- `hypit-lab/lib/`: 12 component (`hook`, `bar-compare`, `qam-grid`, `proof-card`, `three-cards`,
  `big-number`, `karaoke`, `tree-branches`, `compare-table`, `flow-steps`, `verdict-stat`, `outro-cta`)
  + `bin/generate.mjs` (SRT/words + plan → SVML) + `bin/qc.mjs` (LUFS/TP/black/ink/brand).
- `hypit-lab/wifi7/output/final-86s.mp4`: 1080×1920 · 30fps · 86,00s · 6,70 Mbps · AAC 69MB ·
  LUFS −14,2 · TP −1,7 · ink 56/56 · brand 87,5% · rasterize 91,9s (28,1 fps).
- So master: `tools/hypit/compare-master.sh`; vision độc lập cho **7/10 (Hypit) vs 6/10 (master)**.
- Đã gắn vào skill: `sokinl-video` 2.3.0 (mục 2b + `references/hypit-engine.md`) và 7 playbook
  `sokinl-kit-*` (mục "Đường Hypit"). Backup trước khi sửa: `.agents/backup/skills-before-hypit-20261031/`.

## Việc còn thiếu để "update các kit"
1. Dựng lại `hypit-lib/` (12 component + generate.mjs + qc.mjs) — bản cũ mất, phải viết lại (giao worker free).
2. Nối vào kit: mỗi playbook `sokinl-kit-*` thêm mục "đường Hypit", router `sokinl-video` thêm cột engine 2.
3. Render 1 video kit thật bằng Hypit để so với engine hiện tại (HyperFrames/Remotion) trước khi đổi mặc định.
