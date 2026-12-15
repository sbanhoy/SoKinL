# Task: Video anh Long 14/12, lượt nc: P1 dựng lại lần 4 sau khi chỉ huy sửa gốc skill (nguồn dọc 60 fps)
<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=90
risk=R1
approved_by=anh-long
resource=normal
depends_on=vid1214-p1-cat-v3
subagents=no
superpowers=off
constitution=
approved_at=2026-12-15T11:00+07:00
map_note=khong-doi: chạy lại P1 với skill đã sửa gốc (p1e pan nguồn dọc, sync 60 fps, T5 từ vựng)
muc_tieu_cha=M1208-TAP1
write_scope=work/2026-12-14-vid-kiem-tien/raw/**
write_scope=work/2026-12-14-vid-kiem-tien/work/**
write_scope=work/2026-12-14-vid-kiem-tien/qc/**
write_scope=.agents/runs/vid1214-p1-cat-v4/**
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; source ~/mth-env/env.sh; python3 skills/minimal-talking-head/checks/check-mth-p1.py --job "$J" --dur-min 70 --dur-max 82 --asr-model large-v3 --tam-dau --cam-info "điện thoại đặt thấp, anh tự quay" --mat-info "máy thấp, nhìn lên"
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; source ~/mth-env/env.sh; python3 skills/minimal-talking-head/checks/check-mth-moc-chu.py --job "$J"
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; source ~/mth-env/env.sh; python3 skills/minimal-talking-head/checks/nghe-nhip.py --job "$J" --luat "$J/work/p1/nhip_nc.json"
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; python3 tools/qc/so-mau-cat.py --job "$J" --raw raw/raw_clip.plain.mp4 --tol 8
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; test -s "$J/qc/NGHE-LAI.md" && test -s "$J/qc/luoi_p1.jpg" && ! grep -q "thiếu: .*cũng được" "$J/qc/NGHE-LAI.md" && ! grep -q "thiếu: .*cơ khí" "$J/qc/NGHE-LAI.md" && test "$J/raw/raw_clip.mp4" -ef "$J/raw/raw_clip.plain.mp4"
-->

`J` = `/Users/luongthanhvanlong/VScode/Content Creater/work/2026-12-14-vid-kiem-tien`. Lượt `nc`. Đọc `.agents/runs/vid1214-p1-cat-v3/RESULT.md`. Copy script phụ từ `.agents/runs/vid1214-p1-cat-v3/` sang `.agents/runs/vid1214-p1-cat-v4/`.

## Chỉ huy đã sửa gốc (15/12, không hỏi lại)
- `scripts/p1e_preprocess.py`: nguồn đã 9:16 thì phóng ×1,10 để có chỗ pan (trước khoá cx=540 → T6 H1 63,7%).
- `checks/check-mth-sync.py`: nguồn 60 fps → bước src 2 là liền (T9 đã 4/4 trên bản v3).
- `checks/check-mth-p1.py` T5: quy số về chữ + đọc `work/p1/asr_prompt.txt` (đã có, chỉ tên riêng). Trên bản v3: T5 96,3%, T9 4/4, chỉ còn T6.
- `scripts/p2b_asr_prompt.py`: thiếu `asr_prompt.txt` thì dừng.

## Luật cứng (giữ như v3)
1. Chỉ làm đúng các bước dưới; cần bước mới thì dừng, ghi RESULT. Không stab, không zoom tay, không dùng `stab_raw.py`/`patch_cutplan.py`/`trim_transcript.py`.
2. Không chỉnh tay `transcript_ms.json`, `face_track.json`, `cutplan.json`; không sửa `skills/**`, `tools/qc/**`, `nhip_nc.json`, `asr_prompt.txt`, chữ `text` trong `keep_nc.json`. Raw giữ nguyên (`raw_clip.mp4` = hard link `raw_clip.plain.mp4`).
3. Không đổi ngưỡng/cờ `qc=`. T5 ≥ 95% là lệnh anh.

## Việc
1. Giữ nguyên mép mảnh của v3 (A7 đã đủ «cơ khí»). Chạy `p1c → p1e → p1f` với `MTH_JOB="$J"` (p1e mới tự phóng ×1,10). Ghi dòng log `phong S = …` của p1e vào RESULT.
2. **Nhịp (N2/N6/N7):** được chạy vòng `p1i ↔ p1d` của skill (chỉ sửa `gap_adjust.json` qua p1i, ≤ 3 vòng) để khe theo `nhip_nc.json`; sau đó `p1e → p1f` lại. Không rút khe đến mức dính chữ.
3. **Nghe «hệ thống»** quanh 63,6–64,2 s bản cắt (ASR nghe «hẹp»): mép có cắt mất «thống» không? Ghi vào NGHE-LAI. Nếu mép cắt thì sửa mép mảnh đó (đo trên sóng, ghi mép cũ/mới).
4. E2 (chữ trên tiếng) còn đỏ thì chỉ ghi số + 10 chữ lệch, KHÔNG sửa tay.
5. Nghe lại: viết lại `J/qc/NGHE-LAI.md` (cửa sổ ≥ 6 s, cột «mép rơi chữ?» A3/A4/A7/C5/E1 + chỗ «hệ thống»), `J/qc/nghe_nc_-14lufs.m4a`, `J/qc/luoi_p1.jpg`; tự nhìn lưới (màu như nguồn, đầu giữa khung).
6. Chạy 5 `qc=`, dán nguyên văn vào `.agents/runs/vid1214-p1-cat-v4/RESULT.md` (≤ 40 dòng).

## Điều kiện dừng
Script lỗi 2 lần liền cùng bước → dừng, ghi lỗi nguyên văn. Bộ kiểm trượt sau 3 vòng → dừng, ghi số đo từng mục đỏ.
