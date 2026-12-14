# Task: Cuốn chiếu .agents/tasks và .agents/runs cũ vào lưu trữ (chỉ chuyển, không xoá)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=40
risk=R1
approved_by=anh-long-14-12
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-14T20:30+07:00
map_note=map/du-lieu/cau-truc-ws.md
muc_tieu_cha=M-NEN
-->

write_scope=.agents/tasks/**
write_scope=.agents/runs/**
write_scope=.agents/_archive/**
write_scope=map/du-lieu/cau-truc-ws.md
qc=test -d .agents/_archive/tasks
qc=test -d .agents/_archive/runs
qc=bash -c 'test $(find .agents/tasks -maxdepth 1 -type f -name "*.md" ! -newermt 2026-12-07 | wc -l) -le 40'
qc=bash -c 'test $(find .agents/runs -mindepth 1 -maxdepth 1 -type d ! -newermt 2026-12-07 | wc -l) -le 40'
qc=node --test tools/brain/now.test.mjs tools/brain/tick.test.mjs
qc=python3 tools/map-lint.py map

## Mục tiêu
Báo cáo Gem `TU-GEM-2026-12-14-toi-uu-load-token-agent.md` mục 4.4, anh Long duyệt 14/12. Giảm nhiễu khi agent `ls`/`grep` `.agents/` (714 phiếu, 680 thư mục run).

## Việc phải làm
1. Trước khi chuyển: `grep -rln "\.agents/tasks\|\.agents/runs" tools/ ~/claude-bridge/` và đọc đoạn mã các công cụ đó để biết chúng có đọc phiếu/run CŨ không (vd liệt kê toàn bộ để tính thống kê). Ghi vào RESULT công cụ nào bị ảnh hưởng. Nếu công cụ nào cần lịch sử đầy đủ, KHÔNG sửa công cụ, chỉ ghi lại.
2. Chuyển `.agents/tasks/<id>.md` (và file đi kèm cùng tên gốc như `<id>.failed`, `<id>.*`) sửa lần cuối trước 07/12/2026 → `.agents/_archive/tasks/<YYYY-MM>/`. Chuyển `.agents/runs/<id>/` sửa lần cuối trước 07/12/2026 → `.agents/_archive/runs/<YYYY-MM>/`. File đã track dùng `git mv`, chưa track dùng `mv`.
3. **GIỮ lại** (không chuyển) mọi id còn được nhắc trong: `NOW.md`, `.agents/night-queue*`, `.agents/state/*.json`, `.agents/state/HANDOFF-*.md`, `.agents/inbox/**`, `map/**` (grep đúng id). Không đụng `.agents/state/run-ledger.csv`, `.agents/backup*`, `.agents/tasks/README*` hay template.
4. Không xoá file nào. Đếm tổng số file trong `.agents/` trước/sau, phải bằng nhau.
5. `map/du-lieu/cau-truc-ws.md`: sửa dòng `_archive` thêm `tasks/`, `runs/` (cũ hơn 07/12, ngày 14/12). Chạy map-lint.
6. Chạy `node --test tools/brain/now.test.mjs tools/brain/tick.test.mjs` trước và sau; sau không được đỏ hơn trước.

## Acceptance
- [ ] Mọi `qc=` xanh; tổng file `.agents/` trước = sau.
- [ ] RESULT.md ≤ 20 dòng: số phiếu/run đã chuyển, số giữ lại vì còn bị trỏ, công cụ đọc lịch sử (nếu có).

## Điều kiện dừng
Có công cụ đang chạy dùng run cũ (lsof), hoặc test đỏ hơn trước sau khi chuyển → hoàn tác lần chuyển, ghi RESULT, dừng.
