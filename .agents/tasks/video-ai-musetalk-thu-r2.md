# Task: video-ai-musetalk-thu-r2 — CHẠY LẠI inference musetalk-mac (bản cài sẵn), lồng câu VieNeu 7,5 s vào clip mặt anh Long (1 lần thử)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=30
risk=R1
approved_by=lead
resource=render
depends_on=
subagents=no
superpowers=off
constitution=
approved_at=2026-12-17T00:30+07:00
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
Lần 1 (`.agents/runs/video-ai-musetalk-thu/RESULT.md`) cài xong và vá xong, nhưng hết đĩa ở khung 103/225 (do một chat khác tải trùng). Giờ ổ còn ~7,7 GB. Chỉ chạy lại bước inference để có `musetalk-thu/out/thu-v1.mp4` và lưới kiểm.

## Việc phải làm
1. `df -h /` ≥ 4 GB trống, nếu không thì DỪNG. Kiểm `tools/core/render-lock.sh status` trống rồi lấy khoá.
2. **Không cài lại, không tải lại gì.** Dùng nguyên `musetalk-thu/repo` (venv, models, 2 file vá, `inference.py` đã quote) và `musetalk-thu/thu.yaml`, `in/mat-120-128.mp4`.
3. Dời các PNG dở của lần 1 ra khỏi đường đi: `mv musetalk-thu/res musetalk-thu/res-lan1-do` (không xoá).
4. Chạy lại đúng lệnh bước 6 của phiếu `video-ai-musetalk-thu.md` (từ `repo/upstream/`, `PYTORCH_ENABLE_MPS_FALLBACK=1`, `/usr/bin/time -l`, `--batch_size 4`), log ra `musetalk-thu/log-r2.txt`. `inference.py` nuốt lỗi và vẫn trả exit 0, nên phải tự kiểm có MP4 thật. Nếu hết RAM hoặc treo thì chạy 1 lần với `--batch_size 2`.
5. Copy kết quả về `out/thu-v1.mp4`; ghi đè `do.txt` (thời gian, peak memory, batch, fallback); xuất `out/luoi.jpg` (8 khung, crop y 700–1400, xếp 4×2) và tự soi trước khi báo.
6. Nhả khoá. Lỗi lần nữa thì dừng, viết `fail2`.

## Acceptance (đo được)
- [ ] Mọi `qc=` xanh khi chạy lại độc lập.
- [ ] Không cài/tải thêm gói hay model nào; không xoá file nào.
- [ ] Soi `luoi.jpg`: miệng không nhoè thành mảng, không lệch khỏi mặt, không có viền vuông quanh cằm. Thấy lỗi thì ghi ra, không tự chỉnh thông số.

## Ràng buộc
- Mặt và giọng không vào git, không gửi ra ngoài; không chạy `server.py`; không chạm `skills/minimal-talking-head/`, `vendor/`, `liveportrait-thu/`.

## Lệch spec
- Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; dung lượng đĩa trước/sau.
