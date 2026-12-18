# Task: Ghép vid1214 v4 = intro từng video → intro thương hiệu 3 s → v3-kem

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=25
risk=R1
approved_by=chi-huy
resource=render
depends_on=
subagents=no
superpowers=off
constitution=
approved_at=2026-12-18T00:10+07:00
map_note=khong-doi: chỉ ghép 3 đoạn có sẵn
muc_tieu_cha=M1208-TAP1
write_scope=work/2026-12-14-vid-kiem-tien/render/vid1214.v4-intro.mp4
write_scope=work/2026-12-14-vid-kiem-tien/render/vid1214.v4-intro-720p.mp4
write_scope=work/2026-12-14-vid-kiem-tien/qc/v4/**
write_scope=.agents/runs/vid1214-v4-ghep-intro/**
qc=F="$PWD/work/2026-12-14-vid-kiem-tien/render/vid1214.v4-intro.mp4"; ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate -of csv=p=0 "$F" | grep -q "^1080,1920,30/1" && ffprobe -v error -select_streams a:0 -show_entries stream=codec_name,sample_rate -of csv=p=0 "$F" | grep -q "^aac,48000"
qc=F="$PWD/work/2026-12-14-vid-kiem-tien/render/vid1214.v4-intro.mp4"; python3 -c "import subprocess,sys;d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0','$F'],capture_output=True,text=True).stdout);print(d);sys.exit(0 if abs(d-117.8667)<=0.07 else 1)"
qc=F="$PWD/work/2026-12-14-vid-kiem-tien/render/vid1214.v4-intro.mp4"; ffmpeg -nostats -i "$F" -af ebur128=peak=true -f null - 2>&1 | python3 -c "import sys,re;s=sys.stdin.read();i=float(re.findall(r'I:\s+(-?[0-9.]+) LUFS',s)[-1]);p=float(re.findall(r'Peak:\s+(-?[0-9.]+) dBFS',s)[-1]);print(i,p);sys.exit(0 if abs(i+14)<=1 and p<=-1.0 else 1)"
qc=F="$PWD/work/2026-12-14-vid-kiem-tien/render/vid1214.v4-intro.mp4"; python3 -c "import subprocess,sys,numpy as np;r=subprocess.run(['ffmpeg','-v','error','-ss','7.1','-i','$F','-frames:v','1','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout;a=np.frombuffer(r,np.uint8).reshape(1920,1080,3).astype(int);n=int((np.abs(a-[0,41,170]).max(2)<=40).sum());print('navy@7.1',n);sys.exit(0 if n>2000 else 1)"
qc=test -s "$PWD/work/2026-12-14-vid-kiem-tien/qc/v4/luoi-dau-12s.jpg" && test -s "$PWD/work/2026-12-14-vid-kiem-tien/qc/v4/loi-noi.txt" && test -s "$PWD/work/2026-12-14-vid-kiem-tien/render/vid1214.v4-intro-720p.mp4"
-->

## Mục tiêu
Anh Long duyệt intro thương hiệu 3 s (18/12, nghe tiếng OK) và giao ghép. Ra `work/2026-12-14-vid-kiem-tien/render/vid1214.v4-intro.mp4` = [intro từng video 4,2 s] → [intro thương hiệu 3,0 s] → [v3-kem 110,667 s], tổng 117,867 s. Cắt thẳng, không chuyển cảnh. Việc cơ khí: không sửa 3 file nguồn.

## Input
1. `work/2026-12-14-vid-kiem-tien/intro/intro-video.mp4` (4,2 s, I −12,9 LUFS → hạ `volume=-1.1dB`)
2. `assets/reusable/intro-sokinl/intro-sokinl-3s.mp4` (3,0 s, −14,4 LUFS, giữ nguyên)
3. `work/2026-12-14-vid-kiem-tien/render/vid1214.v3-kem.mp4` (110,667 s, −14,2 LUFS, giữ nguyên)
Cả 3 đã là 1080×1920 30 fps, aac 48 kHz stereo.

## Việc phải làm
1. `bash tools/core/render-lock.sh status` trống mới chạy.
2. Ghép 1 lệnh:
   `ffmpeg -y -i A -i B -i C -filter_complex "[0:a]volume=-1.1dB[a0];[0:v][a0][1:v][1:a][2:v][2:a]concat=n=3:v=1:a=1[v][a]" -map "[v]" -map "[a]" -c:v libx264 -crf 16 -preset slow -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -ar 48000 -movflags +faststart work/2026-12-14-vid-kiem-tien/render/vid1214.v4-intro.mp4`
3. Bản xem nhanh: scale 720:1280, crf 23 → `work/2026-12-14-vid-kiem-tien/render/vid1214.v4-intro-720p.mp4`.
4. Lưới 12 s đầu: `fps=2,scale=216:-1,tile=8x3` → `work/2026-12-14-vid-kiem-tien/qc/v4/luoi-dau-12s.jpg`.
5. Kiểm 2 chỗ nối (4,2 s và 7,2 s) không rơi lời: chép lời đoạn 2,5–9,5 s bằng whisper (`python3.11 -m whisper ... --model small --language vi`), ghi vào `work/2026-12-14-vid-kiem-tien/qc/v4/loi-noi.txt`, so với cuối `work/2026-12-14-vid-kiem-tien/intro/loi-intro.txt` và lời đầu v3-kem; ghi nhận xét chữ đầu/cuối mỗi đoạn có cụt không.
6. Chạy mọi qc=, dán kết quả vào RESULT.md.

## Dừng khi
Lệnh lỗi 2 lần → dừng, ghi lỗi nguyên văn, không tự đổi công thức.

## Acceptance (đo được)
- [ ] 1080×1920 30 fps, aac 48 kHz, dài 117,867 s ±2 khung
- [ ] I −14 ±1 LUFS, peak ≤ −1 dBFS
- [ ] khung 7,1 s có logo navy (> 2000 px)
- [ ] lưới, lời nối, bản 720p có
