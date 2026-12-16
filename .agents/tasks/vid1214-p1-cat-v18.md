# Task: Video anh Long 14/12, lượt ll: P1 lần 18, gọt «Banana 3» + p1d cắt giữa tiếng không ăn chữ giữ (lời anh đã duyệt, giữ trọn ý)
<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=90
risk=R1
approved_by=chi-huy
resource=normal
depends_on=vid1214-p1-cat-v17
subagents=no
superpowers=off
constitution=
approved_at=2026-12-16T12:50+07:00
map_note=doi: cat_got dấu câu theo lời duyệt; p1i nhớ lịch sử khe (chỉ huy cập nhật map sau)
muc_tieu_cha=M1208-TAP1
write_scope=work/2026-12-14-vid-kiem-tien/raw/**
write_scope=work/2026-12-14-vid-kiem-tien/work/**
write_scope=work/2026-12-14-vid-kiem-tien/qc/**
write_scope=.agents/runs/vid1214-p1-cat-v18/**
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; source ~/mth-env/env.sh; python3 skills/minimal-talking-head/checks/check-mth-p1.py --job "$J" --dur-min 100 --dur-max 175 --asr-model large-v3 --tam-dau --cam-info "điện thoại đặt thấp, anh tự quay" --mat-info "máy thấp, nhìn lên"
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; source ~/mth-env/env.sh; python3 skills/minimal-talking-head/checks/check-mth-moc-chu.py --job "$J"
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; source ~/mth-env/env.sh; python3 skills/minimal-talking-head/checks/nghe-nhip.py --job "$J" --luat "$J/work/p1/nhip_ll.json"
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; python3 tools/qc/so-mau-cat.py --job "$J" --raw raw/raw_clip.plain.mp4 --tol 8
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; test -s "$J/qc/NGHE-LAI.md" && test -s "$J/qc/luoi_p1.jpg" && ! grep -q "thiếu: .*cũng được" "$J/qc/NGHE-LAI.md" && ! grep -q "thiếu: .*cơ khí" "$J/qc/NGHE-LAI.md" && test "$J/raw/raw_clip.mp4" -ef "$J/raw/raw_clip.plain.mp4"
-->

`J` = `/Users/luongthanhvanlong/VScode/Content Creater/work/2026-12-14-vid-kiem-tien`. Lượt `ll`. Đọc `.agents/runs/vid1214-p1-cat-v11/RESULT.md`. Copy script phụ từ `.agents/runs/vid1214-p1-cat-v11/` (`recut.sh`, `nghe_lai.py`, `luoi.py`, `kiem_mep.py`, `do_mep.py`, `run_qc.sh`) sang `.agents/runs/vid1214-p1-cat-v18/`, sửa đường dẫn/nhãn v11 → v18. KHÔNG dùng `p1d_compat.py`.

## Chỉ huy đã sửa gốc sau v11 (16/12, anh Long duyệt)
- v11 đỏ nghe-nhip N1 C07 «tiền. | Dùng»: `text` mảnh mang dấu chấm whisper, lời duyệt là phẩy → bộ đo bắt nhầm cuối câu. `cat_got.py` nay chép dấu câu lời duyệt vào `text`; `keep_ll.json` sinh lại: mép 54 mảnh không đổi, 6 mảnh đổi dấu (P03, P14, P29, P30, P42, P49). Bản cũ `J/work/p1/truoc_v12/`.
- v11 đỏ C11 «là... | Tụi» (P47>P48) do p1i dao động (1,19 s → 860 ms, 0,85 s → 135 ms). `p1i_n6.py` nay nhớ lịch sử khe ở `J/work/.tmp/gap_hist.json` và nội suy khi đã có một lần ngắn một lần dài.
- v12 (thợ thoát 08:27 giữa vòng 2, không RESULT): vòng 1 C07 hết đỏ. C10 «là... | Tụi» kẹt 190 ms vì khe nguồn là hơi kéo không thanh trên ngưỡng. Anh Long chọn giữ hơi tự nhiên: `nhip_ll.json` thêm chỗ `H1` khai `"hoi": true`, `nghe-nhip.py` tính hơi không thanh là nghỉ ở chỗ khai `hoi` (nguồn đo 930 ms → p1i rút về 470–570).
- v15 DONE 5/5 (gọt «bằng làm» P24). Anh Long: gọt luôn «Banana 3». Chỉ huy nghe từng cụm: anh nói «Banana» 3 lần rồi mới «3» (116,42 s); bản cũ lấy nhầm «Banana» lần 3 làm «3,». `chon.json`: `moc_tay` 253 «Banana» 111,88–112,62, 254 «3,» 116,42–116,72; `noi_lien` thêm 252, 253. `keep_ll.json` 56 mảnh: P26 «Nó hiện tại nó đang có» (lien) + P27 «Banana» (lien) + P28 «3,»; mảnh khác giữ nguyên.
- v16 dừng ở p1e prep «khung nguon khong tien dan»: mảnh «Nó … đang có» không khai cắt giữa tiếng nên p1d giữ cả đảo 109,65–112,61, chồng mảnh «Banana». `cat_got.py` nay khai `cat_giua` hai bên mọi chỗ `noi_lien`; `keep_ll.json` sinh lại (P24 cuoi, P25 dau, P26 cuoi, P27 ca_hai, P28 dau).
- v17 4/5: T5 94,1 % — p1d dời điểm cắt giữa tiếng tới cực tiểu năng lượng PHÍA chữ giữ («yêu cầu làm» 106,17 → 106,01 mất «làm»; «đang có» 111,20 → 111,01 mất «có»). `p1d_auto.py` `snap()` nay chỉ dời về phía phần bỏ (phía chữ giữ ≤ 30 ms). `keep_ll.json` không đổi so với v17.
- **Chạy từng bước ở tiền cảnh, chờ lệnh xong mới sang bước sau; không để p1e chạy nền rồi kết thúc phiên** (v12 thoát khi p1e vòng 2 đang chạy → mp4 5,8 s).

## Chỉ huy đã chốt (15/12, anh Long duyệt, không hỏi lại)
- Lời: `J/work/loi/loi_chuan.txt`. Giữ `J/work/p1/keep_ll.json`, luật nhịp `J/work/p1/nhip_ll.json` (chỉ huy viết, người dựng không sửa).
- Bản dài ~134 s lời được anh duyệt. Không cắt thêm ý để ngắn lại.
- Tiếng trong video lấy từ raw gốc (`sach48.wav` chỉ để chép lời).

## Luật cứng
1. Chỉ làm đúng các bước dưới; cần bước mới thì dừng, ghi RESULT. Không stab, không zoom tay, không dùng `stab_raw.py`/`patch_cutplan.py`/`trim_transcript.py`.
2. Không chỉnh tay `transcript_ms.json`, `face_track.json`, `cutplan.json`, `gap_adjust.json`, `gap_hist.json` (chỉ p1i ghi), `nhip_ll.json`, `keep_ll.json`, `nhip_ll.json`, `J/work/loi/**`; không sửa `skills/**`, `tools/qc/**`, `asr_prompt.txt`. Raw giữ nguyên.
3. Không đổi ngưỡng/cờ `qc=`. T5 ≥ 95% là lệnh anh.

## Việc
1. Sao lưu trạng thái hiện tại (`J/work/.tmp/gap_adjust.json` nếu có, `transcript_ms.json`, `cut_log.json`, `preprocessed_9x16*.mp4`, `J/qc/*`) vào `.agents/runs/vid1214-p1-cat-v18/before_v18/`. Xoá `J/work/.tmp/gap_adjust.json` và `J/work/.tmp/gap_hist.json` nếu có.
2. Chạy `p1d → p1e → p1f` rồi `p1i → p1d → p1e → p1f`, lặp vòng p1i nếu nghe-nhip còn đỏ (≤ 3 vòng tổng), với `MTH_JOB="$J" MTH_KEEP=keep_ll.json MTH_NHIP=nhip_ll.json`. p1c chỉ chạy nếu p1e báo thiếu khung mặt. Ghi dòng p1i in ra vào RESULT.
3. Nghe lại: viết lại `J/qc/NGHE-LAI.md` (cửa sổ ≥ 6 s, gộp mảnh liền nhau cho đủ 6 s, cột «lời duyệt | lời nghe được | mép rơi chữ?»), `J/qc/nghe_nc_-14lufs.m4a` (giữ tên file), `J/qc/luoi_p1.jpg`; tự nhìn lưới.
4. Còn đỏ thì chỉ ghi số + chỗ lệch, KHÔNG sửa tay.
5. Chạy 5 `qc=`, dán nguyên văn vào `.agents/runs/vid1214-p1-cat-v18/RESULT.md` (≤ 40 dòng). Ghi rõ mỗi `qc=` đo trên bản cắt v18 (mtime `preprocessed_9x16.mp4`).

## Điều kiện dừng
Script lỗi 2 lần liền cùng bước → dừng, ghi lỗi nguyên văn. Bộ kiểm trượt sau 3 vòng → dừng, ghi số đo từng mục đỏ.
