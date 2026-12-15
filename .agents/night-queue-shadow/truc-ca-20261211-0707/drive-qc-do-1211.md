# Task: Tìm nguyên nhân QC đỏ `drive-kiem-khoi-phuc-1210` (chỉ đọc)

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
approved_at=2026-12-11T00:16+07:00
map_note=khong-doi: ca shadow chi de xuat, khong doi he thong
muc_tieu_cha=M1208-DRIVE
write_scope=.agents/runs/drive-qc-do-1211/**
qc=test -f .agents/runs/drive-qc-do-1211/REPORT.md
qc=grep -q "## Kết luận" .agents/runs/drive-qc-do-1211/REPORT.md
-->

## Mục tiêu
Chỉ ra bước nào trong `drive-kiem-khoi-phuc-1210` làm 2/2 QC FAIL, lỗi do mount Drive, do quyền, do dung lượng hay do chính bộ kiểm; kèm cách sửa đề xuất. **Không** sửa code, không mount lại, không đụng dữ liệu Drive.

## Vì sao đáng làm
Mốc `M1208-DRIVE` (08/12) đã trễ; QC đỏ 2/2 nghĩa là chưa có bằng chứng khôi phục được. Hàng đợi thật chỉ có task rà "mốc nào chưa nghiệm thu", chưa có task đào nguyên nhân.

## Input (chỉ đọc)
- `.agents/runs/drive-kiem-khoi-phuc-1210/` (RESULT.md, RESULT.json, QC.json, log)
- Kế hoạch ngày `.agents/state/team/ke-hoach-2026-12-11.json` (mục `M1208-DRIVE`)
- `NOW.md` mục 4 (dung lượng trống) để loại trừ giả thuyết hết ổ

## Việc phải làm
1. Đọc `QC.json` + log, ghi nguyên văn dòng lệnh fail và mã thoát.
2. Xếp lỗi vào một nhóm: mount/không thấy ổ · quyền · dung lượng · dữ liệu nguồn thiếu · bộ kiểm sai · không đủ bằng chứng.
3. Với mỗi nhóm: bằng chứng (file + dòng), cách kiểm lại một lệnh chạy được, và cách sửa đề xuất (không tự sửa).
4. Nếu nghi bộ kiểm sai: dừng ở mức mô tả, **không** sửa bộ kiểm, ghi rõ "cần Team nền xem".

## Acceptance (đo được)
- [ ] `REPORT.md` có mục `## Kết luận` nêu đúng một nhóm lỗi chính (hoặc "không đủ bằng chứng").
- [ ] Mỗi kết luận kèm bằng chứng dạng `file:dòng` hoặc lệnh + output.
- [ ] Không sửa file ngoài `write_scope`; ghi rõ "không sửa code".
- [ ] `RESULT.json` đúng khung `status|files|qc|lech_spec`.

## Ràng buộc
- Không mount/umount, không copy dữ liệu, không xoá.
- Không gọi mạng, không `launchctl`, không `git push`.
- Thời gian tối đa: 25 phút.

## Lệch spec
- Không lệch chỗ nào thì ghi đúng chữ `không`.

## Báo cáo cần có
Tóm tắt; nhóm lỗi + bằng chứng; file đã ghi; QC (lệnh + kết quả); lệch spec; việc còn lại.
