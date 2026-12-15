# Task: Soát sổ 20 run gần nhất — ledger vs RESULT.json có khớp không

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=20
risk=R0
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-10T14:45+07:00
map_note=khong-doi: chỉ ghi trong .agents/runs/, không sửa map/
muc_tieu_cha=M-NEN
write_scope=.agents/runs/soat-so-run-1210/**
qc=test -s .agents/runs/soat-so-run-1210/BAO-CAO.md
qc=grep -c "^| " .agents/runs/soat-so-run-1210/BAO-CAO.md
qc=test -s .agents/runs/soat-so-run-1210/vi-pham.txt
-->

## Mục tiêu
Sổ chạy và hợp đồng `RESULT.json` là thứ wrapper dùng để chấm một run là done/failed. Hiện chưa ai đối chiếu hai nguồn này với nhau, nên một run có thể ghi `done` trong ledger mà `RESULT.json` sai khung, hoặc ngược lại. Task chỉ đọc và ghi danh sách lệch; không sửa ledger, không sửa RESULT của run khác.

## Input (chỉ đọc)
- `.agents/state/run-ledger.csv` (header + toàn bộ, lọc 20 dòng mới nhất theo trường `started`; nếu trường đó rỗng thì lấy 20 dòng cuối file và ghi rõ cách lấy).
- 20 thư mục run mới nhất theo `ls -t .agents/runs/` → mỗi run đọc `RESULT.json` (nếu có) và `RESULT.md`.
- `tools/night/result-check.mjs` (đọc để biết khung hợp lệ; **không sửa**), mục 1 `NOW.md`.
- Không đọc `.agents/config/*.yml`, `.env*`, `**/secrets*`, `~/.config/sokinl/secrets.env`.

## Việc phải làm
1. Lập bảng 3 cột trong `BAO-CAO.md`: `run_id | ledger | RESULT.json` với giá trị `done|failed|blocked|missing|sai-khung`.
2. Ghi `vi-pham.txt`, mỗi dòng một vi phạm dạng `<run_id>\t<loại>\t<mô tả>`: lệch trạng thái, thiếu khoá bắt buộc, `files` không phải mảng, `qc` thiếu `status`, `lech_spec` không phải mảng. Không có vi phạm thì ghi đúng một dòng `không có`.
3. Kết luận 1 đoạn: nếu ≥3 run lệch thì đề xuất việc sửa (không tự sửa), nêu rõ run nào.

## Acceptance (đo được)
- [ ] `BAO-CAO.md` có bảng ≥20 dòng dữ liệu (không tính header) và một đoạn kết luận.
- [ ] `vi-pham.txt` tồn tại, mỗi vi phạm một dòng, có mô tả cụ thể.
- [ ] Không sửa `.agents/state/run-ledger.csv`, không sửa `RESULT.json` của run khác, không chạy lại task nào.
- [ ] Mọi `qc=` pass.

## Ràng buộc
- Thuần đọc + ghi trong `.agents/runs/soat-so-run-1210/`; cấm xoá, cấm mạng, cấm `git push`, cấm `launchctl`.
- Thời gian tối đa: `timeout_min` phút. Gặp run không có `RESULT.json` thì ghi `missing`, không suy diễn trạng thái.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec; không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
