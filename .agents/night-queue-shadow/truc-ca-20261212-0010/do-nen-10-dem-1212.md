# Task: Đo tỉ lệ đêm chạy xanh 10 đêm gần nhất từ sổ chạy (chỉ đọc)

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
constitution=
approved_at=2026-12-12T00:10:00+07:00
map_note=khong-doi: chỉ đo, chưa sửa night-run
muc_tieu_cha=M2412-NIGHT10
write_scope=.agents/runs/do-nen-10-dem-1212/**
qc=test -f .agents/runs/do-nen-10-dem-1212/BANG-10-DEM.md
qc=test -f .agents/runs/do-nen-10-dem-1212/RESULT.json
-->

## Mục tiêu
Mốc `M2412-NIGHT10` đòi "night-run ổn ≥10 đêm". Đếm xem đã có bao nhiêu đêm liên tiếp chạy xanh, dựa trên `.agents/state/run-ledger.csv`, để biết mốc còn cách mấy đêm. Chỉ đọc.

## Input (chỉ đọc)
- `.agents/state/run-ledger.csv` (cột ngày bắt đầu, exit, status, qc pass/tổng)
- `NOW.md` mục "Việc chạy trong 24h" để đối chiếu chéo
- `.agents/night-queue/phan-loai-run-failed-1211.md` (đã lo việc 24h; task này lo 10 đêm, không làm lại phần phân loại nguyên nhân)

## Việc phải làm
1. Gom theo ngày (giờ Việt Nam); mỗi đêm tính: số run, số `done`, số `failed`, số `blocked`.
2. Đêm được coi là "xanh" khi 0 run `failed` và ≥3 run `done`.
3. In chuỗi đêm xanh dài nhất tính tới 12/12, và 3 đêm đỏ gần nhất kèm id run.
4. Ghi rõ chỗ nào ledger thiếu cột / trùng id thì xử lý thế nào.

## Acceptance (đo được)
- [ ] `.agents/runs/do-nen-10-dem-1212/BANG-10-DEM.md` tồn tại, ≤ 30 dòng, có bảng 10 đêm: ngày · run · done · failed · xanh?
- [ ] `.agents/runs/do-nen-10-dem-1212/RESULT.json` đúng khung `status|files|qc|lech_spec`.
- [ ] Con số trong bảng đếm lại được bằng một lệnh ghi trong báo cáo.
- [ ] Không ghi file nào ngoài `write_scope`.

## Ràng buộc
- Chỉ đọc; không sửa ledger, không chạy lại run nào, không gọi mạng.
- Thời gian tối đa: 15 phút.

## Lệch spec
- Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; việc tiếp theo.
