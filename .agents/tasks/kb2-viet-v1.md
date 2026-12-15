# Task: kb2-viet-v1: VIẾT kịch bản vòng 1 (Kin tập 2 "Thấu chi")
<!-- meta
mode=accept-edits
model=
timeout_min=40
risk=R1
approved_by=anh-long-0512
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-05T11:30+07:00
map_note=khong-doi: kịch bản thử 1 tập, không đổi hệ thống
muc_tieu_cha=M1208-KALLAWAY
write_scope=work/2026-12-05-kin-tap2-kich-ban/kich-ban.json
write_scope=work/2026-12-05-kin-tap2-kich-ban/KICH-BAN.md
write_scope=work/2026-12-05-kin-tap2-kich-ban/ghi-chu-tac-gia.md
qc=python3 work/2026-12-05-kin-tap2-kich-ban/kiem.py kb
qc=python3 -I -c "import json,sys; d=json.load(open(sys.argv[1])); sys.exit(0 if d['vong']==1 else 1)" work/2026-12-05-kin-tap2-kich-ban/kich-ban.json
qc=test -s work/2026-12-05-kin-tap2-kich-ban/KICH-BAN.md && test -s work/2026-12-05-kin-tap2-kich-ban/ghi-chu-tac-gia.md
-->

**Anh Long 05/12:** DSH viết kịch bản, 3 tầng DSH khác duyệt; anh quay theo `KICH-BAN.md`. Đây là việc VIẾT, không render, không đụng skill.

## Làm
1. Đọc `work/2026-12-05-kin-tap2-kich-ban/DE-BAI.md` từ đầu tới cuối, rồi mọi file nó bắt đọc (công thức, bảng kiểm, mẫu giọng).
2. Viết `work/2026-12-05-kin-tap2-kich-ban/kich-ban.json` (`"vong": 1`), `work/2026-12-05-kin-tap2-kich-ban/KICH-BAN.md`, `work/2026-12-05-kin-tap2-kich-ban/ghi-chu-tac-gia.md` đúng mục 3 của đề.
3. Tự chạy `python3 work/2026-12-05-kin-tap2-kich-ban/kiem.py kb`; sửa tới khi in `KIEM kb ĐẠT`. Rồi tự đọc lại cả bài theo `work/2026-12-05-kin-tap2-kich-ban/TIEU-CHI-DUYET.md` (3 tầng sẽ chấm khắt khe) và sửa trước.

## Cấm
- Không sửa `kiem.py`, `DE-BAI.md`, `TIEU-CHI-DUYET.md`, `duyet/`, `test/`. Không ghi file ngoài write_scope.
- Không bịa nguồn: số không có url thật thì để `gia_dinh`. Không tên ngân hàng.

## Báo cáo
RESULT.json đúng hợp đồng; mục "Lệch spec" (không lệch thì ghi `không`).
