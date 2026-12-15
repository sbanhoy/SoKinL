# Task: Video anh Long 14/12, lượt nc: P1 lần 6 sau khi chỉ huy sửa p1i (N1/N2/N6 ranh mảnh)
<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=90
risk=R1
approved_by=chi-huy
resource=normal
depends_on=vid1214-p1-cat-v5
subagents=no
superpowers=off
constitution=
approved_at=2026-12-15T12:30+07:00
map_note=khong-doi: chạy lại vòng p1d↔p1i với p1i mới
muc_tieu_cha=M1208-TAP1
write_scope=work/2026-12-14-vid-kiem-tien/raw/**
write_scope=work/2026-12-14-vid-kiem-tien/work/**
write_scope=work/2026-12-14-vid-kiem-tien/qc/**
write_scope=.agents/runs/vid1214-p1-cat-v6/**
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; source ~/mth-env/env.sh; python3 skills/minimal-talking-head/checks/check-mth-p1.py --job "$J" --dur-min 70 --dur-max 82 --asr-model large-v3 --tam-dau --cam-info "điện thoại đặt thấp, anh tự quay" --mat-info "máy thấp, nhìn lên"
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; source ~/mth-env/env.sh; python3 skills/minimal-talking-head/checks/check-mth-moc-chu.py --job "$J"
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; source ~/mth-env/env.sh; python3 skills/minimal-talking-head/checks/nghe-nhip.py --job "$J" --luat "$J/work/p1/nhip_nc.json"
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; python3 tools/qc/so-mau-cat.py --job "$J" --raw raw/raw_clip.plain.mp4 --tol 8
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; test -s "$J/qc/NGHE-LAI.md" && test -s "$J/qc/luoi_p1.jpg" && ! grep -q "thiếu: .*cũng được" "$J/qc/NGHE-LAI.md" && ! grep -q "thiếu: .*cơ khí" "$J/qc/NGHE-LAI.md" && test "$J/raw/raw_clip.mp4" -ef "$J/raw/raw_clip.plain.mp4"
-->

`J` = `/Users/luongthanhvanlong/VScode/Content Creater/work/2026-12-14-vid-kiem-tien`. Lượt `nc`. Đọc `.agents/runs/vid1214-p1-cat-v5/RESULT.md`. Copy script phụ từ `.agents/runs/vid1214-p1-cat-v5/` sang `.agents/runs/vid1214-p1-cat-v6/` (sửa TMP sang v6).

## Chỉ huy đã sửa gốc (15/12, không hỏi lại)
- `scripts/p1i_n6.py`: tìm khe theo đảo chứa đuôi chữ (dung sai p1f mới), xử lý thêm chỗ N1/N2 trượt trong luật nhịp (khe ranh mảnh được nới/rút về giữa dải; khe trong mảnh chỉ rút). Chỉ huy chạy thử trên v5 (rồi trả `gap_adjust.json` về như cũ): `C4>C5 0,67→0,42`, `A3>A4 0,109→0,329`, `A6>A7 0,504→0,379`.
- v5 đã đạt P1 9/9, E2 93,1%, màu, nghe lại; chỉ còn N1/N2/N6.

## Luật cứng (giữ như v5)
1. Chỉ làm đúng các bước dưới; cần bước mới thì dừng, ghi RESULT. Không stab, không zoom tay, không dùng `stab_raw.py`/`patch_cutplan.py`/`trim_transcript.py`.
2. Không chỉnh tay `transcript_ms.json`, `face_track.json`, `cutplan.json`, `gap_adjust.json` (chỉ p1i ghi), `keep_nc.json`; không sửa `skills/**`, `tools/qc/**`, `nhip_nc.json`, `asr_prompt.txt`. Raw giữ nguyên.
3. Không đổi ngưỡng/cờ `qc=`. T5 ≥ 95% là lệnh anh.

## Việc
1. Giữ nguyên mép v5. Chạy `p1i → p1d → p1e → p1f` rồi lặp `p1i → p1d → p1e → p1f` nếu nghe-nhip còn đỏ (≤ 3 vòng tổng), với `MTH_JOB="$J" MTH_KEEP=keep_nc.json MTH_NHIP=nhip_nc.json`. Ghi các dòng `N6`/`N1/N2` p1i in ra vào RESULT. p1c chỉ chạy nếu p1e báo thiếu khung mặt.
2. Nghe lại: viết lại `J/qc/NGHE-LAI.md` (cửa sổ ≥ 6 s, cột «mép rơi chữ?» A3/A4/A6/A7/C4/C5/D1/D2/E1 + «hệ thống»), `J/qc/nghe_nc_-14lufs.m4a`, `J/qc/luoi_p1.jpg`; tự nhìn lưới.
3. Còn đỏ thì chỉ ghi số + chỗ lệch, KHÔNG sửa tay.
4. Chạy 5 `qc=`, dán nguyên văn vào `.agents/runs/vid1214-p1-cat-v6/RESULT.md` (≤ 40 dòng).

## Điều kiện dừng
Script lỗi 2 lần liền cùng bước → dừng, ghi lỗi nguyên văn. Bộ kiểm trượt sau 3 vòng → dừng, ghi số đo từng mục đỏ.
