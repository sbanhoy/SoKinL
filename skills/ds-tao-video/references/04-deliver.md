# 04 — Deliver: FFmpeg, QC, troubleshooting

## 1. Pre-flight

Trước khi render full:

- [ ] Composition đúng `width`/`height`/`fps`/`durationInFrames`.
- [ ] Asset đã nằm trong `public/`, tên không dấu, không khoảng trắng.
- [ ] Font đã load, có dấu tiếng Việt.
- [ ] Audio đã có, không bị mute.
- [ ] Preview 3 frame: đầu, giữa, cuối.
- [ ] Draft 0.5x xem nhịp.

## 2. Encode settings

| Nền tảng | Codec | CRF | Audio | Ghi chú |
|---|---|---|---|---|
| TikTok/Reels/Shorts | H.264 | 18–20 | AAC 192k, 48kHz | `yuv420p`, `+faststart` |
| YouTube | H.264 | 16–18 | AAC 320k | 1080p hoặc 4K |
| Website hero | H.264/VP9 | 20–23 | AAC 128–192k | loop, muted |
| Master | ProRes 422/4444 | — | PCM | lưu trữ, chỉnh sửa |
| Overlay alpha | VP9/ProRes 4444 | 18 | — | `yuva420p` |

**Quy tắc:** render master chất lượng cao nhất, sau đó encode bản giao. Không render thẳng bản nén.

## 3. FFmpeg recipes

### 3.1 Transcode chuẩn social
```bash
ffmpeg -i master.mov \
  -c:v libx264 -preset slow -crf 18 \
  -pix_fmt yuv420p -profile:v high -level 4.2 \
  -c:a aac -b:a 192k -ar 48000 \
  -movflags +faststart \
  out/master-9x16.mp4
```

### 3.2 Nén theo dung lượng mục tiêu
```bash
# Video 15s, mục tiêu ~8MB
ffmpeg -i master.mov -c:v libx264 -b:v 4M -maxrate 5M -bufsize 10M \
  -pix_fmt yuv420p -c:a aac -b:a 128k out.mp4
```
Hoặc dùng CRF rồi kiểm tra dung lượng; CRF cho chất lượng ổn định hơn.

### 3.3 Cắt chính xác
```bash
ffmpeg -ss 00:00:02.0 -to 00:00:06.0 -i in.mp4 \
  -c:v libx264 -crf 18 -c:a aac -b:a 192k out.mp4
```
`-ss` trước `-i` nhanh nhưng có thể lệch keyframe; đặt sau `-i` để chính xác hơn (chậm hơn).

### 3.4 Ghép nhiều clip
```bash
printf "file '%s'\n" clip1.mp4 clip2.mp4 clip3.mp4 > list.txt
ffmpeg -f concat -safe 0 -i list.txt -c copy out.mp4
```
Chỉ dùng `-c copy` khi cùng codec, resolution, fps, timebase. Nếu khác, re-encode:
```bash
ffmpeg -f concat -safe 0 -i list.txt \
  -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k out.mp4
```

### 3.5 Reframe 16:9 → 9:16

**Crop giữa:**
```bash
ffmpeg -i in.mp4 -vf "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920" \
  -c:v libx264 -crf 18 -c:a copy out.mp4
```

**Nền mờ + chủ thể vừa khung:**
```bash
ffmpeg -i in.mp4 -filter_complex "\
[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=30[bg];\
[0:v]scale=1080:-1[fg];\
[bg][fg]overlay=(W-w)/2:(H-h)/2" \
-c:v libx264 -crf 18 -c:a copy out.mp4
```

### 3.6 Burn caption
```bash
ffmpeg -i in.mp4 -vf "subtitles=captions.srt:force_style='FontName=Be Vietnam Pro,FontSize=18,PrimaryColour=&H00FFFFFF,OutlineColour=&H00000000,BorderStyle=1,Outline=2,Shadow=0,MarginV=80,Alignment=2'" \
  -c:v libx264 -crf 18 -c:a copy out.mp4
```
- `MarginV=80` tính theo script ASS; với 1080×1920, 80 khá thấp — tăng lên 180–260 để tránh UI.
- `FontSize` trong ASS không phải px trực tiếp; test 1 frame.
- Font phải có trên máy render hoặc trỏ `fontsdir`.

### 3.7 Mix VO + nhạc + ducking
```bash
ffmpeg -i video.mp4 -i vo.wav -stream_loop -1 -i music.mp3 \
-filter_complex "\
[1:a]aresample=48000,volume=1.0[vo];\
[2:a]aresample=48000,volume=0.35[music];\
[music][vo]sidechaincompress=threshold=0.02:ratio=12:attack=15:release=350[duck];\
[vo][duck]amix=inputs=2:duration=first:dropout_transition=2[a]" \
-map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -shortest out.mp4
```
- `sidechaincompress` làm nhạc tự giảm khi có giọng.
- Nếu video đã có VO trong audio gốc, dùng `[0:a]` làm sidechain thay `[1:a]`.

### 3.8 Loudness chuẩn social
```bash
ffmpeg -i in.mp4 -c:v copy \
  -af loudnorm=I=-14:TP=-1.0:LRA=11 \
  -c:a aac -b:a 192k -ar 48000 out.mp4
```
Kiểm tra lại bằng `scripts/qc-video.sh`. Nếu quá lớn, dùng two-pass loudnorm.

