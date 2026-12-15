# Task: Gom log chẩn đoán cho 2 phiếu restart đang hoãn (studio, sre-daemon) — chỉ đọc

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=20
risk=R1
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-12T12:10+07:00
map_note=khong-doi: chỉ đọc log/trạng thái, không restart, không sửa plist
muc_tieu_cha=M-NEN
write_scope=.agents/runs/log-chan-doan-restart-1212/**
qc=test -s .agents/runs/log-chan-doan-restart-1212/CHAN-DOAN.md
qc=grep -q "com.sokinl.studio" .agents/runs/log-chan-doan-restart-1212/CHAN-DOAN.md
qc=grep -q "com.sokinl.sre-daemon" .agents/runs/log-chan-doan-restart-1212/CHAN-DOAN.md
-->

## Mục tiêu
Hai phiếu `restart-studio-1210.json` và `restart-sre-daemon-1210.json` đang để `mac_dinh=hoan` vì
"chưa có log chẩn đoán". Task này gom đúng phần bằng chứng còn thiếu thành một file `CHAN-DOAN.md`
để Team nền quyết restart hay không. Không restart, không bật/tắt gì.

## Input
- Phiếu chờ: `.agents/decisions/pending/restart-studio-1210.json`, `.agents/decisions/pending/restart-sre-daemon-1210.json`.
- Trạng thái có sẵn: `.agents/state/sre-status.json`, `.agents/inbox/sre/sre-to-dsh.md` (nếu có), `NOW.md` mục 5.
- `launchctl list` chỉ để đọc: có pid, mã thoát lần trước của `com.sokinl.studio`, `com.sokinl.sre-daemon`.

## Việc phải làm
1. Ghi mốc thời gian đo và `df -h .` (không bắt buộc, chỉ để đối chiếu ca).
2. Với từng dịch vụ, ghi: label, có pid hay không, mã thoát lần trước, dòng trạng thái trong `sre-status.json` (nếu có).
3. Trích tối đa 20 dòng log lỗi gần nhất mỗi dịch vụ, chỉ từ đường dẫn log khai trong file trạng thái hoặc trong phiếu; nếu không tìm được đường dẫn thì ghi rõ "chưa xác định được đường dẫn log" thay vì đoán.
4. Kết luận từng dịch vụ: `restart có ích` / `restart không giải quyết` / `chưa đủ bằng chứng`, kèm 1 dòng lý do.
5. Ghi mục "Không làm": không restart, không `launchctl` ghi, không sửa plist, không gọi mạng.

## Acceptance (đo được)
- [ ] `.agents/runs/log-chan-doan-restart-1212/CHAN-DOAN.md` tồn tại, có cả hai label và mục `## Kết luận`.
- [ ] Mỗi dịch vụ có đúng một trong ba kết luận ở bước 4.
- [ ] Không in khoá/token; không ghi ngoài `write_scope`.

## Ràng buộc
- Chỉ đọc ngoài `write_scope`. Không `rm`, `mv`, `git`, không mạng, không `launchctl kickstart|stop|bootout`.
- Không khẳng định dịch vụ chết nếu `launchctl list` vẫn có pid; `exit -15` là mã lần trước, không phải bằng chứng.
- Tối đa 20 phút; quá thì ghi phần đã làm và dừng.

## Lệch spec
- Không lệch chỗ nào thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
