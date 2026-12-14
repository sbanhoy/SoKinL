# Task: SOKINL HOUSE V3.3 — Control Tower: workflow board + site report + market intel + health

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
approved_at=2026-10-26T12:40+07:00
write_scope=sokinl-house/server/**
write_scope=sokinl-house/scripts/test-site-report.mjs
write_scope=sokinl-house/scripts/test-workflow.mjs
write_scope=sokinl-house/scripts/test-health.mjs
write_scope=sokinl-house/scripts/test-chat-facts.mjs
write_scope=sokinl-house/scripts/stability-check.mjs
write_scope=sokinl-house/README-V3.3-OPERATIONS.md
qc=cd sokinl-house && node --check server/index.mjs
qc=cd sokinl-house && node --check server/chat.mjs
qc=cd sokinl-house && node --check server/telegram.mjs
qc=cd sokinl-house && node --check server/site-monitor.mjs
qc=cd sokinl-house && node --check server/health.mjs
qc=cd sokinl-house && node --check server/workflow.mjs
qc=cd sokinl-house && node --check server/dispatch.mjs
qc=cd sokinl-house && node --check server/agents-state.mjs
qc=cd sokinl-house && node scripts/test-site-report.mjs
qc=cd sokinl-house && node scripts/test-workflow.mjs
qc=cd sokinl-house && node scripts/test-health.mjs
qc=cd sokinl-house && node scripts/test-chat-facts.mjs
qc=cd sokinl-house && node scripts/stability-check.mjs --json
qc=cd sokinl-house && node scripts/test-v3-team.mjs
qc=cd sokinl-house && node scripts/test-p0f.mjs
qc=cd sokinl-house && node scripts/test-telegram-v3.mjs
-->

## Mục tiêu
Anh Long sẽ test hệ thống với các câu hỏi thật (mục 4 của chỉ thị). Task này bổ sung "control tower" server-side để các câu đó có câu trả lời **dựa trên dữ liệu thật, nhanh, trung thực**, trên cả UI và Telegram:
1. Hệ thống chạy ngầm có ổn không? (health)
2. Giao việc từng phòng/nhân viên thế nào, phòng ban giao tiếp ra sao, làm sao biết task done, ai kiểm? (workflow board + definition of done + message bus)
3. Ví dụ thật: "báo cáo tình hình trang editor.kimminso.com xem hoạt động tốt không? cần update gì không? thị trường có gì mới cần học không?" (site report + market intel + CEO chat grounded facts)

## Input / bối cảnh (đọc trước)
- `sokinl-house/server/index.mjs` (routes, auth cookie — endpoint mới phải cùng kiểu auth như `/api/state`), `chat.mjs`, `telegram.mjs`, `agents-state.mjs`, `dispatch.mjs`
- `sokinl-house/server/telegram.mjs` có `report channel` `-1004484046022`, daily 08:00, `TELEGRAM_MOCK=1` để test
- `~/.cloudflared/config.yml`: editor.kimminso.com + studio.kimminso.com → 127.0.0.1:4317 (app SoKinL AI `sokinl-ai/app/server.mjs`, log /tmp/sokinl-main.log), flow.kimminso.com → 4318; house.kimminso.com → 7787 (chính house)
- Registry task thật: `data/tasks/*.json` + `.agents/tasks/*.md`; kết quả run: `.agents/runs/<id>/RESULT.md` + `RESULT.json` (có `qc` wrapper), lịch sử ở `server/history.mjs`
- Roster V3: `roster.v3.json` (4 phòng P1..P4, 13 nhân sự)
- Sự thật cần phơi ra: 3 launchd `com.sokinl.house`, `com.sokinl.house-tunnel`, `com.sokinl.agy-worker` (KeepAlive); editor app 4317 KHÔNG có launchd (start tay qua /tmp/sokinl-main.pid) → đó là update item thật.

## Việc phải làm
### A. `server/site-monitor.mjs` (mới)
- Registry domain: `editor.kimminso.com`, `studio.kimminso.com` (→4317), `flow.kimminso.com` (→4318), `house.kimminso.com` (→7787).
- `probeSite(domain)`: fetch https (follow redirect) → `http_status`, `final_url`, `latency_ms`, `title`, `is_login_page`, TLS cert còn bao nhiêu ngày (`tls.connect` tới host:443, `getPeerCertificate().valid_to`), local TCP port alive (net.connect timeout 1.5s), tunnel process alive (`ps -axo pid,command` lọc `cloudflared tunnel run` — dùng execFile, timeout 3s), app info (process start time qua `ps -o lstart= -p <pid>` từ /tmp/sokinl-main.pid hoặc port listener, log file size + đếm dòng ERROR/WARN 200 dòng cuối /tmp/sokinl-main.log).
- `getUpdateItems(domain)`: 2–5 mục **thật, có bằng chứng** dạng `{id,title,evidence,owner}`. Nguồn hợp lệ: file `server/*.mjs` (hoặc `sokinl-ai/app/*.mjs`) mtime mới hơn process start → "cần restart để áp code mới"; process không có launchd → "chưa tự khởi động lại"; `node --version` vs ràng buộc engines; `npm outdated --json` trong `sokinl-house`/`sokinl-ai` (timeout 20s, lỗi mạng → bỏ qua); log có ERROR; TLS sắp hết hạn < 21 ngày; dist mới hơn process. KHÔNG bịa.
- `getMarketIntel()`: lấy tin thật, cache 30 phút trong `SOKINL_RUNTIME_DIR` (fallback os.tmpdir), timeout 4s/mục, lỗi mạng → `{available:false, items:[], error}`:
  - Hacker News Algolia: `https://hn.algolia.com/api/v1/search_by_date?tags=story&numericFilters=created_at_i>{now-7d}&query=AI video` + `query=AI agent` → top 5 theo points.
  - GitHub search: `https://api.github.com/search/repositories?q=ai+video+editor+created:>{now-30d}&sort=stars&order=desc&per_page=5` (UA header bắt buộc) → top 3.
- `buildSiteReport(domain)` gộp tất cả, có `summary_lines` tiếng Việt.

### B. `server/health.mjs` (mới) — `getSystemHealth()` trả `{ok, level: ok|warn|fail, generated_at, checks:[{id,label,level,detail}], summary:{uptime_sec, pid, node, rss_mb, disk_free_gb, log_mb}}`, cache 10s, tổng thời gian < 3s:
- server: uptime (process.uptime), /api/state loop; telegram: enabled/polling/`last_poll_at` age giây (warn >90, fail >300), report channel configured, daily_summary; daemon: `.agents/queue` count, `.agents/STOP`, run đang working (đọc `.agents/runs`, không gọi agy); services: `launchctl list` có 3 label (execFile timeout 2s), cloudflared tunnel house process; ports 7787/4317 TCP; ollama 11434 TCP (+ có model `gemma4:e4b-it-qat` qua /api/tags nếu <1.5s); storage: disk free GB, server.log MB (warn >50MB).
- TCP check bằng `node:net` (không dùng lsof).

### C. `server/workflow.mjs` (mới) — "giao việc & ai kiểm":
- `DEFINITION_OF_DONE = {done: 'Run RESULT status=done VÀ toàn bộ qc= của wrapper pass VÀ task không risk=high (risk=high cần anh duyệt)', checker: 'Wrapper QC tự động (độc lập, không tin lời worker) + CEO gate duyệt nháp; P4 audit định kỳ', evidence: 'RESULT.md + RESULT.json.qc + path artifact'}`
- `getWorkflowBoard()`: đọc `data/tasks/*.json` (registry draft), `.agents/tasks/*.md` (spec), `.agents/runs/*/RESULT.md|json` (kết quả), `.agents/state`, lịch sử → trả `{definition_of_done, counts, tasks:[{id,title,dept,dept_name,dept_color,status: draft|queued|running|verifying|done|failed, assignee:{dept_lead_name, employees_count, engine:'Gemini pool'}, created_by, approved_by, started_at, finished_at, duration_sec, run_id, qc:{pass,total,all_pass}, tokens, evidence:{result_path, artifact_paths}, verified_by}], groups:{draft,queued,running,done,failed}}`. Map trạng thái thật từ meta/recovery, KHÔNG bịa task.
- `MESSAGE_BUS` (`data/messages.jsonl` qua safe-fs/runtime-paths có sẵn): `appendDeptMessage({from_dept,to_dept,task_id,text})` validate dept ∈ p1..p4|ceo|anh|all, text ≤500 ký tự; `listDeptMessages(limit)`. Sự kiện vòng đời (CEO giao → phòng nhận → phòng báo xong + bằng chứng QC → CEO/QC xác nhận) **suy ra từ dữ liệu thật** khi board build (không tự append rác).
- `buildWorkflowReply()` trả text ngắn tiếng Việt cho chat/Telegram: counts, ai giao ai nhận, ai kiểm, 3 việc gần xong/fail.

### D. Grounded chat — `chat.mjs`
- Thêm `detectFactIntent(text)` + `buildFactReply(text)` (export để test): nếu text chứa domain (regex host) → site report domain đó; nếu chứa "hệ thống/chạy ngầm/sức khỏe/server ổn" → health; "giao việc/task/đã xong chưa/phòng ban/ai kiểm" → workflow; "thị trường/có gì mới/cần học" → market. Trả lời **deterministic không gọi LLM** (< 8s, provider `'facts'`, không tốn quota), tiếng Việt, có mốc thời gian `HH:mm`, ≤ 250 từ, nêu rõ số liệu thật + 2–3 đề xuất hành động + gợi ý phân công phòng (P1 thị trường/nội dung, P4 kỹ thuật). Message mẫu BẮT BUỘC trả đúng: `báo cáo tình hình trang editor.kimminso.com xem hoạt động tốt không?, cần update gì không? thị trường có gì mới cần học không?`
- Trong `handleChatRequest`: nếu `detectFactIntent` → trả ngay `{reply, clarify:null, plan:{...dept đề xuất...}, provider:'facts', latency_ms, report?}`; giữ nguyên nhánh agy/local cho câu khác. Response thêm field `facts:{kind, generated_at}` (UI sau này dùng). Không phá rate-limit hiện có.
- `getFallbackResponse` giữ nguyên.

### E. Routes — `index.mjs` (auth như `/api/state`):
- `GET /api/health` → health; `GET /api/site-report?domain=` → site report (default editor.kimminso.com); `GET /api/workflow` → board; `GET /api/messages?limit=` → messages (max 50); `POST /api/dept-message` body JSON → append + trả message; validate; lỗi 400 rõ ràng. Không cache endpoint (trừ health 10s nội bộ).

### F. Telegram — `telegram.mjs`
- Lệnh mới (help cập nhật): `/suckhoe` (health), `/viec` (workflow board), `/site [domain]` (site report, default editor.kimminso.com), `/thitruong` (market intel).
- Text tự do: nếu `detectFactIntent` khớp → gửi câu trả lời facts (format Telegram: escape Markdown đúng, chia ≤ 3800 ký tự); không khớp → luồng chat cũ.
- Báo cáo task xong vào kênh report: thêm dòng "Người kiểm: QC wrapper độc lập — x/y pass" + "Người giao: CEO/AI · Người nhận: <phòng>".
- Daily summary thêm 2 dòng: sức khỏe hệ thống (level + check fail nếu có) + editor.kimminso.com (HTTP + latency). Test với `TELEGRAM_MOCK=1`, KHÔNG gửi tin thật.

### G. Test + docs (mới)
- `scripts/test-site-report.mjs`: gọi `buildSiteReport('editor.kimminso.com')` assert schema + editor live `http_status ∈ [200,302]` + local port alive + updates là mảng + market có `available` boolean; in bảng gọn; tổng < 45s; chạy được cả khi mạng ngoài lỗi (market unavailable vẫn pass).
- `scripts/test-workflow.mjs`: dùng temp dir (`SOKINL_DATA_DIR`/`SOKINL_RUNTIME_DIR`) + fixture registry/RESULT → assert map trạng thái draft/running/done, `qc.all_pass`, `verified_by`, messages append/list + validate chặn dept lạ.
- `scripts/test-health.mjs`: assert checks đủ id, level hợp lệ, `generated_at`, tổng < 5s; 7787 alive = ok trong môi trường hiện tại.
- `scripts/test-chat-facts.mjs`: assert `detectFactIntent` cho 4 loại + câu mẫu; `handleChatRequest(câu mẫu, {skipRateLimit:true})` trả `provider==='facts'`, reply chứa `editor.kimminso.com`, có mục update + thị trường, latency < 8000ms, KHÔNG spawn agy.
- `scripts/stability-check.mjs [--json]`: gọi health 3 lần cách 2s, in bảng + jitter; exit 0 nếu level ≠ fail, exit 1 nếu fail; dùng được trong launchd/cron sau này.
- `README-V3.3-OPERATIONS.md`: hướng dẫn anh test: chat UI + Telegram (4 lệnh mới), cách đọc board (giao/nhận/kiểm/done), definition of done, endpoint list + mẫu curl (có cookie), cách chạy stability-check, xử lý sự cố (restart launchd).

## Acceptance (đo được)
- [ ] `node --check` 8 file server pass; 4 test mới + `stability-check.mjs --json` exit 0.
- [ ] Không phá `test-v3-team.mjs`, `test-p0f.mjs`, `test-telegram-v3.mjs`.
- [ ] `buildSiteReport('editor.kimminso.com')` trả dữ liệu thật: editor live 200/302 + app 4317 alive + ít nhất 1 update item thật (vd editor app không có launchd) — in ra trong RESULT.md.
- [ ] `buildFactReply` cho câu mẫu chạy < 8s, không gọi agy, nội dung có số liệu thật + thị trường.
- [ ] Không gửi tin Telegram thật khi test; không restart service; không sửa file ngoài write_scope; không build/`dist`.
- [ ] JSON result đúng schema; tóm tắt ≤600 ký tự.

## Ràng buộc
- Song song với task decor (`sokinl-house/src/**`, `dist/**`, `scripts/shot-v3.mjs`) — TUYỆT ĐỐI không ghi các path đó; không `npm install`; không đổi `vite.config.js`, launchd plist, `.agents/config.env`.
- Live server 7787 đang chạy code cũ — test import module trực tiếp hoặc dùng port phụ 7811 + tmp dir, KHÔNG restart launchd (task golive sau sẽ restart).
- Secrets (bot token…) không in ra log/RESULT.
- Thời gian tối đa 50 phút; nếu quá, ưu tiên A + D + E (câu test mẫu) trước, F/G sau.

## Báo cáo cần có
Tóm tắt; file đã ghi; output câu mẫu (reply thật); bảng health; update items thật của editor; QC (lệnh + kết quả); rủi ro; next.
