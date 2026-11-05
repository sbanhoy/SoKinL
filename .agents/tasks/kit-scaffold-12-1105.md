# Task: Dựng bộ khung tạo project cho 12 kit đang ẩn

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=75
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=allow
constitution=
approved_at=2026-11-05T06:35+07:00
write_scope=sokinl-ai/app/kits.mjs
write_scope=sokinl-ai/app/projects.mjs
write_scope=sokinl-ai/web/studio-3d-live.js
write_scope=sokinl-ai/web/studio-3d-live.html
write_scope=kits/kit-/**
qc=node tools/kit-scaffold-check.mjs
qc=node --check sokinl-ai/app/projects.mjs
qc=node --check sokinl-ai/web/studio-3d-live.js
qc=node sokinl-ai/app/tools/self-test-kits.mjs
-->

## Mục tiêu

12 kit đang bị ẩn khỏi Studio (vì `POST /api/projects` trả 500 "Cannot find module .../scripts/new-project.mjs") phải tạo được project thật, có dữ liệu mẫu và có `scripts/` để chạy pipeline. Xong thì bỏ chúng khỏi hai danh sách ẩn.

Danh sách 12 kit: `whiteboard-draw`, `system-decode`, `beat-motion`, `travel-spot`, `hiring`, `myth-busting`, `product-launch`, `english-listening`, `learning-path`, `math-formula`, `niche-explainer`, `stickman-meme`.

Ba kit **không** thuộc task này, để nguyên ẩn: `life-problem`, `footage-bum`, `unboxing`.

## Vì sao hỏng (đã điều tra, đừng đoán lại)

- 12 kit trên nằm trong `kits/kit-<id>/` (mỗi thư mục là một project chạy được: `index.html`, `data/`, `scenes/`, `scripts/`, `runtime/`).
- `kits.mjs` khai chúng với `skillName: "sokinl-kit-<id>"`, nên `skillDir(kit)` trỏ vào `~/.claude/skills/sokinl-kit-<id>` — thư mục **không tồn tại** (kit nằm trong workspace).
- `createProject()` trong `projects.mjs` chỉ biết hai đường: `createMode === "template-copy"` (copy `skillDir(kit)/template`) hoặc chạy `skillDir(kit)/scripts/new-project.mjs`. Cả hai đều không có cho 12 kit này → 500.

## Việc phải làm

1. Thêm đường tạo project thứ ba, tên `createMode: "kit-copy"`, xử lý trong `createProject()` (`sokinl-ai/app/projects.mjs`):
   - Copy chính thư mục kit (`skillDir(kit)`) sang thư mục project đích bằng `cpSync(..., { recursive: true, filter })`.
   - `filter` loại: `renders/`, `snapshots/`, `out/`, `node_modules/`, `.git/`, `assets/raw/`, file `*.mp4`, `*.wav`, `*.jpg`/`*.png` trong `assets/audio/`.
   - Sau khi copy: ghi `KIT_MARKER` như nhánh template-copy; nếu có `data/script.json` thì set `language` theo tham số; nếu kit có `data/theme.json` với `styles` thì set `style` được chọn (giữ nguyên nếu không có).
   - `skillDir(kit)` phải trả về `kits/kit-<id>` trong workspace cho các kit này. Cách gọn: thêm field `dir` (đường dẫn tương đối từ gốc workspace, ví dụ `kits/kit-whiteboard-draw`) vào từng entry trong `kits.mjs` và cho `skillDir()` ưu tiên `kit.dir` nếu có.
2. Gán `createMode: "kit-copy"` + `dir` cho 12 kit trong `sokinl-ai/app/kits.mjs`.
3. Bỏ 12 id khỏi `HIDDEN_KITS` (`sokinl-ai/app/kits.mjs`) và khỏi `HIDDEN_KIT_IDS` (`sokinl-ai/web/studio-3d-live.js`). Giữ nguyên 3 id `life-problem`, `footage-bum`, `unboxing` ở cả hai nơi.
4. Chạy `node sokinl-ai/scripts/hash-assets.mjs` (đọc từ gốc workspace: `node scripts/hash-assets.mjs` trong `sokinl-ai/`) để cập nhật `?v=` trong `studio-3d-live.html`. Không sửa tay hash.
5. Không được: sửa `~/.claude/skills/**`, xoá dữ liệu kit, đổi `KITS` id, thêm kit mới, đụng `server.mjs`.

## Acceptance (đo được)

- [ ] `node tools/kit-scaffold-check.mjs` in `KIT-SCAFFOLD PASS — 12/12 kit tạo được project và đã bỏ ẩn`, exit 0. Script này gọi thẳng `createProject()` cho từng kit, kiểm project có dữ liệu mẫu + `scripts/`, rồi xoá thư mục test.
- [ ] `node sokinl-ai/app/tools/self-test-kits.mjs` vẫn pass (không làm hỏng kit cũ).
- [ ] `node --check` sạch cho `projects.mjs`, `kits.mjs`, `studio-3d-live.js`.
- [ ] Không còn thư mục `zz-check-*` trong workspace.
- [ ] Không đụng file ngoài `write_scope`.

## Báo cáo

`RESULT.md` ghi: cách làm đã chọn, danh sách 12 kit pass, output 4 lệnh qc, file đã sửa, và bất kỳ kit nào phải xử lý riêng (kèm lý do).
