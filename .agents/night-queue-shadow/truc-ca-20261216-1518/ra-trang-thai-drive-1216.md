# Task: Rà trạng thái luồng Drive: backup-drive, loại RM và khôi phục thử (chỉ đọc)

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
approved_at=2026-12-16T15:18:00+07:00
map_note=khong-doi: chỉ đọc trạng thái và ghi báo cáo, chưa sửa luồng Drive
muc_tieu_cha=M1208-DRIVE
write_scope=.agents/runs/ra-trang-thai-drive-1216/**
qc=test -f .agents/runs/ra-trang-thai-drive-1216/BAO-CAO.md
qc=test -f .agents/runs/ra-trang-thai-drive-1216/RESULT.json
-->

## Mục tiêu
Rà trạng thái luồng Drive theo mốc `M1208-DRIVE`: loại RM đã được loại khỏi bản lên Drive chưa, `backup-drive` đang ở trạng thái nào, và đã mount/thử khôi phục được chưa. Chỉ đọc file đã có trong workspace và ghi báo cáo; không mount, không chạy khôi phục, không gọi mạng, không khởi động lại dịch vụ.

## Input (chỉ đọc)
- `map/kenh/lo-trinh.md` mốc `M1208-DRIVE` và mục "Hiện trạng so với mốc 08/12" (dòng 19, 37)
- Mã và cấu hình luồng backup/Drive có trong workspace (`tools/`, `scripts/`, `.agents/state/`), trừ file khoá: không đọc `.env*`, `.agents/config/*.yml`, `~/.config/sokinl/secrets.env`
- Báo cáo trước nếu có trong `.agents/runs/` hoặc `docs/` liên quan Drive/backup

## Việc phải làm
1. Tìm và liệt kê file liên quan backup-drive/Drive trong workspace (đường dẫn + thời điểm sửa cuối); ghi rõ "không thấy" nếu không có.
2. Đọc phần loại trừ RM trong mã backup (dẫn đường dẫn + dòng) và kết luận: đã loại RM khỏi bản lên Drive hay chưa, hay không xác định được.
3. Tìm bằng chứng `backup-drive` đang tạm dừng/chạy và bằng chứng đã mount hoặc khôi phục thử; nếu chỉ có ghi chép trong tài liệu thì ghi là "chỉ có ghi chép, chưa kiểm thực tế".
4. Đề xuất bước R1/R2 tiếp theo dạng 1 dòng mỗi bước, nêu rõ cái nào cần anh duyệt.

## Acceptance (đo được)
- [ ] `.agents/runs/ra-trang-thai-drive-1216/BAO-CAO.md` tồn tại, ≤ 30 dòng, có bảng 3 dòng × (hạng mục · bằng chứng đường dẫn+dòng · kết luận).
- [ ] `.agents/runs/ra-trang-thai-drive-1216/RESULT.json` đúng khung `status|files|qc|lech_spec`.
- [ ] Mọi kết luận quy về file cụ thể (đường dẫn + dòng); thiếu dữ liệu ghi rõ "không có dữ liệu".
- [ ] Không ghi file ngoài `write_scope`; không sửa mã, không gọi mạng, không mount/khôi phục thật.

## Ràng buộc
- Chỉ đọc workspace và ghi báo cáo. Không xoá file, không gọi mạng, không chạy backup/mount/khôi phục.
- Không đọc file khoá, không in khoá/token ra báo cáo.
- Thời gian tối đa: 20 phút.

## Lệch spec
- Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; việc tiếp theo.
