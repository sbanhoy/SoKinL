# Package — Ông Thọ 20s (V4)

## Trạng thái
- Bản chốt: **V4 "Bánh mì chấm sữa"**
- Video: `out/v4/ong-tho-20s-v4.mp4`
- Poster: `out/v4/poster.jpg`
- Voice audition: `out/v4/voice-audition.mp3`
- SRT: `out/v4/captions.srt`
- QC: `out/v4/qc/qc-report.txt` — 10/10 pass, 20.000s, −15.3 LUFS, −1.2 dBTP
- SHA256 video: `2c825ddf2ec4257f6bd7be2953e9ebd0e76c266976e4b0283bc0b773ed1ade22`

## Nội dung
- `README.md` — tổng quan 4 phiên bản.
- `VERSIONS.md` — hash, QC, lịch sử.
- `brief-v4.md`, `shotlist-v4.md` — brief/shotlist bản chốt.
- `src/v4/` — Remotion scenes.
- `public/audio/v4-vo.wav`, `v4-mix.wav` — voice + mix.
- `public/stock/` — footage đã crop.
- `scripts/vieneu_tts.py` — CLI TTS local.
- `content-kit/` — research, product analysis, copy bank, learnings.
- `out/v4/` — video, poster, SRT, QC, contact sheet.
- `out/v2/`, `out/v3/` — bản archive.

## Chạy lại
```bash
npm install
npx remotion render src/index.ts OngTho20V4 out/v4/raw.mp4 --codec=h264 --crf=18 --pixel-format=yuv420p
ffmpeg -i out/v4/raw.mp4 -i public/audio/v4-mix.wav -map 0:v -map 1:a \
  -vf "scale=in_range=full:out_range=tv,format=yuv420p" \
  -c:v libx264 -crf 18 -pix_fmt yuv420p -color_range tv \
  -af "loudnorm=I=-14:TP=-1.0:LRA=9,alimiter=level_in=1:level_out=1:limit=0.75:attack=5:release=50,volume=-1.5dB" \
  -c:a aac -b:a 192k -ar 48000 -t 20 -movflags +faststart out/v4/ong-tho-20s-v4.mp4
```

## Ghi chú
- `node_modules/` không đóng gói.
- Ảnh can có watermark Lotte Mart.
- Nhạc/SFX tạo nội bộ; stock Mixkit free license; font Google Fonts OFL.
- Voice: VieNeu-TTS v3 Turbo, preset Hải Đăng.
