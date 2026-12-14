# Task: Chuyển TOOL.md vào lưu trữ, rút gọn tools/root-allow.txt

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=20
risk=R1
approved_by=anh-long-14-12
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-14T11:20+07:00
map_note=map/luat/goc-repo.md
muc_tieu_cha=M-NEN
write_scope=TOOL.md
write_scope=_archive/docs/**
write_scope=tools/root-allow.txt
write_scope=map/luat/goc-repo.md
qc=test ! -e TOOL.md
qc=test -f _archive/docs/TOOL.md
qc=bash tools/root-lint.sh
qc=python3 tools/map-lint.py map
-->

## Mục tiêu
Báo cáo Gem mục 3.3, anh Long duyệt 14/12: bớt file đọc đầu phiên và khoá chặt gốc repo.

## Việc phải làm
1. `grep -rn "TOOL.md"` trong `AGENTS.md AGENTS.local.md NOW.md map/ tools/ skills/ .agents/WORKER.md .agents/PROTOCOL.md ~/claude-bridge/`. Chỗ nào là hướng dẫn đang dùng (không phải lịch sử `_lich-su`, `.bak`): sửa trỏ sang `map/cong-cu/` hoặc `_archive/docs/TOOL.md`, NGOẠI TRỪ `AGENTS.md`/`AGENTS.local.md` (không được sửa: chỉ ghi vào RESULT để chỉ huy xử lý). Có trỏ trong AGENTS*.md thì vẫn chuyển file nhưng ghi rõ.
2. `git mv TOOL.md _archive/docs/TOOL.md`.
3. `tools/root-allow.txt`: bỏ mọi tên **không còn tồn tại ở gốc** (`test -e`), gồm cả `TOOL.md` vừa chuyển. Gem nêu: `.tmp-beam .tmp-beam2 .tmp-beam3 concepts content-kit editorial qc-lead writings`; kiểm đủ danh sách, không chỉ 8 tên này. Tên còn tồn tại thì giữ.
4. Cập nhật số tên trong `map/luat/goc-repo.md`. Chạy `root-lint.sh` và map-lint.

## Acceptance
- [ ] Mọi `qc=` xanh. RESULT.md ≤ 15 dòng: tên đã bỏ, số tên còn lại, các chỗ trỏ TOOL.md đã sửa/còn lại.
