# Task: video-ai-musetalk-thu — cài musetalk-mac, lồng câu VieNeu 7,5 s vào clip mặt anh Long (1 lần thử)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=60
risk=R1
approved_by=lead
resource=render
depends_on=
subagents=no
superpowers=off
constitution=
approved_at=2026-12-16T23:30+07:00
map_note=khong-doi: thử công cụ trong work/; B6 mới ghi map khi tạo skill sokinl-video-ai
muc_tieu_cha=M-NEN
write_scope=work/2026-12-16-video-ai/musetalk-thu/**
write_scope=.claims/render
qc=test -s "work/2026-12-16-video-ai/musetalk-thu/out/thu-v1.mp4"
qc=python3 -c "import json,subprocess,sys;p=json.loads(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration:stream=codec_type,width,height','-of','json','work/2026-12-16-video-ai/musetalk-thu/out/thu-v1.mp4'],capture_output=True,text=True).stdout);t={s['codec_type'] for s in p['streams']};v=[s for s in p['streams'] if s['codec_type']=='video'][0];d=float(p['format']['duration']);sys.exit(0 if {'video','audio'}<=t and (v['width'],v['height'])==(1080,1920) and 7.0<=d<=8.2 else 1)"
qc=test -s "work/2026-12-16-video-ai/musetalk-thu/do.txt"
qc=test -s "work/2026-12-16-video-ai/musetalk-thu/out/luoi.jpg"
-->

## Mục tiêu
Có `musetalk-thu/out/thu-v1.mp4`: clip thật của anh Long (đoạn nguồn 120–128 s) với vùng miệng đã khớp theo câu VieNeu `giong/cau-8s-hai-dang.wav` (7,52 s). Đo thời gian chạy và RAM đỉnh trên Mac mini M4 16 GB. Đây chỉ là 1 lần thử để anh soi khẩu hình tiếng Việt, chưa đăng.

## Input
- Clip mặt: `work/2026-12-14-vid-kiem-tien/raw/raw_clip.mp4` (1080×1920, 59,94 fps). **Không sửa, không copy cả file.**
- Giọng: `work/2026-12-16-video-ai/giong/cau-8s-hai-dang.wav` (7,52 s, đã chép lại đúng hết).
- Repo: https://github.com/barnent1/musetalk-mac (MIT; bản port MuseTalk 1.5 sang MPS, thay DWpose bằng mediapipe). Không cần khoá API nào cho đường CLI.

## Việc phải làm
1. `df -h /` phải còn ≥ 10 GB trống, nếu không thì DỪNG, ghi RESULT, không tự xoá gì. Lấy khoá render (`tools/core/render-lock.sh`); đang bận thì chờ, không chạy chồng.
2. `git -c core.hooksPath=/dev/null clone --depth 1 https://github.com/barnent1/musetalk-mac.git work/2026-12-16-video-ai/musetalk-thu/repo`. **Đọc** `download_weights_mac.sh`, `requirements-mac.txt`, `run_inference.sh` trước khi chạy; dòng nào dùng sudo, `curl | sh` hoặc ghi ra ngoài thư mục repo thì DỪNG và ghi lại.
3. Tạo venv bằng `/opt/homebrew/bin/python3.11 -m venv work/2026-12-16-video-ai/musetalk-thu/repo/.venv`, rồi `pip install -r requirements-mac.txt`. Chạy `./download_weights_mac.sh` (tải từ HF, Google Drive, pytorch.org, khoảng 4 GB, ghi vào `upstream/models/`).
4. Cắt đoạn nguồn: `ffmpeg -ss 120 -t 8 -i <raw_clip.mp4> -r 30 -c:v libx264 -crf 16 -an musetalk-thu/in/mat-120-128.mp4` (giảm xuống 30 fps cho nhẹ, giữ 1080×1920).
5. Viết `musetalk-thu/thu.yaml` với `task_0:` gồm `video_path` và `audio_path` là **đường dẫn tuyệt đối** tới 2 file trên, `result_name: thu-v1.mp4`.
6. Chạy **từ thư mục `repo/upstream/`**: `PYTORCH_ENABLE_MPS_FALLBACK=1 /usr/bin/time -l ../.venv/bin/python -m scripts.inference --inference_config <yaml tuyệt đối> --result_dir <musetalk-thu tuyệt đối>/res --unet_model_path ./models/musetalkV15/unet.pth --unet_config ./models/musetalkV15/musetalk.json --whisper_dir ./models/whisper --version v15 --batch_size 4`. Log ra `musetalk-thu/log.txt`. Hết bộ nhớ thì chạy lại 1 lần với `--batch_size 2`.
7. Copy kết quả về `musetalk-thu/out/thu-v1.mp4` (không mã hoá lại). Ghi `do.txt`: thời gian thực (s), peak memory footprint (byte), batch_size, có lỗi rơi về CPU (fallback) hay không.
8. Xuất lưới kiểm `out/luoi.jpg`: 8 khung đều nhau, mỗi khung cắt vùng mặt (crop y 700–1400), xếp 4×2.
9. Nhả khoá render.

## Acceptance (đo được)
- [ ] Mọi `qc=` xanh khi chạy lại độc lập: có file, có cả hình lẫn tiếng, 1080×1920, dài 7,0–8,2 s.
- [ ] `do.txt` có đủ 4 số đã nêu.
- [ ] Tự soi `luoi.jpg` trước khi báo: miệng không nhoè thành mảng, không lệch khỏi mặt, không có viền vuông quanh cằm. Thấy lỗi thì ghi ra, **không tự chỉnh thông số để chữa** (chỉ huy quyết).

## Ràng buộc
- Mặt và giọng của anh không vào git, không gửi lên dịch vụ nào (thư mục `work/` đã được gitignore). Không chạy `server.py`, không dùng scripts ElevenLabs/Replicate, không tạo `.env`.
- Không chạm `skills/minimal-talking-head/`, không render song song. Lỗi 2 lần thì dừng, viết `fail2`.
- Không xoá venv/model sau khi chạy (chỉ huy cần dùng lại).

## Lệch spec
- Liệt kê mọi chỗ làm khác; không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo; dung lượng đĩa đã dùng.
