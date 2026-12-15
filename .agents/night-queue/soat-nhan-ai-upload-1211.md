# Task: Rà hiện trạng nhãn AI trong upload (chỉ đọc)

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
approved_at=2026-12-11T03:07:12.793Z
map_note=khong-doi: chỉ đọc và ghi báo cáo trong .agents/runs, không sửa quy trình
muc_tieu_cha=M1208-NHANAI
write_scope=.agents/runs/nhan-ai-upload-1211/**
qc=test -f .agents/runs/nhan-ai-upload-1211/BAO-CAO.md
qc=grep -q "M1208-NHANAI" .agents/runs/nhan-ai-upload-1211/BAO-CAO.md
qc=python3 tools/map-lint.py map
-->

## Mục tiêu
Chốt bằng chứng: nhãn AI trong luồng upload đang có ở đâu, thiếu ở đâu, so với mốc M1208-NHANAI (08/12) thì đạt hay chưa. Chỉ đọc, không sửa code.

## Input
- `map/kenh/lo-trinh.md` mục "Hiện trạng đo 10/12" (đọc phần nói về nhãn AI nếu có).
- Mã upload hiện có trong workspace (ví dụ `sokinl-ai/app/**/*upload*`, `tools/**`): chỉ đọc, không ghi.
- Run/QC gần nhất có nhắc "nhãn AI": `grep -ril "nhãn AI" .agents/runs | head -20` (chỉ đọc tên run, không nạp log dài).

## Việc phải làm
1. Liệt kê mọi chỗ mã/UI đang gắn nhãn AI khi upload: đường dẫn file + dòng, kèm trạng thái (có/không/chỉ comment).
2. Đối chiếu yêu cầu mốc M1208-NHANAI, kết luận đạt / chưa đạt / đạt một phần.
3. Ghi rõ 3 việc nhỏ nhất còn thiếu để đạt mốc, mỗi việc ≤ 1 dòng, ước lượng risk (R0/R1).

## Acceptance (đo được)
- [ ] `.agents/runs/nhan-ai-upload-1211/BAO-CAO.md` tồn tại, có dòng chứa `M1208-NHANAI`, có mục "Đạt/Chưa đạt" và danh sách việc còn thiếu.
- [ ] Không ghi file nào ngoài `.agents/runs/nhan-ai-upload-1211/`.
- [ ] Mọi `qc=` pass.

## Ràng buộc
- Chỉ đọc mã; không sửa `sokinl-ai/**`, `skills/minimal-talking-head/**`, `.agents/config/**`.
- Không gọi mạng, không chạy dịch vụ, không restart, không xoá file.
- Thời gian tối đa: 20 phút.

## Lệch spec
- Không lệch chỗ nào thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
