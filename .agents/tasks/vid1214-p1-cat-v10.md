# Task: Video anh Long 14/12, lượt ll: P1 lần 10, cắt theo lời chuẩn sokinl-tach-loi (~134 s lời, giữ trọn ý)
<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=90
risk=R1
approved_by=chi-huy
resource=normal
depends_on=vid1214-p1-cat-v9
subagents=no
superpowers=off
constitution=
approved_at=2026-12-15T18:20+07:00
map_note=doi: skill mới skills/sokinl-tach-loi (chỉ huy cập nhật map sau)
muc_tieu_cha=M1208-TAP1
write_scope=work/2026-12-14-vid-kiem-tien/raw/**
write_scope=work/2026-12-14-vid-kiem-tien/work/**
write_scope=work/2026-12-14-vid-kiem-tien/qc/**
write_scope=.agents/runs/vid1214-p1-cat-v10/**
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; source ~/mth-env/env.sh; python3 skills/minimal-talking-head/checks/check-mth-p1.py --job "$J" --dur-min 100 --dur-max 175 --asr-model large-v3 --tam-dau --cam-info "điện thoại đặt thấp, anh tự quay" --mat-info "máy thấp, nhìn lên"
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; source ~/mth-env/env.sh; python3 skills/minimal-talking-head/checks/check-mth-moc-chu.py --job "$J"
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; source ~/mth-env/env.sh; python3 skills/minimal-talking-head/checks/nghe-nhip.py --job "$J" --luat "$J/work/p1/nhip_ll.json"
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; python3 tools/qc/so-mau-cat.py --job "$J" --raw raw/raw_clip.plain.mp4 --tol 8
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; test -s "$J/qc/NGHE-LAI.md" && test -s "$J/qc/luoi_p1.jpg" && ! grep -q "thiếu: .*cũng được" "$J/qc/NGHE-LAI.md" && ! grep -q "thiếu: .*cơ khí" "$J/qc/NGHE-LAI.md" && test "$J/raw/raw_clip.mp4" -ef "$J/raw/raw_clip.plain.mp4"
-->

`J` = `/Users/luongthanhvanlong/VScode/Content Creater/work/2026-12-14-vid-kiem-tien`. Lượt `ll` (mới, thay `nc`). Đọc `skills/sokinl-tach-loi/SKILL.md` mục «Bước 5» và `.agents/runs/vid1214-p1-cat-v9/RESULT.md`. Copy script phụ từ `.agents/runs/vid1214-p1-cat-v9/` sang `.agents/runs/vid1214-p1-cat-v10/` (sửa TMP sang v10). KHÔNG dùng `p1d_compat.py` nữa.

## Chỉ huy đã sửa gốc sau v9 (15/12)
- v9 đỏ N1/N2/N4/N6 vì mảnh dài ôm ngập ngừng 0,5–0,9 s và chấm câu nói liền. `cat_got.py` nay tách mảnh ở cuối câu và chỗ lặng nguồn ≥ 450 ms (đo năng lượng): `keep_ll.json` 54 mảnh (sinh lại). Ngưỡng độ dài T3 do chỉ huy ước sai (115): nay 100–175 s.

## Đã sửa sau v8
- `cat_got.py` ghi `end` đúng từ vựng p1d (comma/sent/sec); `keep_ll.json`, `nhip_ll.json` sinh lại.
- «tốn tiền. Dùng» (nói liền) → phẩy.
- `p1d_auto.py`: khe trong mảnh ngắn hơn đích thì thu lh/lt cho vừa khe, bù nền phòng (hết chồng nguồn ở p1e).

## Chỉ huy đã chốt (15/12, anh Long duyệt, không hỏi lại)
- Lời mới: `J/work/loi/loi_chuan.txt` (13 mảnh, chỉ bỏ chữ, 3 chỗ anh xác nhận lời thật). Danh sách giữ `J/work/p1/keep_ll.json`, luật nhịp `J/work/p1/nhip_ll.json` (chỉ huy viết, người dựng không sửa).
- Anh duyệt bản dài ~134 s lời (+ khoảng nghỉ). Không cắt thêm ý để ngắn lại.
- Tiếng trong video vẫn lấy từ raw gốc (`sach48.wav` chỉ để chép lời).

## Luật cứng
1. Chỉ làm đúng các bước dưới; cần bước mới thì dừng, ghi RESULT. Không stab, không zoom tay, không dùng `stab_raw.py`/`patch_cutplan.py`/`trim_transcript.py`.
2. Không chỉnh tay `transcript_ms.json`, `face_track.json`, `cutplan.json`, `gap_adjust.json` (chỉ p1i ghi), `keep_ll.json`, `nhip_ll.json`, `J/work/loi/**`; không sửa `skills/**`, `tools/qc/**`, `asr_prompt.txt`. Raw giữ nguyên.
3. Không đổi ngưỡng/cờ `qc=`. T5 ≥ 95% là lệnh anh.

## Việc
1. Sao lưu trạng thái nc hiện tại (`J/work/.tmp/gap_adjust.json`, `transcript_ms.json`, `cut_log.json`, `preprocessed_9x16*.mp4`, `J/qc/*`) vào `.agents/runs/vid1214-p1-cat-v10/before_v10/`. Xoá `J/work/.tmp/gap_adjust.json` (lượt mới, khe tính lại).
2. Chạy `p1d → p1e → p1f` rồi `p1i → p1d → p1e → p1f`, lặp vòng p1i nếu nghe-nhip còn đỏ (≤ 3 vòng tổng), với `MTH_JOB="$J" MTH_KEEP=keep_ll.json MTH_NHIP=nhip_ll.json`. p1c chỉ chạy nếu p1e báo thiếu khung mặt. Ghi dòng p1i in ra vào RESULT.
3. Nghe lại: viết lại `J/qc/NGHE-LAI.md` (cửa sổ ≥ 6 s, gộp mảnh liền nhau cho đủ 6 s, cột «lời duyệt | lời nghe được | mép rơi chữ?»), `J/qc/nghe_nc_-14lufs.m4a` (giữ tên file), `J/qc/luoi_p1.jpg`; tự nhìn lưới.
4. Còn đỏ thì chỉ ghi số + chỗ lệch, KHÔNG sửa tay.
5. Chạy 5 `qc=`, dán nguyên văn vào `.agents/runs/vid1214-p1-cat-v10/RESULT.md` (≤ 40 dòng).

## Điều kiện dừng
Script lỗi 2 lần liền cùng bước → dừng, ghi lỗi nguyên văn. Bộ kiểm trượt sau 3 vòng → dừng, ghi số đo từng mục đỏ.
