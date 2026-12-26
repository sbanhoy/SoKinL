# Task: cắt dày 130 mốc chữ @melissaortarealtor (30 khung/giây) để đo từng khung

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=60
risk=R1
approved_by=lead
approved_at=2026-12-25T00:10+07:00
resource=normal
depends_on=chu-melissa-tai-2412
subagents=no
superpowers=off
constitution=
map_note=khong-doi: trich khung hoc kieu chu, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=work/2026-12-24-chu-melissaorta/day/**
qc=python3 -c "import json,os,sys;d='work/2026-12-24-chu-melissaorta/';m=json.load(open(d+'soat/moc.json'));t=[k['key']+'/'+x for k in m for x in ('net','vao','ra','giua') if not (os.path.exists(d+'day/'+k['key']+'/'+x+'.jpg') and os.path.getsize(d+'day/'+k['key']+'/'+x+'.jpg')>5000)];print(len(m),'moc, thieu',t);sys.exit(1 if t else 0)"
-->

## Mục tiêu
Việc học (`work/2026-12-24-chu-melissaorta/MUC-DICH.md` = `loai: hieu-ung`). Mỗi mốc trong `soat/moc.json` có 4 ảnh ở `day/<key>/`: `net.jpg`, `vao.jpg`, `ra.jpg`, `giua.jpg`. DSH chỉ chạy script có sẵn, không chọn mốc, không nhận xét.

## Việc phải làm
1. Chạy tách rời: `nohup python3 work/2026-12-24-chu-melissaorta/src/cat_day.py > /tmp/mel-catday.log 2>&1 &`. Không sửa script, không sửa `soat/moc.json`.
2. Mỗi 2 đến 3 phút xem 1 dòng `tail -1 /tmp/mel-catday.log`. Xong khi có dòng `HET loi=<n>`.
3. `grep LOI /tmp/mel-catday.log` còn dòng thì chạy lại script đúng 1 lần (mốc đủ ảnh thì tự bỏ qua). Vẫn lỗi thì ghi key và lỗi vào RESULT.
4. Không ghi ngoài `write_scope`, không xoá gì.

## Acceptance
- [ ] `qc=` xanh.
- [ ] RESULT.md ≤ 15 dòng: số mốc xong, mốc lỗi, dung lượng thư mục `day/`.
