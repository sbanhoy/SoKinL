# Task: Rà long16 v0 đã qua bộ kiểm nào (chỉ đọc)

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
map_note=khong-doi: chỉ đọc và ghi báo cáo trong .agents/runs, không sửa bộ kiểm
muc_tieu_cha=M1208-LONG16
write_scope=.agents/runs/long16-v0-audit-1211/**
qc=test -f .agents/runs/long16-v0-audit-1211/BAO-CAO.md
qc=grep -q "M1208-LONG16" .agents/runs/long16-v0-audit-1211/BAO-CAO.md
qc=python3 tools/map-lint.py map
-->

## Mục tiêu
Chốt bằng chứng: `long16` v0 đã qua cổng nào, cổng nào chưa chạy, thiếu gì so với mốc M1208-LONG16. Chỉ đọc, không sửa cổng và không sửa sản phẩm.

## Input
- `map/kenh/lo-trinh.md` dòng mốc `M1208-LONG16`.
- Bản `long16` v0 trong workspace: tìm bằng `ls -d *long16* work/*long16* 2>/dev/null` (chỉ đọc đường dẫn).
- Sổ chạy 20 dòng cuối `.agents/state/run-ledger.csv`: run nào chạm `long16`.
- `QC.json` của các run đó nếu có (chỉ đọc, không nạp log dài).

## Việc phải làm
1. Bảng 3 cột: cổng/bộ kiểm · đã chạy chưa · bằng chứng (run id hoặc "không có").
2. Kết luận đạt / chưa đạt mốc, kèm 3 việc nhỏ nhất còn thiếu (mỗi việc ≤ 1 dòng, risk R0/R1).
3. Không chạy lại cổng nếu cổng đó cần render/dịch vụ; chỉ ghi "chưa chạy".

## Acceptance (đo được)
- [ ] `.agents/runs/long16-v0-audit-1211/BAO-CAO.md` tồn tại, có dòng chứa `M1208-LONG16`, có bảng cổng và mục "Đạt/Chưa đạt".
- [ ] Không ghi file nào ngoài `.agents/runs/long16-v0-audit-1211/`.
- [ ] Mọi `qc=` pass.

## Ràng buộc
- Không sửa `skills/minimal-talking-head/**`, `tools/night/checks/**`, `sokinl-ai/**`.
- Không gọi mạng, không restart dịch vụ, không xoá file.
- Thời gian tối đa: 20 phút.

## Lệch spec
- Không lệch chỗ nào thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
