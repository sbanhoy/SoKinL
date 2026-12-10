# Task: sửa bộ tách nhãn giây trong tu_duyet_m3 (nhãn "5.28s" bị cắt thành "28s")
<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=40
risk=R1
approved_by=anh-long-1012-lam-luon
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-10T05:55+07:00
map_note=khong-doi: sua loi tach nhan trong script cu cua vong mnc, khong doi he thong
muc_tieu_cha=M2412-4X4
write_scope=work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/scripts/tu_duyet_m3.mjs
write_scope=work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/scripts/nhan_m3.mjs
write_scope=work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/scripts/nhan_m3.test.mjs
qc=node --test work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/scripts/nhan_m3.test.mjs
qc=node --check work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/scripts/tu_duyet_m3.mjs
qc=grep -q "nhan_m3" work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/scripts/tu_duyet_m3.mjs
qc=! grep -qF '(?:\.\d)?s' work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/scripts/tu_duyet_m3.mjs
-->

Hồ sơ việc: `work/2026-12-01-minimal-nang-cao/JOB.md` (bước D1).

## Lỗi
`tu_duyet_m3.mjs` dòng ~126 tách nhãn giây M3 nêu bằng `/\d+(?:\.\d)?s/g`: chỉ cho 1 chữ số thập phân, nên nhãn "5.28s" bị cắt thành "28s" rồi bị coi là "nhãn không có trong lưới" (`ok=false`). Bằng chứng: `work/2026-12-01-minimal-nang-cao/vong2/yt_tVe4rruCtRQ/l1/m3/canh_04.json`. M3 trả đúng, lỗi nằm ở bộ tách.

## Việc
1. Tạo `scripts/nhan_m3.mjs` xuất hàm `trichNhan(chuoi)` → mảng nhãn giây đúng như viết (`"5.28s"`, `"12s"`, `"0.5s"`), không cắt giữa số, không bắt đuôi của từ khác (vd "frames" không phải nhãn). Mỗi nhãn một lần, giữ thứ tự xuất hiện.
2. Trong `tu_duyet_m3.mjs`, thay đoạn `matchAll(/\d+(?:\.\d)?s/g)` bằng hàm này (import). Đổi tối thiểu, không đụng phần còn lại.
3. Tạo `nhan_m3.test.mjs` (`node:test`): ít nhất "5.28s", "12s", "0.5s", "10.25s và 3s", chuỗi không có nhãn, "frames"/"hours" không bị bắt.
4. Không gọi mạng, không chạy `tu_duyet_m3.mjs` thật, không in khoá. Không sửa thư mục nào khác.

## Lệch spec
Nếu thấy cùng file có chỗ "tong" ghi DAT mà luật 1 ghi truot (lỗi khác), KHÔNG sửa; chỉ ghi vị trí dòng vào RESULT.

## RESULT.md (≤ 25 dòng)
status · diff tóm tắt · kết quả từng qc.
