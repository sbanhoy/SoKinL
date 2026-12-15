# Task: Lập bảng bằng chứng Drive mount trước khi bật lại backup-drive — chỉ đọc

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=15
risk=R1
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-12T09:10+07:00
map_note=khong-doi: chỉ đo trạng thái mount, không bật/tắt dịch vụ
muc_tieu_cha=M1208-DRIVE
write_scope=.agents/runs/bang-chung-drive-mount-1212/**
qc=test -s .agents/runs/bang-chung-drive-mount-1212/BANG-CHUNG.md
qc=grep -Eq "mount" .agents/runs/bang-chung-drive-mount-1212/BANG-CHUNG.md
qc=grep -Eq "khôi phục|khoi phuc" .agents/runs/bang-chung-drive-mount-1212/BANG-CHUNG.md
-->

## Mục tiêu
Kế hoạch ngày hoãn mốc `M1208-DRIVE` vì "thiếu bằng chứng Drive đã mount". Task này đo trạng thái
thật và liệt kê đúng 5 bằng chứng cần có trước khi ai đó được bật lại `backup-drive`. Chỉ đọc.

## Vũ khí bắt buộc (Power Bundle)
- Không áp dụng (việc đo hạ tầng, không dựng hình).

## Input
- `mount`, `ls /Volumes`, `df -h` (chỉ đọc, không ghi ổ ngoài).
- Script/cấu hình `backup-drive` trong `tools/` hoặc `~/.config` (chỉ đọc phần đường dẫn mount, không in khoá).
- `.agents/state/` log sao lưu gần nhất nếu có.

## Việc phải làm
1. Đo trạng thái hiện tại: Drive có xuất hiện trong `mount`/`/Volumes` không, dung lượng, quyền ghi thử bằng `test -w <điểm mount>` (không tạo file).
2. Liệt kê 5 bằng chứng bắt buộc trước khi bật lại: mount đúng điểm, dung lượng đủ, ghi được, danh sách RM đã loại, kế hoạch thử khôi phục 1 file.
3. Với mỗi bằng chứng: đã đạt / chưa đạt / không đo được + lệnh đã dùng.
4. Ghi rõ việc bật lại `backup-drive` là R2, không thuộc task này.

## Acceptance (đo được)
- [ ] `.agents/runs/bang-chung-drive-mount-1212/BANG-CHUNG.md` tồn tại, ≤ 50 dòng.
- [ ] Có bảng 5 dòng, mỗi dòng 1 bằng chứng + trạng thái đạt/chưa đạt.
- [ ] Có phần "kế hoạch thử khôi phục" nêu file mẫu và cách kiểm.
- [ ] Không bật/tắt dịch vụ, không sửa file ngoài `write_scope`.

## Ràng buộc
- Không `launchctl`, không restart, không gọi mạng, không `git push`, không xoá file.
- Không in khoá/token; không đọc `.env*`, `.agents/config/*.yml`.
- Thời gian tối đa: `timeout_min` phút.

## Lệch spec
- Không lệch chỗ nào thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; việc còn lại.
