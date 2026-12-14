# Task: Video BIG-CANVAS (mindmap 100,5s) dựng hoàn toàn bằng Hypit (bằng chứng thật cho anh Long)

<!-- meta
mode=yolo
role=code
timeout_min=85
risk=normal
approved_by=lead
approved_at=2026-10-30T16:35+07:00
resource=normal
subagents=no
write_scope=scratch/hypit-kit3/bigcanvas/**
qc=test -s scratch/hypit-kit3/bigcanvas/out/final-9x16.mp4
qc=ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 scratch/hypit-kit3/bigcanvas/out/final-9x16.mp4 | grep -q '1080,1920'
qc=ffprobe -v error -select_streams v:0 -show_entries stream=r_frame_rate -of csv=p=0 scratch/hypit-kit3/bigcanvas/out/final-9x16.mp4 | grep -q '30/1'
qc=test -s scratch/hypit-kit3/bigcanvas/out/final-9x16.mp4 && ffprobe -v error -show_entries format=duration -of csv=p=0 scratch/hypit-kit3/bigcanvas/out/final-9x16.mp4 | awk '{exit !($1>99.9 && $1<101.2)}'
qc=test -s scratch/hypit-kit3/bigcanvas/out/final-9x16.mp4 && ffprobe -v error -show_entries format=bit_rate -of csv=p=0 scratch/hypit-kit3/bigcanvas/out/final-9x16.mp4 | awk '{exit !($1>=3000000)}'
qc=ffprobe -v error -select_streams a:0 -show_entries stream=codec_name -of csv=p=0 scratch/hypit-kit3/bigcanvas/out/final-9x16.mp4 | grep -q aac
qc=ls scratch/hypit-kit3/bigcanvas/out/review-*.png | wc -l | grep -qE '[6-9]'
qc=ls scratch/hypit-kit3/bigcanvas/out/compare-*-hypit.png | wc -l | grep -qE '[4-9]'
qc=test -s scratch/hypit-kit3/bigcanvas/out/poster.jpg
qc=test -s scratch/hypit-kit3/bigcanvas/out/qc.json
qc=test -s scratch/hypit-kit3/bigcanvas/REPORT.md
-->

## Bối cảnh

Anh Long đang kiểm tra claim: **"Hypit không phù hợp với kit big-canvas-mindmap"**. Bằng chứng anh chấp nhận là **video thật,
đúng look kit, đúng audio, đúng content** để anh tự xem. Task này KHÔNG phải benchmark cho có: nó phải là video giao được.

Video mục tiêu: **100,5s, 1080×1920@30fps**, khớp master `big-canvas-sample-9x16/out/master-9x16.mp4`
(audio VO + nhạc đã mix sẵn trong `assets/mix.m4a` — **không đổi audio**).

Nội dung: "6 lớp việc để làm 1 video 30 giây" — một bản đồ tư duy vẽ tay trên giấy, camera trượt qua 8 nhánh.

## Đọc trước (~6 phút)

1. `scratch/hypit-kit3/CHEATSHEET.md` — **bắt buộc**.
2. `scratch/hypit-kit3/bigcanvas/data/storyboard.json` — **data model của cả video**: mỗi scene có
   `node:{label,tone,side,row,icon,sub,note}` + `parts:[{kind:'list',items:[{text,icon}]}]` + `at` (word mốc để sync).
   `data/timeline.json` — 8 scene + **word-level timing** (karaoke). `data/script.json` — lời thoại.
3. Look tham chiếu (READ-ONLY): `big-canvas-sample-9x16/theme.css` (palette + mô tả look "giấy ấm, mực đen, mỗi nhánh 1 màu,
   bút dạ đỏ, sticky vàng"), `big-canvas-sample-9x16/scenes/canvas-*.js` (chỉ mở khi cần: cách vẽ world, pan/zoom, pen strokes).
4. Master: `big-canvas-sample-9x16/out/master-9x16.mp4`.

## Look phải tái hiện (big-canvas mindmap)

- Nền giấy `#f7f5ed`, mực `#26241f`, mờ `#8f8c80`, ghost `#cfcbbd`, accent bút dạ `#d1332e`, highlight sticky `#f6dd6c`.
- Tone theo nhánh (lấy từ `node.tone` trong storyboard): blue `#2a62b0`, teal `#17a08a`, purple `#6a45b5`,
  magenta `#c4165c`, orange `#cb7a18`, green `#2f9e44`, brown `#8b5a3c`, red `#d1332e`.
- **Bản đồ lớn trong world-space** (ví dụ 2400×3600 px): node gốc giữa, 8 nhánh trái/phải theo `side`+`row`,
  mỗi nhánh = label + (1–3) items + sticky note (`note`) + icon; đường nối là **nét bút vẽ tay** (SVG path cong nhẹ,
  `stroke-linecap:round`, `stroke-dasharray:1; stroke-dashoffset:1` rồi animate dashoffset 0 khi nhánh được nói tới).
- **Camera**: `#world` transform translate+scale, mỗi scene pan/zoom tới node đang nói (ease in-out ~0.8s), giữ node trong
  khung 1080×1920 với padding an toàn; cuối scene recap zoom out thấy cả map.
- Ghost label trước khi tới (`ghost` color) → khi scene bắt đầu thì tô màu nhánh + icon vẽ ra.
- Chữ: Baloo 2 không có trong hypit ⇒ dùng **Be Vietnam Pro 800/600** (ghi rõ thay thế). Label node 44–56px, item 30–34px,
  sticky note chữ 26–30px có bóng nhẹ.
- Nét "vẽ tay": bo góc path, stroke-width 4–6px, đầu tròn; **không** dùng drop-shadow phức tạp.
- Icon: SVG path đơn giản tự vẽ (lightbulb, search, sparkles, target, list, mic, music, image, check…) — dùng `node.icon`/`items[].icon`
  nếu có, không thì chọn icon hợp nghĩa. Icon nét 2px, cùng màu nhánh.
- Watermark/logo: logo SoKinL AI (`assets/brand/logo-dark-bg.png`) nhỏ góc trên suốt video (nền giấy nên dùng bản logo phù hợp).

## Timeline cảnh (bám đúng, không đổi mốc)

| Scene | Giây | Nhánh (storyboard) |
|---|---|---|
| s01-hook | 0–7.57 | Hook: "MỘT VIDEO 30 GIÂY" + node gốc hiện giữa, pen vẽ vòng tròn gốc, ghost 8 nhánh mờ |
| s02-y-tuong | 7.57–21.62 | nhánh "Ý tưởng" (blue, left) + 3 items (Câu hỏi · Điều lạ · Một câu chốt) + sticky |
| s03-kich-ban | 21.62–34.59 | nhánh "Kịch bản" (tone theo storyboard) + 4 nhịp (Mở · Thân · Chốt · Kết) |
| s04-giong-doc | 34.59–45.95 | nhánh "Giọng đọc" + items (1 take · tốc độ · nghỉ đúng chỗ) |
| s05-nhac-nen | 45.95–58.38 | nhánh "Nhạc nền" + items (nhỏ hơn giọng 4–5 dB · tiếng lật giấy) |
| s06-hinh-anh | 58.38–71.35 | nhánh "Hình" + items (khung 9:16 · vùng an toàn · chuyển cảnh) |
| s07-kiem-tra | 71.35–84.32 | nhánh "Kiểm tra" + items (đúng khung · đúng âm lượng · không khung đen) |
| s08-recap | 84.32–100.50 | zoom out cả map, 6 nhánh sáng dần theo lời recap, kết "30 GIÂY" stamp đỏ + logo |

Text lấy **đúng** từ `storyboard.json`/`script.json` (không tự viết lại lời).

## Karaoke caption (bắt buộc)

- Dải đáy y≈1560–1770, tối đa 2 dòng, Be Vietnam Pro **700**, ~46–50px, màu mực `#26241f`, nền giấy mờ `rgba(247,245,237,.92)`
  (không dùng pill tối cho hợp look giấy), từ đang nói tô `#d1332e` (bút dạ).
- Dùng **đúng word timing** trong `data/timeline.json` (words[].start/end), không chia theo ký tự.
- Caption không che nhánh đang nói: nhánh phải nằm trong vùng y 360–1450.

## Việc phải làm

1. Viết `gen.mjs` đọc `storyboard.json` + `timeline.json` → sinh: `packages/mindmap/src/render.ts` (world DOM + SVG pen strokes +
   camera logic + captions, data nhúng sẵn) và `author.svml` (8 scene window + 1 karaoke).
   Có thể tách 2–3 component (`mindmap`, `karaoke`, `stamp-recap`) cho dễ.
2. `hypit plan` → build clip thử 5s → build full qua `scratch/hypit-kit3/render-lock.sh` → `out/raw.mp4`.
3. Hậu kỳ: CRF18 → `out/final-9x16.mp4`; poster (frame recap hoặc hook); 8 frame review (3,15,30,45,60,75,90,98s);
   4 cặp compare master (5,40,70,95s).
4. `out/metrics.py` ($HOME/.agentvid/py/bin/python3) → `out/qc.json`: mean/std luminance, % giấy sáng, "ink" chữ đáy,
   có pixel từng tone nhánh, frame-diff MAE hypit↔master; audio peak dBFS + LUFS.
5. `REPORT.md` ≤45 dòng theo format cuối file.

## Ràng buộc cứng

- Chỉ ghi trong `scratch/hypit-kit3/bigcanvas/**`; READ-ONLY phần còn lại (`scratch/hypit-full/**`, `scratch/hypit-lib/**`, kit dirs,
  `~/.claude/skills/**`, `AGENTS.md`).
- **Hiệu năng là rủi ro chính**: world DOM dựng 1 lần, mỗi frame chỉ đổi `transform` của `#world` + vài opacity/style;
  không `innerHTML` lại, không tạo >~1500 node/frame. 3015 frame phải build < ~8 phút.
- Không bịa nội dung/nhánh ngoài storyboard; audio `assets/mix.m4a` copy nguyên.
- Logo SoKinL AI; không hiện "AgentVid".
- Không gọi mạng, không npm install thêm.
- Timeout 85 phút; tắc component nào >12 phút thì hạ cấp (ghost+label tĩnh thay vẽ tay) và ghi rõ, không bỏ dở video.

## Format REPORT.md (≤45 dòng)

```
# BIG-CANVAS bằng Hypit — báo cáo
1. Bảng số đo: build time | fps rasterize | bitrate | dung lượng | duration | #component | #cue | #node world | audio peak/LUFS
2. QC: bảng 11 dòng qc pass/fail + lệnh
3. So với master 4 mốc: [mốc | lum | ink caption | MAE] + 1 dòng/mốc
4. Tự chấm trung thành look kit: 5 tiêu chí (paper look, nét vẽ tay, camera pan/zoom, bố cục mindmap, brand) 1–10 + lý do
5. GIỚI HẠN THẬT: chỗ gãy (font Baloo 2, pen texture, hiệu năng 100s...)
6. KẾT LUẬN 3 DÒNG: Hypit có làm được big-canvas không? 2 chỗ gãy nặng nhất? 10 video/tuần thì sao?
7. Việc tiếp theo + file đã ghi
```
