# Task: render hiệu ứng 04 v2 (lao vào thẻ, làm lại theo THIET-KE-TRUOC) + lưới khung

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=30
risk=R1
approved_by=lead
approved_at=2026-12-18T22:50+07:00
resource=render
depends_on=
subagents=no
superpowers=off
constitution=
map_note=khong-doi: bai tap hieu ung lam rieng, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=work/2026-12-18-50hu-broll-tap/out/**
write_scope=.claims/render/**
qc=bash -c 'f="work/2026-12-18-50hu-broll-tap/out/hu04.v2-thiet-ke-truoc.mp4"; test -f "$f" && test "$(ffprobe -v error -select_streams v:0 -count_frames -show_entries stream=width,height,nb_read_frames -of csv=p=0 "$f")" = "1080,1920,120"'
qc=test -f "work/2026-12-18-50hu-broll-tap/out/luoi-hu04v2.jpg"
qc=test -f "work/2026-12-18-50hu-broll-tap/out/hu04.mp4"
-->

## Mục tiêu
Bài tập hiệu ứng làm riêng (training, không đăng; `work/2026-12-18-50hu-broll-tap/MUC-DICH.md` = `loai: hieu-ung`). Mã đã xong (chỉ huy thiết kế): composition `tap50-hu04v2` trong `work/2026-12-18-bylucus-kit/remotion`. DSH chỉ render + xuất lưới, KHÔNG sửa mã.

## Việc phải làm
1. Lấy khoá render (`bash tools/core/render-lock.sh`), trả khoá khi xong.
2. Trong `work/2026-12-18-bylucus-kit/remotion`: render composition `tap50-hu04v2` bằng Remotion CLI ra `../../2026-12-18-50hu-broll-tap/out/hu04.v2-thiet-ke-truoc.mp4` (`--codec=h264 --crf=18`).
3. Lưới 10 khung/giây: `ffmpeg -i <mp4> -vf "fps=10,scale=216:384,tile=10x4" -frames:v 1 work/2026-12-18-50hu-broll-tap/out/luoi-hu04v2.jpg`.
4. Không xoá/ghi đè `hu04.mp4` (bản mốc v1).

## Acceptance
- [ ] Mọi `qc=` xanh; không ghi ngoài `write_scope`.
- [ ] RESULT.md ≤ 40 dòng: lệnh đã chạy, thời gian render, kích thước file.
