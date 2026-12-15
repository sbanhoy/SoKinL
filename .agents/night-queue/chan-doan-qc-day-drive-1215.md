# Task: Chẩn đoán 2 run day-drive QC đỏ trong 24h (chỉ đọc)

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
superpowers=off
constitution=
approved_at=2026-12-15T00:20+07:00
map_note=khong-doi: chỉ đọc, không sửa bộ kiểm
muc_tieu_cha=M1208-DRIVE
write_scope=.agents/reports/truc-ca-20261215-0017/day-drive/**
qc=test -f .agents/reports/truc-ca-20261215-0017/day-drive/chan-doan.md
qc=test -f .agents/reports/truc-ca-20261215-0017/day-drive/check-do.csv
-->

## Mục tiêu
`NOW.md` mục "2. QC đỏ trong 24h" ghi `day-drive-minimal-0112-1214` 3/8 FAIL và `day-drive-mount-0112-1214` 2/3 FAIL, cả hai thuộc mốc `M1208-DRIVE`. Cần biết chính xác check nào đỏ, đỏ vì dữ liệu hay vì bộ kiểm, để quản lý quyết sửa hay bỏ. Chỉ đọc.

## Input
- `.agents/runs/day-drive-minimal-0112-1214/` và `.agents/runs/day-drive-mount-0112-1214/` (`RESULT.md`, `QC.json` nếu có).
- `NOW.md` mục 2 và mục 5.
- `map/luat/vung-cam.md` (bộ kiểm là tầng đóng băng).

## Việc phải làm
1. Đọc `QC.json`/`RESULT.md` của 2 run, trích đúng tên check FAIL và output lỗi ngắn nhất.
2. Phân loại từng check đỏ: `du-lieu` (thiếu file/đầu vào), `bo-kiem` (check sai/không tồn tại), `moi-truong` (Drive chưa mount, quyền), `khac`.
3. Với mỗi check, ghi lệnh chạy lại được để người sau tự kiểm.
4. Nêu check nào chạm tầng đóng băng → cấm sửa, phải lập phiếu.
5. Không sửa bộ kiểm, không sửa `QC.json`, không chạy lại task gốc.

## Acceptance (đo được)
- [ ] `.agents/reports/truc-ca-20261215-0017/day-drive/chan-doan.md` tồn tại, ≤ 40 dòng, mỗi check đỏ một dòng kèm phân loại.
- [ ] `.agents/reports/truc-ca-20261215-0017/day-drive/check-do.csv` tồn tại, mỗi dòng `run,check,trang_thai,phan_loai,lenh_chay_lai`.
- [ ] Không sửa file ngoài `write_scope`; không động vào `~/claude-bridge/checks/`.

## Ràng buộc
- Chỉ đọc. Cấm sửa `tools/night/checks/**`, `~/claude-bridge/checks/**`.
- Không gọi mạng, không mount Drive, không restart dịch vụ.
- Thời gian tối đa 20 phút; quá thì dừng và ghi phần còn lại.

## Lệch spec
- Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; việc còn lại.
