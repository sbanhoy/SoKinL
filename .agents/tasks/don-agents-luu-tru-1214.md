# Task: Cuốn chiếu ngăn kéo .agents/ vào lưu trữ (chỉ chuyển, không xoá)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=30
risk=R1
approved_by=anh-long-14-12
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-14T11:20+07:00
map_note=map/du-lieu/cau-truc-ws.md
muc_tieu_cha=M-NEN
write_scope=.agents/state/**
write_scope=.agents/inbox/claude/**
write_scope=.agents/qoder/**
write_scope=.agents/_archive/**
write_scope=map/du-lieu/cau-truc-ws.md
qc=test ! -e .agents/qoder
qc=test -d .agents/_archive/qoder
qc=bash -c 'test $(find .agents/state -maxdepth 1 -name "HANDOFF-*" ! -newermt 2026-12-01 | wc -l) -eq 0'
qc=bash -c 'test $(find .agents/inbox/claude -maxdepth 1 -name "TU-*" ! -newermt 2026-12-13 | wc -l) -eq 0'
qc=test -d .agents/runs
qc=test -d .agents/tasks
qc=python3 tools/map-lint.py map
-->

## Mục tiêu
Báo cáo Gem `TU-GEM-2026-12-14-bao-cao-don-ws.md` mục 3.2, anh Long duyệt 14/12 phần **chỉ chuyển**. Giảm nhiễu khi agent quét `.agents/`.

## Việc phải làm
1. `git mv` (file đã track) hoặc `mv` (chưa track):
   - `.agents/state/HANDOFF-*` sửa lần cuối trước 01/12/2026 → `.agents/_archive/state-handoff/<YYYY-MM>/`.
   - `.agents/inbox/claude/TU-*` sửa lần cuối trước 13/12/2026 → `.agents/_archive/inbox-claude/<YYYY-MM>/`.
   - `.agents/qoder/` (qoder gỡ 27/10) → `.agents/_archive/qoder/`.
2. Trước khi chuyển, `grep -rn` tên từng file HANDOFF trong `tools/ NOW.md AGENTS*.md map/ .agents/PROTOCOL.md .agents/WORKER.md`; file nào còn bị trỏ tới thì GIỮ, ghi vào RESULT.
3. **Không đụng**: `.agents/runs/`, `.agents/tasks/` (nhiều công cụ `tools/brain/*` đọc), `.agents/backup/`, `.agents/backups/` (có vùng RM), `.agents/night-queue*`.
4. `map/du-lieu/cau-truc-ws.md`: thêm 1 dòng về `.agents/_archive/` (gì nằm ở đó, ngày 14/12). Chạy map-lint.
5. Chạy `node --test tools/brain/now.test.mjs tools/brain/tick.test.mjs` trước và sau; sau phải không đỏ hơn trước.

## Acceptance
- [ ] Mọi `qc=` xanh; không xoá file nào (đếm số file trước/sau tổng `.agents/` bằng nhau).
- [ ] RESULT.md ≤ 20 dòng: số file đã chuyển theo nhóm, file giữ lại vì còn bị trỏ.
