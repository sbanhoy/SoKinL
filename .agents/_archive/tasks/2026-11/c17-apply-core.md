# Task: Nối lõi pipeline + lớp phủ Engine Motion v2 vào studio (mặc định TẮT) (Đợt 2B)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=40
risk=normal
approved_by=anh Long ("Làm Đợt 2" — 14/11/2026; ARCHITECTURE §3.5 chuyển dần bằng cờ)
approved_at=2026-11-14T16:10+07:00
resource=light
subagents=no
write_scope=sokinl-ai/app/core-apply.mjs
write_scope=sokinl-ai/app/core-apply.test.mjs
write_scope=sokinl-ai/app/projects.mjs
write_scope=sokinl-ai/app/server.mjs
write_scope=sokinl-core/core.json
write_scope=.agents/runs/c17-apply-core/**
qc=node --check sokinl-ai/app/core-apply.mjs && node --check sokinl-ai/app/projects.mjs && node --check sokinl-ai/app/server.mjs
qc=node tools/studio-ci/checks/check-apply-core.mjs
qc=node --test sokinl-ai/app/core-apply.test.mjs
qc=cd sokinl-ai && node --test app/*.test.mjs
qc=bash tools/studio-ci/server-smoke.sh
qc=node tools/studio-ci/checks/check-dedupe.mjs && node tools/studio-ci/checks/check-content-review.mjs
-->

## Bối cảnh
- Lõi: `sokinl-core/pipeline/` (`MANIFEST.json` có `targets` = đường dẫn đích trong project cho từng file lõi). Lớp phủ: `sokinl-core/engines/motion/overlays/<kit>/**` (đường dẫn y như trong project; `roles.json` chỉ dùng để đo, KHÔNG chép). Task khác đang sửa lớp phủ — chỉ ĐỌC thư mục đó lúc chạy.
- Project được tạo bằng COPY từ template (`projects.mjs` `createProject`, 3 nhánh: kit-copy ~466-481, template-copy ~508-516, mặc định `new-project.mjs`). Template ở `~/.claude/skills/**` là tầng đóng băng — KHÔNG sửa; lõi áp SAU khi tạo.

## Việc phải làm
1. `sokinl-ai/app/core-apply.mjs` (bộ kiểm `check-apply-core.mjs` kiểm đúng API):
   - `readCoreConfig(coreRoot)` → đọc `<coreRoot>/core.json` MỖI LẦN gọi; thiếu/hỏng → `{enabledKits: [], pipeline: true, overlays: true}`.
   - `applyCore(projectDir, kitId, { coreRoot = <WS>/sokinl-core, force })` — đồng bộ, **không bao giờ throw** (lỗi → `{applied:false, reason}`): `force:"v1"` → không làm gì; `force:"v2"` → áp; không có `force` → áp khi `kitId ∈ enabledKits`. Áp = (a) với mỗi file trong MANIFEST, mỗi `target` mà project ĐANG CÓ → chép bản lõi đè lên (tạo thư mục nếu cần cho file phụ thuộc mà file lõi import); (b) chép `overlays/<kit>/**` trừ `roles.json`; (c) ghi `data/engine.json` = `{engine:"motion-v2", core: <sha256 MANIFEST.json>, kit, files:[đường dẫn đã chép], at}`. Trả `{applied, reason, scripts, overlays, engine}`.
2. `projects.mjs` `createProject({ ..., engine })`: sau khi project tạo xong (mọi nhánh), gọi `applyCore(dir, kitId, { force: engine === "v1" || engine === "v2" ? engine : undefined })`; ghi kết quả vào log/`project` trả về nếu tiện; lỗi không làm hỏng việc tạo project.
3. `server.mjs` route `POST /api/quickstart`: đọc `body.engine`, chỉ nhận `"v1"`/`"v2"` (khác → bỏ qua), truyền vào `createProject`. Không đổi gì khác (giữ chặn trùng, research, content-review).
4. `sokinl-core/core.json` = `{"enabledKits": [], "pipeline": true, "overlays": true}` — **mặc định tắt cho mọi kit** (Claude bật từng kit sau A/B).
5. `core-apply.test.mjs` (node --test, thư mục tạm).

## Cấm
- Chỉ ghi trong `write_scope`; trong `projects.mjs`/`server.mjs` chỉ chèn đúng các điểm trên. Không sửa `sokinl-core/pipeline/**`, `sokinl-core/engines/**`, template kit. KHÔNG restart dịch vụ. Không tạo project thật trên cổng 4317. Không gọi LLM.

## Acceptance
- [ ] 6 lệnh `qc=` pass. RESULT.md ≤ 30 dòng: vị trí chèn (file:dòng), cách xử lý file phụ thuộc.
