# Task: bản Pro, P1b3c: sửa mép vào mảnh C (bỏ «là chữ» cụt) + chép lời cả bản cắt
<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=40
risk=R1
approved_by=anh-long (KB v3, chat Pro 11/12 «Duyệt»; v4 chỉ sửa mép, không đổi lời duyệt)
approved_at=2026-12-12
resource=normal
depends_on=mth3ban-pro-p1b3b
subagents=no
constitution=
map_note=khong-doi: chỉ dựng bản cắt trong thư mục việc của bản Pro
muc_tieu_cha=M1208-KALLAWAY
write_scope=work/2026-12-08-mth-3ban/pro/work/**
write_scope=work/2026-12-08-mth-3ban/pro/NGHE-LAI.md
write_scope=work/2026-12-08-mth-3ban/pro/NGHE-LAI.v4.md
qc=python3 "$PWD/work/2026-12-08-mth-3ban/pro/qc/check_pro_p1b3b.py"
-->

Pro viết 12/12/2026 theo PHIEU-PRO-05 (K9 đỏ ở p1b3b). Làm **y như phiếu `mth3ban-pro-p1b3b`** (công cụ, mã `pro/work/p1/ma/p1b3b_*.py`, cấm `skills/minimal-talking-head/`, không ghi `nguon/`, `pro/qc/`), chỉ khác:

1. **Giữ bản cũ:** đổi tên đầu ra hiện tại thành `.v4b` trước khi ghi (`preprocessed_9x16.mp4`, `face_cut.json`, `p1/{keep_pro,cut_log,nghe_lai}.json`, `NGHE-LAI.md`). Không xoá.
2. **Chỉ mảnh C đổi mép vào** theo `keep_pro.nhap.json` v4 (mục C, `mep_vao`, `cam_dau`): bỏ «là» (raw 137,44–137,64) và «chữ» lặp lần đầu; cắt ở đáy RMS (10 ms) ngay trước «chữ» lần 2 để C mở bằng «chữ chạy». Đo bằng whisper large-v3 không prompt trên cửa sổ hẹp raw 136,5–140,5 + RMS. Sáu mảnh còn lại giữ **đúng mép raw** của p1b3b (cut_log `.v4b`). Nhịp nối, rút lặng, khung, −14 LUFS như cũ.
3. **Chép lời cả bản cắt mới:** `source ~/mth-env/env.sh && $MTH_PY work/2026-12-08-mth-3ban/qc/nghe_whisper.py work/2026-12-08-mth-3ban/pro/work/preprocessed_9x16.mp4 work/2026-12-08-mth-3ban/pro/work/p1/nghe_ban_cat_full.json` (K9 đọc file này; bản cũ đổi tên `.v4b`).
4. Nghe lại như cũ (`nghe_lai.json` + `NGHE-LAI.md`), rồi chạy `qc=`. Dự kiến dài ~121–122 s.

**Dừng:** ổ trống < 4 GiB; K9 B→C vẫn đỏ sau 2 lần dời mép (±0,15 s) thì dừng, ghi số đo từng lần vào RESULT, không tự sửa bộ kiểm.
