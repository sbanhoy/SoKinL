# Task: Dựng video giới thiệu thẻ tín dụng Shinhan MyLife 30s 9:16 (Remotion, music-only)

<!-- meta
mode=accept-edits
effort=high
timeout_min=45
risk=normal
approved_by=lead
approved_at=2026-10-27T11:52+07:00
resource=render
subagents=no
write_scope=shinhan-mylife-9x16/**
qc=test -f shinhan-mylife-9x16/out/master-9x16.mp4
qc=ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate,pix_fmt -of csv=p=0 shinhan-mylife-9x16/out/master-9x16.mp4 | grep -q '^1080,1920,30/1,yuv420p$'
qc=ffprobe -v error -select_streams a:0 -show_entries stream=codec_name,sample_rate,channels -of csv=p=0 shinhan-mylife-9x16/out/master-9x16.mp4 | grep -q '^aac,48000,2$'
qc=ffprobe -v error -show_entries format=duration -of csv=p=0 shinhan-mylife-9x16/out/master-9x16.mp4 | awk '{exit !($1>=29.9 && $1<=30.2)}'
qc=test -f shinhan-mylife-9x16/out/poster.jpg
qc=test -f shinhan-mylife-9x16/out/qc-report.txt
qc=test -f shinhan-mylife-9x16/out/stills/f280.jpg
qc=test -f shinhan-mylife-9x16/out/contact-sheet.jpg
qc=test -f shinhan-mylife-9x16/out/README.md
qc=test -f shinhan-mylife-9x16/out/facts.md
qc=test -f shinhan-mylife-9x16/out/MUSIC-LICENSE.md
qc=! grep -qi 'SoKinL\|AgentVid' shinhan-mylife-9x16/src/*.jsx shinhan-mylife-9x16/src/scenes/*.jsx
-->

## Mục tiêu

Dựng **một video 9:16, 1080×1920, 30fps, đúng 30.0s, music-only (không voice, không SRT)**, giới thiệu thẻ tín dụng **Shinhan MyLife** của Shinhan Bank Việt Nam, bằng **Remotion 4 + FFmpeg**, đúng shotlist/design đã chốt, render master + poster + vẫn ảnh review + QC report trong project mới `shinhan-mylife-9x16/`.

## Input (đọc trước, không sửa)

- `shinhan-mylife-card/brief.md` — brief 1 trang.
- `shinhan-mylife-card/shotlist.md` — **nguồn chân lý về nội dung, thời điểm frame, layout, design token, audio cue, safe box**.
- `shinhan-mylife-card/facts-video.md` — **chỉ được dùng claim trong file này**; disclaimer bắt buộc.
- Ảnh: `shinhan-mylife-card/research/assets/card_mylife_platinum_press_tttctt.jpg` + `logo_shinhan_white_transparent.png` (official).
- Nhạc/SFX CC0: `agentvid-kits-2026-10/audio-cc0/` (+ `MUSIC-LICENSE.md`).
- Font: `custom-faceoff-proof-10s/public/fonts/{archivo-900,be-vietnam-pro-400,be-vietnam-pro-700,be-vietnam-pro-800}.ttf`.
- Khung project Remotion đã chạy được: `custom-faceoff-proof-10s/` (Remotion 4.0.538 + @remotion/fonts, node_modules đã cài). **Chỉ đọc, không sửa.**

## Việc phải làm

1. **Tạo project**: `cp -cR custom-faceoff-proof-10s shinhan-mylife-9x16` (nếu `-c` không hỗ trợ thì `cp -R`; node_modules phải có sẵn, không cần npm install). Xoá trong bản copy: `out/ data/ stills/ qc-lead/ snapshots/` và toàn bộ `src/` cũ; đổi `name` + script render trong `package.json` thành project mới. Giữ `node_modules/`, `public/fonts/`, `fonts.css`.
2. **Asset**: copy logo + KV vào `public/assets/shinhan/`; KV phóng 2× (`magick … -resize 200% -unsharp 0x0.75+0.75+0.008`, kết quả 1280×720); copy 3 font Be Vietnam Pro + Archivo 900 nếu chưa có; copy nhạc + SFX CC0 + `MUSIC-LICENSE.md` vào `public/audio/`.
3. **Audio mix** (trước hoặc song song khi code): cắt bed 0–30s (fade-in 0.3s, fade-out 28.6–30s), trộn SFX đúng cue trong shotlist (âm lượng SFX thấp hơn bed ~12 dB, không rải dày), xuất `public/audio/mix.m4a` 48kHz stereo; gắn vào video bằng `<Audio>`. Không dùng nhạc AI/ElevenLabs.
4. **Code video** trong `src/`: `index.jsx` (registerRoot), `Root.jsx` (Composition id=`Main`, 1080×1920, fps 30, durationInFrames 900), `theme.js` (tokens), `fonts.js` (loadFont qua `@remotion/fonts` + `staticFile`), `Video.jsx` (7 scene + progress line + Audio), `scenes/` 7 file. Dùng **đúng chữ, đúng frame cắt cảnh, đúng màu/cỡ chữ/safe box** trong `shotlist.md`; mọi animation tính từ `useCurrentFrame()`; spring/interpolate của Remotion; **cấm** `useFrame()`, animation CSS ngoài kiểm soát, thư viện ngoài Remotion/React.
5. **Build thử sớm**: `npx remotion still src/index.jsx Main out/test.jpg --frame=45` → sửa lỗi compile cho tới khi chạy được. Sau đó xuất 8 still review `out/stills/fNNN.jpg` (frames 45,150,280,400,520,650,800,890), poster frame 160 `out/poster.jpg`, contact sheet 4×2 từ 8 still (`out/contact-sheet.jpg`). Tự kiểm mỗi still không trắng/đen trơn (`magick … -format '%[fx:mean]' info:` phải trong 0.02–0.98) và không lỗi font.
6. **Render master**: trước khi render kiểm tra không có render khác đang chạy (`ps aux | grep -E 'remotion render|ffmpeg' | grep -v grep`); render `npx remotion render src/index.jsx Main out/render-raw.mp4 --codec=h264 --crf=18 --pixel-format=yuv420p --concurrency=4`; chuẩn hoá âm thanh `ffmpeg -i out/render-raw.mp4 -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:v copy -c:a aac -b:a 192k out/master-9x16.mp4`; đo lại `ebur128` (Integrated −14±1 LUFS, True peak ≤ −1 dBTP). Render lại tối đa 3 vòng nếu fail.
7. **QC + đóng gói `out/`**: chạy `bash ~/.claude/skills/ds-tao-video/scripts/qc-video.sh out/master-9x16.mp4 out` (tạo `out/qc-report.txt` + `out/contact-sheet.jpg`), kiểm không có FAIL (WARN được phép nếu có lý do trong README). Ghi `out/README.md` (spec, look, asset + nguồn + license, giả định website bảo trì, lệnh tái tạo, reviewer=lead), copy `brief.md`/`shotlist.md`/`facts.md` vào `out/`, copy `MUSIC-LICENSE.md`, viết `out/CREDITS.md` (nguồn ảnh official + CC0 + font), `content-kit/learnings.md` (1–3 dòng).
8. **Báo cáo**: JSON đúng schema; nêu rõ file đã ghi, số đo QC, rủi ro, việc tiếp theo.

## Acceptance (đo được)

- [ ] `shinhan-mylife-9x16/out/master-9x16.mp4`: 1080×1920, 30/1 fps, yuv420p, h264; audio aac 48kHz 2ch; duration 30.0s (±0.15); −14±1 LUFS; TP ≤ −1 dBTP; ≤0.2s black frames.
- [ ] Đủ `out/poster.jpg` (1080×1920), `out/stills/` 8 ảnh, `out/contact-sheet.jpg`, `out/qc-report.txt` (không FAIL), `out/README.md`, `out/facts.md`, `out/brief.md`, `out/shotlist.md`, `out/CREDITS.md`, `out/MUSIC-LICENSE.md`.
- [ ] Nội dung trên hình **khớp 100%** `shotlist.md` + `facts-video.md`; không claim ngoài file; có đủ 3 disclaimer ở cảnh 7; không watermark SoKinL/AgentVid.
- [ ] Tất cả `qc=` pass; không ghi file ngoài `write_scope`.
- [ ] Báo cáo JSON đúng `.agents/result.schema.json`.

## Ràng buộc

- **1 video = format custom (không dùng kit SoKinL)** — lý do: không kit nào khớp nghiệp vụ “giới thiệu thẻ tín dụng + quyền lợi + CTA”; dùng `ds-tao-video` + Remotion.
- **Brand = Shinhan Bank** (không phải SoKinL): chỉ dùng logo official crop trắng; **không** dùng `logo_shinhan_blue_on_white_RECOLORED.png` (tái tạo, không official); **không** thêm watermark kênh/agency.
- **Facts:** chỉ dùng bảng `facts-video.md`; số nào không có trong bảng thì không lên hình. “10%” phải ghi là **tích điểm**, không phải “hoàn tiền”. “0%” phải kèm phí chuyển đổi.
- **Safe box:** chữ thiết yếu x 80–1000, y 260–1500; footnote/legal y 1500–1600; không cắt chữ, không tràn màn hình, không chồng chữ.
- Tiếng Việt đúng dấu 100%; không lorem/placeholder; không emoji.
- Không sửa `shinhan-mylife-card/**`, `custom-faceoff-proof-10s/**`, kit, `.agents/**` ngoài task/report.
- Render độc quyền: không render song song với agent/task khác.
- Thời gian tối đa: 45 phút; ưu tiên ra **master + QC** đúng spec hơn là thêm hiệu ứng.

## Gợi ý kỹ thuật

- Dùng `staticFile('assets/shinhan/…')`; font nạp bằng `@remotion/fonts` `loadFont({family, url: staticFile(...)})` + `delayRender` nếu cần (xem `custom-faceoff-proof-10s/src/fonts.js` để tham khảo cách đã chạy).
- `@remotion/media` có thể không có trong node_modules cũ → dùng `Audio` từ `remotion` (`import {Audio, staticFile} from 'remotion'`).
- Progress line: `width: (frame/900)*840`.
- Audio mix bằng ffmpeg `atrim/afade/volume/adelay/amix=inputs=N:normalize=0` rồi `loudnorm`; kiểm bằng `ebur128`.
- Nếu render quá chậm: giữ `--concurrency=4`, tắt effect nặng (blur lớn, shadow nhiều lớp), không dùng 3D.
- Nếu một scene chữ tràn: giảm cỡ chữ theo shotlist ±10% hoặc xuống dòng, **không đổi nội dung**.

## Báo cáo cần có

JSON: `status`, `summary` (tiếng Việt ≤600 ký tự, nêu rõ spec + số đo QC + cảnh nào đã xem), `files_written`, `qc` (các lệnh + kết quả), `risks`, `assumptions`, `needs_user`, `next`.
