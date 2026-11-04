# Task: GIAI ĐOẠN 2 — video Wi-Fi 7 86s HOÀN CHỈNH bằng thư viện Hypit (bản để chấm nâng cấp kit)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=100
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=allow
approved_at=2026-10-30T16:45+07:00
write_scope=scratch/hypit-v2/**
qc=test -f scratch/hypit-v2/output/final-86s.mp4
qc=ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 scratch/hypit-v2/output/final-86s.mp4 | grep -q '1080,1920'
qc=ffprobe -v error -show_entries format=duration -of csv=p=0 scratch/hypit-v2/output/final-86s.mp4 | awk '{exit !($1>85.5 && $1<86.5)}'
qc=test -f scratch/hypit-v2/REPORT6.md
qc=ls scratch/hypit-v2/output/review-*.png | wc -l | grep -qE '[8-9]'
-->

## Mục tiêu

Dựng **video tech-brief Wi-Fi 7 đủ 86s, đủ 10 cảnh** bằng **thư viện component Hypit** + **audio đã vá phát âm** (`wai-fai`) + **karaoke word-level thật** + QC tự động. Đây là bản để anh Long chấm "nâng cấp kit có đáng không".

**KHÔNG phải benchmark.** Nếu cảnh nào không đủ đẹp thì nói rõ, không được giả vờ đạt.

## Input (chỉ đọc)

- **Thư viện component**: `scratch/hypit-lib/` — 12 package (`hook`, `bar-compare`, `qam-grid`, `proof-card`, `three-cards`, `big-number`, `karaoke`, `tree-branches`, `compare-table`, `verdict-stat`, `flow-steps`, `outro-cta`) + `bin/generate.mjs` + `bin/qc.mjs`. Đọc `README.md` và từng `packages/*/README.md`.
- **Base project** (copy `scratch/hypit-lib/demo/` → `scratch/hypit-v2/`, giữ `node_modules`; bỏ `.hypit/`, `output/`, `author*.svml` cũ).
- **Audio MỚI đã vá** (dùng file này, đừng mix lại): `scratch/patch-vo/output/mix.wav` (−14 LUFS, `wai-fai`, 86s).
- **Caption**: `releases/2026-10-23/captions/02-tech-brief-wifi7.srt` (56 cue) — hoặc `tech-brief-wifi7-9x16/out/captions.srt` nếu giống nhau.
- **Bố cục 10 cảnh** (nguồn chân lý): `tech-brief-wifi7-9x16/shotlist.md` — đọc cột script + cột visual.
- **Ảnh thật**: `scratch/hypit-lib/demo/assets/wfa-press.png`, logo `scratch/hypit-lib/demo/assets/logo-dark-bg.png`.
- **Bản so sánh**: `releases/2026-10-23/master/02-tech-brief-wifi7.mp4`.
- **Word timing thật**: tạo bằng faster-whisper (KHÔNG dùng WhisperX aligner vì align tiếng Việt hỏng): python `"/Users/luongthanhvanlong/Library/Application Support/Hypit/programs/whisperx-whisperx.local-127.0.0.1%3A8765/.venv/bin/python3"`, model `small`, `word_timestamps=True`, language `vi`, input `mix.wav` → `words.json` (`[{word,start,end}]`). Nếu file `mix.wav` không tồn tại thì extract audio từ `scratch/patch-vo/output/02-tech-brief-wifi7-patched.mp4`.

## Việc phải làm

1. **Sửa 3 lỗi nhỏ của thư viện** (đã phát hiện khi verify — sửa trong `scratch/hypit-lib/`, không viết lại từ đầu):
   - `bin/qc.mjs`: khi **thiếu `--srt`** hiện tại in `PASS ... "skipped"` → **phải là `SKIP` + exit code 1** (không được pass giả).
   - `README.md`: ví dụ 3 lệnh dùng `assets/audio.m4a` **không tồn tại** → sửa thành tên file thật trong demo (vd `assets/audio-demo.m4a`) và nêu rõ phải chạy trong thư mục `demo/`.
   - Bitrate: demo cũ 744 kbps quá thấp → tìm cách ép **≥6 Mbps** (cấu hình encoder của Hypit hoặc re-encode `-c:v libx264 -crf 18` sau khi render; nếu re-encode thì ghi rõ ở report và dùng cho bản cuối).
2. **Tạo word timing**: chạy faster-whisper trên `mix.wav` → `scratch/hypit-v2/assets/words.json` (word-level). Ghi lại thời gian chạy.
3. **Plan 10 cảnh** (`scratch/hypit-v2/plan.json`) bám shotlist: map như sau, được đổi nếu có lý do (ghi lại lý do):
   | Cảnh | Nội dung | Component |
   |---|---|---|
   | s01 0–5.0s | hook "nhanh gấp 2,4 lần" | `hook` |
   | s02 5.0–14.5s | Wi-Fi 6: 160MHz/1024-QAM/1 băng tần/9,6Gbps | `tree-branches` hoặc `three-cards` |
   | s03 14.5–27.3s | Wi-Fi 7 = 802.11be, 3 nhánh: 320MHz/QAM 12bit/MLO | `tree-branches` |
   | s04 27.3–40s | 9,6 vs 23 Gbps | `bar-compare` |
   | s05 40–52s | bảng so sánh 3 dòng | `compare-table` |
   | s06 52–63s | proof card Wi-Fi Alliance 01/2024 | `proof-card` |
   | s07 63–71s | "Không" + verdict | `verdict-stat` |
   | s08 71–78s | 4 bước áp dụng | `flow-steps` |
   | s09 78–82s | tips | `three-cards` |
   | s10 82–86s | outro CTA | `outro-cta` |
   (mốc thời gian phải khớp thời điểm VO thật — chỉnh theo `words.json`, sai số ≤0.3s)
4. **Generate + build**: `bin/generate.mjs --srt … --words … --plan … --audio assets/mix.wav --brand … --out …` → `hypit build --follow` → `hypit get` → `output/final-86s.mp4`. Đo build time, fps rasterize.
5. **QC**: `node ../bin/qc.mjs --video output/final-86s.mp4 --srt <srt>` → **phải PASS toàn bộ** (LUFS −14±1, TP≤−1.5, không black >0.3s, caption ink ≥85% cue, brand ≥80% frame). Ghi `qc.json` vào output.
6. **Ảnh review**: 10 khung (1 mỗi cảnh) → `output/review-s01.png … review-s10.png`.
7. **So với master**: 4 cặp frame (s01, s04, s06, s08) → `output/compare-<scene>-hypit.png` / `-master.png`; đo mean/std/edge/ink và ghi bảng.
8. **REPORT6.md ≤ 45 dòng**: bảng số đo (build time, fps, bitrate, dung lượng, LUFS, TP, pass QC, số cue), **tự chấm 6 tiêu chí** (bố cục/chữ/animation/độ dày/brand/âm thanh), phần xấp xỉ còn lại, so sánh master, và **kết luận thẳng**: bản này so với kit Remotion thì kém/ngang/hơn ở đâu, thiếu gì để thay được.

## Acceptance

- [ ] `output/final-86s.mp4`: 1080×1920, 30fps, 85.5–86.5s, **có tiếng**, **bitrate ≥3 Mbps** (mục tiêu ≥6).
- [ ] 10 ảnh review, mỗi cảnh **khác nhau rõ** (ghi ink/edge từng ảnh).
- [ ] Karaoke dùng `words.json` thật (không chia theo ký tự) — chứng minh bằng log generate (không còn cảnh báo "tự động phân rã").
- [ ] `qc.mjs` PASS toàn bộ + `output/qc.json`.
- [ ] Không có logo/chữ AgentVid. Brand SoKinL.
- [ ] 3 lỗi nhỏ của thư viện đã sửa (qc skip→FAIL, README path, bitrate).
- [ ] Tất cả `qc=` pass. Không ghi ngoài `scratch/hypit-v2/**` + 3 sửa đổi trong `scratch/hypit-lib/{README.md,bin/qc.mjs}`.
- [ ] JSON đúng schema.

## Ràng buộc

- **0đ**: browser local + ffmpeg + faster-whisper local. Không WhisperX aligner (align vi hỏng), không API key, không TTS mới (audio đã có).
- Không sửa `releases/**`, `tech-brief-wifi7-9x16/**`, `sokinl-brand/**`, `scratch/patch-vo/**`, `scratch/hypit-lib/packages/**` (chỉ đọc; riêng README + bin/qc.mjs được sửa).
- Không `npx skills add -g`, không brew/sudo; browser ở `~/.cache/hypit`.
- Timeout 100 phút. Nếu 1 cảnh tắc > 20 phút: hạ cấp cảnh đó bằng component có sẵn, ghi rõ, **không bỏ dở video**.

## Báo cáo cần có

Tóm tắt · bảng số đo · tự chấm 6 tiêu chí · phần xấp xỉ · so sánh master · kết luận kém/ngang/hơn + thiếu gì · 3 lỗi đã sửa · QC (lệnh + kết quả) · chỗ tắc · việc tiếp theo.
