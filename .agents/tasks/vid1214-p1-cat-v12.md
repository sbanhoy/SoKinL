# Task: Video anh Long 14/12, lượt ll: P1 lần 12, sửa gốc nhịp C07/C11 (lời anh đã duyệt, giữ trọn ý)
<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=90
risk=R1
approved_by=chi-huy
resource=normal
depends_on=vid1214-p1-cat-v11
subagents=no
superpowers=off
constitution=
approved_at=2026-12-16T08:10+07:00
map_note=doi: cat_got dấu câu theo lời duyệt; p1i nhớ lịch sử khe (chỉ huy cập nhật map sau)
muc_tieu_cha=M1208-TAP1
write_scope=work/2026-12-14-vid-kiem-tien/raw/**
write_scope=work/2026-12-14-vid-kiem-tien/work/**
write_scope=work/2026-12-14-vid-kiem-tien/qc/**
write_scope=.agents/runs/vid1214-p1-cat-v12/**
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; source ~/mth-env/env.sh; python3 skills/minimal-talking-head/checks/check-mth-p1.py --job "$J" --dur-min 100 --dur-max 175 --asr-model large-v3 --tam-dau --cam-info "điện thoại đặt thấp, anh tự quay" --mat-info "máy thấp, nhìn lên"
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; source ~/mth-env/env.sh; python3 skills/minimal-talking-head/checks/check-mth-moc-chu.py --job "$J"
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; source ~/mth-env/env.sh; python3 skills/minimal-talking-head/checks/nghe-nhip.py --job "$J" --luat "$J/work/p1/nhip_ll.json"
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; python3 tools/qc/so-mau-cat.py --job "$J" --raw raw/raw_clip.plain.mp4 --tol 8
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; test -s "$J/qc/NGHE-LAI.md" && test -s "$J/qc/luoi_p1.jpg" && ! grep -q "thiếu: .*cũng được" "$J/qc/NGHE-LAI.md" && ! grep -q "thiếu: .*cơ khí" "$J/qc/NGHE-LAI.md" && test "$J/raw/raw_clip.mp4" -ef "$J/raw/raw_clip.plain.mp4"
-->

`J` = `/Users/luongthanhvanlong/VScode/Content Creater/work/2026-12-14-vid-kiem-tien`. Lượt `ll`. Đọc `.agents/runs/vid1214-p1-cat-v11/RESULT.md`. Copy script phụ từ `.agents/runs/vid1214-p1-cat-v11/` (`recut.sh`, `nghe_lai.py`, `luoi.py`, `kiem_mep.py`, `do_mep.py`, `run_qc.sh`) sang `.agents/runs/vid1214-p1-cat-v12/`, sửa đường dẫn/nhãn v11 → v12. KHÔNG dùng `p1d_compat.py`.

## Chỉ huy đã sửa gốc sau v11 (16/12, anh Long duyệt)
- v11 đỏ nghe-nhip N1 C07 «tiền. | Dùng»: `text` mảnh mang dấu chấm whisper, lời duyệt là phẩy → bộ đo bắt nhầm cuối câu. `cat_got.py` nay chép dấu câu lời duyệt vào `text`; `keep_ll.json` sinh lại: mép 54 mảnh không đổi, 6 mảnh đổi dấu (P03, P14, P29, P30, P42, P49). Bản cũ `J/work/p1/truoc_v12/`.
- v11 đỏ C11 «là... | Tụi» (P47>P48) do p1i dao động (1,19 s → 860 ms, 0,85 s → 135 ms). `p1i_n6.py` nay nhớ lịch sử khe ở `J/work/.tmp/gap_hist.json` và nội suy khi đã có một lần ngắn một lần dài.
- Đã biết, KHÔNG sửa trong phiếu này: P24 đầu mảnh xén «yêu» (CTC đặt 106,06 s, tiếng từ 105,68 s). Chỉ ghi lại số đo trong RESULT.

## Chỉ huy đã chốt (15/12, anh Long duyệt, không hỏi lại)
- Lời: `J/work/loi/loi_chuan.txt`. Giữ `J/work/p1/keep_ll.json`, luật nhịp `J/work/p1/nhip_ll.json` (chỉ huy viết, người dựng không sửa).
- Bản dài ~134 s lời được anh duyệt. Không cắt thêm ý để ngắn lại.
- Tiếng trong video lấy từ raw gốc (`sach48.wav` chỉ để chép lời).

## Luật cứng
1. Chỉ làm đúng các bước dưới; cần bước mới thì dừng, ghi RESULT. Không stab, không zoom tay, không dùng `stab_raw.py`/`patch_cutplan.py`/`trim_transcript.py`.
2. Không chỉnh tay `transcript_ms.json`, `face_track.json`, `cutplan.json`, `gap_adjust.json`, `gap_hist.json` (chỉ p1i ghi), `keep_ll.json`, `nhip_ll.json`, `J/work/loi/**`; không sửa `skills/**`, `tools/qc/**`, `asr_prompt.txt`. Raw giữ nguyên.
3. Không đổi ngưỡng/cờ `qc=`. T5 ≥ 95% là lệnh anh.

## Việc
1. Sao lưu trạng thái hiện tại (`J/work/.tmp/gap_adjust.json` nếu có, `transcript_ms.json`, `cut_log.json`, `preprocessed_9x16*.mp4`, `J/qc/*`) vào `.agents/runs/vid1214-p1-cat-v12/before_v12/`. Xoá `J/work/.tmp/gap_adjust.json` và `J/work/.tmp/gap_hist.json` nếu có (bắt buộc: v11 còn để lại gap_adjust).
2. Chạy `p1d → p1e → p1f` rồi `p1i → p1d → p1e → p1f`, lặp vòng p1i nếu nghe-nhip còn đỏ (≤ 3 vòng tổng), với `MTH_JOB="$J" MTH_KEEP=keep_ll.json MTH_NHIP=nhip_ll.json`. p1c chỉ chạy nếu p1e báo thiếu khung mặt. Ghi dòng p1i in ra vào RESULT.
3. Nghe lại: viết lại `J/qc/NGHE-LAI.md` (cửa sổ ≥ 6 s, gộp mảnh liền nhau cho đủ 6 s, cột «lời duyệt | lời nghe được | mép rơi chữ?»), `J/qc/nghe_nc_-14lufs.m4a` (giữ tên file), `J/qc/luoi_p1.jpg`; tự nhìn lưới.
4. Còn đỏ thì chỉ ghi số + chỗ lệch, KHÔNG sửa tay.
5. Chạy 5 `qc=`, dán nguyên văn vào `.agents/runs/vid1214-p1-cat-v12/RESULT.md` (≤ 40 dòng). Ghi rõ mỗi `qc=` đo trên bản cắt v12 (mtime `preprocessed_9x16.mp4`).

## Điều kiện dừng
Script lỗi 2 lần liền cùng bước → dừng, ghi lỗi nguyên văn. Bộ kiểm trượt sau 3 vòng → dừng, ghi số đo từng mục đỏ.
