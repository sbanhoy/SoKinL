# RESULT gói sửa skill 2 (05/12/2026)

**status: done (gói soạn xong, CHƯA áp vào skill)**. Không ghi `skills/`, `thu2/`; không commit, không render.

- Làm 12 mục: nhóm A 1, 2, 5+17, 6, 7, 11, 12+13, 14, 15, 16, 18 và nhóm C 9. Mục 1 không cần sửa (ea71eee đã có cổng LG-R0 đọc dòng `Nhánh:`), chỉ thêm ca tự kiểm giữ nó.
- Bỏ qua nhóm B (3, 10, 19: giấy tờ trong `work/`) và nhóm D (4, 8: hết hiệu lực).
- Sửa 3 file: `SKILL.md` (dòng 31, 65, 113), `Rule Book - bo sung long-ghep.md` (luật 5, 7, 11, 12, 14, 16, 19, 20, 22, thứ tự thắng, mục F), `check-mth-long-ghep.py` (LG-L6b đếm mọi cảnh không phải A-roll; nhận FS-T bỏ phủ định; lệnh mới `cat-thang` = LG-L12).
- `ban-sao/skill.patch`: 26 hunk, +89/−22, `patch -p1 --dry-run -F0` sạch trên HEAD.
- Mục 6: tên thật là `FSObject enter='grow'` + `enterMs` (mặc định `'zoom'` có nhoè 16 px); `FSNumber` chỉ có `startFrame`.

## Số đo
- `tu-kiem.sh`: **TU-KIEM 20/20**. Cũ PASS ca xấu, mới FAIL: mục 13 (FS-T phủ định → FAIL LG-L1), mục 12 (FS-T, FS, FS-T, FS → FAIL LG-L6b 4), mục 7 (nhát FS-T→A khai `blur` → FAIL LG-L12; bản cũ không có lệnh này). Ca tốt PASS ở cả hai.
- Bài thử 2 (v3): ti-le 7/7, LG-L3 13/13, CHUOI_A max 14,5, LG-N1 PASS, LG-L12 PASS 12/12 (plan và manifest v3).
- Bài thử 1: ti-le 7/7; LG-L12 FAIL 14/15 (nhát 7→8 `blur`, ngoại lệ gu đã duyệt, đúng như luật 19 ghi).
- Luồng 1 `luot1-ban-giao` trong bản sao skill đã áp patch: **TỔNG 14/14**; sha p2/p3 không đổi.
- `chep-vao-skill.sh` thử trên workspace `/tmp`: ra XONG, 6 ca dừng đúng, hoàn tác sạch. Đã xoá `/tmp`.

## Chưa làm / lưu ý
- Khoá scope thư mục gói đang của `session-cc-a7954a58` (chat giao việc); em không claim lại.
- LG-L12 đọc số khai `transitionIn`, không đo khung: soi từng nhát theo luật 20 vẫn bắt buộc.
- Mục 14: số 0,045 là ước tính, chưa đo.

Lệnh verify: `bash work/2026-12-01-minimal-long-ghep/team/goi-sua-skill-2/tu-kiem.sh | tail -1` → `TU-KIEM 20/20`.
