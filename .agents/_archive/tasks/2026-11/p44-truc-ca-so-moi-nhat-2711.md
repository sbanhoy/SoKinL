# Task: ảnh chụp trực ca lấy 5 run mới nhất theo `finished` (sổ run không xếp theo thời gian)
<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=20
risk=R1
approved_by=lead
resource=normal
depends_on=p42-truc-ca-ngan-sach-2711
subagents=no
constitution=
approved_at=2026-11-27T14:55+07:00
map_note=map/phong-ban/truc-ca.md
muc_tieu_cha=M2412-NIGHT10
write_scope=tools/brain/truc-ca.mjs
write_scope=tools/brain/truc-ca.test.mjs
write_scope=.agents/runs/p44-truc-ca-so-moi-nhat-2711/**
qc=bash tools/night/checks/check-p44-truc-ca-so-moi-nhat-2711.sh
qc=bash tools/night/checks/check-p39-truc-ca-shadow-2711.sh
qc=bash -c 'cd tools/brain && node --test truc-ca.test.mjs'
-->

## Ngân sách
Tối đa 10 lần đọc/chạy lệnh. Việc chỉ nằm ở hàm dựng mục "5 run gần nhất" trong `tools/brain/truc-ca.mjs`.

## Vì sao
`.agents/state/run-ledger.csv` thật không xếp theo thời gian (dòng 27/11 nằm giữa file, dòng 01/11 ở cuối). Ảnh chụp đang lấy 5 dòng cuối file nên ca trực thấy toàn run cũ.

## Hợp đồng
- Đọc mọi dòng dữ liệu của sổ, sắp theo cột `finished` (dạng `YYYY-MM-DD HH:MM:SS`, so sánh chuỗi là đủ) **giảm dần**; dòng `finished` rỗng/sai dạng xếp sau cùng; lấy 5 dòng đầu. Định dạng dòng in giữ như p42 (`  - <id> · <result_status> · <note cắt 80>`).
- Mọi thứ khác giữ nguyên (check p39, p42 phải còn xanh). Thêm 1 test trong `truc-ca.test.mjs` với sổ xáo thứ tự.
- Cấm: sửa `tools/night/checks/**`, sổ thật, tạo `.agents/tasks/truc-ca-*` thật. Không mạng, không LLM.

## Hoàn thành khi
Mọi `qc=` xanh khi chạy lại độc lập. RESULT.md có mục **Lệch spec**.
