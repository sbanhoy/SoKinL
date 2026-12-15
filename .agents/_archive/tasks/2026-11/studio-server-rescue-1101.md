# Task: server.mjs — intake, resume, rescue.zip, /api/queue, 429, ghi atomic

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=60
risk=normal
approved_by=lead
resource=normal
depends_on=studio-error-journal-1101
subagents=no
approved_at=2026-11-01T10:40+07:00
write_scope=sokinl-ai/app/server.mjs
write_scope=sokinl-ai/app/projects.mjs
write_scope=sokinl-ai/app/tools/simple-draft.mjs
write_scope=sokinl-ai/app/rescue.mjs
qc=node --check sokinl-ai/app/server.mjs
qc=node --check sokinl-ai/app/projects.mjs
qc=node --check sokinl-ai/app/rescue.mjs
-->

## Mục tiêu
Người dùng bấm Dựng mà lỗi thì **không mất nguyên liệu**, xem được **vị trí hàng đợi**, **chạy tiếp từ bước lỗi**,
và **tải bản cứu hộ** khi render không xong.
Đọc `.agents/state/STUDIO-RESILIENCE-2026-11-01.md` §3 §5 §7 §8. Dùng `app/error-map.mjs`, `app/job-journal.mjs`,
`app/scheduler.mjs` (runner đã có `runner.scheduler`/`runner.journal` sau task jobs).

## Việc phải làm
1. **Intake trước, làm sau**: trong `POST /api/quickstart`, ghi `data/intake.json`
   `{prompt, product, kit, style, length, files:[{name,size}], clientId, createdAt}` **trước** khi gọi
   `createProject`/draft (project chưa có → ghi sau khi có id, nhưng phải chạy trước mọi bước nặng; nếu
   createProject ném lỗi thì trả 200 kèm `intake` trong body để UI không mất chữ).
   Thêm `GET /api/projects/:id/intake` → `{intake|null}`.
2. **Cookie client**: set `sokinl_client` (uuid v4, `HttpOnly`? không — UI không cần đọc; dùng `SameSite=Lax; Path=/; Max-Age=1 năm`)
   nếu request chưa có; mọi `runner.create` truyền `meta.clientId`.
3. **`POST /api/projects/:id/run`** nhận thêm `{action:"resume", jobId}`: lấy job cũ từ `runner.get(jobId)` (hoặc journal),
   `skipStepIds` = các step `state:"done"|"warn"`, gọi `runner.create({..., skipStepIds})`. Không có jobId → 400.
4. **`GET /api/queue`** → đúng shape §7, lấy từ `runner.scheduler.snapshot()` + `resource-guard`
   (`freememMB`, `diskFreeMB`). `GET /api/jobs?limit=20` và `GET /api/projects/:id/jobs` → từ journal `list()`.
5. **`GET /api/projects/:id/rescue.zip`**: module mới `app/rescue.mjs` — `buildRescueZip(dir) -> {file, entries, bytes}`,
   gom `data/script.json`, `data/storyboard.json`, `data/timeline.json`, `out/captions.srt`, `out/poster.jpg`,
   `renders/*poster*`, `assets/audio/*.mp3|*.m4a` (file lớn nhất 1 cái), `snapshots/*.jpg` (tối đa 12),
   + `HUONG-DAN.txt` (tiếng Việt: còn thiếu gì, 3 cách hoàn tất: chạy tiếp / export CapCut / dựng tay).
   Tổng > 200 MB → bỏ snapshots rồi bỏ poster. Không có gì để cứu → 404 `no_artifact`. Dùng `zip` CLI như `export-capcut`.
6. **429**: khi runner ném lỗi `code` ∈ {`queue_full`,`client_busy`} → status 429, header `Retry-After`, body §7.
7. **Ghi atomic**: helper `writeJsonAtomic(path, obj)` (tmp + rename) dùng cho `script.json`, `storyboard.json`,
   `timeline-config.json`, `facts.md`, `intake.json`, `quality.json`. Áp vào `PUT /edit`, `PUT /facts`, quickstart.
8. **`pickVideo` (projects.mjs)**: bỏ qua `*.partial.mp4` và file < 100 KB; `videoPath` chỉ trả file có trong
   `renders/` hoặc `out/` đã qua `ffprobe` (dùng `statSync` size ≥ 100 KB là đủ, đừng gọi ffprobe mỗi request).
9. **Draft chịu tải**: `simple-draft.mjs` — giới hạn **2 lượt gọi LLM đồng thời** (biến module + hàng đợi nhỏ),
   quá 2 thì chờ tối đa 15 s rồi rơi thẳng về `fallback-regex` (đã có). Không đổi hành vi khi chỉ 1 người dùng.

10. **Workspace tách được**: trong `projects.mjs`, `WORKSPACE` đọc `process.env.SOKINL_WORKSPACE` (resolve tuyệt đối)
    nếu có, mặc định giữ nguyên như hiện tại. Load test sẽ chạy server trong workspace tạm để không đụng project thật.

## Acceptance (đo được)
- [ ] `node --check` 3 file sạch; `node -e "import('./sokinl-ai/app/rescue.mjs')"` không lỗi.
- [ ] `curl -s localhost:4317/api/queue | node -e "..."` trả đủ `budget/heavy/light/freememMB` (server chạy thật).
- [ ] Tạo project rỗng rồi `GET .../rescue.zip` → 404 `no_artifact`; project có script → zip mở được, có `HUONG-DAN.txt`.
- [ ] `PUT /edit` với JSON hợp lệ: sau khi ghi, `ls data/*.tmp` rỗng (không còn file tạm).
- [ ] Không sửa `web/**`, `app/jobs.mjs`, `app/kits.mjs`.

## Ràng buộc
- **Task jobs.mjs chạy song song** và có thể chưa xong: mọi chỗ cần hàng đợi phải dùng optional access
  (`runner.scheduler?.snapshot?.()`) và có fallback tối thiểu `{budget:{heavy:2,light:3},heavy:{running:[],queued:[]},light:{running:[],queued:[]}}`
  — KHÔNG import/sửa `app/jobs.mjs`.
- Giữ toàn bộ route cũ chạy y như trước; chỉ thêm field/route mới.
- `access.mjs` không đổi (vẫn 1 passcode).
- Mọi route mới phải qua `route()` hiện có, không tự dựng http server mới.

## Báo cáo cần có
Tóm tắt; danh sách route mới; bằng chứng curl ngắn; rủi ro.
