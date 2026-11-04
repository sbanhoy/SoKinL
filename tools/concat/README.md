# Concat 0.2.8 — CapCut thay thế, chạy local, điều khiển được bằng agent

Repo: https://github.com/jub0t/Concat · AGPL-3.0 · Rust + GPU compositor · macOS/Windows/Linux/Android.
13,4k sao, bản 0.2.8 (20/10/2026). Không watermark, không account, không upload.

## Đã cài trên máy này (2026-11-01/02)

- App: `/Applications/Concat.app` (macOS arm64, 0.2.8). Mở bằng `open -a Concat`.
- Client MCP của workspace: `tools/concat/concat_mcp.py` (+ wrapper `concat-run.sh`).
- Đã test thật: tạo project 1080×1920 → import clip → ghép 2 clip → title → export H.264.
  **12 s video export hết ~6 s** trên M4. Frame kiểm bằng Gemini vision: title hiện đúng.

## Cách agent điều khiển

```bash
tools/concat/concat-run.sh tools                       # 36 tool + tham số bắt buộc
tools/concat/concat-run.sh call concat_version '{}'
tools/concat/concat-run.sh call project_create '{"location":"'$PWD'/tmp/home/p","name":"demo","video":{"width":1080,"height":1920,"rateNum":30,"rateDen":1}}'
```

Hoặc viết chuỗi lệnh vào `steps.jsonl` (`{"tool":..,"args":{..}}` mỗi dòng) rồi `concat-run.sh script steps.jsonl`.

Ngoài MCP, app còn JSON-RPC qua socket khi bật **Settings › Automation › Scripts and apps**
(ghi địa chỉ + token vào `~/Library/Application Support/app.concat.editor/automation.json`).

## Bẫy đã gặp (đừng mất thời gian lại)

1. **Sandbox**: Concat cần ghi `~/Library/Application Support/app.concat.editor`. Chạy MCP trong sandbox
   workspace-write mà không trỏ `HOME` vào workspace → title/caption chết với `Operation not permitted (os error 1)`,
   file export vẫn ra nhưng **không có chữ**. `concat-run.sh` đã xử lý (HOME=`tmp/home`, `CONCAT_MCP_ROOTS`=workspace).
2. **`rateNum`/`rateDen`**, không phải `rate`/`fps`: 30 fps = `{"rateNum":30,"rateDen":1}`.
3. **Nội dung chữ nằm trong `style.content`**, không phải `content` ở top level. Sai → clip title rỗng, không báo lỗi.
4. **Title phải `"above": true`** (hoặc đặt sau clip video) — không thì title rơi xuống track dưới và bị video che.
5. **Mỗi process MCP là một phiên**: phải `project_open` trước khi sửa; `media_import` thêm vào bin **trong bộ nhớ**,
   chỉ `project_save` mới ghi xuống đĩa. Mở lại project mà chưa save → "That media is no longer in the bin".
6. Project là **thư mục**; mỗi tiến trình giữ `concat.lock` trên project đang mở.
7. Export là **job**: `export_start` trả `job`, `export_wait` (tối đa 600 s/lần) chờ xong.

## Dùng được gì / chưa dùng

- Đã kiểm: project, media import/probe, clip add/sequence/trim/split/speed, title, export H.264, `preview_frame`.
- Chưa kiểm: auto-caption (Whisper local), TTS + clone giọng, background removal (matte), keyframe, effect layer,
  template, HEVC/AV1/4K. Model Whisper/TTS phải tải 1 lần trong Settings (thư mục `whisper-models`, `tts-models` đang rỗng).
- Định vị trong pipeline của mình: **thay phần dựng tay trên footage** (cắt ghép, phụ đề, tiêu đề, podcast clip,
  screen recording). **Không thay** Remotion/Hypit cho motion graphics sinh bằng code — Concat không có React/GSAP.

## Gỡ

```bash
rm -rf /Applications/Concat.app tools/concat tmp/home
```
