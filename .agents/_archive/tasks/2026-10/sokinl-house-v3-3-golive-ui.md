# Task: SOKINL HOUSE V3.3 — UI điều phối + GOLIVE + E2E demo cho anh test

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=45
risk=high
approved_by=anh
resource=normal
depends_on=
subagents=no
approved_at=2026-10-26T13:15+07:00
write_scope=sokinl-house/src/scene-v3/ApiV3.js
write_scope=sokinl-house/src/scene-v3/HudV3.jsx
write_scope=sokinl-house/src/scene-v3/CheoChatV3.jsx
write_scope=sokinl-house/src/scene-v3/TaskBoardV3.jsx
write_scope=sokinl-house/src/v3.css
write_scope=sokinl-house/dist/**
write_scope=sokinl-house/scripts/shot-v3.mjs
write_scope=sokinl-house/scripts/test-e2e-v33.mjs
write_scope=sokinl-house/scripts/send-telegram-demo.mjs
write_scope=sokinl-house/scripts/test-decor.mjs
write_scope=sokinl-house/server/**
write_scope=sokinl-house/README-V3.3-GOLIVE.md
write_scope=.agents/reports/**
write_scope=.agents/state/HANDOFF-chat.md
qc=cd sokinl-house && npm run build
qc=test -f sokinl-house/dist/v3.html
qc=cd sokinl-house && node scripts/test-decor.mjs
qc=cd sokinl-house && node scripts/test-chat-facts.mjs
qc=cd sokinl-house && node scripts/test-site-report.mjs
qc=cd sokinl-house && node scripts/test-workflow.mjs
qc=cd sokinl-house && node scripts/test-health.mjs
qc=cd sokinl-house && node scripts/test-v3-team.mjs
qc=cd sokinl-house && node scripts/test-p0f.mjs
qc=cd sokinl-house && node scripts/test-e2e-v33.mjs
qc=cd sokinl-house && node scripts/stability-check.mjs
qc=test -s .agents/reports/v3-final-desktop.png
qc=test -s .agents/reports/v3-final-board.png
qc=test -s .agents/reports/v3-final-chat-report.png
qc=test -s .agents/reports/v3-final-board-task.png
qc=test -s .agents/reports/v3-final-mobile.png
qc=test -s .agents/reports/GOLIVE-V3.3.md
-->

## Mục tiêu
Anh Long đã duyệt golive ("xong thì cho golive luôn") sau khi decor (task decor-density) và backend control tower (task controltower) xong. Task này: (1) làm UI để anh **thấy và test được trên web**: giao việc cho phòng, bảng việc done/ai kiểm, sức khỏe hệ thống, chat CEO trả lời báo cáo editor.kimminso.com; (2) **golive** bản V3.3 lên `house.kimminso.com`; (3) E2E chứng minh cả 3 câu test mục 4 của anh chạy thật trên UI + Telegram.

## Bối cảnh (đọc trước, tóm tắt state hiện tại)
- V3.2 live tại `127.0.0.1:7787` + `https://house.kimminso.com` (launchd `com.sokinl.house`, KeepAlive; tunnel `com.sokinl.house-tunnel`).
- Task song song vừa xong: decor V3.3 (`src/scene-v3/*`, `dist/`) + control tower server (`server/site-monitor.mjs|health.mjs|workflow.mjs`, `chat.mjs` provider `facts`, routes `/api/health`,`/api/site-report`,`/api/workflow`,`/api/messages`,`POST /api/dept-message`, Telegram `/suckhoe`,`/viec`,`/site`,`/thitruong`). ĐỌC các file server mới + README-V3.3-OPERATIONS.md để khớp contract thật (không đoán).
- Auth web: cookie session qua `/login` (mật khẩu `.agents/state/web-password`), dùng mẫu trong `scripts/shot-v3.mjs`.
- Dữ liệu: `/api/state?v=3`, `/api/history`, `/api/result`…; roster 13 người trong `roster.v3.json`.

## Việc phải làm
1. **Client API** (`ApiV3.js`): thêm `fetchHealth()`, `fetchWorkflow()`, `fetchSiteReport(domain)`, `fetchMessages()`, `postDeptMessage(payload)`, `createCommand(payload)`, `dispatchTask(payload)` — an toàn lỗi (trả null/[]), timeout 10s.
2. **Bảng việc / Điều phối** (`TaskBoardV3.jsx` mới + nút trong `HudV3.jsx`, mobile floating):
   - Poll `/api/workflow` mỗi 5s; nhóm Chờ duyệt / Đang chạy / Chờ kiểm / Đã xong / Lỗi; mỗi dòng: màu+phòng, tiêu đề, người nhận (trưởng phòng + số nhân sự), thời gian, `QC x/y pass`, dòng **"Ai kiểm: Wrapper QC độc lập + CEO gate"**; badge màu theo trạng thái; empty state "Chưa có việc — giao từ chat CEO".
   - Tab **Giao tiếp**: list `/api/messages` (CEO↔phòng, phòng↔phòng); cho chọn phòng gửi → phòng nhận → nhập nội dung → gửi (`POST /api/dept-message`) để demo giao tiếp chéo phòng.
   - Footer/hover hiện `definition_of_done` lấy từ API.
3. **Health badge** (trong `HudV3.jsx`): poll `/api/health` 15s; chấm xanh/vàng/đỏ + text ngắn (ok: "Hệ thống ổn"; warn: "Cảnh báo n"); click mở chi tiết checks (telegram polling, tunnel, editor app, daemon, disk). Mobile vẫn thấy.
4. **Chat CEO** (`CheoChatV3.jsx`):
   - Hàng chip nhanh trên input: `Báo cáo editor.kimminso.com`, `Sức khỏe hệ thống`, `Bảng việc hôm nay`, `Thị trường AI có gì mới` → bấm là gửi đúng câu mẫu của anh.
   - Reply có `facts` (provider `facts`): render card "SỐ LIỆU THẬT · HH:mm" gọn (HTTP, latency, update items, market headlines) — text thuần, không XSS.
   - Reply có `plan` dept p1..p4: card kế hoạch + nút **"Giao việc"** → `POST /api/command` (tạo draft) rồi nút **"Duyệt & chạy"** → `POST /api/dispatch`; hiển thị trạng thái + task_id; refresh board. Nếu API trả lỗi thiếu field → hiển thị lỗi rõ ràng, không crash UI.
   - Giữ nguyên style V3 sáng, tiếng Việt đúng dấu, không vỡ layout mobile 390px.
5. **E2E** (`test-e2e-v33.mjs`, playwright + chrome path như `shot-v3.mjs`): đăng nhập live server; assert: `/api/health` level≠fail; `/api/workflow` đúng schema; `/api/site-report?domain=editor.kimminso.com` HTTP live 200/302 + có updates/market; chat gửi câu mẫu **đúng nguyên văn**: `báo cáo tình hình trang editor.kimminso.com xem hoạt động tốt không?, cần update gì không? thị trường có gì mới cần học không?` → reply < 15s chứa `editor.kimminso.com` + có card facts; mở board thấy panel; chụp 4 ảnh: `v3-final-desktop.png`, `v3-final-board.png`, `v3-final-chat-report.png`, `v3-final-mobile.png` (>120KB). Exit 1 nếu fail.
6. **GOLIVE** (risk=high — anh đã duyệt):
   - Backup: `mkdir -p .agents/reports/backup && tar czf .agents/reports/backup/dist-v32-before-v33.tgz -C sokinl-house dist` (bỏ nếu dist quá lớn >200MB thì zip file chính).
   - `cd sokinl-house && npm run build` → `dist/v3.html`; `launchctl kickstart -k gui/$(id -u)/com.sokinl.house`; chờ 3s; `curl -sS -o /dev/null -w '%{http_code}' http://127.0.0.1:7787/v3.html` = 302; login flow test qua E2E; `curl -sS https://house.kimminso.com/` = 302 + `/login` = 200; tunnel process còn chạy; `/api/telegram/status` polling true.
   - Chạy toàn bộ test suite ở QC + `stability-check.mjs --json`; lưu output vào `.agents/reports/golive-qc.txt`.
   - Telegram evidence: `scripts/send-telegram-demo.mjs` đọc token từ `.agents/state/telegram.env` (KHÔNG in token) → gửi 1 tin báo cáo golive V3.3 + tóm tắt health + editor status vào kênh report `TELEGRAM_REPORT_CHAT_ID`, in `message_id`/`ok`; nếu lỗi quyền thì ghi rõ lỗi (không fail cả task).
7. **Tài liệu**: `README-V3.3-GOLIVE.md` (≤ 60 dòng): URL, cách test 3 câu của anh trên UI (chip nhanh) + Telegram (`/suckhoe`,`/viec`,`/site`,`/thitruong`), bảng việc đọc thế nào (ai giao/ai nhận/ai kiểm/done), rollback (`tar xzf` backup + kickstart), file log. Cập nhật `.agents/state/HANDOFF-chat.md` trạng thái V3.3 + việc chờ anh.
8. **Demo giao việc thật (bằng chứng cho câu test #2)** — sau khi golive:
   - API như UI: `POST /api/command` text `P4 kiểm tra sức khỏe hệ thống SOKINL HOUSE và ghi báo cáo ngắn vào JOB.md` (+ plan dept p4) → `task_id`; `POST /api/dispatch {task_id}` → worker Gemini chạy.
   - Poll `/api/workflow` tối đa 8 phút (20s/lần): ghi chuỗi trạng thái thật `draft → running → verifying → done|failed` kèm `qc x/y` + `verified_by`; chụp `v3-final-board-task.png` (board có task running/done). Quá 8 phút: vẫn pass nếu board hiển thị đúng running + run_id, ghi rõ trạng thái cuối.
9. **Test tự phục hồi (bằng chứng câu test #1 "chạy ngầm ổn chưa")**:
   - `kill -9` đúng PID nghe 7787 (downtime ngắn, anh đã duyệt golive) → chờ ≤20s → curl 7787 sống lại (launchd KeepAlive), `/api/telegram/status` polling true trở lại; ghi thời gian phục hồi vào GOLIVE doc. Không đụng tunnel/agy-worker.
10. **Polish fact reply (bắt buộc, nhỏ)**: hiện `site-monitor.mjs` trả `updates` lẫn cả mục không cần hành động (`tls-cert-healthy`, `node-engine-check`) làm câu trả lời loãng. Sửa: `updates` chỉ gồm mục **cần hành động** (thêm cờ `action_needed`), các mục "đang ổn" chuyển sang `notes`/`healthy_checks`; `buildFactReply` in mục update có STT 1./2./3. gọn, mục "đã ổn" 1 dòng; giữ `test-chat-facts.mjs`/`test-site-report.mjs` pass (cập nhật assert nếu cần).
11. **Hotfix được phép**: chỉ sửa tối thiểu trong `server/**` nếu E2E fail vì contract lệch; ghi rõ file + lý do trong RESULT; không đổi kiến trúc, không gửi tin Telegram rác (chỉ 1 tin demo), không xoá dữ liệu task/run.

## Acceptance (đo được)
- [ ] Build pass; live 7787 phục vụ bản mới; `https://house.kimminso.com` → 302 login, `/login` 200; telegram polling true.
- [ ] E2E `test-e2e-v33.mjs` exit 0 + 4 ảnh final >120KB; câu mẫu trả lời < 15s có số liệu editor + thị trường.
- [ ] Toàn bộ QC pass (decor, chat-facts, site-report, workflow, health, v3-team, p0f, e2e, stability).
- [ ] 1 tin Telegram golive vào kênh report thành công (message_id in ra) — hoặc ghi lỗi quyền rõ ràng.
- [ ] Demo giao việc thật chạy qua API: board có task `running` hoặc `done` + QC stamp (ảnh `v3-final-board-task.png`).
- [ ] Test tự phục hồi: kill server → sống lại ≤20s, ghi thời gian; `GOLIVE-V3.3.md` có bảng bằng chứng + hướng dẫn test; HANDOFF cập nhật.
- [ ] Không file ngoài write_scope; JSON result đúng schema.

## Ràng buộc
- Không sửa `AGENTS.md`, `COORDINATION.md`, `.agents/config.env`, launchd plist, `.agents/tasks/*` khác.
- Không xoá task/run/dữ liệu; không rotate secret; không đổi tunnel/domain.
- Giữ tương thích V2 (`/`, `/api/state` cũ) — smoke test cũ phải pass.
- 45 phút tối đa; ưu tiên: golive + E2E câu mẫu + board UI + health badge trước, tài liệu sau.

## Báo cáo cần có
Tóm tắt; file ghi; **reply thật của câu mẫu** (trích ≤10 dòng); bảng health; ảnh; kết quả Telegram message_id; QC pass/fail; rollback path; next.
