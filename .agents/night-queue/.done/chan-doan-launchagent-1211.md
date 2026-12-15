# Task: Chẩn đoán LaunchAgent com.sokinl.* (chỉ đọc, không restart)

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
approved_at=2026-12-11T00:15+07:00
map_note=khong-doi: ca shadow chi de xuat, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=.agents/runs/chan-doan-launchagent-1211/**
qc=test -f .agents/runs/chan-doan-launchagent-1211/REPORT.md
qc=grep -q "## Kết luận" .agents/runs/chan-doan-launchagent-1211/REPORT.md
-->

## Mục tiêu
Chốt sự thật về hai LaunchAgent `com.sokinl.*` bị kế hoạch ngày ghi là "thoát mã -15" (studio, sre-daemon): còn nạp hay không, pid, lần thoát gần nhất và log nói gì. Chỉ đọc bằng chứng, **không** restart/kickstart/load/unload.

## Vì sao đáng làm
`NOW.md` mục 5 ghi "mọi label exit 0 hoặc đang chạy", còn kế hoạch ngày 11/12 lại nói hai agent bị SIGTERM. Hai nguồn trong cùng máy mâu thuẫn nhau; nếu không chốt thì mọi quyết định restart sau đó đều đặt trên số liệu sai.

## Input (chỉ đọc)
- `launchctl list` (lọc `com.sokinl`)
- log của label: `~/Library/Logs/` và `.agents/state/sre-status.json`
- `.agents/state/run-ledger.csv` (đối chiếu thời điểm chết với run gần nhất)

## Việc phải làm
1. Liệt kê mọi label `com.sokinl.*`: pid có/không, mã thoát lần trước.
2. Đọc 30 dòng cuối log mỗi label đang nghi; ghi đúng dòng chứng minh SIGTERM hay thoát sạch.
3. Ghi bảng: label · pid · exit gần nhất · dấu hiệu trong log · kết luận (đang chạy / chết có chủ đích / chết bất thường / không đủ bằng chứng).
4. Nếu thiếu bằng chứng: ghi "không đủ bằng chứng", không suy đoán.

## Acceptance (đo được)
- [ ] `REPORT.md` có bảng và mục `## Kết luận`, mỗi kết luận kèm một dòng bằng chứng.
- [ ] Không chạy lệnh làm đổi trạng thái dịch vụ; ghi rõ "không restart" trong báo cáo.
- [ ] `RESULT.json` đúng khung `status|files|qc|lech_spec`.
- [ ] Không ghi ngoài `write_scope`.

## Ràng buộc
- Cấm `launchctl load|unload|kickstart|bootout|bootstrap`, cấm sửa `*.plist`.
- Cấm đọc file khoá; cấm in token.
- Chỉ khẳng định "dịch vụ chết" khi `launchctl list` không có pid.
- Thời gian tối đa: 25 phút.

## Lệch spec
- Không lệch chỗ nào thì ghi đúng chữ `không`.

## Báo cáo cần có
Tóm tắt; bảng label; file đã ghi; QC (lệnh + kết quả); lệch spec; đề xuất bước tiếp (nếu cần restart thì tách phiếu, không tự làm).
