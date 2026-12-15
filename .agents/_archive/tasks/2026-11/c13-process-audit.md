# Task: Kiểm kê quy trình + công cụ + tự động hoá hiện có (chỉ đọc, ghi báo cáo)

<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=30
risk=normal
approved_by=anh Long (qua Claude, lệnh 13/11/2026)
approved_at=2026-11-13T00:40+07:00
resource=normal
depends_on=
subagents=no
write_scope=.agents/reports/claude-2026-11-13/**
write_scope=.agents/runs/c13-process-audit/**
qc=test -s .agents/reports/claude-2026-11-13/process-audit.md
qc=test -s .agents/reports/claude-2026-11-13/process-audit.json
-->

## Mục tiêu
Bảng sự thật về "hệ điều hành làm việc" của workspace này: luật nào đang sống, công cụ nào còn chạy, tự động hoá nào thật sự chạy, chỗ nào lỗi thời (ví dụ `PROTOCOL.md` vẫn viết cho worker Gemini đã chết), số đo chi phí/thời gian. Claude dùng báo cáo này để viết quy trình v2 cho mô hình mới: **anh Long → Claude (quản lý, PC) → DSH (thi công, Mac) → script**. Việc đọc + đo, không sửa gì.

## Input (đọc)
- Luật: `AGENTS.md`, `AGENTS.local.md`, `COORDINATION.md`, `.agents/PROTOCOL.md`, `.agents/HANDOFF-PROTOCOL.md`, `.agents/EVOLVE.md`, `.agents/FEEDBACK-LOOP.md`, `.agents/LANES.md`, `.agents/WORKER.md`, `.agents/WORKERS-ALLOCATION.md`, `.agents/MODEL-ROUTING.md`, `.agents/RND.md`, `.agents/README.md`, `.agents/roles/**`, `.agents/rules/**`
- Công cụ: `.agents/bin/*`, `tools/*.sh`, `tools/*.mjs`, `tools/*.py`, `tools/itops/**`, `tools/kit-gate/**`, `tools/gsap-gate/**`, `tools/tool-registry/**`
- Trạng thái/số đo: `.agents/state/token-usage.csv`, `.agents/state/sre-status.json`, `.agents/evolve/LEDGER.md`, `.agents/RND-CHANGELOG.md`, `.agents/state/HANDOFF-LATEST.md`, `.agents/queue/`, `.agents/runs/` (đếm, không đọc hết), `~/Library/LaunchAgents/com.sokinl.*.plist` (chỉ đọc)
- Nợ đã ghi: `docs/VAN-DE-CUA-DSH-2026-11-03.md`, `docs/F7-QUALITY-DEBT.md`, `docs/audit-agents-md-2026-11-09.md`
- Được chạy lệnh chỉ đọc: `launchctl print gui/$(id -u)/<label>` , `ls`, `wc`, `grep`, `git log --oneline -30`, `bash <tool> --help` (chỉ khi tool có --help và không ghi gì).

## Việc phải làm
1. **Bảng luật**: mỗi tài liệu luật 1 dòng: mục đích · còn đúng thực tế không (đúng / lệch / chết) · bằng chứng 1 dòng · đề xuất (giữ / gộp vào đâu / lưu trữ).
2. **Bảng công cụ**: mỗi công cụ quy trình 1 dòng (scope-claim, chat-handoff, handoff, ctx-meter, giong-check, evolve, skill-router, tool-registry, power-gate, gsap-gate, kit-gate/*, impeccable-agent, browse.mjs, cc-task, gem-task, studio-health, sre-daemon, backup-*, env-doctor, tg.sh…): chạy được không (thử `--help`/dry nếu an toàn) · lần dùng gần nhất (mtime log/ledger) · ai gọi (người / launchd / tool khác).
3. **Bảng tự động hoá**: mọi LaunchAgent `com.sokinl.*`: lịch, lần chạy gần nhất, exit code, có lỗi âm thầm không (ví dụ `icloud-keepalive` trỏ script đã dời, heal `flow_4318` đã chết).
4. **Số đo**: tổng token/chi phí 14 ngày gần nhất theo ngày (từ `token-usage.csv`), số run trong `.agents/runs` theo trạng thái nếu đọc được, tỉ lệ task fail lần đầu, các lần "báo xong nhưng chưa xong" đã ghi trong docs.
5. **Khoảng trống so với chuẩn một đội phần mềm nhỏ làm việc với AI agent**: chấm có/chưa cho: (a) một lệnh CI chạy mọi cổng trước khi lên live; (b) môi trường thử tách khỏi live; (c) lên live + lùi một lệnh; (d) nhật ký phát hành (changelog) tự sinh; (e) hàng đợi việc ca đêm có giới hạn thời gian + ngân sách; (f) báo cáo sáng tự sinh; (g) bộ chấm chất lượng video tự động có ngưỡng (eval); (h) theo dõi sự cố + runbook; (i) kiểm tra hồi quy giao diện bằng ảnh; (j) quản lý bí mật (không có token trong file được git theo dõi); (k) backup có kiểm tra khôi phục. Mỗi mục: có gì sẵn (đường dẫn) + thiếu gì.
6. **10 điểm nghẽn lớn nhất** của quy trình hiện tại, xếp theo mức gây tốn thời gian/tiền của anh Long, có bằng chứng.

## Output
- `.agents/reports/claude-2026-11-13/process-audit.md` (≤ 160 dòng).
- `.agents/reports/claude-2026-11-13/process-audit.json`: `{ "rules":[...], "tools":[...], "automation":[...], "metrics":{...}, "gaps":[{"key","have","missing"}], "bottlenecks":[...] }`

## Ràng buộc
- Không sửa luật, không sửa công cụ, không chạy công cụ có tác dụng ghi/gửi (không `tg.sh notify`, không `backup --apply`, không `evolve.sh new`).
- Không in giá trị bí mật; chỉ nêu tên file chứa.
- Không suy đoán: không kiểm được thì ghi "chưa kiểm".
- Thời gian tối đa 30 phút.
