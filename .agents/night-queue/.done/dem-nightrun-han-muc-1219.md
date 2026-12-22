# Task: Đếm số đêm night-run ổn và mức dùng hạn mức tuần (M2412-NIGHT10)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=15
risk=R0
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
superpowers=off
constitution=
approved_at=2026-12-19T06:00+07:00
map_note=khong-doi: bao cao so lieu noi bo, khong doi he thong
muc_tieu_cha=M2412-NIGHT10
write_scope=.agents/runs/dem-nightrun-han-muc-1219/**
qc=test -s .agents/runs/dem-nightrun-han-muc-1219/BAO-CAO.md
-->

## Mục tiêu
Đếm số đêm night-run ổn và mức dùng hạn mức tuần từ sổ chạy/log cục bộ để biết
còn kịp mốc M2412-NIGHT10 (24/12: ≥10 đêm ổn, không tuần nào cạn hạn mức không).
Ghi số liệu vào `.agents/runs/dem-nightrun-han-muc-1219/BAO-CAO.md`.

## Input
- `.agents/state/run-ledger.csv`
- `.agents/runs/**` (các run night-run gần đây, nếu có)
- `NOW.md` mục 1 (việc chạy trong 24h)
- Báo cáo/log hạn mức tuần có sẵn trong workspace (nếu có)

## Việc phải làm
1. Lập bảng các đêm night-run từ sổ/log cục bộ: ngày, run, done/failed/blocked.
2. Đếm số đêm ổn liên tiếp tới hiện tại, so với ngưỡng ≥10 đêm tới 24/12.
3. Tìm số liệu hạn mức tuần có sẵn; thiếu thì ghi rõ "chưa có số liệu" thay vì suy đoán.
4. Ghi `BAO-CAO.md`: bảng đếm, tổng số đêm ổn, đánh giá còn kịp mốc hay không, nguồn file.
5. Không chạy night-run, không gọi mạng, không sửa cấu hình, không xoá file.

## Acceptance (đo được)
- [ ] `.agents/runs/dem-nightrun-han-muc-1219/BAO-CAO.md` tồn tại, không rỗng, có bảng đếm và kết luận.
- [ ] `qc=` pass.
- [ ] Không ghi ngoài `write_scope`.

## Ràng buộc
- Chỉ đọc/ghi trong phạm vi trên; không chạy task nào khác.
- Thời gian tối đa: 15 phút.

## Lệch spec
- Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
