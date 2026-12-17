# Task: Render intro thương hiệu SoKinL v3 (Flow + chữ mã) 2 bản 3 s và 1,5 s

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=20
risk=R1
approved_by=chi-huy
resource=render
depends_on=
subagents=no
superpowers=off
constitution=
approved_at=2026-12-17T16:10+07:00
map_note=khong-doi: chỉ render tài nguyên tái dùng, ghi 1 dòng assets/INDEX.md
muc_tieu_cha=M1208-TAP1
write_scope=assets/reusable/intro-sokinl/**
write_scope=assets/INDEX.md
write_scope=.agents/runs/intro-sokinl-v3-render/**
qc=python3 "$PWD/work/2026-12-17-intro-sokinl/v3-flow/kiem.py" "$PWD/assets/reusable/intro-sokinl/intro-sokinl-3s.mp4" 3
qc=python3 "$PWD/work/2026-12-17-intro-sokinl/v3-flow/kiem.py" "$PWD/assets/reusable/intro-sokinl/intro-sokinl-1.5s.mp4" 1.5
qc=test -s "$PWD/assets/reusable/intro-sokinl/luoi-3s.jpg" && test -s "$PWD/assets/reusable/intro-sokinl/luoi-1.5s.jpg"
qc=grep -q "intro-sokinl" "$PWD/assets/INDEX.md"
-->

## Mục tiêu
Chạy công thức dựng có sẵn (chỉ huy đã viết, anh Long duyệt hướng 17/12) ra 2 file intro thương hiệu vào `assets/reusable/intro-sokinl/`, kèm lưới soi và 1 dòng `assets/INDEX.md`. Việc cơ khí: KHÔNG sửa `dung.sh`, `duoi.html`, `tieng.py`, `hero.mp4`.

## Input
- `work/2026-12-17-intro-sokinl/v3-flow/dung.sh` (gọi `hero.mp4`, `duoi.html`, `render-duoi.mjs`, `tieng.py`)
- Phép thử: `work/2026-12-17-intro-sokinl/v3-flow/kiem.py`

## Việc phải làm
1. `bash tools/core/render-lock.sh status` trống mới chạy.
2. `mkdir -p assets/reusable/intro-sokinl`
3. `bash work/2026-12-17-intro-sokinl/v3-flow/dung.sh 3 "$PWD/assets/reusable/intro-sokinl/intro-sokinl-3s.mp4"`
4. `bash work/2026-12-17-intro-sokinl/v3-flow/dung.sh 1.5 "$PWD/assets/reusable/intro-sokinl/intro-sokinl-1.5s.mp4"`
5. Lưới soi mỗi bản: `ffmpeg -i <mp4> -vf "fps=10,scale=216:-1,tile=10x3" -frames:v 1 assets/reusable/intro-sokinl/luoi-<3s|1.5s>.jpg` (bản 1,5 s dùng tile=10x2).
6. Tự soi 2 lưới: thẻ xoay → S → «SoKinL Studio» không giật, không khung đen; ghi nhận xét vào RESULT.md.
7. Thêm 1 dòng vào bảng `assets/INDEX.md` (theo đúng cột bảng đang có): intro thương hiệu SoKinL v3, 2 file, nguồn Flow omni-1.2-flash (tài khoản anh) + chữ/tiếng tự viết bằng mã, ngày 17/12/2026.
8. Chạy 2 lệnh `kiem.py` ở qc=, dán JSON vào RESULT.md.

## Dừng khi
- `dung.sh` lỗi 2 lần → dừng, ghi lỗi nguyên văn, không tự sửa công thức.

## Acceptance (đo được)
- [ ] 2 file 1080×1920 30 fps, thời lượng 3,0 / 1,5 s ±1 khung, tiếng aac 48 kHz
- [ ] `kiem.py` xanh cả 2 (navy > 2000, cam > 300, góc phải dưới sạch)
- [ ] 2 lưới + dòng INDEX có
- [ ] Không đụng file ngoài `write_scope`
