# Task: Trang Vận hành (chỉ đọc, chỉ trong Tailscale) + bản tin (Đợt 1.5 + 1.6)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=35
risk=normal
approved_by=anh Long ("Duyệt, làm Đợt 1" — 14/11/2026; ARCHITECTURE.md §5)
approved_at=2026-11-14T00:50+07:00
resource=light
subagents=no
write_scope=tools/ops/**
write_scope=.agents/runs/c15-ops/**
qc=node --check tools/ops/summary.mjs && node --check tools/ops/ops-server.mjs && node --check tools/ops/brief.mjs
qc=node tools/studio-ci/checks/check-ops.mjs
qc=node --test tools/ops/
qc=bash tools/impeccable-agent.sh check tools/ops/web
-->

## Mục tiêu
Anh Long muốn nhìn được studio đang làm gì (ai gõ câu gì, kit nào, chọn bằng LLM hay bộ từ khoá, duyệt AI pass/fail, hỏng vì sao) mà không phải đọc log. Trang **chỉ đọc**, **không public**: chỉ nghe ở `127.0.0.1` và IP Tailscale `100.108.187.23`, cổng 4320, KHÔNG thêm vào Cloudflare tunnel. Bộ kiểm `tools/studio-ci/checks/check-ops.mjs` của Claude kiểm đúng từng điểm dưới đây — đọc nó trước khi làm.

## Dữ liệu (đọc file, không gọi studio trừ `/api/queue`)
- `<root>/.studio/jobs/*.json` (+ `<id>.log` cùng tên). Trường dùng: `id, projectId, action, state, startedAt, endedAt, error, meta`. Câu người dùng gõ: `meta.intake.prompt` của job `quickstart`; job `auto-build` lấy câu từ job `quickstart` cùng `projectId`. Kit: `meta.kit || meta.kitId || meta.intake.kit`. `reviewVerdict`: lần khớp CUỐI của `/^verdict: (pass|fail)/m` trong `.log`, không có thì `null`.
- `<root>/.studio/route-log.jsonl` (task khác sẽ tạo; thiếu file thì coi rỗng): `{at, clientId, prompt, kit, source:"llm"|"rules", ms}`.
- `<root>/.agents/state/llm-usage.jsonl` (cổng LLM sẽ ghi; thiếu thì rỗng): `{at, caller, model, ok, status, ms, attempts, empty, ...}`.
- Hàng đợi: `GET ${STUDIO_BASE||"http://127.0.0.1:4317"}/api/queue` (lỗi thì `null`). Ổ trống: `fs.statfsSync(root)`.

## File phải tạo
1. `tools/ops/summary.mjs`: `export async function buildSummary({ dataRoot, days = 1, now = Date.now(), queue })` trả:
```
{ generatedAt, window:{from,to,days},
  totals:{jobs, done, failed, cancelled, running, medianBuildSec},   // running = running|queued
  jobs:[{id, action, projectId, startedAt, endedAt, state, kit, prompt, reviewVerdict, error, durationSec}],  // mới nhất trước, tối đa 200
  alerts:[{kind, at, projectId, message}],
  route:{total, llm, rules}, llm:{calls, byModel:{<model>:n}, emptyRate, okRate},
  kits:[{kit, builds, failed}],   // chỉ job auto-build
  queue, disk:{freeGB} }
```
   Cửa sổ: job có `startedAt >= now - days*86400000`. Cảnh báo (`kind`): `route-rules-fallback` (mỗi dòng route-log `source:"rules"`), `review-fail-delivered` (auto-build `done` mà `reviewVerdict:"fail"`), `duplicate-submit` (2 job quickstart cùng `clientId` + cùng câu sau khi trim/gộp khoảng trắng/chữ thường, cách nhau ≤ 120 s), `long-job` (running/queued quá 20 phút), `disk-low` (< 10 GB).
2. `tools/ops/ops-server.mjs`: Node `http` thuần. Env: `OPS_PORT` (4320), `OPS_BIND` (mặc định `127.0.0.1,100.108.187.23`; địa chỉ nào bind lỗi thì ghi log và bỏ qua, KHÔNG bao giờ bind `0.0.0.0`/`::`), `OPS_DATA_ROOT` (mặc định workspace). Chỉ `GET`: `/` → `web/index.html`; `/api/summary?days=N` (N 1–30) → JSON; còn lại 404; method khác → 405. Không phục vụ file nào khác.
3. `tools/ops/web/index.html`: 1 file, tiếng Việt, không tải gì từ ngoài, tự làm mới 30 s, chọn 1/7 ngày. Khối: Hôm nay (số job, xong/hỏng/đang chạy, thời gian dựng trung vị) · Cảnh báo · Bảng job (giờ, câu người dùng gõ, kit, trạng thái, duyệt AI, lỗi) · Chọn kiểu (LLM vs bộ từ khoá) · LLM (số gọi theo model, tỉ lệ rỗng) · Kit (build/hỏng) · Hàng đợi + ổ trống. **Chỉ dùng `textContent`/`createElement`** để đưa dữ liệu vào trang (câu người dùng gõ có thể chứa HTML độc). Đọc được ở 390 px.
4. `tools/ops/brief.mjs [--days 1]`: in ≤ 12 dòng tiếng Việt từ `buildSummary` (số job, hỏng vì gì, cảnh báo nổi bật, % DS). Chỉ in, không gửi đi đâu.
5. `tools/ops/*.test.mjs` (node --test) cho `buildSummary`. `tools/ops/README.md` ≤ 30 dòng: chạy tay `node tools/ops/ops-server.mjs`, mở `http://100.108.187.23:4320` qua Tailscale.

## Cấm
- Chỉ ghi trong `write_scope`. Mã trong `tools/ops/` không ghi file, không gọi LLM. Không tạo LaunchAgent/plist (việc của anh). Không sửa Cloudflare. Không sửa `tools/studio-ci/**`, `sokinl-ai/**`.
- Không để server chạy sau khi xong task (tắt mọi tiến trình đã mở).

## Acceptance
- [ ] 4 lệnh `qc=` pass. RESULT.md ≤ 40 dòng (kèm output của `brief.mjs --days 1` trên dữ liệu thật).
