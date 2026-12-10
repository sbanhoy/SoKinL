# Task: thêm 2 nhóm cta-web, a-roll-nghe vào vòng tự học (11 → 13 nhóm), cập nhật test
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
approved_at=2026-12-10T06:20+07:00
map_note=khong-doi: them nhom vao script vong tu hoc
muc_tieu_cha=M2412-4X4
write_scope=work/2026-12-01-minimal-nang-cao/team/scripts/vong/cau_hinh.json
write_scope=work/2026-12-01-minimal-nang-cao/team/scripts/vong/so_phu.py
write_scope=work/2026-12-01-minimal-nang-cao/team/scripts/vong/mau-l1.md
write_scope=work/2026-12-01-minimal-nang-cao/team/scripts/vong/tests/**
qc=python3 -c "import json;c=json.load(open('work/2026-12-01-minimal-nang-cao/team/scripts/vong/cau_hinh.json'));n=c['nhom'];assert len(n)==13 and 'cta-web' in n and 'a-roll-nghe' in n and len(set(n))==13;assert n[:11]==['a-roll-chu','broll-chu','tranh-chu','duong-chu','duong-minh-hoa','cau-trich','chu-thuan','minh-hoa-giua','minh-hoa-ben','vat-chu','bieu-do']"
qc=cd work/2026-12-01-minimal-nang-cao/team/scripts/vong/tests && python3 -m unittest discover
qc=grep -q "13 mã" work/2026-12-01-minimal-nang-cao/team/scripts/vong/mau-l1.md
qc=! grep -n "một trong 11 mã" work/2026-12-01-minimal-nang-cao/team/scripts/vong/mau-l1.md
-->

Hồ sơ việc: `work/2026-12-01-minimal-nang-cao/JOB.md`. Hướng dẫn 3.2 (`huong-dan/HUONG-DAN-DSH-PHAN-TICH.md`) thêm loại `cta-web` và anh Long duyệt thêm `a-roll-nghe` (10/12). `cua_kiem.py` chỉ nhận `loai in cfg["nhom"]` nên 2 loại mới bị chấm trượt `loai-chua-ro`.

## Việc
1. `cau_hinh.json`: thêm `"cta-web"` rồi `"a-roll-nghe"` vào cuối `nhom` (giữ nguyên 11 mã cũ và thứ tự). KHÔNG đổi `nhom_ranh_chu`, `can_moi_nhom` hay khoá khác.
2. `so_phu.py`: `NHOM_MAC_DINH` (và mọi chỗ cứng 11 nhóm) thành 13 mã, khớp thứ tự trên.
3. `mau-l1.md`: câu "một trong 11 mã của hướng dẫn bản 3.2 (có `chu-thuan`)" đổi thành "một trong 13 mã của hướng dẫn bản 3.2 (có `chu-thuan`, `cta-web`, `a-roll-nghe`)"; không sửa chỗ khác.
4. Sửa test đang khẳng định 11 nhóm (`test_chon_video.py`, `test_v31.py`, `test_so_phu.py`, và test khác nếu có) thành 13; thêm 1 test: cảnh `loai=cta-web` và `loai=a-roll-nghe` qua `cua_kiem` không bị `loai-chua-ro`. Sửa test cho khớp thiết kế mới là đúng; KHÔNG sửa để che lỗi.
5. Không đụng `vong.py`, `cua_kiem.py`, `vong2/`, hướng dẫn, `so-phu.json`.

## Lệch spec
Ghi vào RESULT nếu bộ test còn lỗi sẵn có (vd thiếu PIL ở python nào) và test nào sửa.

## RESULT.md (≤ 25 dòng)
status · diff tóm tắt · số test trước/sau · kết quả từng qc.
