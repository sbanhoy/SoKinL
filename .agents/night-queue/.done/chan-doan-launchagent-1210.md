# Task: Chẩn đoán 2 LaunchAgent com.sokinl.* có exit -15 (chỉ đọc log, không restart)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=25
risk=R1
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-10T08:20+07:00
map_note=khong-doi: chỉ ghi trong .agents/runs/, không sửa map/
muc_tieu_cha=M2412-NIGHT10
write_scope=.agents/runs/chan-doan-launchagent-1210/**
qc=test -s .agents/runs/chan-doan-launchagent-1210/CHAN-DOAN.md
qc=test "$(wc -l < .agents/runs/chan-doan-launchagent-1210/CHAN-DOAN.md)" -ge 15
-->

## Mục tiêu
`NOW.md` mục 5 ghi `com.sokinl.studio` và `com.sokinl.sre-daemon` có exit `-15`. Exit `-15` là mã thoát lần chạy trước (SIGTERM), **không** phải bằng chứng dịch vụ đang chết. Ca này chỉ đọc để trả lời: hai daemon có đang chạy không, lần dừng gần nhất vì đâu, và có đe doạ mốc `M2412-NIGHT10` (night-run ổn ≥10 đêm) không.

## Input (chỉ đọc)
- `.agents/state/sre-status.json` (trạng thái SRE gần nhất) và `.agents/inbox/sre/sre-to-dsh.md` (biên bản SRE).
- Log của hai nhãn: `~/Library/Logs/` và mọi đường dẫn log ghi trong `.agents/state/sre-status.json`. Ra ngoài workspace thì chỉ đọc, không ghi.
- `.agents/state/run-ledger.csv` các dòng `night*`, và `.agents/night-queue/` để biết đêm nào có việc chạy.
- Không đọc `.agents/config/*.yml`, `.env*`, `**/secrets*`, `~/.config/sokinl/secrets.env`, `*.plist`.

## Việc phải làm
1. Mở `.agents/state/sre-status.json`, ghi nguyên văn trường trạng thái của 2 nhãn (không suy diễn).
2. Tìm trong log 5 lần khởi động gần nhất của mỗi nhãn: thời điểm, mã thoát, 3 dòng cuối trước khi thoát.
3. Phân loại nguyên nhân mỗi lần dừng: (a) máy shutdown/sleep, (b) người dừng tay, (c) crash do lỗi, (d) không đủ dữ liệu. Mỗi kết luận phải kèm đường dẫn log + số dòng làm bằng chứng.
4. Đối chiếu: đêm nào night-run không chạy hoặc chạy dở, có trùng thời điểm daemon dừng không. Ghi bảng `| đêm | có chạy? | daemon lúc đó |`.
5. Kết luận 1 trong 3: `không đe doạ M2412-NIGHT10` / `đe doạ, cần restart (đã lập phiếu)` / `không đủ dữ liệu`.
6. Nếu kết luận cần restart: **không tự restart**, chỉ ghi rõ phiếu `restart-sre-daemon-1210` đang chờ duyệt.

## Acceptance (đo được)
- [ ] `.agents/runs/chan-doan-launchagent-1210/CHAN-DOAN.md` tồn tại, ≥15 dòng, có đủ 5 mục trên.
- [ ] Mỗi kết luận nguyên nhân có ít nhất 1 đường dẫn log kèm số dòng.
- [ ] Không chạy `launchctl` ở chế độ ghi (bootout/bootstrap/kickstart), không restart, không sửa plist.

## Ràng buộc
- Chỉ đọc log. Không `rm`, không `mv`, không mạng, không push, không restart, không `launchctl bootstrap|bootout|kickstart|load|unload`.
- Không sửa `*.plist`, không sửa `.agents/state/`, không ghi ngoài `write_scope`.
- Thời gian tối đa: 25 phút.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng kèm lý do. Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
