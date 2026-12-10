# Task: dọn sổ vong2 (gỡ 2 video, sửa 2 nhãn Opus đã chốt) và đóng gói lại BAN-GIAO
<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=30
risk=R1
approved_by=anh-long-1012-lam-luon
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-10T05:55+07:00
map_note=khong-doi: don so vong tu hoc, khong doi he thong
muc_tieu_cha=M2412-4X4
write_scope=work/2026-12-01-minimal-nang-cao/vong2/so-phu.json
write_scope=work/2026-12-01-minimal-nang-cao/vong2/so-phu.json.bak-1012
write_scope=work/2026-12-01-minimal-nang-cao/vong2/BAN-GIAO.md
write_scope=work/2026-12-01-minimal-nang-cao/vong2/tong-30.jpg
qc=test -s work/2026-12-01-minimal-nang-cao/vong2/so-phu.json.bak-1012
qc=python3 -c "import json;d=json.load(open('work/2026-12-01-minimal-nang-cao/vong2/so-phu.json'))['nhom'];a=[x for l in d.values() for x in l];assert not [x for x in a if x['video'] in ('DerlSgxszNG','yt_tVe4rruCtRQ')];assert not [x for x in d['broll-chu'] if x['video']=='yt_N_HqAevU2Zk' and x['canh']==8];assert [x for x in d['a-roll-chu'] if x['video']=='yt_N_HqAevU2Zk' and x['canh']==8];assert not [x for x in d['minh-hoa-giua'] if x['video']=='DfXtF3AlbTc' and x['canh']==20];assert [x for x in d['broll-chu'] if x['video']=='DfXtF3AlbTc' and x['canh']==20]"
qc=python3 -c "import json;b=json.load(open('work/2026-12-01-minimal-nang-cao/vong2/so-phu.json.bak-1012'));n=json.load(open('work/2026-12-01-minimal-nang-cao/vong2/so-phu.json'));f=lambda d:sum(len(v) for v in d['nhom'].values());assert f(n)<f(b)"
qc=! grep -q "DerlSgxszNG\|yt_tVe4rruCtRQ" work/2026-12-01-minimal-nang-cao/vong2/BAN-GIAO.md
-->

Hồ sơ việc: `work/2026-12-01-minimal-nang-cao/JOB.md` (bước D2). Vòng 2 đã dừng (09/12 07:45), không còn tiến trình ghi sổ.

## Việc
1. Sao `vong2/so-phu.json` → `vong2/so-phu.json.bak-1012` TRƯỚC khi sửa.
2. Trong `so-phu.json` (khuôn `{"nhom": {mã: [{video, canh, bat_dau, ket_thuc, to_khung}...]}}`) làm đúng 3 thay đổi, không thêm bớt gì khác:
   a. Gỡ mọi mục của video `DerlSgxszNG` (slide thuyết trình) và `yt_tVe4rruCtRQ` (chữ viết tay) khỏi mọi nhóm.
   b. Chuyển mục `yt_N_HqAevU2Zk` cảnh 8 từ nhóm `broll-chu` sang `a-roll-chu` (Opus soi: cảnh cắt sang người nghe, đúng a-roll-chu; xem `team/opus-soi/vong2/yt_N_HqAevU2Zk.md`).
   c. Chuyển mục `DfXtF3AlbTc` cảnh 20 từ `minh-hoa-giua` sang `broll-chu` (ảnh stock nhuộm xanh; xem `team/opus-soi/vong2/soi-0812.md` và `DfXtF3AlbTc.md`).
   KHÔNG đổi nhãn c4, c12 của yt_N_HqAevU2Zk (Opus chỉ nghi, chưa chốt).
3. Đóng gói lại: `python3 work/2026-12-01-minimal-nang-cao/team/scripts/vong/dong_goi.py work/2026-12-01-minimal-nang-cao/vong2/so-phu.json work/2026-12-01-minimal-nang-cao/vong2 --ly-do tran-video` (cần PIL: thử `python3`, rồi `python3.9`; không cài gói). Kết quả ghi đè `BAN-GIAO.md` và `tong-30.jpg` trong `vong2/`. Không chạy cái gì khác trong `vong2/`, không gửi Telegram.
4. Không sửa file nào ngoài write_scope (không `vong.py`, không `canh.json`, không `opus-soi.tsv`).

## Lệch spec
Ghi vào RESULT: số mục trước/sau của từng nhóm (bảng ≤ 12 dòng) và có chỗ nào phải làm khác.

## RESULT.md (≤ 30 dòng)
status · bảng số cảnh trước/sau · kết quả từng qc.
