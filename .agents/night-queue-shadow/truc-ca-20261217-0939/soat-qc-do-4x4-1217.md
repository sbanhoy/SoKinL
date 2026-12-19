# Task: Rà QC đỏ ho-so-don-dia-1216 và vid1214-p1-cat-v11/v13 cho mốc 4X4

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
superpowers=off
constitution=
approved_at=2026-12-17T02:50:00Z
map_note=khong-doi: task chi đọc và báo cáo, không đổi hệ thống
muc_tieu_cha=M2412-4X4
write_scope=.agents/reports/soat-qc-do-4x4-1217/**
write_scope=.agents/runs/soat-qc-do-4x4-1217/**
qc=test -s .agents/reports/soat-qc-do-4x4-1217/BAO-CAO.md
qc=test -s .agents/runs/soat-qc-do-4x4-1217/RESULT.json
-->

## Mục tiêu
Xác định QC đỏ của `ho-so-don-dia-1216` và `vid1214-p1-cat-v11`/`v13` có chặn tiến độ mốc 4 tập dài + 4 bản dọc trước 24/12 không, và chỉ ra bước sửa hẹp nhất an toàn.

## Input
- `NOW.md` mục 2 (QC đỏ trong 24h)
- `.agents/runs/ho-so-don-dia-1216/` (RESULT.md, RESULT.json, QC.json, log nếu có)
- `.agents/runs/vid1214-p1-cat-v11/`, `.agents/runs/vid1214-p1-cat-v13/` (nếu tồn tại)
- Không đọc bộ kiểm; không đọc file khoá

## Việc phải làm
1. Đọc QC.json + phần output lỗi của từng run, ghi bảng: run, QC fail/tổng, mục fail, thông điệp lỗi, file liên quan.
2. Xác định nguyên nhân gốc từ log/báo cáo (không tự chạy lại render/không sửa dữ liệu đầu vào).
3. Với `vid1214-p1-cat-v11` so với `v13`: nêu khác biệt trạng thái và vì sao vẫn đỏ.
4. Kết luận: chặn hay không chặn mốc 24/12; đề xuất task sửa hẹp (không tự giao, không tự sửa) hoặc lý do hoãn.

## Acceptance (đo được)
- [ ] `.agents/reports/soat-qc-do-4x4-1217/BAO-CAO.md` tồn tại, có bảng từng run QC đỏ và kết luận chặn/không chặn mốc.
- [ ] `.agents/runs/soat-qc-do-4x4-1217/RESULT.json` đúng hợp đồng (status, files, qc, lech_spec).
- [ ] Mọi `qc=` pass; không ghi ngoài `write_scope`.

## Ràng buộc
- Chỉ đọc, chỉ ghi trong `write_scope`; không xoá file, không gọi mạng, không push, không launchctl, không render.
- Không sửa input của bộ kiểm (transcript/mốc) để ép xanh.
- Thời gian tối đa: 25 phút.

## Lệch spec
- Liệt kê mỗi chỗ lệch một dòng kèm lý do; không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
