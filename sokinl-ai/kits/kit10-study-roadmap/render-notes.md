# Render notes — kit10-study-roadmap "Lộ trình học"

## Lệnh render (chuẩn, đã chạy ngày 2026-10-30)

```bash
bash sokinl-ai/kits/kit10-study-roadmap/engine/render.sh
```

Trong `engine/render.sh` (đã pin `hyperframes@0.8.75` theo quy ước workspace):

```bash
cd engine
npx --yes hyperframes@0.8.75 lint .
npx --yes hyperframes@0.8.75 render -q high -f 30 --strict -o ../out/master-9x16.mp4 .
ffmpeg -y -ss 2.4 -i ../out/master-9x16.mp4 -frames:v 1 -update 1 -q:v 2 ../out/poster.jpg
```

- Output: `out/master-9x16.mp4` (1080×1920, 30 fps, 30,0 s, H.264), `out/poster.jpg`, `out/render.log` (lệnh + wall-clock).
- Thời gian tham chiếu: 24 s tổng lint + render + poster + ffprobe trên Mac mini M4 (bản 30 s, không audio).
- Không cần `npm i`: GSAP 3.14.2 vendored tại `engine/vendor/gsap.min.js`, font Be Vietnam Pro (OFL) tại `engine/assets/fonts/`.

## Kiểm tra nhanh

```bash
test -s out/master-9x16.mp4
ffprobe -v error -select_streams v:0 -show_entries stream=width,height,avg_frame_rate -of csv=p=0 out/master-9x16.mp4 | grep -q '^1080,1920,'
python3 ../../../tools/srt-qc.py ../captions.srt --video out/master-9x16.mp4   # đã PASS: 23 cue, phủ 100%
```

## Đồng bộ nội dung

- Chữ trên màn hình lấy từ `shotlist.md`; caption burn-in lấy từ `captions.srt` (mảng `CAPTIONS` trong `engine/engine.js`).
  Sửa SRT thì cập nhật `CAPTIONS` cho khớp trước khi render lại.
- Thời lượng 30 s cố định tại `data-duration` trong `engine/index.html` + hằng `DURATION` trong `engine/engine.js`.

## Chưa có (trước khi coi là bản giao được)

- Voice một take + nhạc có license → thêm `<audio>` track và remux (xem `big-canvas-sample-9x16/scripts/render-and-verify.mjs`).
- Caption align lại từ voice thật; Gate A/B/C do reviewer khác author stamp; `qc-report.txt`.

## 2026-10-31 — sửa theo góp ý anh Long
- **Nền phải SÁNG** với nội dung giáo dục (dark chỉ hợp hype/comic). Đã đổi token:
  `--bg #f7f3ea` (giấy ấm), `--ink #14231e`, `--mint #12996b`, `--amber #b87300`;
  `#fade` fade về nền giấy, không fade đen. Logo dùng `logo-light-bg.png` (recolor từ bản dark).
- **Phải có tiếng**: engine chỉ render hình → mux hậu kỳ: voice `say -v Linh` (vi-VN) 5 câu theo scene,
  nhạc `video-lib/audio/assets/music/piano-study.mp3` volume 0.16 + sidechain ducking, loudnorm I=-15 LUFS.
- Bài học: render.sh phải ghi cả audio; nếu chưa có, luôn mux trước khi giao.
