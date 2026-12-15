# Task: Video anh Long 14/12, lượt nc: P1 cắt lại, lần 2 (cơ khí, sửa theo nghiệm thu)
<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=90
risk=R1
approved_by=lead
resource=normal
depends_on=vid1214-p1-cat
subagents=no
superpowers=off
constitution=
approved_at=2026-12-15T00:05+07:00
map_note=khong-doi: chạy lại script P1 có sẵn của skill trên job J, sửa mép theo nghiệm thu
muc_tieu_cha=M1208-TAP1
write_scope=work/2026-12-14-vid-kiem-tien/raw/**
write_scope=work/2026-12-14-vid-kiem-tien/work/**
write_scope=work/2026-12-14-vid-kiem-tien/qc/**
write_scope=.agents/runs/vid1214-p1-cat-v2/**
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; source ~/mth-env/env.sh; python3 skills/minimal-talking-head/checks/check-mth-p1.py --job "$J" --dur-min 70 --dur-max 82 --asr-model large-v3 --tam-dau --cam-info "điện thoại đặt thấp, anh tự quay" --mat-info "máy thấp, nhìn lên"
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; source ~/mth-env/env.sh; python3 skills/minimal-talking-head/checks/check-mth-moc-chu.py --job "$J"
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; source ~/mth-env/env.sh; python3 skills/minimal-talking-head/checks/nghe-nhip.py --job "$J" --luat "$J/work/p1/nhip_nc.json"
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; test -s "$J/qc/NGHE-LAI.md" && test -s "$J/qc/luoi_p1.jpg" && ! grep -q "thiếu: .*cũng được" "$J/qc/NGHE-LAI.md"
-->

`J` = `/Users/luongthanhvanlong/VScode/Content Creater/work/2026-12-14-vid-kiem-tien`. Lượt `nc`. Đọc trước `.agents/runs/vid1214-p1-cat/RESULT.md` (lần 1, fail 3/4; chỉ huy chạy lại độc lập cũng 1/4). Tái dùng script phụ lần 1 ở `.agents/runs/vid1214-p1-cat/` (mep.py, nghe_lai.py, luoi.py, recut.sh): copy sang thư mục run mới rồi sửa. Không sửa gì trong `skills/minimal-talking-head/` (chỉ CHẠY), không đổi `text`/`vi` trong `keep_nc.json`, không sửa `nhip_nc.json`. Không xoá file (đổi tên được).

## Chỉ huy đã quyết (không hỏi lại)
- **Độ dài:** giữ đủ 21 mảnh, ~77 s (bản tập, không đăng; skill cho tiếng Việt tới ~100 s). Cổng T3 đổi 70–82 s trong `qc=` là quyết định của chỉ huy, không phải nới để ép xanh.
- **T5** chạy `large-v3` (đã có offline). **T6** đo tâm đầu (`--tam-dau`), đúng spec lần 1 «tâm đầu X 0,46–0,52».

## Việc
1. **Sửa rotation ở gốc** (để mọi script và check-mth-sync đọc đúng, khỏi dùng `job_up`): `mv J/raw/raw_clip.mp4 J/raw/raw_clip.rot90.mp4`; dựng `J/raw/raw_clip.mp4` dọc 1080×1920, cùng fps nguồn (không đổi số khung, `-fps_mode passthrough`), hình libx264 CRF 12, **tiếng `-c:a copy`**, bỏ cờ rotate. Kiểm: số khung, thời lượng, mốc bắt đầu hình/tiếng (av_off 0,019 s) giống bản gốc ±1 khung; ghi số vào RESULT.
2. **Sửa mép 3 chỗ rơi chữ** (đo trên sóng, ghi mép cũ/mới vào RESULT):
   - **A3/A4** («chỉ huy, | Pro là»): «Pro» mở bằng âm tắc P, có đoạn câm trước tiếng nổ nên đo năng lượng đã cắt mất. A4 vào = điểm nổ của «Pro» − 0,12 s, A3 ra = hết «huy» + đệm RMS. Hai mép cách nhau < 0,16 s trên nguồn thì **để liền nguồn** (không nối, không chèn khe).
   - **C5** phải hết **«cũng được»**: ra = hết «được» + đệm RMS, cắt ở đáy thung lũng trước «nhiều» (`cat_giua` = "cuoi").
   - **E1** («phải có nghĩa nha»): so độ dài khúc «chọn phải … nghĩa nha» trên nguồn và trên bản cắt (ms). p1d/p1i rút khe bên trong làm hụt chữ «có» thì giữ nguyên khe đó.
3. Chạy lại `p1b → p1c → p1d ↔ p1i → p1e → p1f` với `MTH_JOB="$J"` (bỏ symlink `job_up`). Nhịp theo `nhip_nc.json`: ranh mảnh nằm trong khoảng `ms` của từng chỗ (N1/N2), ngập ngừng giữa vế ≤ 430 ms (N6, `tran_ngap_ngung_giua_ve_ms`), không rút khe đến mức dính chữ. Lần 1 đỏ: C01 405, C02 610, Y2 600, Y3 580, P1 560 ms; 5 chỗ giữa vế 500–650 ms; N7 «Cái» @59,94 s.
4. Nghe lại, viết lại `J/qc/NGHE-LAI.md` như lần 1 (cửa sổ ≥ 6 s); thêm cột «mép rơi chữ? có/không» cho A3, A4, C5, E1. Xuất `J/qc/nghe_nc_-14lufs.m4a`. Lưới `J/qc/luoi_p1.jpg` như lần 1.
5. Chạy 4 lệnh `qc=`, dán nguyên văn vào `.agents/runs/vid1214-p1-cat-v2/RESULT.md` (≤ 40 dòng): thời lượng, số mảnh, mép đã sửa, lệnh đã chạy.

## Điều kiện dừng
Script lỗi 2 lần liền cùng bước → dừng, ghi lỗi nguyên văn. Bộ kiểm trượt sau 3 vòng sửa → dừng, ghi số đo từng mục đỏ. Không tự đổi ngưỡng, không thêm cờ vào `qc=`.
