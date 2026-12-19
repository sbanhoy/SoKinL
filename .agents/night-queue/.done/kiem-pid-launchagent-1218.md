# Task: Kiểm pid thật của LaunchAgent com.sokinl.* bằng launchctl list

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
approved_at=2026-12-18T00:09:00+07:00
map_note=khong-doi: task chi doc va ghi bao cao
muc_tieu_cha=M-NEN
write_scope=.agents/reports/kiem-pid-launchagent-1218/**
qc=test -s .agents/reports/kiem-pid-launchagent-1218/BAO-CAO.md
qc=grep -q '^## Kết luận' .agents/reports/kiem-pid-launchagent-1218/BAO-CAO.md
-->

## Mục tiêu
Xác định các dịch vụ `com.sokinl.studio`, `com.sokinl.sre-daemon`, `com.sokinl.claude-rc` (NOW mục 5 ghi exit khác 0) có pid thật đang chạy hay không, dựa trên `launchctl list`; ghi báo cáo kèm bảng trạng thái và kết luận. Không restart, không bật/tắt dịch vụ.

## Input
- `NOW.md` mục 5 (nhãn và exit code snapshot)
- Lệnh đọc: `launchctl list | grep com.sokinl` (chỉ đọc)
- Không đọc file khoá, không đọc bộ kiểm

## Việc phải làm
1. Chạy `launchctl list | grep com.sokinl` và ghi nguyên output vào báo cáo (che bớt nếu có thông tin nhạy cảm).
2. Lập bảng cho từng nhãn `com.sokinl.studio`, `com.sokinl.sre-daemon`, `com.sokinl.claude-rc`: có trong list không, cột PID (`-` = loaded không chạy), mã thoát lần trước, kết luận (đang chạy / không chạy / không có trong list).
3. Ghi rõ: exit khác 0 trong NOW là mã thoát lần trước, không phải bằng chứng dịch vụ đang chết; chỉ `launchctl list` không có pid mới được khẳng định.
4. Nếu có dịch vụ không chạy: chỉ nêu đề xuất lập phiếu `restart-dich-vu`, không tự restart.
5. Chỉ ghi `.agents/reports/kiem-pid-launchagent-1218/BAO-CAO.md`; không mạng, không xoá, không push, không `launchctl kickstart/load/unload/bootstrap`.

## Acceptance (đo được)
- [ ] `.agents/reports/kiem-pid-launchagent-1218/BAO-CAO.md` tồn tại, có bảng 3 nhãn và mục `## Kết luận`.
- [ ] Mọi `qc=` pass.
- [ ] Không ghi file ngoài `write_scope`.
- [ ] RESULT.md/RESULT.json đúng hợp đồng task.

## Ràng buộc
- Thời gian tối đa 10 phút. Chỉ đọc và ghi đúng 1 file báo cáo.
- Không đọc file khoá. Thiếu output lệnh thì ghi rõ "không có bằng chứng", không đoán.

## Lệch spec
- Ghi rõ mọi chỗ làm khác spec, không lệch ghi `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
