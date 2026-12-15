# Task: Hypit caption probe — caption neo theo từ trên tiếng Việt thật (0đ)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=55
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
approved_at=2026-10-30T13:40+07:00
write_scope=scratch/hypit-caption/**
qc=test -f scratch/hypit-caption/output/caption-v1.mp4
qc=test -f scratch/hypit-caption/output/caption-v2.mp4
qc=ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 scratch/hypit-caption/output/caption-v1.mp4 | grep -q '1080,1920'
qc=test -f scratch/hypit-caption/REPORT2.md
qc=ls scratch/hypit-caption/output/sync-*.png | wc -l | grep -qE '[3-9]'
-->

## Mục tiêu

Chứng minh (hoặc bác bỏ) bằng số đo thật: **Hypit có bắt chữ đúng theo từng từ tiếng Việt không**, dùng **WhisperX local free** trên footage có sẵn của mình — **0đ, không gọi model AI nào**. Xuất 2 bản video có caption + ảnh frame đối chiếu + `REPORT2.md` ≤ 40 dòng.

Đây là probe. Được phép fail một phần, **không được đoán** — số nào không đo được thì ghi "không đo được" + lý do.

## Input (đã có sẵn, KHÔNG sửa)

- Footage: `releases/2026-10-23/master/02-tech-brief-wifi7.mp4` — 1080×1920, 30fps, 86s, voice tiếng Việt (VieNeu) + nhạc nền.
- **Ground truth text + timing**: `tech-brief-wifi7-9x16/out/captions.srt` (SRT tiếng Việt đúng của video đó).
- Mẫu cách nối `script + whisperx + caption` (đọc, đừng copy nguyên):
  `scratch/hypit-src/examples/complex-explainer/productions/explainer/authors/main.svml`
  và `scratch/hypit-src/examples/ranking-football/reference.svml` (mục `<whisperx:Alignment>`, `<caption-fine:Caption>`, `<narrative-caption:Timing>`).
- Docs bắt buộc đọc trước khi viết SVML: `scratch/hypit-src/docs/production/script-syntax.md`,
  `.../caption-authoring.md`, `.../media.md`, `.../runs.md`,
  `scratch/hypit-src/skills/hypit/references/playbooks/craft/captions.md`.
- Project Hypit đã chạy được ở lượt trước (copy cách setup): `scratch/hypit-probe/` (package.json, `.hypit`, runtime profile). Browser headless đã tải sẵn ở `~/.cache/hypit` — không tải lại.

## Việc phải làm

1. **Cắt clip test**: lấy **một cửa sổ 20–30s có thoại liên tục** từ master (cân nhắc theo SRT cho khớp cue), encode lại để cắt chính xác:
   `ffmpeg -ss <T> -t 25 -i <master> -c:v libx264 -crf 20 -preset veryfast -c:a aac -b:a 192k scratch/hypit-caption/assets/clip.mp4`
   → giữ 1080×1920. Ghi lại `T` và số cue SRT nằm trong cửa sổ.

2. **Project mới** `scratch/hypit-caption/`:
   - `npm init -y`; cài: `@hypit/hypit@0.3.1 @hypit/script@0.2.0 @hypit/whisperx@0.2.0 @hypit/caption@0.1.0 @hypit/caption-fine@0.2.0 @hypit/narrative-caption@0.1.0 @hypit/film@0.2.0 @hypit/html-video@0.2.0 @hypit/timeline@0.1.0 @hypit/timeline-author@0.2.0 @hypit/spatial@0.1.0 @hypit/media@0.1.0 @hypit/media-local@0.2.0 @hypit/provider-html-local@0.2.0 @hypit/provider-whisperx-local@0.2.0 @hypit/runtime-local@0.1.1 @hypit/fontsource@0.2.0 @fontsource-variable/inter typescript@5.9.3 @types/node`
   - `package.json` phải có `"hypit": { "project": true }`.
   - Runtime profile `hypit.runtime.json` gồm **3 endpoint**: `media.local` (`@hypit/media-local`), `html.local` (`@hypit/provider-html-local`, config như `scratch/hypit-probe/hypit.runtime.json`), `whisperx.local` (`@hypit/provider-whisperx-local`, config `{ "expectedModel": "small", "expectedDevice": "cpu", "expectedCompute": "int8", "alignmentLanguages": ["vi"] }`).
   - `hypit programs prepare --runtime hypit.runtime.json --endpoint whisperx.local` → **ghi lại dung lượng tải + thời gian** (weights faster-whisper + aligner).
   - Nếu `vi` không có align model → ghi **nguyên văn lỗi**, thử bỏ `alignmentLanguages` (fallback), vẫn render và ghi rõ caption lúc đó là word-level hay segment-level.

3. **Author tối giản** (mục tiêu: ít file nhất, không đẹp):
   - `<script>` = đúng lời thoại trong clip (lấy từ ground truth SRT, ghép lại; đừng tự sáng tác).
   - `whisperx:Alignment` neo Script vào audio clip (local provider).
   - `narrative-caption:Timing` + `caption-fine:Caption` (hoặc `caption:Caption` nếu `caption-fine` vướng) — caption hiển thị đúng từ đang nói, style đơn giản, đọc được (font Inter đã cài).
   - `film:Film` 1080×1920 30fps, track = clip + caption.
   - `chat-style` check: `npx hypit check author.svml --project .` phải pass.

4. **Render bản 1**: `npx hypit build <run.svrun> --project . --runtime hypit.runtime.json --follow` → `npx hypit get <build-id> --output final.video --project . --to output/caption-v1.mp4`. Đo **wall time** (ghi cả thời gian transcribe nếu log tách được).

5. **Đối chiếu sync bằng ảnh** (bắt buộc, đây là bằng chứng chính):
   - Lấy 3 từ ở 3 cue khác nhau (đầu clip, giữa, gần cuối). Với mỗi từ, lấy timestamp start mà **WhisperX trả về** (+0.15s) → `ffmpeg -ss <t> -i output/caption-v1.mp4 -frames:v 1 output/sync-1.png` (tương tự 2,3).
   - **Mở ảnh ra xem bằng mắt**: caption có đúng từ đó, đúng thời điểm không? Ghi kết luận từng ảnh: ĐÚNG / SAI (caption hiện từ khác / lệch trước / lệch sau).
   - Nếu lệch: đo độ lệch bằng cách thử ±0.3s, ±0.6s quanh mốc và ghi lệch bao nhiêu giây.

6. **Test "đổi lời có tự re-flow không"** (câu marketing của repo): sửa **2–3 từ hiển thị** trong Script (audio giữ nguyên), build lại → `output/caption-v2.mp4`. Ghi lại **chính xác** chuyện gì xảy ra:
   - build pass hay fail? nếu fail → nguyên văn lỗi;
   - pass thì caption có khớp audio cũ không (chữ mới nằm lệch chỗ nào)? → kết luận: re-flow thật cần TTS mới (tốn tiền), hay Hypit tự co giãn được.
   - Thêm 1 thay đổi vô hại (chia cue bằng `||` hoặc đổi style) để chứng minh restyle tái dùng timing cũ — ghi thời gian build (so với build 1).

7. **Đo accuracy chữ**: so transcript WhisperX với ground truth SRT trong cửa sổ clip → đếm số từ đúng/sai, ghi **tỉ lệ sai thô (%)** và 3–5 ví dụ sai cụ thể (từ gốc → từ nghe thành). Dùng script ngắn (python3 hoặc node) chứ đừng đếm tay.

8. **`scratch/hypit-caption/REPORT2.md`** (≤ 40 dòng, tiếng Việt):
   - Bảng: dung lượng whisperx weights · thời gian prepare · thời gian transcribe · build v1 · build v2 · tổng từ 0 → mp4 caption.
   - Tỉ lệ sai chữ + ví dụ sai.
   - Sync: 3 dòng ảnh `sync-1/2/3.png` → ĐÚNG/SAI/lệch bao nhiêu giây.
   - Re-flow: pass/fail + kết luận 1 câu.
   - 3 dòng: (a) WhisperX local + tiếng Việt có dùng được không; (b) caption Hypit so với caption Remotion tự viết (theo những gì đã thấy); (c) nếu phải làm 1 video 60s tiếng Việt có caption hôm nay, chọn Hypit hay kit SoKinL hiện tại, vì sao (1 câu).

## Acceptance (đo được)

- [ ] `output/caption-v1.mp4` + `output/caption-v2.mp4` tồn tại, 1080×1920, ≥ 20s.
- [ ] ≥ 3 ảnh `output/sync-*.png` **đã được xem bằng mắt** và có kết luận từng ảnh.
- [ ] `REPORT2.md` ≤ 40 dòng, có đủ bảng số đo + tỉ lệ sai chữ + kết luận re-flow.
- [ ] Tất cả `qc=` pass.
- [ ] Không ghi ngoài `scratch/hypit-caption/**`.
- [ ] Báo cáo: JSON đúng schema.

## Ràng buộc

- **0đ**: không đăng nhập HypiHub, không API key, không TTS/generation. Chỉ WhisperX local + browser local + ffmpeg.
- **Không** `npx skills add -g`, không ghi `~/.claude/**`, không sửa `scratch/hypit-src/**`, không sửa `releases/**`, không sửa `tech-brief-wifi7-9x16/**`, không `brew install`, không sudo.
- Không sửa `AGENTS.md`, không đụng `sokinl-ai/**`, `agentvid-kits-2026-10/**`.
- Browser headless đã có ở `~/.cache/hypit` → **không tải lại**.
- Timeout 55 phút. Tắc > 20 phút ở 1 bước (đặc biệt authoring SVML) → ghi nguyên văn lỗi + báo blocked, đừng đốt thêm. Fail authoring thì vẫn nộp TRANSCRIBE-RAW (bước 2 + 7) làm bằng chứng — phần đó có giá trị độc lập.

## Gợi ý kỹ thuật

- `@hypit/whisperx@1` trong SVML map tới package `@hypit/whisperx` đã cài; lỗi thiếu package → `npx hypit check` sẽ nói rõ tên.
- `hypit check` chạy trước mỗi `build` — sửa vòng lặp nhanh ở đó thay vì build.
- Nếu `caption-fine` cần Recipe/style phức tạp, hạ xuống `@hypit/caption@1` bản tối giản trước; mục tiêu là *timing đúng*, không phải đẹp.
- `hypit logs <build-id> --lines 60` để tách thời gian transcribe vs rasterize.

## Báo cáo cần có

- Tóm tắt; bảng số đo; tỉ lệ sai chữ + ví dụ; 3 ảnh sync + kết luận; kết luận re-flow; file đã ghi; QC (lệnh + kết quả); chỗ tắc; 3 dòng nhận xét; việc tiếp theo.
