# big-canvas-sample-9x16 — video mẫu kit #9 (Big canvas mind map)

Video mẫu 100,5 s để lấy poster cho **thẻ 09** trong studio SoKinL AI. Nội dung: "Một video AI gồm những gì" — bản đồ tư duy 6 nhánh do chính studio vẽ.

## Thông số đã QC
- 1080×1920 · 30 fps · 100,5 s · H.264 + AAC 48 kHz stereo
- Loudness **−14,2 LUFS**, true peak **−2,3 dBTP**, 0 black frame
- Mix: nhạc **5,3 dB** dưới giọng; `musicDb=-3`
- `build-timeline`: `storyboard: all anchors spoken`
- `hyperframes check`: 0 error, 0 warning (13 info = sticky recap che map, có chủ đích)
- `qc-video.sh`: 9 pass, 1 warn (bitrate thấp — nội dung giấy tĩnh nên nén mạnh, chấp nhận được)

## File
| File | Nội dung |
|---|---|
| `out/master-9x16.mp4` | master 1080×1920 |
| `out/master-9x16-social.mp4` | bản social (CRF 21, maxrate 6M) |
| `out/poster.jpg` | khung hình t=86,0 s = cả bản đồ |
| `out/qc-report.txt` + `out/qc/contact-sheet.jpg` | QC |
| `sokinl-ai/web/thumbs/big-canvas.jpg` | poster 618×1100 cho thẻ 09 |
| `data/*` | script, storyboard, cues, facts |
| `scripts-local/make-sample-data.py` | sinh + validate data (anchor/icon/label) |

## Lệnh dựng lại
```bash
cd big-canvas-sample-9x16
python3 scripts-local/make-sample-data.py
node scripts/generate-voiceover.mjs
node scripts/align-voiceover.mjs
node scripts/compose-synth-music.mjs
node scripts/build-timeline.mjs --stems
npx --yes hyperframes@0.8.75 check
node scripts/render-and-verify.mjs --social --low-memory
ffmpeg -v error -y -ss 86.0 -i renders/sokinl-ai.mp4 -frames:v 1 -q:v 3 out/poster.jpg
ffmpeg -v error -y -i out/poster.jpg -vf "crop=900:1600:90:30,scale=618:1100:flags=lanczos" -q:v 4 ../sokinl-ai/web/thumbs/big-canvas.jpg
```
Tổng thời gian dựng lại: ~6–8 phút (voice 1 take 25 s, synth music 3 s, render 1 worker ~3,5 phút).
