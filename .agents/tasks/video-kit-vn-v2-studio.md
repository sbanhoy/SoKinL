# Task: Video Kit VN v2 — studio runtime (1 lệnh ra video + CapCut draft)

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=60
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=allow
approved_at=2026-11-01T14:10+07:00
write_scope=video-kit-vn/studio/**
write_scope=video-kit-vn/kit.json
qc=test -f video-kit-vn/studio/run.py
qc=test -f video-kit-vn/studio/edl.py
qc=test -f video-kit-vn/studio/capcut.py
qc=test -f video-kit-vn/studio/selftest.sh
qc=bash video-kit-vn/studio/selftest.sh
qc=test -f video-kit-vn/studio/out/selftest/master.mp4
qc=ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate -of csv=p=0 video-kit-vn/studio/out/selftest/master.mp4 | grep -q '^1080,1920,30'
qc=test -f video-kit-vn/studio/out/selftest/edl.json
qc=test -f video-kit-vn/studio/out/selftest/capcut/draft_content.json
qc=python3 -c "import json;d=json.load(open('video-kit-vn/studio/out/selftest/capcut/draft_content.json'));assert len(d['tracks'])>=2;print('draft ok')"
-->

## Mục tiêu
Biến kit v1 (template) thành **runtime dùng được**: một lệnh biến footage thô (hoặc 1 script) thành video 9:16 hoàn chỉnh + phụ đề + EDL + **CapCut draft mở được**, không cần mạng.

Đây là bản nguyên bản, không copy code/nội dung của sản phẩm nào.

## Input có sẵn trong repo
- Kit v1: `video-kit-vn/` — `styles/*.html` (4), `hooks/`, `titles/`, `kit.json`, `demo/render.py` (mẫu renderer Playwright→frame→ffmpeg), `demo/generate_previews.py`.
- Xuất CapCut draft: `tools/export-capcut-draft.py` (đọc trước, tái dùng logic; KHÔNG sửa file này).
- TTS: `~/.claude/skills/ds-tao-video/scripts/tts-vi.sh --file x.txt --out out/vo` → `vo.wav` + `vo.srt` + `vo.words.json`.
- Render chrome: `/Users/luongthanhvanlong/Library/Caches/ms-playwright/chromium_headless_shell-1248/chrome-headless-shell-mac-arm64/chrome-headless-shell` (python3.11 + playwright sync).
- Nhạc CC0: `music-lib/moods/`.

## Việc phải làm (tất cả trong `video-kit-vn/studio/`)

### 1. `run.py` — orchestrator, 1 lệnh
```
python3 studio/run.py --script script.txt --style bang-kem --out out/myvid
python3 studio/run.py --src raw/ --style studio-toi --out out/myvid --offline
```
Luồng: nguồn (script → TTS; hoặc src footage → transcribe bằng whisper nếu có, không thì dùng `--srt`) → **EDL** → caption → render scene (dùng style/hook/title trong kit + timing EDL) → mux nhạc + VO → QC nhẹ (duration, LUFS) → ghi `master.mp4`, `captions.srt`, `edl.json`, `capcut/`.

Yêu cầu: `--help` rõ ràng, log từng bước ra stdout (`[1/6] ...`), lỗi thì exit != 0 kèm thông báo tiếng Việt dễ hiểu (người không biết code đọc được).

### 2. `edl.py` — cắt tự động
- Sinh EDL JSON: `{duration, segments:[{i, src, start, dur, text, words:[{w,s,e}]}], lufs_target}`.
- Chế độ `--ai` (mặc định nếu có mạng): gọi model free qua `command-code -p -m reflection/beam:free` (timeout 90s) để chọn câu giữ/cắt + sắp thứ tự; prompt tiếng Việt, đầu ra JSON thuần.
- Chế độ `--offline`: heuristic (bỏ câu <4 từ, gộp câu cùng ý, giữ 60–75% thời lượng, ưu tiên câu có số/động từ mạnh).
- Luôn kiểm tra: tổng `dur` ≤ 58s, mỗi segment ≥ 0.8s, không chồng lấn.

### 3. `capcut.py` — xuất draft CapCut
Sinh `capcut/draft_content.json` (+ `draft_meta_info.json` nếu cần) từ EDL: ≥2 track (V1 video, A1 audio), clip có `start`/`duration`/`path` đúng thời gian, TẠO ĐƯỢC bằng người dùng mở CapCut.

### 4. `render_scene.py` — render từ kit
Nhận EDL + style → chọn `styles/<style>.html` làm nền, chèn hook ở 0s (nếu có) và title effect ở các mốc, chụp frame qua Playwright (1080x1920 @30fps), ghép bằng ffmpeg (crf 18, yuv420p, bt709, loudnorm −14, TP −1.5).

### 5. `selftest.sh` — chứng minh chạy được, offline
Tự sinh script 6 câu tiếng Việt → TTS → `run.py --offline` → phải ra `out/selftest/master.mp4` (≥10s, 1080x1920, có audio), `edl.json`, `capcut/draft_content.json`. Chạy ≤ 10 phút, exit 0.

### 6. `studio/README.md`
3 lệnh dùng, sơ đồ luồng, cách thay style/hook/title, cách sửa EDL tay, lỗi thường gặp.

## Ràng buộc
- Không mạng vẫn chạy (`--offline`); không cần API key.
- Không dùng asset ngoài repo; không copy nội dung softgirlnocode.
- File tạm (frames) phải xoá sau render; `studio/` ≤ 150MB.
- Tiếng Việt đúng dấu trong mọi log/thông báo.

## Bàn giao (RESULT.md)
- Cây `studio/` + số dòng mỗi file.
- Output của `selftest.sh` (dán 15 dòng cuối) + `ffprobe` master.
- Lệnh mẫu cho cả 2 chế độ (script / footage) và chế độ `--offline`/`--ai`.
- 3 lỗi đã gặp + cách tránh.
