# Task: Video COMIC-HYPE 41,4s dựng hoàn toàn bằng Hypit (bằng chứng thật cho anh Long)

<!-- meta
mode=yolo
role=code
timeout_min=75
risk=normal
approved_by=lead
approved_at=2026-10-30T16:35+07:00
resource=normal
subagents=no
write_scope=scratch/hypit-kit3/comic/**
qc=test -s scratch/hypit-kit3/comic/out/final-9x16.mp4
qc=ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 scratch/hypit-kit3/comic/out/final-9x16.mp4 | grep -q '1080,1920'
qc=ffprobe -v error -select_streams v:0 -show_entries stream=r_frame_rate -of csv=p=0 scratch/hypit-kit3/comic/out/final-9x16.mp4 | grep -q '30/1'
qc=test -s scratch/hypit-kit3/comic/out/final-9x16.mp4 && ffprobe -v error -show_entries format=duration -of csv=p=0 scratch/hypit-kit3/comic/out/final-9x16.mp4 | awk '{exit !($1>40.9 && $1<42.2)}'
qc=test -s scratch/hypit-kit3/comic/out/final-9x16.mp4 && ffprobe -v error -show_entries format=bit_rate -of csv=p=0 scratch/hypit-kit3/comic/out/final-9x16.mp4 | awk '{exit !($1>=3000000)}'
qc=ffprobe -v error -select_streams a:0 -show_entries stream=codec_name -of csv=p=0 scratch/hypit-kit3/comic/out/final-9x16.mp4 | grep -q aac
qc=ls scratch/hypit-kit3/comic/out/review-*.png | wc -l | grep -qE '[6-9]'
qc=ls scratch/hypit-kit3/comic/out/compare-*-hypit.png | wc -l | grep -qE '[4-9]'
qc=test -s scratch/hypit-kit3/comic/out/poster.jpg
qc=test -s scratch/hypit-kit3/comic/out/qc.json
qc=test -s scratch/hypit-kit3/comic/REPORT.md
-->

## Bối cảnh (đọc kỹ, 30 giây)

Anh Long (chủ workspace) đang kiểm tra claim: **"Hypit không phù hợp với kit comic-hype"**. Cách chứng minh duy nhất anh chấp nhận là
**một video thật, đúng look kit, đúng audio, đúng content — để anh tự xem và tự kết luận**. Vì vậy task này KHÔNG phải benchmark cho có:
nó phải là **video giao được**, trung thành với kit comic-hype tới mức Hypit cho phép.

Video mục tiêu: **41,45s, 1080×1920@30fps**, đúng bằng master `comic-hype-free-music-sfx-9x16/out/master-9x16.mp4`
(VO + nhạc + SFX đã mix sẵn trong `assets/mix.m4a` — **không thêm/bớt âm thanh, không chỉnh audio**).

Nội dung: "9 kho nhạc & hiệu ứng miễn phí cho người làm video ngắn" (VO tiếng Việt có sẵn).

## Đọc trước (theo thứ tự, ~5 phút)

1. `scratch/hypit-kit3/CHEATSHEET.md` — **bắt buộc**, chứa cách build, trap, script khoá render.
2. `scratch/hypit-kit3/comic/data/timeline.json` — 7 scene + **word-level timing** (words có start/end) → dùng cho karaoke.
   `data/script.json` — text từng scene (dùng **đúng** lời này, không tự viết lại). `data/captions.srt` — bản tham chiếu.
3. Look tham chiếu (READ-ONLY): `comic-hype-free-music-sfx-9x16/theme.css` (đầu file có palette + mô tả look),
   `comic-hype-free-music-sfx-9x16/scenes/comic-*.js` (chỉ mở khi cần chi tiết), `assets/images/*` (dots-ink, dots-cyan,
   dots-pink, grain, distress, graffiti-tags).
4. Master để so: `comic-hype-free-music-sfx-9x16/out/master-9x16.mp4`.

## Look phải tái hiện (kit comic-halftone)

- Palette: ink `#0d0a1a`, paper `#fff6e5`, cyan `#19d3ff`, magenta `#ff2e9a`, red `#ff2b3a`, yellow `#ffd21f`, purple `#5b1fd1`,
  orange `#ff7a1a` (brand primary của kit).
- Chất liệu comic: **halftone dot** (dùng `assets/images/dots-ink.png` làm `background-image`, size 20–24px, opacity ~0.18–0.25, có mask
  radial để dots tụ ở giữa), **grain** overlay, **distress/graffiti tags** mờ ở nền, **misregistration** (2 lớp chữ trùng lệch 2–4px
  màu cyan + magenta, `mix-blend-mode: multiply`, lệch/jitter theo beat) — đây là thứ làm nên "comic in lỗi".
- Chữ: hypit không có Anton/Bangers ⇒ dùng **Be Vietnam Pro 800/900 + `-webkit-text-stroke: 5–8px #0d0a1a` + text-shadow lệch**
  để giả chữ comic; chữ chính 1–3 từ, viết HOA. Ghi rõ đây là thay thế trong REPORT.
- **Motion "on twos"**: lượng tử hoá `f = Math.floor(frame/2)*2` trước khi tính animation ⇒ 15 hình/giây, giật đúng chất comic.
  Riêng camera/shake (nhỏ) được mượt.
- Beat: `beatLen=0.545455`, drop ở giây **24.0** (scene statement) — statement phải "rơi" đúng drop: flash trắng 2 frame + chữ stamp.

## Timeline cảnh (bám đúng, không đổi mốc)

| Scene | Giây | Phải có trên hình |
|---|---|---|
| s01-cover | 0–3.82 | Sunburst rays quay chậm + tiêu đề 2 dòng "CHÍN KHO NHẠC / HIỆU ỨNG MIỄN PHÍ" (stroke ink, misregistration cyan/magenta), badge tròn "9", graffiti tags mờ, logo SoKinL nhỏ góc trên |
| s02-stats | 3.82–8.18 | 3 khối số lớn **9 / 5 / 4** (tổng nguồn · kho nhạc · kho hiệu ứng) pop theo on-twos, khung panel comic đen dày, dots nền |
| s03-music | 8.18–16.36 | Kicker "SIÊU NĂNG LỰC #01" + 5 chip tên kho (Pixabay, YouTube Audio Library, Mixkit, Jamendo, Bensound) hiện stagger; nền universe cyan/tím; waveform bars sau lưng |
| s04-sfx | 16.36–24.00 | Kicker "#02" + 4 chip (Mixkit, BigSoundBank, 99Sounds, Freesound) + icon loa/sóng; universe cam/đỏ |
| s05-statement | 24.00–27.27 | Câu ngắn ≤12 ký tự/dòng "HẾT MÒ" + "ĐỌC GIẤY PHÉP" stamp nghiêng, flash trắng đúng drop, halftone burst |
| s06-check | 27.27–34.36 | Checklist 3 dòng (giấy phép mỗi nơi một điều kiện · ghi credit nếu cần · chạy quảng cáo thì trả phí) + dấu tick vẽ ra |
| s07-outro | 34.36–41.45 | Logo SoKinL AI + "LƯU LẠI ĐỂ DÙNG" + "Ebook tổng hợp ở bài viết của team" + halftone/grain, giữ tới hết |

Text lấy từ `data/script.json` + `data/timeline.json` (đúng lời VO, không bịa thêm).

## Karaoke caption (bắt buộc, word-level)

- Dải đáy y≈1500–1780, rộng 980px, font Be Vietnam Pro 800 ~52px, chữ trắng, nền pill ink `rgba(13,10,26,.86)`.
- Từ **đang nói** đổi sang vàng `#ffd21f` + scale 1.06; dùng đúng `words[].start/end` trong `data/timeline.json`
  (KHÔNG chia theo ký tự — có word timing thật thì dùng thật).
- Ẩn caption ở 3.8s? KHÔNG: caption chạy suốt video theo cue; không để dòng tràn > 2 dòng.

## Việc phải làm

1. Setup (đã dựng sẵn project): đọc CHEATSHEET, viết `gen.mjs` đọc `data/timeline.json` + `data/script.json` → sinh
   `packages/<scene>/src/render.ts` + `author.svml`. (Generator là bắt buộc để data khớp word timing.)
2. Dựng 7 scene + 1 component karaoke (copy `scratch/hypit-full/packages/karaoke/` rồi thay CUES).
3. `hypit plan` → build clip thử 4s → build full (qua `render-lock.sh`) → `out/raw.mp4`.
4. Hậu kỳ: re-encode CRF18 → `out/final-9x16.mp4`; poster; 7 frame review (2,8,14,20,26,33,38s);
   4 cặp compare với master (2,12,26,38s).
5. Đo số: `out/metrics.py` (dùng `$HOME/.agentvid/py/bin/python3`) → `out/qc.json`: cho mỗi ảnh review + compare:
   mean luminance, std luminance, % pixel tối, "ink" chữ vùng đáy, có/không pixel brand `#ff7a1a`/`#19d3ff` (dung sai ±25),
   frame-diff hypit↔master (MAE). Audio: peak dBFS, LUFS (ebur128).
6. `REPORT.md` ≤45 dòng theo format cuối file này.

## Ràng buộc cứng

- Chỉ ghi trong `scratch/hypit-kit3/comic/**`. READ-ONLY: `scratch/hypit-full/**`, `scratch/hypit-lib/**`, các thư mục kit,
  `~/.claude/skills/**`, `releases/**`, `AGENTS.md`, `COORDINATION.md`.
- File tên/giá/số trên hình **không được bịa**; chỉ dùng text trong data + audio có sẵn.
- Logo: `assets/brand/logo-dark-bg.png` = SoKinL AI. **Tuyệt đối không hiện chữ "AgentVid"** (brand cũ) trong video.
- Audio: `assets/mix.m4a` copy nguyên vào timeline, không normalize lại, không thêm SFX (mix đã có).
- Không gọi mạng (không CDN, không npm install thêm). Mọi asset là file trong project.
- Timeout cứng 75 phút. Ứng biến: component nào tắc >12 phút thì hạ cấp (bỏ texture, dùng gradient), ghi rõ, **không bỏ dở video**.

## Format REPORT.md (≤45 dòng)

```
# COMIC-HYPE bằng Hypit — báo cáo
1. Bảng số đo: build time | fps rasterize | bitrate | dung lượng | duration | #component | #cue caption | audio peak/LUFS
2. QC: bảng 11 dòng qc pass/fail + lệnh
3. So với master (4 mốc): bảng [mốc | lum/mau | ink caption | MAE] + nhận xét 1 dòng/mốc
4. Tự chấm độ trung thành look kit: 5 tiêu chí (halftone/in, typography comic, motion on-twos, bố cục panel, brand) 1–10 + lý do
5. GIỚI HẠN THẬT: cái gì Hypit không làm được bằng kit (font comic, misregistration thật, texture in, audio sync...)
6. KẾT LUẬN 3 DÒNG: Hypit có làm được comic-hype không? 2 chỗ gãy nặng nhất? nếu làm 10 video/tuần thì sao?
7. Việc tiếp theo + file đã ghi
```
