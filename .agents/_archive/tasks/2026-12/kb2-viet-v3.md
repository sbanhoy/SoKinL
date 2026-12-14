# Task: kb2-viet-v3: SỬA kịch bản lên vòng 3 theo 3 phiếu duyệt (Kin tập 2 "Thấu chi")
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
qc=python3 -I -c "import json,sys; d=json.load(open(sys.argv[1])); sys.exit(0 if d['vong']==3 else 1)" work/2026-12-05-kin-tap2-kich-ban/kich-ban.json
qc=test -s work/2026-12-05-kin-tap2-kich-ban/KICH-BAN.md && test -s work/2026-12-05-kin-tap2-kich-ban/ghi-chu-tac-gia.md
-->

**Anh Long 05/12:** DSH viết kịch bản, 3 tầng DSH khác duyệt; anh quay theo `KICH-BAN.md`. Đây là việc VIẾT, không render, không đụng skill.

## Làm
1. Đọc `work/2026-12-05-kin-tap2-kich-ban/DE-BAI.md` (mục 4), `work/2026-12-05-kin-tap2-kich-ban/TIEU-CHI-DUYET.md`, rồi `work/2026-12-05-kin-tap2-kich-ban/duyet/T1.json`, `T2.json`, `T3.json`.
2. Sửa `work/2026-12-05-kin-tap2-kich-ban/kich-ban.json` theo **mọi** mục `"dat": false`; đặt `"vong": 3`. Giữ `work/2026-12-05-kin-tap2-kich-ban/KICH-BAN.md` khớp từng chữ. Ghi vào `work/2026-12-05-kin-tap2-kich-ban/ghi-chu-tac-gia.md` mục "Vòng 3": từng id trượt → đã sửa thế nào (hoặc lý do không sửa).
3. Không sửa phiếu duyệt. Tự chạy `python3 work/2026-12-05-kin-tap2-kich-ban/kiem.py kb` tới khi `KIEM kb ĐẠT`.

## Cấm
- Không sửa `kiem.py`, `DE-BAI.md`, `TIEU-CHI-DUYET.md`, `duyet/`, `test/`. Không ghi file ngoài write_scope.
- Không bịa nguồn: số không có url thật thì để `gia_dinh`. Không tên ngân hàng.

## Báo cáo
RESULT.json đúng hợp đồng; mục "Lệch spec" (không lệch thì ghi `không`).
