# Task: Golive dry-run — audit & runbook studio SoKinL AI (READ-ONLY)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=20
risk=normal
approved_by=lead
approved_at=2026-10-23T13:20+07:00
write_scope=.agents/reports/**
qc=test -f .agents/reports/golive-dryrun-sokinl-ai.md
qc=grep -qi 'rollback' .agents/reports/golive-dryrun-sokinl-ai.md
qc=grep -qi 'backup' .agents/reports/golive-dryrun-sokinl-ai.md
qc=grep -qi 'smoke test' .agents/reports/golive-dryrun-sokinl-ai.md
qc=curl -s -o /dev/null -w '%{http_code}' --max-time 10 https://editor.kimminso.com | grep -qE '^(200|302)$'
qc=lsof -nP -iTCP:4317 -sTCP:LISTEN 2>/dev/null | grep -q node
qc=ps -p 32211 -o command= | grep -q 'sokinl-ai/app/server.mjs'
qc=ps -p 96802 -o command= | grep -q 'cloudflared tunnel run sokinl-ai'
-->

## Mục tiêu

Tạo **runbook golive dry-run** cho studio `sokinl-ai` (và `sokinl-ai-flow`): xác minh hiện trạng live, ghi lại quy trình golive chuẩn từ tài liệu hiện có, danh mục backup/rollback/smoke test. **Không thực thi deploy, không restart, không sửa gì trong `sokinl-ai/**`.**

## Input phải đọc (read-only)

- `sokinl-ai/GO-LIVE.md`, `sokinl-ai/go-live.sh`, `sokinl-ai/README.md`, `sokinl-ai/START-SOKINL-AI.command`
- `sokinl-ai/ROUTING.md`, `sokinl-ai/MERGED-METHOD.md`, `sokinl-ai/CHAT-LUONG.md` (đọc lướt, chỉ lấy phần deploy/vận hành)
- Trạng thái máy hiện tại: `ps aux | grep -E 'sokinl-ai|server.mjs|cloudflared'`; `lsof -nP -iTCP:4317 -iTCP:4318 -sTCP:LISTEN`

## Việc phải làm

1. Chụp **hiện trạng live**: process nào, pid, command, port, URL public, mã HTTP (`curl -s -o /dev/null -w '%{http_code}' https://editor.kimminso.com`). Ghi thời điểm chụp.
2. Tóm tắt **luồng golive chuẩn** theo tài liệu (từng bước + lệnh chính xác), đánh dấu bước nào restart process, bước nào đụng tunnel.
3. Viết mục **Backup trước golive**: lệnh tạo backup thực tế (theo repo), vị trí lưu, cách kiểm tra backup hợp lệ.
4. Viết mục **Rollback**: điều kiện kích hoạt + lệnh khôi phục từng bước (server, tunnel, code) + thời gian ước tính.
5. Viết mục **Smoke test sau golive**: danh sách check chạy được bằng máy (local port, API, public URL, one-tap route, static asset), kèm mã HTTP mong đợi.
6. Ghi **rủi ro/điểm mù** (port trùng, process cũ không chết, tunnel stale, quyền `.access-token`, cache) và **khuyến nghị an toàn** — không tự thực hiện.

## Acceptance

- [ ] Report tại `.agents/reports/golive-dryrun-sokinl-ai.md` có đủ 6 mục trên, lệnh copy-paste được
- [ ] Toàn bộ `qc=` pass
- [ ] Không restart/tắt process nào; pid server `32211`, tunnel `96802`, flow `96795` vẫn còn sống khi kết thúc
- [ ] Không sửa file trong `sokinl-ai/**`
- [ ] Không in nội dung secret (`.access-token`, `LIVE-URLS.txt`): chỉ nhắc tên file, không in giá trị
- [ ] Trả JSON đúng schema

## Ràng buộc

- **READ-ONLY** với studio: không chạy `go-live.sh`, không `kill`, không restart, không npm install.
- Chỉ được ghi file trong `.agents/reports/**`.
- Nếu phát hiện lệnh trong tài liệu sai/thiếu so với máy thật → ghi vào mục rủi ro, không tự sửa tài liệu.
- Tiếng Việt, đúng dấu. Report ≤ 200 dòng, ưu tiên bảng và lệnh.
