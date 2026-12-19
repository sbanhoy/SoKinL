# Task: Chẩn đoán nguyên nhân hai LaunchAgent studio và sre-daemon thoát -15 (chỉ đọc)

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
approved_at=2026-12-16T12:18:00+07:00
map_note=khong-doi: chỉ đọc log và ghi báo cáo, chưa sửa hệ thống
muc_tieu_cha=M-NEN
write_scope=.agents/runs/chan-doan-exit-15-1216/**
qc=test -f .agents/runs/chan-doan-exit-15-1216/BAO-CAO.md
qc=test -f .agents/runs/chan-doan-exit-15-1216/RESULT.json
-->

## Mục tiêu
Tra nguyên nhân hai LaunchAgent `com.sokinl.studio` và `com.sokinl.sre-daemon` có mã thoát -15 trong NOW.md mục 5, dựa trên log đã có trong workspace. Chỉ đọc log và ghi báo cáo; không khởi động lại, không đổi trạng thái dịch vụ. Kết quả phải phân biệt được "mã thoát lần trước" với "dịch vụ đang dừng".

## Input (chỉ đọc)
- `NOW.md` mục 5
- Log của hai dịch vụ có trong workspace (`.agents/state/sre-status.json`, các file `*.log` trong `tmp/` hoặc `logs/` nếu có)
- `.agents/decisions/pending/restart-studio-1210.json` và `.agents/decisions/pending/restart-sre-daemon-1210.json` (bối cảnh phiếu chờ)

## Việc phải làm
1. Liệt kê file log tìm được cho từng dịch vụ, kèm đường dẫn + thời điểm sửa cuối; ghi rõ "không thấy log" nếu không có.
2. Trích 5–10 dòng cuối hoặc dòng có tín hiệu -15 (SIGTERM) của mỗi log; ghi thời điểm và tiến trình gửi tín hiệu nếu log có.
3. Kết luận từng dịch vụ theo một trong ba nhãn: có bằng chứng đang dừng · chỉ thấy mã thoát -15 cũ (chưa đủ kết luận) · không có dữ liệu.
4. Ghi 2 mục "đã kiểm" và "chưa kiểm được trong 20 phút".

## Acceptance (đo được)
- [ ] `.agents/runs/chan-doan-exit-15-1216/BAO-CAO.md` tồn tại, ≤ 30 dòng, có bảng 2 dịch vụ × (log tìm được · tín hiệu cuối · kết luận).
- [ ] `.agents/runs/chan-doan-exit-15-1216/RESULT.json` đúng khung `status|files|qc|lech_spec`.
- [ ] Mọi kết luận quy về file log cụ thể (đường dẫn + dòng); thiếu log ghi rõ "không có dữ liệu".
- [ ] Không ghi file ngoài `write_scope`; không sửa dịch vụ, không khởi động lại.

## Ràng buộc
- Chỉ đọc file và ghi báo cáo. Không khởi động lại hay bật/tắt dịch vụ, không gọi mạng, không xoá file.
- Không khẳng định dịch vụ đang dừng chỉ từ mã thoát -15; cần bằng chứng trong log.
- Thời gian tối đa: 20 phút.

## Lệch spec
- Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; việc tiếp theo.
