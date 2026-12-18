# Task: vid1214 v5 = v4 bỏ đoạn lật trang SoKinL (thừa sau intro thương hiệu)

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
approved_at=2026-12-18T01:00+07:00
map_note=khong-doi: chỉ cắt 1 đoạn và ghép lại
muc_tieu_cha=M1208-TAP1
write_scope=work/2026-12-14-vid-kiem-tien/render/vid1214.v5-bo-lattrang.mp4
write_scope=work/2026-12-14-vid-kiem-tien/render/vid1214.v5-bo-lattrang-720p.mp4
write_scope=work/2026-12-14-vid-kiem-tien/qc/v5/**
write_scope=.agents/runs/vid1214-v5-bo-lattrang/**
qc=F="$PWD/work/2026-12-14-vid-kiem-tien/render/vid1214.v5-bo-lattrang.mp4"; ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate -of csv=p=0 "$F" | grep -q "^1080,1920,30/1" && ffprobe -v error -select_streams a:0 -show_entries stream=codec_name,sample_rate -of csv=p=0 "$F" | grep -q "^aac,48000"
qc=F="$PWD/work/2026-12-14-vid-kiem-tien/render/vid1214.v5-bo-lattrang.mp4"; python3 -c "import subprocess,sys;d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0','$F'],capture_output=True,text=True).stdout);print(d);sys.exit(0 if abs(d-116.8667)<=0.07 else 1)"
qc=F="$PWD/work/2026-12-14-vid-kiem-tien/render/vid1214.v5-bo-lattrang.mp4"; ffmpeg -nostats -i "$F" -af ebur128=peak=true -f null - 2>&1 | python3 -c "import sys,re;s=sys.stdin.read();i=float(re.findall(r'I:\s+(-?[0-9.]+) LUFS',s)[-1]);p=float(re.findall(r'Peak:\s+(-?[0-9.]+) dBFS',s)[-1]);print(i,p);sys.exit(0 if abs(i+14)<=1 and p<=-1.0 else 1)"
qc=F="$PWD/work/2026-12-14-vid-kiem-tien/render/vid1214.v5-bo-lattrang.mp4"; python3 -c "import subprocess,sys,numpy as np;r=subprocess.run(['ffmpeg','-v','error','-ss','10','-t','8','-i','$F','-vf','scale=54:96','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout;a=np.frombuffer(r,np.uint8).reshape(-1,96,54,3).astype(int);m=a.mean((1,2));n=int(((m[:,0]>215)&(m[:,1]>200)&(m[:,2]>180)).sum());print('khung trang kem 10-18s',n);sys.exit(0 if n==0 else 1)"
qc=test -s "$PWD/work/2026-12-14-vid-kiem-tien/qc/v5/luoi-10-18s.jpg" && test -s "$PWD/work/2026-12-14-vid-kiem-tien/qc/v5/loi-noi.txt" && test -s "$PWD/work/2026-12-14-vid-kiem-tien/render/vid1214.v5-bo-lattrang-720p.mp4"
-->

## Mục tiêu
Anh Long đồng ý 18/12: v4 có intro thương hiệu ở đầu nên đoạn lật trang «SoKinL Studio» (khoảng nghỉ g1 sau câu «ba cái quan trọng») bị thừa. Bỏ đoạn đó. Ra `work/2026-12-14-vid-kiem-tien/render/vid1214.v5-bo-lattrang.mp4` dài 116,867 s. Không sửa file nguồn, không xoá v4.

## Input
1. `work/2026-12-14-vid-kiem-tien/intro/intro-video.mp4` (4,2 s, hạ `volume=-1.1dB` như v4)
2. `assets/reusable/intro-sokinl/intro-sokinl-3s.mp4` (3,0 s)
3. `work/2026-12-14-vid-kiem-tien/render/vid1214.v3-kem.mp4`: BỎ đoạn 6,7333–7,7333 s (đúng 30 khung, chỉ huy đã đo màu từng khung: 6,733 là khung trang đầu, 7,733 là khung phiếu đầu tiên).

## Việc phải làm
1. `bash tools/core/render-lock.sh status` trống mới chạy.
2. Một lệnh, cắt theo SỐ KHUNG (không theo giây) cho hình, theo mẫu cho tiếng, vuốt tiếng 15 ms hai mép chỗ cắt:
   `ffmpeg -y -i A -i B -i C -filter_complex "[0:a]volume=-1.1dB[a0];[2:v]trim=start_frame=0:end_frame=202,setpts=PTS-STARTPTS[c1v];[2:v]trim=start_frame=232,setpts=PTS-STARTPTS[c2v];[2:a]atrim=start_sample=0:end_sample=323200,asetpts=PTS-STARTPTS,afade=t=out:st=6.718:d=0.015[c1a];[2:a]atrim=start_sample=371200,asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.015[c2a];[0:v][a0][1:v][1:a][c1v][c1a][c2v][c2a]concat=n=4:v=1:a=1[v][a]" -map "[v]" -map "[a]" -c:v libx264 -crf 16 -preset slow -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -ar 48000 -movflags +faststart work/2026-12-14-vid-kiem-tien/render/vid1214.v5-bo-lattrang.mp4`
   (202 khung = 6,7333 s; 232 khung = 7,7333 s; mẫu 48 kHz tương ứng 323200 và 371200.)
3. Bản xem nhanh 720p crf 23 → `work/2026-12-14-vid-kiem-tien/render/vid1214.v5-bo-lattrang-720p.mp4`.
4. Lưới 10–18 s: `-ss 10 -t 8 ... fps=4,scale=150:-1,tile=8x4` → `work/2026-12-14-vid-kiem-tien/qc/v5/luoi-10-18s.jpg`.
5. Chép lời 11–17 s bằng whisper small vi (word timestamps) → `work/2026-12-14-vid-kiem-tien/qc/v5/loi-noi.txt`: phải nghe liền «… ba cái quan trọng» → «cái thứ nhất …», không cụt chữ, ghi khoảng lặng giữa «trọng» và «cái» (giây).
6. Chạy mọi qc=, dán kết quả vào RESULT.md.

## Dừng khi
Lệnh lỗi 2 lần → dừng, ghi lỗi nguyên văn, không tự đổi số cắt.

## Acceptance (đo được)
- [ ] 1080×1920 30 fps, aac 48 kHz, 116,867 s ±2 khung
- [ ] I −14 ±1 LUFS, peak ≤ −1 dBFS
- [ ] 10–18 s không còn khung trang kem (lật trang)
- [ ] lưới, lời nối, 720p có
