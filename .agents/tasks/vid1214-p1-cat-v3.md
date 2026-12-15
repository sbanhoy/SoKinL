# Task: Video anh Long 14/12, lượt nc: P1 cắt lần 3 (task HẸP sau fail2, anh chọn phương án a 15/12)
<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=90
risk=R1
approved_by=anh-long
resource=normal
depends_on=vid1214-p1-cat-v2
subagents=no
superpowers=off
constitution=
approved_at=2026-12-15T09:00+07:00
map_note=khong-doi: chạy lại script P1 có sẵn của skill trên job J, bỏ bước tự thêm, sửa mép A7
muc_tieu_cha=M1208-TAP1
write_scope=work/2026-12-14-vid-kiem-tien/raw/**
write_scope=work/2026-12-14-vid-kiem-tien/work/**
write_scope=work/2026-12-14-vid-kiem-tien/qc/**
write_scope=.agents/runs/vid1214-p1-cat-v3/**
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; source ~/mth-env/env.sh; python3 skills/minimal-talking-head/checks/check-mth-p1.py --job "$J" --dur-min 70 --dur-max 82 --asr-model large-v3 --tam-dau --cam-info "điện thoại đặt thấp, anh tự quay" --mat-info "máy thấp, nhìn lên"
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; source ~/mth-env/env.sh; python3 skills/minimal-talking-head/checks/check-mth-moc-chu.py --job "$J"
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; source ~/mth-env/env.sh; python3 skills/minimal-talking-head/checks/nghe-nhip.py --job "$J" --luat "$J/work/p1/nhip_nc.json"
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; python3 tools/qc/so-mau-cat.py --job "$J" --raw raw/raw_clip.plain.mp4 --tol 8
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; test -s "$J/qc/NGHE-LAI.md" && test -s "$J/qc/luoi_p1.jpg" && ! grep -q "thiếu: .*cũng được" "$J/qc/NGHE-LAI.md" && ! grep -q "thiếu: .*cơ khí" "$J/qc/NGHE-LAI.md" && test "$J/raw/raw_clip.mp4" -ef "$J/raw/raw_clip.plain.mp4"
-->

`J` = `/Users/luongthanhvanlong/VScode/Content Creater/work/2026-12-14-vid-kiem-tien`. Lượt `nc`. Đọc `.agents/runs/vid1214-p1-cat-v2/RESULT.md` và `.agents/decisions/done/*vid1214*fail2*.json` (lý do fail). Tái dùng script ở `.agents/runs/vid1214-p1-cat-v2/` (mep.py, nghe_lai.py, luoi.py, recut.sh, edge_nc.py): copy sang `.agents/runs/vid1214-p1-cat-v3/` rồi sửa. **KHÔNG** dùng `stab_raw.py`.

## Luật cứng lần này (lần 2 hỏng vì vi phạm)
1. **Chỉ làm đúng các bước dưới.** Không thêm bước nào ngoài phiếu (lần 2 tự thêm ổn định hình + zoom 1,2 → đảo màu đỏ↔xanh). Thấy cần bước mới → dừng, ghi vào RESULT, không làm.
2. **Không chỉnh tay `transcript_ms.json`** để bộ kiểm xanh; file này do p1f sinh.
3. **Không sửa** `skills/minimal-talking-head/**`, `tools/qc/**`, `nhip_nc.json`, chữ `text` trong `keep_nc.json` (chỉ huy đã sửa E1 thành «phải ý nghĩa nha», anh xác nhận lời gốc).
4. Không xoá file (đổi tên được). Cổng không đạt thì báo số thật, không tự đổi ngưỡng/cờ. T5 tối thiểu 95% là lệnh anh.
5. **Trước khi báo xong:** tự chạy cả 5 `qc=` và tự nhìn `luoi_p1.jpg` (màu da, áo đỏ phải giống khung nguồn).

## Việc
1. **Raw về bản đúng màu:** `mv J/raw/raw_clip.mp4 J/raw/raw_clip.stab_bo.mp4`; rồi `ln J/raw/raw_clip.plain.mp4 J/raw/raw_clip.mp4` (hard link, giữ thẻ bt709, dọc 1080×1920, 18265 khung). Ghi ffprobe (kích thước, color_space, nb_frames) vào RESULT.
2. **Không zoom/ổn định:** p1b/p1c dùng khung 9:16 mặc định của skill (không chọn `preprocessed_9x16_z1*`). `--tam-dau` (T6) không đạt → ghi số đo vào RESULT, KHÔNG tự chế crop/zoom.
3. **Sửa mép A7** («và DSH là cơ khí»): `cut_log` lần 2 giữ 42,30–42,93 và 43,06–43,16 s nguồn, «khí» bắt đầu ~43,14 → mất «cơ khí». Ra của A7 = hết «khí» + đệm RMS (~43,45 s nguồn, đo lại trên sóng), không rút khe bên trong A7. Ghi mép cũ/mới. Giữ nguyên mép A3/A4/C5 của lần 2 (đã đúng).
4. Chạy lại `p1b → p1c → p1d ↔ p1i → p1e → p1f` với `MTH_JOB="$J"`; nhịp theo `nhip_nc.json`. Độ dài 70–82 s (anh đồng ý bản tập ~75 s: giữ trọn ý, không cắt gãy nghĩa).
5. Nghe lại: viết lại `J/qc/NGHE-LAI.md` (cửa sổ ≥ 6 s, cột «mép rơi chữ? có/không» cho A3, A4, A7, C5, E1); `J/qc/nghe_nc_-14lufs.m4a`; lưới `J/qc/luoi_p1.jpg`.
6. Chạy 5 `qc=`, dán nguyên văn vào `.agents/runs/vid1214-p1-cat-v3/RESULT.md` (≤ 40 dòng).

## Điều kiện dừng
Script lỗi 2 lần liền cùng bước → dừng, ghi lỗi nguyên văn. Bộ kiểm trượt sau 3 vòng sửa → dừng, ghi số đo từng mục đỏ.
