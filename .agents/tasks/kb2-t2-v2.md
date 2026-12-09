# Task: kb2-t2-v2: DUYỆT tầng 2 (Sự thật, số liệu, an toàn) kịch bản Kin tập 2 vòng 2. Chỉ chấm, KHÔNG sửa kịch bản.
<!-- meta
mode=accept-edits
model=
timeout_min=25
risk=R1
approved_by=anh-long-0512
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-05T11:30+07:00
map_note=khong-doi: kịch bản thử 1 tập, không đổi hệ thống
muc_tieu_cha=M1208-KALLAWAY
write_scope=work/2026-12-05-kin-tap2-kich-ban/duyet/T2.json
qc=python3 work/2026-12-05-kin-tap2-kich-ban/kiem.py duyet 2
qc=python3 -I -c "import json,sys; d=json.load(open(sys.argv[1])); sys.exit(0 if d['vong']==2 else 1)" work/2026-12-05-kin-tap2-kich-ban/duyet/T2.json
-->

**Anh Long 05/12:** ép 3 tầng kiểm duyệt bằng DSH. Bạn là tầng 2. Người viết là phiên khác; bạn chấm độc lập, khắt khe.

## Làm
1. Đọc `work/2026-12-05-kin-tap2-kich-ban/TIEU-CHI-DUYET.md` (phần chung + **Tầng 2**), `work/2026-12-05-kin-tap2-kich-ban/DE-BAI.md`, rồi `work/2026-12-05-kin-tap2-kich-ban/kich-ban.json` và `work/2026-12-05-kin-tap2-kich-ban/KICH-BAN.md`.
2. Chấm từng mục của tầng 2, ghi `work/2026-12-05-kin-tap2-kich-ban/duyet/T2.json` (`"tang": 2`, `"vong": 2`, sha lấy bằng `shasum -a 256 work/2026-12-05-kin-tap2-kich-ban/kich-ban.json | cut -c1-12`). Ghi đè phiếu vòng trước nếu có.
3. Tự chạy `python3 work/2026-12-05-kin-tap2-kich-ban/kiem.py duyet 2` tới khi `ĐẠT` (phiếu đúng mẫu). Kết luận PASS/FAIL là ý bạn, không cần PASS mới xong việc.

## Cấm
- Không sửa `kich-ban.json`, `KICH-BAN.md`, `kiem.py`, phiếu tầng khác.
- Không chấm nương tay: mục nào còn nghi thì `"dat": false` kèm câu sửa cụ thể.

## Báo cáo
RESULT.json đúng hợp đồng (status=done khi phiếu đã ghi và kiem duyet ĐẠT, kể cả kết luận FAIL); mục "Lệch spec".
