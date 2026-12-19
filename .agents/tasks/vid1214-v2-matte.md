# Task: vid1214 v2 tách nền trọn A-roll (thẻ người nói FS-T)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=90
risk=R1
approved_by=chi-huy
resource=normal
depends_on=
subagents=no
superpowers=off
constitution=
approved_at=2026-12-16T22:50+07:00
map_note=khong-doi: chỉ thu asset cho 1 video, không đổi hệ thống
muc_tieu_cha=M1208-TAP1
write_scope=work/2026-12-14-vid-kiem-tien/assets/tachnen/full*
write_scope=.agents/runs/vid1214-v2-matte/**
qc=F="$PWD/work/2026-12-14-vid-kiem-tien/assets/tachnen/full.webm"; ffprobe -v error -select_streams v:0 -show_entries stream=codec_name,width,height -of csv=p=0 "$F" | grep -q "^vp9,1080,1920"
qc=F="$PWD/work/2026-12-14-vid-kiem-tien/assets/tachnen/full.webm"; python3 -c "import subprocess,sys;d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0','$F'],capture_output=True,text=True).stdout);print(d);sys.exit(0 if abs(d-102.467)<0.1 else 1)"
qc=test -s "$PWD/work/2026-12-14-vid-kiem-tien/assets/tachnen/full.soi.jpg"
-->

## Mục tiêu
Tách nền TRỌN bản cắt A-roll `J/work/preprocessed_9x16.mp4` (102,467 s, 1080×1920, 30 fps) thành 1 file alpha, dùng cho thẻ người nói ở cảnh FS-T bản v2. Chỉ cơ khí. J = `work/2026-12-14-vid-kiem-tien`.

## Việc phải làm
1. Chép `.agents/runs/vid1214-p3-asset-a/matte_seg.py` sang `.agents/runs/vid1214-v2-matte/matte_full.py`; chỉ sửa: `PAD = 0`, `SCENES = {"full": (0.0, 102.467)}`, `OUTDIR` = `J/assets/tachnen`. Giữ nguyên model RVM (`.agents/runs/vid1214-p3-asset-a/` có bản làm việc của `rvm_mobilenetv3_fp32.onnx`; không có thì tải lại đúng link trong `J/assets/SOURCES.md`), RATIO 0.25, VP9 yuva420p crf 24, `rec` liên tục cả khúc.
2. Chạy, log vào `.agents/runs/vid1214-v2-matte/matte.log`. Ra `J/assets/tachnen/full.webm` (3074 khung ± 1, không tiếng).
3. Ảnh soi `J/assets/tachnen/full.soi.jpg`: 4 khung (10 s, 35 s, 60 s, 90 s) đặt trên nền xanh `#0A58FA`, ghép ngang.
4. Không sửa `J/assets/SOURCES.md` (chỉ huy ghi), không đụng file tách nền cũ c07…c50.

## Kết quả (RESULT.md ≤ 40 dòng)
Số khung, thời lượng, dung lượng, thời gian chạy, lỗi nếu có.

## Dừng khi
Đủ qc xanh; hoặc lỗi 2 lần (báo kèm 20 dòng cuối log).
