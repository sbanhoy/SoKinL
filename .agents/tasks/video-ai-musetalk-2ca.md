# Task: video-ai-musetalk-2ca — musetalk-mac cho 2 ca: video LivePortrait + ảnh tĩnh (cùng wav VieNeu)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=40
risk=R1
approved_by=lead
resource=render
depends_on=
subagents=no
superpowers=off
constitution=
approved_at=2026-12-17T06:10+07:00
map_note=khong-doi: thử công cụ trong work/; B6 mới ghi map khi tạo skill sokinl-video-ai
muc_tieu_cha=M-NEN
write_scope=work/2026-12-16-video-ai/lipsync-thu/**
write_scope=.claims/render
qc=python3 -c "import json,subprocess,sys;p=json.loads(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration:stream=codec_type,width,height','-of','json','work/2026-12-16-video-ai/lipsync-thu/out/ca-a-liveportrait.mp4'],capture_output=True,text=True).stdout);t={s['codec_type'] for s in p['streams']};v=[s for s in p['streams'] if s['codec_type']=='video'][0];d=float(p['format']['duration']);sys.exit(0 if {'video','audio'}<=t and (v['width'],v['height'])==(720,1280) and 7.0<=d<=8.2 else 1)"
qc=python3 -c "import json,subprocess,sys;p=json.loads(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration:stream=codec_type,width,height','-of','json','work/2026-12-16-video-ai/lipsync-thu/out/ca-b-anh-tinh.mp4'],capture_output=True,text=True).stdout);t={s['codec_type'] for s in p['streams']};v=[s for s in p['streams'] if s['codec_type']=='video'][0];d=float(p['format']['duration']);sys.exit(0 if {'video','audio'}<=t and (v['width'],v['height'])==(1080,1920) and 7.0<=d<=8.2 else 1)"
qc=test -s "work/2026-12-16-video-ai/lipsync-thu/out/luoi-ca-a.jpg"
qc=test -s "work/2026-12-16-video-ai/lipsync-thu/out/luoi-ca-b.jpg"
qc=test -s "work/2026-12-16-video-ai/lipsync-thu/do.txt"
-->

## Mục tiêu
Dùng lại bản cài musetalk-mac đã chạy được (`work/2026-12-16-video-ai/musetalk-thu/repo`, lần r2 đạt 4/4) để khớp miệng theo cùng câu VieNeu cho 2 ca, rồi anh Long so với clip thật `musetalk-thu/out/thu-v1.mp4`.

## Input
- Giọng: `work/2026-12-16-video-ai/giong/cau-8s-hai-dang.wav` (7,52 s).
- Ca A: `work/2026-12-16-video-ai/liveportrait-thu/b-lai-anh/mat-chinh--lai-anh-120s.mp4` (720×1280, 25 fps, 8 s: ảnh mặt chuyển động theo clip lái của LivePortrait).
- Ca B: `work/2026-12-16-video-ai/mau-mat/mat-chinh.png` (1080×1920, ảnh tĩnh).

## Việc phải làm
1. `df -h /` ≥ 4 GB trống, nếu không thì DỪNG. Kiểm `tools/core/render-lock.sh status` trống rồi lấy khoá; xong thì nhả.
2. **Không cài, không tải gì; không sửa `musetalk-thu/`** (chỉ chạy venv và model trong đó).
3. Viết `work/2026-12-16-video-ai/lipsync-thu/ca.yaml` có 2 task: `task_0` là ca A (`result_name: ca-a-liveportrait.mp4`), `task_1` là ca B (`result_name: ca-b-anh-tinh.mp4`). Đường dẫn tuyệt đối, cùng `audio_path`.
4. Chạy từ `musetalk-thu/repo/upstream/`: `PYTORCH_ENABLE_MPS_FALLBACK=1 /usr/bin/time -l ../.venv/bin/python -m scripts.inference --inference_config <ca.yaml tuyệt đối> --result_dir <work/2026-12-16-video-ai/lipsync-thu tuyệt đối>/res --unet_model_path ./models/musetalkV15/unet.pth --unet_config ./models/musetalkV15/musetalk.json --whisper_dir ./models/whisper --version v15 --batch_size 4 --fps 25`. Log ra `work/2026-12-16-video-ai/lipsync-thu/log.txt`. `inference.py` nuốt lỗi từng task và vẫn trả exit 0, nên phải tự kiểm có đủ 2 MP4 thật. Hết RAM hoặc treo thì chạy lại 1 lần với `--batch_size 2`.
5. Copy 2 MP4 về `work/2026-12-16-video-ai/lipsync-thu/out/` (không mã hoá lại). Ghi `do.txt`: thời gian thực, peak memory, batch_size, fallback; nếu có thể thì tách giây cho từng ca từ log.
6. Xuất `out/luoi-ca-a.jpg` và `out/luoi-ca-b.jpg`: mỗi cái 8 khung đều nhau, cắt vùng mặt, xếp 4×2. Tự soi trước khi báo.
7. Xoá thư mục khung tạm `work/2026-12-16-video-ai/lipsync-thu/res/v15/<tên khung>` **chỉ khi** MP4 tương ứng đã qua `qc=` (đây là file tạm do chính task này sinh ra; giữ MP4).

## Acceptance (đo được)
- [ ] Mọi `qc=` xanh khi chạy lại độc lập.
- [ ] Soi lưới: miệng không nhoè thành mảng, không lệch khỏi mặt, không có viền vuông. Ca B (ảnh tĩnh) chỉ có miệng động là đúng như mong đợi, ghi rõ. Thấy lỗi thì ghi ra, không tự chỉnh thông số.

## Ràng buộc
- Mặt và giọng không vào git, không gửi ra ngoài; không chạy `server.py`; không chạm `skills/minimal-talking-head/`, `vendor/`, `liveportrait-thu/`, `musetalk-thu/out/`. Lỗi 2 lần thì dừng, viết `fail2`.

## Lệch spec
- Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; dung lượng đĩa trước/sau.
