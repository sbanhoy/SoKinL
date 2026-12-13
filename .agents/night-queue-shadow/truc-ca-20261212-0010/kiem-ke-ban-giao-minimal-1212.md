# Task: Kiểm kê hiện trạng bàn giao minimal talking-head trước hạn 15/12 (chỉ đọc)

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
approved_at=2026-12-12T00:10:00+07:00
map_note=khong-doi: chỉ đo hiện trạng, chưa sửa hệ thống
muc_tieu_cha=M2412-4X4
write_scope=.agents/runs/kiem-ke-ban-giao-minimal-1212/**
qc=test -f .agents/runs/kiem-ke-ban-giao-minimal-1212/INVENTORY.md
qc=test -f .agents/runs/kiem-ke-ban-giao-minimal-1212/RESULT.json
-->

## Mục tiêu
Trả lời được một câu: trước hạn bàn giao 15/12, skill `minimal-talking-head` đã có gì và còn thiếu gì so với mốc `M2412-4X4` ("nhận bàn giao minimal 15/12, long16 v1"). Chỉ đọc, không sửa skill.

## Input (chỉ đọc)
- `skills/minimal-talking-head/` (SKILL.md, checks/, skill_knowledge/, HANDOFF.md nếu có)
- `work/*/` các thư mục có tên chứa `minimal` hoặc `talking`
- `.agents/night-queue/ra-soat-luong-3-kallaway-1210.md` (đã có task rà luồng 3, đừng làm lại phần L1–L7)

## Việc phải làm
1. Liệt kê file gốc của skill kèm ngày sửa gần nhất; đánh dấu file nào là bộ kiểm.
2. Liệt kê thư mục `work/` liên quan minimal (đường dẫn + ngày), cho biết cái nào có `out/` thật.
3. Ghi rõ 3 nhóm: đã có · còn thiếu · không xác định được trong 20 phút.

## Acceptance (đo được)
- [ ] `.agents/runs/kiem-ke-ban-giao-minimal-1212/INVENTORY.md` tồn tại, ≤ 40 dòng, có bảng "đã có / còn thiếu".
- [ ] `.agents/runs/kiem-ke-ban-giao-minimal-1212/RESULT.json` đúng khung `status|files|qc|lech_spec`.
- [ ] Không ghi file nào ngoài `write_scope`; không sửa `skills/minimal-talking-head`.
- [ ] Báo cáo ghi rõ chỗ nào chỉ suy ra từ tên file, chưa mở nội dung.

## Ràng buộc
- Chỉ đọc. Không chạy render, không gọi mạng, không đụng dịch vụ live.
- Không đề xuất xoá gì; thiếu thì ghi vào "còn thiếu".
- Thời gian tối đa: 20 phút.

## Lệch spec
- Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; việc tiếp theo.
