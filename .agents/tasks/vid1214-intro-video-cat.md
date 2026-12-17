# Task: vid1214 cắt intro từng video (câu sốc) từ bản v3-kem

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=20
risk=R1
approved_by=chi-huy
resource=normal
depends_on=
subagents=no
superpowers=off
constitution=
approved_at=2026-12-17T14:30+07:00
map_note=khong-doi: chỉ cắt 1 đoạn video, không đổi hệ thống
muc_tieu_cha=M1208-TAP1
write_scope=work/2026-12-14-vid-kiem-tien/intro/**
write_scope=.agents/runs/vid1214-intro-video-cat/**
qc=F="$PWD/work/2026-12-14-vid-kiem-tien/intro/intro-video.mp4"; ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate -of csv=p=0 "$F" | grep -q "^1080,1920,30/1" && ffprobe -v error -select_streams a:0 -show_entries stream=codec_name,sample_rate -of csv=p=0 "$F" | grep -q "^aac,48000"
qc=F="$PWD/work/2026-12-14-vid-kiem-tien/intro/intro-video.mp4"; python3 -c "import subprocess,sys;n=int(subprocess.run(['ffprobe','-v','error','-count_frames','-select_streams','v:0','-show_entries','stream=nb_read_frames','-of','csv=p=0','$F'],capture_output=True,text=True).stdout.strip());print(n);sys.exit(0 if abs(n-126)<=1 else 1)"
qc=test -s "$PWD/work/2026-12-14-vid-kiem-tien/intro/luoi-intro.jpg" && test -s "$PWD/work/2026-12-14-vid-kiem-tien/intro/loi-intro.txt"
-->

## Mục tiêu
Cắt nguyên văn câu «Tụi em làm nó bầy hầy ra, nó tùm lum hết, nhìn rất là ghê.» từ bản đã dựng v3-kem (có phụ đề theme) thành clip intro từng video, để sau ghép lên đầu vid1214 v4. Chỉ cơ khí. J = `work/2026-12-14-vid-kiem-tien`.

## Input (chỉ đọc)
- `J/render/vid1214.v3-kem.mp4` (110,667 s, 1080×1920 30 fps).
- Đoạn: **92,500 → 96,700 s** = khung 2775 → 2901 (126 khung, 4,2 s; mốc cuối gốc 96,683, lấy dư 1 khung để không cụt «ghê»). Chỉ huy đã quy đổi từ mốc gốc 261,94–266,32 qua `J/work/cut_log.json` + `J/work/p3/v3/plan.json` (s24 khung 2720 + s25).

## Việc phải làm
1. Cắt chính xác theo khung: `ffmpeg -i <v3> -vf "trim=start_frame=2775:end_frame=2901,setpts=PTS-STARTPTS" -af "atrim=92.5:96.7,asetpts=PTS-STARTPTS,afade=t=in:d=0.03,afade=t=out:st=4.17:d=0.03"` → `J/intro/intro-video.mp4` (libx264 crf 16 preset slow yuv420p r 30; aac 192k 48 kHz). Đúng 126 khung (±1).
2. Kiểm ranh lời: chạy whisper (large-v3, `language=vi`, word_timestamps) trên tiếng của clip, ghi chép lời + mốc từ vào `J/intro/loi-intro.txt`. Ghi rõ: từ đầu có phải «Tụi», từ cuối có phải «ghê», có từ bị cụt ở 0,15 s đầu/cuối không. Lệch thì **không tự dời mốc**, ghi vào RESULT.
3. Lưới soi `J/intro/luoi-intro.jpg`: 6 khung (0, 20, 40, 60, 80, 100 % ; khung 100 % lấy khung 125), ghép ngang, ô 270×480.
4. Đo `ebur128` (I, TP) của clip, ghi RESULT.

## Kết quả (RESULT.md ≤ 40 dòng)
Số khung, thời lượng, chép lời whisper, từ đầu/cuối, số đo tiếng, đường dẫn. Không tự chấm đẹp; chỉ huy soi.

## Dừng khi
Đủ qc xanh; hoặc file nguồn thiếu/sai thông số (báo, không thay nguồn khác).
