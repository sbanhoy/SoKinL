# Task: Video anh Long 14/12, lượt ll: P1 lần 11, keep_ll mới theo mốc chữ căn CTC (lời anh đã duyệt, giữ trọn ý)
<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=90
risk=R1
approved_by=chi-huy
resource=normal
depends_on=vid1214-p1-cat-v10
subagents=no
superpowers=off
constitution=
approved_at=2026-12-16T06:30+07:00
map_note=doi: skills/sokinl-tach-loi thêm bước 2b can_moc (chỉ huy cập nhật map sau)
muc_tieu_cha=M1208-TAP1
write_scope=work/2026-12-14-vid-kiem-tien/raw/**
write_scope=work/2026-12-14-vid-kiem-tien/work/**
write_scope=work/2026-12-14-vid-kiem-tien/qc/**
write_scope=.agents/runs/vid1214-p1-cat-v11/**
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; source ~/mth-env/env.sh; python3 skills/minimal-talking-head/checks/check-mth-p1.py --job "$J" --dur-min 100 --dur-max 175 --asr-model large-v3 --tam-dau --cam-info "điện thoại đặt thấp, anh tự quay" --mat-info "máy thấp, nhìn lên"
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; source ~/mth-env/env.sh; python3 skills/minimal-talking-head/checks/check-mth-moc-chu.py --job "$J"
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; source ~/mth-env/env.sh; python3 skills/minimal-talking-head/checks/nghe-nhip.py --job "$J" --luat "$J/work/p1/nhip_ll.json"
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; python3 tools/qc/so-mau-cat.py --job "$J" --raw raw/raw_clip.plain.mp4 --tol 8
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; test -s "$J/qc/NGHE-LAI.md" && test -s "$J/qc/luoi_p1.jpg" && ! grep -q "thiếu: .*cũng được" "$J/qc/NGHE-LAI.md" && ! grep -q "thiếu: .*cơ khí" "$J/qc/NGHE-LAI.md" && test "$J/raw/raw_clip.mp4" -ef "$J/raw/raw_clip.plain.mp4"
-->

`J` = `/Users/luongthanhvanlong/VScode/Content Creater/work/2026-12-14-vid-kiem-tien`. Lượt `ll`. Đọc `skills/sokinl-tach-loi/SKILL.md` mục «Bước 5» và `.agents/runs/vid1214-p1-cat-v10/RESULT.md`. Copy script phụ từ `.agents/runs/vid1214-p1-cat-v10/` (`recut.sh`, `nghe_lai.py`, `luoi.py`, `kiem_mep.py`, `do_mep.py`) sang `.agents/runs/vid1214-p1-cat-v11/`, sửa đường dẫn/nhãn v10 → v11. KHÔNG dùng `p1d_compat.py`.

## Chỉ huy đã sửa gốc sau v10 (16/12)
- v10 dừng ở p1d «piece P09 khong co dao speech»: mốc chữ whisper giãn nên mảnh lệch chỗ tiếng. Nay `J/work/loi/loi_tho.json` đã căn mốc bằng CTC (`can_moc.py`; bản whisper `loi_tho.whisper.json`), `keep_ll.json` sinh lại: 54 mảnh, 8 mảnh có `cat_giua`.
- Chỉ huy đã chạy thử p1d trên bản sao (`/tmp/j11`) với `keep_ll.json` mới: «XONG: 103.900 s, 54 piece». Lời không đổi so với bản anh duyệt (chỉ hạ chữ hoa «dùng», «mà» giữa câu).

## Chỉ huy đã chốt (15/12, anh Long duyệt, không hỏi lại)
- Lời: `J/work/loi/loi_chuan.txt`. Giữ `J/work/p1/keep_ll.json`, luật nhịp `J/work/p1/nhip_ll.json` (chỉ huy viết, người dựng không sửa).
- Bản dài ~134 s lời được anh duyệt. Không cắt thêm ý để ngắn lại.
- Tiếng trong video lấy từ raw gốc (`sach48.wav` chỉ để chép lời).

## Luật cứng
1. Chỉ làm đúng các bước dưới; cần bước mới thì dừng, ghi RESULT. Không stab, không zoom tay, không dùng `stab_raw.py`/`patch_cutplan.py`/`trim_transcript.py`.
2. Không chỉnh tay `transcript_ms.json`, `face_track.json`, `cutplan.json`, `gap_adjust.json` (chỉ p1i ghi), `keep_ll.json`, `nhip_ll.json`, `J/work/loi/**`; không sửa `skills/**`, `tools/qc/**`, `asr_prompt.txt`. Raw giữ nguyên.
3. Không đổi ngưỡng/cờ `qc=`. T5 ≥ 95% là lệnh anh.

## Việc
1. Sao lưu trạng thái hiện tại (`J/work/.tmp/gap_adjust.json` nếu có, `transcript_ms.json`, `cut_log.json`, `preprocessed_9x16*.mp4`, `J/qc/*`) vào `.agents/runs/vid1214-p1-cat-v11/before_v11/`. Xoá `J/work/.tmp/gap_adjust.json` nếu có.
2. Chạy `p1d → p1e → p1f` rồi `p1i → p1d → p1e → p1f`, lặp vòng p1i nếu nghe-nhip còn đỏ (≤ 3 vòng tổng), với `MTH_JOB="$J" MTH_KEEP=keep_ll.json MTH_NHIP=nhip_ll.json`. p1c chỉ chạy nếu p1e báo thiếu khung mặt. Ghi dòng p1i in ra vào RESULT.
3. Nghe lại: viết lại `J/qc/NGHE-LAI.md` (cửa sổ ≥ 6 s, gộp mảnh liền nhau cho đủ 6 s, cột «lời duyệt | lời nghe được | mép rơi chữ?»), `J/qc/nghe_nc_-14lufs.m4a` (giữ tên file), `J/qc/luoi_p1.jpg`; tự nhìn lưới.
4. Còn đỏ thì chỉ ghi số + chỗ lệch, KHÔNG sửa tay.
5. Chạy 5 `qc=`, dán nguyên văn vào `.agents/runs/vid1214-p1-cat-v11/RESULT.md` (≤ 40 dòng). Ghi rõ mỗi `qc=` đo trên bản cắt v11 (mtime `preprocessed_9x16.mp4`).

## Điều kiện dừng
Script lỗi 2 lần liền cùng bước → dừng, ghi lỗi nguyên văn. Bộ kiểm trượt sau 3 vòng → dừng, ghi số đo từng mục đỏ.
