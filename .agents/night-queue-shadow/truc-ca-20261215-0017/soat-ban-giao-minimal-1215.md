# Task: Soát bàn giao minimal 15/12 — còn thiếu gì so với mốc (chỉ đọc)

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
map_note=khong-doi: chỉ đọc, không sửa map
muc_tieu_cha=M2412-4X4
write_scope=.agents/reports/truc-ca-20261215-0017/ban-giao/**
qc=test -f .agents/reports/truc-ca-20261215-0017/ban-giao/soat-ban-giao.md
qc=test -f .agents/reports/truc-ca-20261215-0017/ban-giao/thieu.csv
-->

## Mục tiêu
Hôm nay 15/12 là hạn bàn giao `skills/minimal-talking-head/` và cũng là ngày Pro cá nhân hết hạn (`map/kenh/lo-trinh.md`, mục "Ràng buộc thời gian"). Cần một bản đối chiếu: mốc `M2412-4X4` (nhận bàn giao minimal 15/12) đã có gì trong máy, còn thiếu mục nào, mục nào phải anh quyết. Chỉ đọc, không sửa skill, không sửa map, không chạy render.

## Input
- `map/kenh/lo-trinh.md` mục "Mốc" và "Ràng buộc thời gian".
- `skills/minimal-talking-head/` (đọc tên file, `SKILL.md`, `HANDOFF.md` nếu có; KHÔNG sửa).
- `map/luat/vung-cam.md` §2.1 (skill này chỉ dùng, không sửa).
- `NOW.md` để đối chiếu việc đang chạy.

## Việc phải làm
1. Liệt kê file trong `skills/minimal-talking-head/` (chỉ tên + dòng đầu mô tả), đánh dấu mục nào đã có bản bàn giao.
2. Đối chiếu với yêu cầu mốc `M2412-4X4` ("Nhận bàn giao minimal 15/12"): bản lồng ghép, luật L1–L7, `checks/`, `skill_knowledge/`, `HANDOFF.md`.
3. Ghi ra bảng: mục | có/thiếu | bằng chứng (đường dẫn + số dòng) | ai phải làm (anh / Team / DSH).
4. Nêu rõ mục nào là R2–R3 (đổi skill, đổi quy trình) để không ai tự làm.
5. Không đề xuất sửa skill trong task này; chỉ báo thiếu.

## Acceptance (đo được)
- [ ] `.agents/reports/truc-ca-20261215-0017/ban-giao/soat-ban-giao.md` tồn tại, ≤ 60 dòng, có bảng đối chiếu.
- [ ] `.agents/reports/truc-ca-20261215-0017/ban-giao/thieu.csv` tồn tại, mỗi dòng `muc,trang_thai,bang_chung,ai_lam`.
- [ ] Mọi khẳng định "thiếu" đều kèm bằng chứng chạy lại được (đường dẫn đã kiểm).
- [ ] Không ghi file ngoài `write_scope`; không sửa `skills/minimal-talking-head/`.

## Ràng buộc
- Chỉ đọc skill, tuyệt đối không ghi vào `skills/**`.
- Không gọi mạng, không render, không đăng bài.
- Thời gian tối đa 20 phút; quá thì dừng và ghi phần còn lại.

## Lệch spec
- Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; việc còn lại.
