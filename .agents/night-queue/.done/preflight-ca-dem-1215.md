# Task: Kiểm sẵn sàng ca đêm (chỉ đọc, không bật gì)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=10
risk=R0
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
superpowers=off
constitution=
approved_at=2026-12-15T03:20+07:00
map_note=khong-doi: chỉ đo trạng thái, không bật/tắt dịch vụ
muc_tieu_cha=M-NEN
write_scope=.agents/reports/preflight-ca-dem-1215/**
qc=test -f .agents/reports/preflight-ca-dem-1215/preflight.md
qc=test -f .agents/reports/preflight-ca-dem-1215/ket-qua.txt
-->

## Mục tiêu
Trước mỗi ca đêm cần biết 6 điều kiện an toàn đang xanh hay đỏ, đo bằng máy, không phỏng đoán. Task này chỉ đo và ghi, không bật/tắt dịch vụ, không sửa cấu hình.

## Input
- `NOW.md` mục STOP/BRAIN_OFF/Đĩa.
- `.agents/night-queue/` (số task chờ).
- `tools/night/result-check.mjs`, `~/claude-bridge/run-task.sh` chỉ để kiểm tồn tại, không chạy.
- `tools/core/render-lock.sh status`.

## Việc phải làm
1. Đo 6 mục, mỗi mục ghi lệnh + kết quả thô + kết luận xanh/đỏ:
   a. `.agents/STOP` và `.agents/BRAIN_OFF` có tồn tại không (`test -e`).
   b. Ổ trống GB (`df -g .`), ngưỡng xanh ≥ 40 GB theo `M-NEN`.
   c. Số file task chờ trong `.agents/night-queue/` (`ls -1 *.md | wc -l`).
   d. `tools/core/render-lock.sh status` có trống không.
   e. `tools/night/result-check.mjs` và `tools/night/fallback-result.mjs` có tồn tại không.
   f. `~/.claude-bridge/run-task.sh` và `verify-task.sh` có tồn tại không (chỉ `test -f`, không chạy).
2. Ghi `ket-qua.txt`: mỗi dòng `muc,lenh,ket_qua,xanh|do`.
3. Ghi `preflight.md` ≤ 30 dòng: bảng 6 mục, tổng xanh/đỏ, và câu kết luận "ca đêm chạy được" hoặc "phải sửa mục X trước".
4. Không chạy `run-task.sh`, không `launchctl`, không mount, không xoá, không gọi mạng.

## Acceptance (đo được)
- [ ] `.agents/reports/preflight-ca-dem-1215/preflight.md` tồn tại, có đủ 6 mục và số xanh/đỏ.
- [ ] `.agents/reports/preflight-ca-dem-1215/ket-qua.txt` tồn tại, đúng 4 cột.
- [ ] Trong log không có `run-task.sh` được thực thi, không `launchctl`, không `rm`.

## Ràng buộc
- Chỉ đọc và đo. Cấm `launchctl`, `kill`, `rm`, `mount`, `curl`, `run-task.sh`.
- Không sửa `.agents/STOP`, `.agents/BRAIN_OFF`, không tạo/xoá lock.
- Tối đa 10 phút.

## Lệch spec
- Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; việc còn lại.