### 3.9 Poster
```bash
ffmpeg -ss 00:00:01.5 -i master.mp4 -frames:v 1 -q:v 2 out/poster.jpg
```
Chọn frame có mắt nhìn rõ, sản phẩm đẹp, chữ không bị cắt.

### 3.10 Contact sheet
```bash
ffmpeg -i master.mp4 -vf "fps=1/2,scale=270:-1,tile=5x4" -frames:v 1 out/contact-sheet.jpg
```

### 3.11 Tách audio
```bash
ffmpeg -i in.mp4 -vn -c:a pcm_s16le out/audio.wav
```

### 3.12 Thay audio
```bash
ffmpeg -i in.mp4 -i new.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest out.mp4
```

### 3.13 Tăng/giảm tốc
```bash
# 1.25x, giữ pitch
ffmpeg -i in.mp4 -vf "setpts=PTS/1.25" -af "atempo=1.25" -c:v libx264 -crf 18 out.mp4
```
`atempo` chỉ nhận 0.5–2.0; ngoài khoảng phải chain.

### 3.14 Loop video
```bash
ffmpeg -stream_loop 2 -i in.mp4 -c copy out.mp4
```

## 4. QC

### Chạy script
```bash
~/.claude/skills/ds-tao-video/scripts/qc-video.sh out/master-9x16.mp4
```
Output:
```
out/qc/
├── qc-report.txt
├── contact-sheet.jpg
├── loudness.txt
└── blackdetect.txt
```

### Đọc report
- **PASS**: giao được.
- **WARN**: giao được nhưng nên sửa (audio hơi nhỏ, có black frame ngắn, resolution lạ).
- **FAIL**: không giao (không có video, duration 0, không decode được).

### Kiểm tra thủ công
1. Mở `contact-sheet.jpg`: nhịp, bố cục, chữ có bị cắt không.
2. Xem frame đầu và frame cuối ở full size.
3. Nghe trên loa điện thoại: giọng có rõ không, nhạc có lấn không.
4. Tắt tiếng: thông điệp có hiểu không.
5. So sánh duration với brief.

## 5. Troubleshooting

| Triệu chứng | Nguyên nhân thường gặp | Cách sửa |
|---|---|---|
| Render đen/xám | Asset 404, `staticFile` sai, font lỗi | Kiểm tra `public/`, log network, render still |
| Nhấp nháy từng frame | `useFrame()`, GSAP ticker, animation thời gian thực | Chuyển sang `useCurrentFrame()`, `@remotion/gsap` |
| `delayRender` timeout | Fetch chậm, font/model treo | Tăng timeout, preload, bỏ `delayRender` thừa |
| Audio lệch hình | Trim sai frame, VFR footage | Chuẩn hoá CFR, kiểm tra `trimBefore` |
| Chữ mất dấu | Font thiếu glyph tiếng Việt | Đổi font, test “ữ ộ ạ ệ ờ” |
| 3D context lost | Scene quá nặng, texture lớn | Giảm texture, giảm postprocessing, render 2K |
| Render chậm | 4K/60fps, postprocessing, concurrency thấp | Draft 0.5x, tăng `--concurrency`, bỏ effect |
| File quá lớn | CRF thấp, bitrate cao | CRF 20–23, giảm audio 128k |
| Màu bị lệch | Color space/ICC | `-pix_fmt yuv420p`, kiểm tra `-color_primaries` |
| FFmpeg `-c copy` lỗi | Codec/timebase khác | Re-encode |
| Video không phát trên iPhone | `yuv444p`, profile lạ | `yuv420p`, H.264 High profile |
| TikTok giảm chất lượng | Bitrate thấp, 4K | Upload 1080×1920, bitrate 8–12 Mbps |

### Log cần đọc
- Remotion: lỗi bundle, lỗi `delayRender`, lỗi ffmpeg con.
- FFmpeg: `Error while decoding`, `Invalid data`, `Non-monotonous DTS`.
- Browser: 404 asset, CORS, WebGL.

## 6. Delivery package

```
deliver/
├── master-9x16.mp4        # bản chính
├── master-1x1.mp4         # nếu có
├── poster.jpg
├── captions.srt
├── brief.md
├── shotlist.md
├── qc-report.txt
└── README.md              # mô tả, credit, license
```

### README mẫu
```md
# [Tên video]

- Thời lượng: 15s
- Tỉ lệ: 9:16 (1080×1920)
- Ngôn ngữ: Tiếng Việt
- Nhạc: [tên, license]
- Font: [tên, license]
- Render: Remotion 4.0.x
- Ngày: 2026-10-21

## Lệnh render
npx remotion render src/index.ts Main out/master-9x16.mp4 --codec=h264 --crf=18

## Ghi chú
- Các số liệu được cung cấp bởi khách hàng.
- Ảnh sản phẩm: [nguồn].
```

## 7. Upload checklist

- [ ] Đúng tỉ lệ/kích thước.
- [ ] Duration trong giới hạn nền tảng.
- [ ] Phụ đề (nếu nền tảng hỗ trợ) hoặc caption cháy máy.
- [ ] Poster/thumbnail đã chọn.
- [ ] Tiêu đề + mô tả + hashtag.
- [ ] Nhạc/license ổn.
- [ ] Không có watermark lạ.
- [ ] Kiểm tra trên app thật, không chỉ trên máy tính.
