# Task: Studio v2.1 — ghép footage thật vào timeline (talking head + overlay)

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=50
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
approved_at=2026-11-01T14:52+07:00
write_scope=video-kit-vn/studio/**
qc=test -f video-kit-vn/studio/compose.py
qc=test -f video-kit-vn/studio/transcribe.py
qc=bash video-kit-vn/studio/selftest-src.sh
qc=test -f video-kit-vn/studio/out/selftest-src/master.mp4
qc=ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate -of csv=p=0 video-kit-vn/studio/out/selftest-src/master.mp4 | grep -q '^1080,1920,30'
qc=test -f video-kit-vn/studio/out/selftest-src/overlay-check.jpg
-->

## Vấn đề
`studio/run.py` hiện chỉ vẽ đồ hoạ (caption + hook + stamp) và bỏ qua hình người quay. Với video talking-head thì footage phải nằm dưới, overlay nằm trên. Hiện `--src` chỉ dùng để lấy audio/EDL.

## Mục tiêu
Thêm đường **footage thật**: `--src <folder|file>` → cắt theo EDL → footage là lớp nền (crop 9:16) → overlay trong suốt (caption/hook/stamp/tên kênh) burn lên → mux audio → master.mp4.

## Việc phải làm

### 1. `studio/transcribe.py`
- `prepare_source(src, workdir) -> Path`: nếu là folder, gom mọi `*.mp4|*.mov|*.m4v|*.mp4` theo thứ tự tên, tạo `work/raw.mkv` bằng ffmpeg concat demuxer (giữ nguyên hình, audio 48k); nếu là file thì trả luôn.
- `transcribe_to_srt(video, out_srt, model="small")`: ffmpeg tách audio 16k mono → `python3.11 -m whisper <wav> --model small --language vi --output_format srt --output_dir work/` → copy thành `out_srt`. Nếu whisper lỗi: in cảnh báo tiếng Việt và trả None (để run.py rơi về `--srt` hoặc TTS).

### 2. `studio/compose.py`
- `cut_segments(raw, edl, workdir) -> Path`: cắt từng segment theo `start/dur` (dùng `-ss` trước `-i` cho nhanh, re-encode), ghép lại thành `work/cut.mp4`.
- `render_overlay(edl, style, hook, title, workdir, fps=30) -> Path`: dựng HTML overlay **nền trong suốt** (Playwright `omitBackground=True`, body background transparent), chỉ có caption/hook/stamp/HUD của style đang chọn; chụp PNG sequence `work/ov/%05d.png` đúng duration.
- `compose(raw, cut, overlay_frames, audio, out_mp4)`: footage scale/crop 1080×1920 (`scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920`), overlay alpha, audio `loudnorm=I=-14:TP=-1.5`, `-pix_fmt yuv420p`, bt709, 30fps, AAC 192k.
- Chạy được khi KHÔNG mạng.

### 3. Nối vào `run.py`
- `--src` + `--srt`: dùng SRT có sẵn (giữ nguyên hành vi).
- `--src` không có `--srt`: gọi `transcribe.py` (whisper local) để có SRT; không được thì in hướng dẫn và exit 3.
- Sau EDL: nếu có `--src` → đi đường `compose.py` (footage + overlay), nếu chỉ có `--script` → giữ đường render cũ.
- `--no-footage` để buộc đường đồ hoạ dù có `--src`.

### 4. `studio/selftest-src.sh` (chứng minh, không cần footage thật)
1. Sinh giọng: `tts-vi.sh --text "..."` 5 câu → `vo.wav`.
2. Sinh footage giả: `ffmpeg -f lavfi -i "testsrc2=size=1080x1920:rate=30:duration=14" -i vo.wav -shortest work/fake-raw.mp4` (có tiếng nói để whisper chạy thật).
3. `python3 studio/run.py --src work/fake-raw.mp4 --style bang-kem --out out/selftest-src --offline`
4. Xuất `out/selftest-src/overlay-check.jpg` = frame ở giây 5.
5. Exit 0; in 10 dòng cuối gồm đường dẫn + ffprobe.

## Ràng buộc
- Không phá đường cũ: `bash studio/selftest.sh` vẫn pass (script→TTS→đồ hoạ).
- Không cần mạng; không API key. Whisper model `small` đã có sẵn ở `~/.cache/whisper`.
- Dọn `work/` sau khi xong (chỉ giữ master/overlay-check).
- Log tiếng Việt, mỗi bước `[n/6]`.

## Bàn giao (RESULT.md)
- Output 15 dòng cuối của `selftest-src.sh` + ffprobe master.
- Ảnh chứng minh: caption burn đúng, footage hiện rõ (mô tả `overlay-check.jpg`).
- Lệnh mẫu cho footage folder thật.
- 3 lỗi đã gặp + cách tránh.
