# Task: Áp IThelpdesk.md thành IT Operations Agent thật (health / backup / audit / daily brief)

<!-- meta
mode=accept-edits
effort=high
timeout_min=55
risk=normal
approved_by=lead
approved_at=2026-10-27T10:15+07:00
resource=normal
subagents=allow
write_scope=.agents/roles/it-ops/**
write_scope=tools/itops/**
write_scope=.agents/state/itops-*
write_scope=.agents/backups/**
write_scope=.agents/tasks/itops-*.md
qc=test -f .agents/roles/it-ops/ROLE.md
qc=test -f .agents/roles/it-ops/source-IThelpdesk.md
qc=test -f tools/itops/health.mjs
qc=test -f tools/itops/backup.sh
qc=test -f tools/itops/daily-brief.mjs
qc=node --check tools/itops/health.mjs
qc=node --check tools/itops/daily-brief.mjs
qc=bash -n tools/itops/backup.sh
qc=node tools/itops/health.mjs --json > /tmp/itops-health.json 2>/dev/null && node -e "const j=require('/tmp/itops-health.json'); if (!Array.isArray(j.checks)) throw new Error('checks không phải mảng'); if (j.checks.length < 6) throw new Error('cần >=6 checks, có ' + j.checks.length); if (!j.checks.every(function(c){return c.id && c.status;})) throw new Error('check thiếu id/status'); console.log('health ok: ' + j.checks.length + ' checks, overall=' + j.overall)"
qc=bash tools/itops/backup.sh --dry-run >/tmp/itops-backup-dry.log 2>&1 && grep -qi "backup" /tmp/itops-backup-dry.log
qc=node tools/itops/daily-brief.mjs > /tmp/itops-brief.md 2>/dev/null && test -s /tmp/itops-brief.md && grep -qi "tình trạng" /tmp/itops-brief.md
qc=grep -qE "L0|L1|L2|L3|L4" .agents/roles/it-ops/ROLE.md && grep -qi "evidence" .agents/roles/it-ops/ROLE.md
-->

## Mục tiêu

Công ty **không có bộ phận R&D/IT riêng** → dựng **AI IT Operations Agent** dùng thật được trên chính chiếc Mac này (đang chạy SoKinL AI Studio + Cloudflare Tunnel), dựa nguyên văn tài liệu
`/Users/luongthanhvanlong/Downloads/IThelpdesk.md`: 10 vai trò, quyền L0–L4, vòng Observe→Diagnose→Decide→Execute→Verify→Document, evidence-first, không lộ bí mật, daily brief cho CEO.

## Input

- Nguồn bắt buộc: `/Users/luongthanhvanlong/Downloads/IThelpdesk.md` → copy vào `.agents/roles/it-ops/source-IThelpdesk.md` (giữ vĩnh viễn, không sửa).
- Hệ thống thật cần giám sát (đọc code để biết, không đoán):
  - Studio main: `node sokinl-ai/app/server.mjs` cổng **4317**; Flow app: `node sokinl-ai-flow/app/server.mjs` cổng **4318** (xem `sokinl-ai/go-live.sh`).
  - Public: `https://editor.kimminso.com` (+ `/login`), `https://flow.kimminso.com`.
  - Tunnel: process `cloudflared tunnel run sokinl-ai`, config `~/.cloudflared/config.yml`.
  - Data dự án: đọc `sokinl-ai/app/projects.mjs` để biết thư mục workspace/projects thật.
  - Secret KHÔNG được đọc/in/backup: `sokinl-ai/.access-token`, `sokinl-ai/LIVE-URLS.txt`, `sokinl-ai-flow/.access-token`, `.agents/state/qoder.env`, `.agents/state/telegram.env`, `.agents/state/web-*`.
  - Log: `/tmp/sokinl-main.log`, `/tmp/sokinl-flow.log`, `/tmp/tunnel-named.log`.

## Việc phải làm

1. `.agents/roles/it-ops/ROLE.md` (tiếng Việt, ≤ 2 trang): sứ mệnh; 10 vai trò con (helpdesk, system, network, security, monitoring, backup/DR, automation, asset/knowledge, change/risk, IT ops manager) — mỗi vai trò 3–5 bullet áp dụng cho hệ thống Mac/Studio này; bảng quyền L0–L4 → hành động cụ thể được phép/cấm ở đây (vd L2 = restart studio 4317/4318 theo runbook; L3 = đổi firewall/passcode; L4 = xoá backup/data); approval gate với DSH/CEO (anh Long); vòng lặp 6 bước bắt buộc; quy tắc evidence-first + no-secret + reversible-first; template báo cáo sự cố; KPI; lộ trình 4 giai đoạn (observe → assisted → controlled automation → autonomous) **chỉ mở quyền sau khi test**.
2. `tools/itops/health.mjs` (Node ≥20, **read-only, không restart gì**):
   - Contract output: `node tools/itops/health.mjs --json` → JSON `{ "generated_at": ISO, "overall": "pass|warn|fail", "checks": [ { "id", "label", "status": "pass|warn|fail", "detail" }, ... ] }` (≥8 checks), exit code 0 luôn (report, không fail process). Không `--json` → in bảng gọn + 1 dòng tóm tắt.
   - Checks: cổng 4317/4318 (GET localhost `/login`), public editor + flow (HTTPS `/login`, timeout 6s), process cloudflared tunnel, dung lượng đĩa (<85% warn, <92% fail), RAM available, tải CPU, log size bất thường, độ mới backup gần nhất trong `.agents/backups/` (warn nếu >48h), git dirty files trong repo (warn nếu >50), `gflow auth` cookie presence (đọc trạng thái, KHÔNG in token; nếu thiếu → warn "Flow chưa đăng nhập").
   - Không curl URL chứa token; không đọc nội dung secret.
3. `tools/itops/backup.sh` (bash, `--dry-run` được):
   - Backup: thư mục data/projects của studio (tìm đúng từ `projects.mjs`), `.agents/catalog/**` (nếu có), `.agents/RND.md` (nếu có), `.agents/state/qoder-usage.csv`, `AGENTS.md`, `.agents/tasks/**`, `.agents/qoder/runs/*/RESULT.md` (chỉ RESULT, không prompt).
   - Đích `.agents/backups/YYYY-MM-DD-HHMM/` + tar.gz; **loại trừ** mọi secret theo danh sách trên (`*.env`, `.access-token`, `LIVE-URLS.txt`, `*.json` chứa PAT...), ghi manifest + sha256; retention giữ 14 bản gần nhất, `--dry-run` chỉ in kế hoạch; có `--restore-test <file.tar.gz>` kiểm tra tar mở được và đếm file (không ghi đè dữ liệu thật).
4. `tools/itops/daily-brief.mjs`: đọc health + backup mới nhất → in **Daily IT Operations Brief** tiếng Việt 8 mục (tổng thể, dịch vụ trọng yếu, sự cố, backup, bảo mật, chờ duyệt, chi phí/credit Qoder + Gemini, việc tiếp theo), ghi rõ "chưa có dữ liệu"/"chưa xác minh" khi thiếu; không in log thô, không in secret.
5. `tools/itops/audit.mjs` (hoặc .sh): append-only audit log `.agents/state/itops-audit.log` dạng JSONL có hash-chain (`prev` sha256) + CLI `append "<action>" "<result>"`; thêm verify chuỗi (phát hiện sửa/xoá).
6. `tools/itops/test-itops.sh`: chạy health --json (validate schema bằng node), backup --dry-run, daily-brief, audit append+verify; in PASS/FAIL từng bước, exit 0 chỉ khi tất cả pass. **Không** start/stop service.
7. `.agents/tasks/itops-runbook.md`: runbook ngắn cho 5 sự cố thường gặp (studio 4317 chết, flow 4318 chết, tunnel mất kết nối, Mac hết đĩa, không vào được editor) — mỗi sự cố: kiểm tra gì → hành động L1/L2 được phép → khi nào escalate L3 cho anh Long → verify sau hành động. Chỉ hành động L0/L1 tự động; L2 ghi rõ cần lệnh cụ thể và điều kiện dừng.
8. Tự chạy `bash tools/itops/test-itops.sh` đến khi pass; dán kết quả vào báo cáo.

## Acceptance (đo được)

- [ ] Tất cả `qc=` pass.
- [ ] `health --json` ≥8 checks, schema đúng, tổng thời gian < 20s.
- [ ] `daily-brief` ra ≥8 mục tiếng Việt, có mục "chờ duyệt" và "chi phí".
- [ ] `backup.sh --dry-run` liệt kê nguồn backup và **không** liệt kê file secret nào.
- [ ] `audit` phát hiện được sửa/xoá log (test verify fail khi dòng bị sửa).
- [ ] Không restart/tắt bất kỳ service nào; không đọc/in secret; không sửa `sokinl-ai/**`, `sokinl-ai-flow/**`, `~/.claude/skills/**`.
- [ ] Báo cáo JSON đúng schema.

## Ràng buộc

- Chỉ ghi trong: `.agents/roles/it-ops/**`, `tools/itops/**`, `.agents/state/itops-*`, `.agents/backups/**`, `.agents/tasks/itops-*.md`.
- Read-only mặc định; mọi thứ destructive chỉ làm `--dry-run`; bí mật tuyệt đối không đưa vào output/log/prompt.
- Không bịa số đo: số nào lấy từ lệnh thì ghi lệnh + kết quả; không lấy được ghi "chưa xác minh".
- Trả lời bằng tiếng Việt.
