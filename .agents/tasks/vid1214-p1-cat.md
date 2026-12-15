# Task: Video anh Long 14/12, lượt nc: P1 cắt + khung 9:16 (cơ khí)
<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=90
risk=R1
approved_by=lead
resource=normal
depends_on=vid1214-chep-loi
subagents=no
superpowers=off
constitution=
approved_at=2026-12-14T23:20+07:00
map_note=khong-doi: chạy script P1 có sẵn của skill trên job J
muc_tieu_cha=M1208-TAP1
write_scope=work/2026-12-14-vid-kiem-tien/work/**
write_scope=work/2026-12-14-vid-kiem-tien/qc/**
write_scope=.agents/runs/vid1214-p1-cat/**
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; source ~/mth-env/env.sh; python3 skills/minimal-talking-head/checks/check-mth-p1.py --job "$J" --cam-info "điện thoại đặt thấp, anh tự quay" --mat-info "máy thấp, nhìn lên"
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; source ~/mth-env/env.sh; python3 skills/minimal-talking-head/checks/check-mth-moc-chu.py --job "$J"
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; source ~/mth-env/env.sh; python3 skills/minimal-talking-head/checks/nghe-nhip.py --job "$J" --luat "$J/work/p1/nhip_nc.json"
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; test -s "$J/qc/NGHE-LAI.md" && test -s "$J/qc/luoi_p1.jpg"
-->

`J` = `/Users/luongthanhvanlong/VScode/Content Creater/work/2026-12-14-vid-kiem-tien`. Lượt tên `nc`. Việc **cơ khí**: không đổi lời chọn, không sửa `J/work/p1/keep_nc.json` phần `text`/`vi`, không sửa `J/work/p1/nhip_nc.json` (chỉ huy viết). Không xoá file. Không sửa gì trong `skills/minimal-talking-head/` (chỉ CHẠY script, AGENTS.md §16); cần script phụ thì để ở `.agents/runs/vid1214-p1-cat/`.

## Input
- `J/raw/raw_clip.mp4`: lưu ý có **rotation=90** (lưu 1920×1080, hiển thị dọc 1080×1920). Footage đã dọc: khung 9:16 là cắt trọn chiều cao, không crop ngang mạnh.
- `J/work/p1/keep_nc.json` (21 mảnh, giây theo mốc whisper, CHƯA đo mép năng lượng), `J/work/p1/nhip_nc.json`, `J/work/look.md`, `J/work/transcript_ms.json`, `J/work/dao_tieng.json`, `J/work/.tmp/audio48k.wav`.
- Quy trình: `skills/minimal-talking-head/SKILL.md` mục **P1** bước 2–6 + `scripts/README.md`. Môi trường `source ~/mth-env/env.sh; export MTH_JOB="$J"`.

## Việc
1. Đo lại mép đầu/cuối từng mảnh bằng NĂNG LƯỢNG tiếng (SKILL P1 bước 2 + 6c: vào tiếng − ~0,1 s; đệm ra theo RMS; mảnh `cat_giua` đặt ở đáy thung lũng ±0,12 s). Ghi mép mới vào trường `src` của `keep_nc.json` (giữ bản cũ `keep_nc.whisper.json`). Mảnh B2, C1 có khe lặng dài giữa câu: để p1d rút.
2. Chạy `p1b_silence.py` → `p1c_face.py` → `p1d_auto.py` ↔ `p1i_n6.py` → `p1e_preprocess.py` → `p1f_map_vi.py` theo README. Khung: tâm đầu X 0,46–0,52; **cằm ≤ Y 64 %**, không cắt đỉnh đầu. Nền tường sáng hơn mặt → chạy `dimwin.py` (Q32).
3. Nghe lại (P1 bước 6a–6d): rơi lời, hụt chữ, đảo tiếng sát mép. Chép lại bản cắt theo từng mảnh (cửa sổ ≥ 6 s), bảng `| id | lời duyệt (vi) | lời nghe được |` vào `J/qc/NGHE-LAI.md`; ghi riêng mảnh **E1** nghe ra «có nghĩa» hay «dư nghĩa». Xuất bản −14 LUFS `J/qc/nghe_nc_-14lufs.m4a`.
4. Lưới 2 khung/giây đầu tiên 20 s + 1 khung mỗi mảnh: `J/qc/luoi_p1.jpg`.
5. Chạy 4 lệnh `qc=`, dán nguyên văn vào `.agents/runs/vid1214-p1-cat/RESULT.md` (≤ 40 dòng): thời lượng bản cắt, số mảnh, lệch so với keep, lệnh đã chạy.

## Điều kiện dừng
Script lỗi 2 lần liền cùng bước → dừng, ghi lỗi nguyên văn. Bộ kiểm trượt sau 3 vòng sửa → dừng, ghi số đo. Không tự đổi ngưỡng bộ kiểm.
