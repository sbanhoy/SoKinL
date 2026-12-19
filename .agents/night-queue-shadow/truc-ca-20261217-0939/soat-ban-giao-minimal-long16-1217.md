# Task: Kiểm trạng thái nhận bàn giao minimal 15/12 và long16 v1 (chỉ đọc)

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
superpowers=off
constitution=
approved_at=2026-12-17T02:50:00Z
map_note=khong-doi: task chi đọc và báo cáo, không đổi hệ thống
muc_tieu_cha=M2412-4X4
write_scope=.agents/reports/soat-ban-giao-minimal-long16-1217/**
write_scope=.agents/runs/soat-ban-giao-minimal-long16-1217/**
qc=test -s .agents/reports/soat-ban-giao-minimal-long16-1217/BAO-CAO.md
qc=test -s .agents/runs/soat-ban-giao-minimal-long16-1217/RESULT.json
-->

## Mục tiêu
Chốt bằng chứng về trạng thái nhận bàn giao minimal 15/12 và `long16` v1 cho mốc `M2412-4X4`; chưa có bằng chứng thì ghi đúng "chưa nghiệm thu".

## Input
- `map/kenh/lo-trinh.md` mục Mốc `M2412-4X4` và hiện trạng
- `NOW.md` (mục 1, 2, 4)
- `.agents/night-queue/soat-long16-v0-1216.md` (đã có task v0, tránh trùng nội dung)
- `.agents/runs/` các run liên quan đến nhận bàn giao 15/12 và long16 v1; `tools/vfx/long16/` (chỉ liệt kê, không sửa)
- Không quét `.agents/tasks/`; không đọc file khoá

## Việc phải làm
1. Tìm dấu vết bàn giao minimal 15/12: file/run/RESULT/QC nhắc mốc 15/12; ghi rõ có hay không có bằng chứng nghiệm thu.
2. Tìm trạng thái `long16` v1 so với v0: file hiện có, version, QC gần nhất; phân biệt v0 vs v1.
3. Lập bảng: hạng mục, trạng thái (đã nghiệm thu/chưa nghiệm thu/không tìm thấy bằng chứng), bằng chứng (đường dẫn), khoảng trống cần bù.
4. Đề xuất bước tiếp theo hẹp nhất (không tự giao task, không tự sửa file sản phẩm).

## Acceptance (đo được)
- [ ] `.agents/reports/soat-ban-giao-minimal-long16-1217/BAO-CAO.md` tồn tại, kết luận rõ từng hạng mục "đã nghiệm thu" hoặc "chưa nghiệm thu" kèm bằng chứng.
- [ ] `.agents/runs/soat-ban-giao-minimal-long16-1217/RESULT.json` đúng hợp đồng (status, files, qc, lech_spec).
- [ ] Mọi `qc=` pass; không ghi ngoài `write_scope`.

## Ràng buộc
- Chỉ đọc, chỉ ghi trong `write_scope`; không xoá file, không gọi mạng, không push, không launchctl.
- Thời gian tối đa: 20 phút.

## Lệch spec
- Liệt kê mỗi chỗ lệch một dòng kèm lý do; không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
