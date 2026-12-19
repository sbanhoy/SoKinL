# Task: video-ai-b2-dung — dựng video 26,5 s: 3 đoạn clip thật + MuseTalk + ghép + phụ đề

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
approved_at=2026-12-17T08:45+07:00
map_note=khong-doi: thử công cụ trong work/; B6 mới ghi map khi tạo skill sokinl-video-ai
muc_tieu_cha=M-NEN
write_scope=work/2026-12-16-video-ai/b2/dung/**
write_scope=work/2026-12-16-video-ai/b2/out/**
write_scope=.claims/render
qc=python3 -c "import json,subprocess,sys;p=json.loads(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration:stream=codec_type,width,height','-of','json','work/2026-12-16-video-ai/b2/out/video-ai-b2.v1-thu.mp4'],capture_output=True,text=True).stdout);t={s['codec_type'] for s in p['streams']};v=[s for s in p['streams'] if s['codec_type']=='video'][0];d=float(p['format']['duration']);sys.exit(0 if {'video','audio'}<=t and (v['width'],v['height'])==(1080,1920) and 26.0<=d<=27.2 else 1)"
qc=test -s "work/2026-12-16-video-ai/b2/out/luoi.jpg"
qc=test -s "work/2026-12-16-video-ai/b2/dung/do.txt"
qc=test -s "work/2026-12-16-video-ai/b2/dung/shot1-ms.mp4"
qc=test -s "work/2026-12-16-video-ai/b2/dung/shot3-ms.mp4"
qc=test -s "work/2026-12-16-video-ai/b2/dung/shot5-ms.mp4"
-->

## Mục tiêu
Video thử B2 của skill `sokinl-video-ai` (anh Long duyệt 17/12, hướng clip thật): `work/2026-12-16-video-ai/b2/out/video-ai-b2.v1-thu.mp4` dài 26,5 s, 1080×1920, 30 fps. Gồm 3 đoạn clip thật của anh, mỗi đoạn khớp miệng theo giọng VieNeu bằng musetalk-mac, rồi ghép lại và đốt phụ đề. Kịch bản, giọng, mốc phụ đề và mã phụ đề chỉ huy đã làm sẵn; DSH chỉ cắt, chạy, ghép và kiểm.

## Input (có sẵn, không sửa)
- Clip nguồn: `work/2026-12-14-vid-kiem-tien/raw/raw_clip.mp4` (1080×1920, 59,94 fps).
- Giọng từng đoạn: `work/2026-12-16-video-ai/b2/giong/shot1.wav` (7,06 s), `shot3.wav` (10,02 s), `shot5.wav` (9,46 s). Giọng cả bài: `work/2026-12-16-video-ai/b2/giong/full.wav` (26,54 s) = 3 đoạn nối liền.
- Phụ đề: `work/2026-12-16-video-ai/b2/phu_de.py` + `work/2026-12-16-video-ai/b2/cum.json` (chỉ huy đã soi). Kịch bản: `work/2026-12-16-video-ai/b2/kich-ban.txt`.
- Bản cài musetalk-mac: `work/2026-12-16-video-ai/musetalk-thu/repo` (đã chạy đạt ở r2 và 2ca).

## Việc phải làm
1. `df -h /` ≥ 4 GB trống; kiểm `tools/core/render-lock.sh status` trống rồi lấy khoá; xong thì nhả. Không cài, không tải gì.
2. Cắt 3 đoạn nguồn vào `work/2026-12-16-video-ai/b2/dung/in/` (30 fps, libx264 crf 16, bỏ tiếng): `src1.mp4` = 120–128 s, `src3.mp4` = 280–291 s, `src5.mp4` = 25–35 s (`ffmpeg -ss <a> -t <dài> -i <raw> -r 30 ...`).
3. `work/2026-12-16-video-ai/b2/dung/b2.yaml` có 3 task (`task_0..2`), mỗi task gồm `video_path` = src, `audio_path` = shot wav tương ứng, `result_name: shotN-ms.mp4`; đường dẫn tuyệt đối.
4. Chạy từ `musetalk-thu/repo/upstream/`: `PYTORCH_ENABLE_MPS_FALLBACK=1 /usr/bin/time -l ../.venv/bin/python -m scripts.inference --inference_config <b2.yaml> --result_dir <work/2026-12-16-video-ai/b2/dung tuyệt đối>/res --unet_model_path ./models/musetalkV15/unet.pth --unet_config ./models/musetalkV15/musetalk.json --whisper_dir ./models/whisper --version v15 --batch_size 4`. Log ra `dung/log.txt`. `inference.py` nuốt lỗi và vẫn trả exit 0, nên phải tự kiểm đủ 3 MP4 thật; copy về `dung/shotN-ms.mp4`.
5. Ghép hình: nối 3 shot theo thứ tự 1, 3, 5 (chỉ lấy hình), rồi lấy tiếng từ `full.wav` (aac 192k) → `dung/ghep.mp4`. Mỗi shot cắt đúng bằng độ dài wav của nó, để tổng là 26,54 s và tiếng khớp với hình.
6. Phụ đề: `python3 work/2026-12-16-video-ai/b2/phu_de.py work/2026-12-16-video-ai/b2/dung/ghep.mp4 work/2026-12-16-video-ai/b2/cum.json work/2026-12-16-video-ai/b2/out/video-ai-b2.v1-thu.mp4`.
7. `out/luoi.jpg`: 12 khung đều nhau, scale 360 rộng, xếp 4×3. `dung/do.txt`: thời gian thực, peak memory, batch_size, fallback.
8. Kiểm tiếng: chép lại lời của `work/2026-12-16-video-ai/b2/out/video-ai-b2.v1-thu.mp4` bằng faster-whisper medium (`~/.sokinl/vieneu-env/bin/python`, language vi), ghi `dung/chep-lai.txt` và so với `kich-ban.txt` (nghe nhầm dấu thì ghi ra, không sửa).
9. Xoá `dung/res/v15/<thư mục khung tạm>` chỉ khi 3 MP4 đã kiểm đạt (giữ MP4).

## Acceptance (đo được)
- [ ] Mọi `qc=` xanh khi chạy lại độc lập.
- [ ] Soi `luoi.jpg`: chỗ nối 2 shot không bị hình đen hay khung đứng; phụ đề nằm dưới cằm, không đè miệng; miệng không nhoè thành mảng, không có viền vuông. Thấy lỗi thì ghi ra, không tự chỉnh thông số hay sửa `phu_de.py`/`cum.json`.

## Ràng buộc
- Mặt và giọng không vào git, không gửi ra ngoài (chỉ huy tự gửi Telegram). Không chạm `skills/minimal-talking-head/`, `musetalk-thu/out`, `lipsync-thu/`. Lỗi 2 lần thì dừng, viết `fail2`.

## Lệch spec
- Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; dung lượng đĩa trước/sau.
