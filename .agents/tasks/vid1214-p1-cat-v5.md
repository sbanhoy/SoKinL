# Task: Video anh Long 14/12, lượt nc: P1 lần 5 sau khi chỉ huy sửa gốc p1f/p1i/p1d (E2, N2/N6/N7)
<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=90
risk=R1
approved_by=chi-huy
resource=normal
depends_on=vid1214-p1-cat-v4
subagents=no
superpowers=off
constitution=
approved_at=2026-12-15T11:40+07:00
map_note=khong-doi: chạy lại P1 với p1f chia chữ theo khung có tiếng, p1i bắt khe ranh mảnh
muc_tieu_cha=M1208-TAP1
write_scope=work/2026-12-14-vid-kiem-tien/raw/**
write_scope=work/2026-12-14-vid-kiem-tien/work/**
write_scope=work/2026-12-14-vid-kiem-tien/qc/**
write_scope=.agents/runs/vid1214-p1-cat-v5/**
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; source ~/mth-env/env.sh; python3 skills/minimal-talking-head/checks/check-mth-p1.py --job "$J" --dur-min 70 --dur-max 82 --asr-model large-v3 --tam-dau --cam-info "điện thoại đặt thấp, anh tự quay" --mat-info "máy thấp, nhìn lên"
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; source ~/mth-env/env.sh; python3 skills/minimal-talking-head/checks/check-mth-moc-chu.py --job "$J"
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; source ~/mth-env/env.sh; python3 skills/minimal-talking-head/checks/nghe-nhip.py --job "$J" --luat "$J/work/p1/nhip_nc.json"
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; python3 tools/qc/so-mau-cat.py --job "$J" --raw raw/raw_clip.plain.mp4 --tol 8
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; test -s "$J/qc/NGHE-LAI.md" && test -s "$J/qc/luoi_p1.jpg" && ! grep -q "thiếu: .*cũng được" "$J/qc/NGHE-LAI.md" && ! grep -q "thiếu: .*cơ khí" "$J/qc/NGHE-LAI.md" && test "$J/raw/raw_clip.mp4" -ef "$J/raw/raw_clip.plain.mp4"
-->

`J` = `/Users/luongthanhvanlong/VScode/Content Creater/work/2026-12-14-vid-kiem-tien`. Lượt `nc`. Đọc `.agents/runs/vid1214-p1-cat-v4/RESULT.md`. Copy script phụ từ `.agents/runs/vid1214-p1-cat-v4/` sang `.agents/runs/vid1214-p1-cat-v5/` (sửa TMP sang v5).

## Chỉ huy đã sửa gốc (15/12, không hỏi lại)
- `scripts/p1f_map_vi.py`: chia chữ theo khung 10 ms CÓ TIẾNG trong đảo (trước chia cả đảo theo ký tự). Chỉ huy chạy thử p1f trên bản v4: E2 92,1% (4/4), P1 vẫn 9/9.
- `scripts/p1i_n6.py`: bắt được khe ở ranh mảnh (`A>B`), trước chỉ xét `speech[:-1]` → «là|không» 650 ms «không ánh xạ được».
- `scripts/p1d_auto.py`: khe ranh mảnh đã có trong `gap_adjust.json` thì không giữ trọn hơi thở làm khe vượt đích.
- Lưu ý: N1 «thôi.|Và» 640 ms lộ ra sau khi p1f bám tiếng thật (trước bị chữ kéo dài che).

## Luật cứng (giữ như v4)
1. Chỉ làm đúng các bước dưới; cần bước mới thì dừng, ghi RESULT. Không stab, không zoom tay, không dùng `stab_raw.py`/`patch_cutplan.py`/`trim_transcript.py`.
2. Không chỉnh tay `transcript_ms.json`, `face_track.json`, `cutplan.json`, `gap_adjust.json` (chỉ p1i ghi); không sửa `skills/**`, `tools/qc/**`, `nhip_nc.json`, `asr_prompt.txt`, chữ `text` trong `keep_nc.json`. Raw giữ nguyên.
3. Không đổi ngưỡng/cờ `qc=`. T5 ≥ 95% là lệnh anh.

## Việc
1. **Sửa mép 2 chỗ (đo trên sóng, ghi mép cũ/mới, chỉ sửa số mép trong `keep_nc.json`):**
   - D1 đầu: bỏ đảo hơi thở 241,930–242,170 s nguồn; mép mới sau đảo đó và trước tiếng vào «Cái» (để «Cái» vào ≤ 80 ms sau khoảng lặng, N7).
   - A4 đầu: bỏ 2 đảo không lời (45 ms và 140 ms, ra ~14,005 và ~14,25 s) trước «Pro»; mép mới vẫn trước tiếng vào «Pro» ≥ 30 ms (N2 «huy,|Pro» về 265–335 ms).
   Mọi mép khác giữ như v4 (D2 257,420 s giữ nguyên).
2. Chạy vòng `p1d ↔ p1i` (≤ 3 vòng, chỉ p1i ghi `gap_adjust.json`), rồi `p1e → p1f` với `MTH_JOB="$J" MTH_KEEP=keep_nc.json MTH_NHIP=nhip_nc.json`. p1c chỉ chạy nếu p1e báo thiếu khung mặt. Không rút khe đến mức dính chữ.
3. Nghe lại: viết lại `J/qc/NGHE-LAI.md` (cửa sổ ≥ 6 s, cột «mép rơi chữ?» A4/D1/D2/E1 + «hệ thống»), `J/qc/nghe_nc_-14lufs.m4a`, `J/qc/luoi_p1.jpg`; tự nhìn lưới.
4. E2/N còn đỏ thì chỉ ghi số + chỗ lệch, KHÔNG sửa tay.
5. Chạy 5 `qc=`, dán nguyên văn vào `.agents/runs/vid1214-p1-cat-v5/RESULT.md` (≤ 40 dòng).

## Điều kiện dừng
Script lỗi 2 lần liền cùng bước → dừng, ghi lỗi nguyên văn. Bộ kiểm trượt sau 3 vòng → dừng, ghi số đo từng mục đỏ.
