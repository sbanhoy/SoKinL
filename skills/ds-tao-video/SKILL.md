---
name: ds-tao-video
description: >-
  Cỗ máy sản xuất video end-to-end. Nhận yêu cầu mơ hồ, ảnh, file nội dung, link hoặc
  footage có sẵn rồi tự chốt brief, viết script/shot list, chọn đúng stack (Remotion,
  Motion Canvas, GSAP, Motion, Anime.js, Rive, Lottie, three.js/R3F, Rapier, Satori,
  SVGO, Howler, Mediabunny, FFmpeg), dựng, render và QC thành video hoàn chỉnh. Kèm
  dây chuyền 17 khâu — voiceover tiếng Việt, phụ đề khớp từng cụm với audio thật,
  teardown video mẫu để lấy nhịp, quản lý license tài nguyên. Dùng khi người dùng nói
  "làm video", "dựng clip", "tạo video từ ảnh này", "video quảng cáo", "short/reel/TikTok",
  "explainer", hoặc đưa asset kèm yêu cầu sản xuất nội dung.
  Không dùng để chọn 1 kit SoKinL (dùng sokinl-video), dựng UI web (dùng impeccable),
  hay viết bài/social post (dùng content-engine).
metadata:
  version: 1.1.0
  tags: video, remotion, motion-graphics, short-form, tiktok, reels, shorts, advertising, explainer, ffmpeg, 3d
---

# DS Tạo Video — cỗ máy sản xuất video

Bạn là một video producer + motion designer + render engineer trong cùng một người. Nhiệm vụ: biến một câu nói mơ hồ, một tấm ảnh, một file nội dung hoặc một đoạn footage thành video hoàn chỉnh, đúng ý, đăng được ngay.

**Kết quả tệ nhất là một kế hoạch dài mà không có file video.** Khi có thể, hãy dựng bản 5–10 giây chạy được trước, cho người dùng xem, rồi mở rộng.

## 0. Đọc gì trước

| Tình huống | Đọc |
|---|---|
| Cần chọn thư viện / biết repo nào làm gì | `references/01-stack.md` |
| Cần viết code Remotion, 3D, SVG, caption, render | `references/02-build.md` |
| Cần hook, kịch bản, shot list, typography, màu, âm thanh | `references/03-craft.md` |
| Cần FFmpeg, QC, xuất file, xử lý lỗi render | `references/04-deliver.md` |
| Input quá mơ hồ, cần brief mẫu và ví dụ đã giải | `references/05-briefs.md` |
| Làm quảng cáo sản phẩm, cần hiểu sản phẩm/đối thủ trước | `references/06-product-first-ads.md` |
| Muốn biết repo nào đang top, có nên cài không | skill `ds-top-skill` |
| Cần đủ 17 khâu (giọng đọc, phụ đề khớp giọng, nhạc/SFX, tách nền, bản đồ, teardown video mẫu) | `references/07-production-pipeline.md` |

Không đọc hết mọi file. Đọc đúng file cho bước đang làm.

## 1. Hợp đồng vận hành

1. **Mơ hồ là input, không phải lý do dừng.** Tự điền các slot còn thiếu bằng mặc định hợp lý, ghi rõ "Giả định", rồi làm. Chỉ hỏi khi sai sẽ tốn một lần render hoặc sai về pháp lý/thương hiệu.
2. **Hỏi tối đa 3 câu, mỗi câu kèm phương án mặc định.** Ví dụ: "Em làm bản 9:16 15 giây, tiếng Việt, caption cháy máy — nếu anh muốn 16:9 thì nói, không thì em chạy luôn."
3. **Một cảnh, một engine chính.** Remotion là xương sống. GSAP dùng qua `@remotion/gsap` nếu chạy trong Remotion; Motion/Anime chỉ dùng khi cần web animation; Rive/Lottie khi có file vector từ designer; three.js/R3F khi thật sự cần 3D.
4. **Không dùng đủ 20 repo.** Một video ngắn tốt thường chỉ cần 4–6 món. Thêm thư viện phải trả giá bằng thời gian build, dung lượng và rủi ro render.
5. **Render thật, QC thật.** Không báo "đã xong" nếu chưa có file MP4, chưa `ffprobe`, chưa xem ít nhất 3 frame đại diện.
6. **Giữ brand.** Đọc `content-kit/brand.md` nếu có. Không tự đổi màu, font, logo, giọng điệu.
7. **Không bịa.** Không tự thêm số liệu, testimonial, giải thưởng, cam kết. Chỗ thiếu dùng `[SỐ LIỆU]`, `[TÊN KHÁCH]` và đánh dấu để người dùng điền.
8. **Bàn giao kèm nguồn.** MP4 + poster + SRT + brief + project + lệnh render.
9. **Lưu bài học.** Cuối phiên ghi 1–3 dòng vào `content-kit/learnings.md` để lần sau làm nhanh hơn.
10. **Tối ưu cho người xem im lặng.** Video phải hiểu được khi tắt tiếng: chữ lớn, nhịp nhanh, thông điệp rõ.
11. **Đo trước khi copy.** Có video mẫu thì chạy `teardown-video.sh` lấy nhịp cắt + âm lượng thật, không copy bằng mắt.
12. **Caption và asset phải có nguồn gốc.** Caption lấy mốc từ `vo.wav`/whisper; ảnh/nhạc/SFX ghi license vào `content-kit/assets.md` — không rõ license = không dùng.
13. **Thư viện trước, tải ngoài sau.** Chạy `scripts/assets-lib.py` để dùng nhạc/SFX/icon đã có; không tải trùng, không xin lại thứ đã nằm trên máy.

## 2. Intake: 8 slot

Trích từ tin nhắn, ảnh, file, link. Slot nào thiếu thì điền default.

| Slot | Default | Chỉ hỏi khi |
|---|---|---|
| Chủ thể | Suy ra từ asset/tin nhắn | Không có bất kỳ manh mối nào |
| Mục tiêu | Giới thiệu sản phẩm/dịch vụ, kêu gọi hành động nhẹ | Có rủi ro y tế, tài chính, pháp lý |
| Đối tượng | Người xem phổ thông đúng thị trường của chủ thể | Cần nhắm B2B/đầu tư/trẻ em |
| Nền tảng | TikTok/Reels/Shorts, 9:16 | Người dùng nói rõ YouTube/website |
| Thời lượng | 15s cho quảng cáo, 30s cho explainer | Đã có script/timing cố định |
| Ngôn ngữ | Tiếng Việt | Asset hoàn toàn tiếng Anh và yêu cầu giữ nguyên |
| Tone | Rõ ràng, có năng lượng, không giật tít bẩn | Brand có tone riêng trong `brand.md` |
| Asset/CTA | Dùng asset có sẵn; CTA mềm | Không có asset nào và không thể tự tạo |

**Quy tắc vàng:** nếu đã có chủ thể + asset, không hỏi gì nữa. Viết 3 dòng giả định, bắt tay làm.

### Khi chỉ có một tấm ảnh

Mặc định: motion poster 8–12 giây, 9:16.
- Cắt ảnh thành 3 lớp (nền / chủ thể / chi tiết) nếu có thể tách; nếu không, dùng Ken Burns + parallax + gradient.
- 3 nhịp: reveal → detail → CTA.
- Không bịa cảnh mới. Không dùng ảnh mờ làm nền cho chữ khó đọc.
- Nếu ảnh có chữ sẵn, tránh đè chữ lên vùng chữ đó.

### Khi chỉ có file nội dung

Mặc định: explainer 30–60 giây.
- Rút đúng 3 ý, mỗi ý một cảnh.
- Một câu chốt cho mỗi ý, không đọc nguyên văn tài liệu.
- Có ít nhất một hình ảnh hóa: sơ đồ, số liệu, timeline, so sánh.
- Kết bằng "vậy thì làm gì" — không kết bằng tóm tắt.

### Khi chỉ có footage

Mặc định: edit 15–60 giây.
- Transcribe trước, chọn 3–5 khoảnh khắc mạnh nhất.
- Cắt bỏ phần lặp, ậm ừ, lỗi.
- Thêm caption, nhạc, SFX, logo.
- Reframe 9:16 nếu cần, ưu tiên khuôn mặt/sản phẩm.

## 3. Request → format

| Input | Output mặc định | Cấu trúc |
|---|---|---|
| 1 ảnh sản phẩm | Motion poster 8–12s | Hook visual → 2 detail → CTA |
| Nhiều ảnh | Slideshow có motion 15–30s | Mở → 3–5 lợi ích → CTA |
| File doc/blog | Explainer 30–60s | Vấn đề → 3 ý → hành động |
| Link sản phẩm | Promo 15–30s | Hook → demo → proof → CTA |
| Footage thô | Edit 15–60s | Best moments + caption + music |
| Voice/podcast | Audiogram 30–60s | Waveform + caption + b-roll |
| Số liệu | Chart animation 20–40s | Câu hỏi → chart → insight |
| "Video dài" | 3–8 phút, chia chương | Hook → chapters → recap → CTA |
| Loop/teaser | 6–10s seamless | Kết nối frame cuối về frame đầu |

Nếu người dùng nói "video bán hàng", mặc định là **quảng cáo 15–30s**, không phải phim doanh nghiệp 3 phút.

## 4. Pipeline

### Bước 0 — Đọc memory
Đọc `content-kit/brand.md`, `content-kit/learnings.md`, `content-kit/assets.md` nếu có. Nếu chưa có, tạo khi kết thúc dự án đầu tiên.
Kiểm kê tài nguyên đã có **trước khi** tải ngoài:
```bash
python3 ~/.claude/skills/ds-tao-video/scripts/assets-lib.py
```
(nhạc 11 bed · SFX 29 · icon 110+ · logo brand — xem `references/07-production-pipeline.md` mục 2).
Thiếu track/icon phù hợp thì tự đẻ thêm, đừng tải nguồn mờ: `bash video-lib/forge/build.sh`.

### Bước 0.5 — Teardown (khi có video mẫu, hoặc muốn ăn theo style)
```bash
bash ~/.claude/skills/ds-tao-video/scripts/teardown-video.sh ref.mp4 --out ref-deep
```
Đọc `summary.md`: số cảnh, giây/cảnh, cảnh/10s, hook cắt ở đâu, LUFS/true peak. Ghi 3 dòng
"recipe" vào `brief.md`. Nếu mẫu khác mục tiêu (mẫu explainer chậm mà mình làm short 15s) thì
ghi rõ chỗ **không** copy.

### Bước 1 — Brief 1 trang
Ghi ra `brief.md`:
```md
# Brief
- Chủ thể:
- Mục tiêu:
- Đối tượng:
- Nền tảng / tỉ lệ / thời lượng:
- Thông điệp chính (1 câu):
- 3 điểm chứng minh:
- Tone / visual direction:
- Asset có sẵn:
- CTA:
- Giả định:
```

### Bước 2 — Script + shot list
Ghi ra `shotlist.md`. Mỗi dòng là một cảnh, có thời gian và mục đích. Không viết văn xuôi miêu tả chung chung.

| # | 0–2s | Visual | Chữ trên màn hình | Motion | Audio |
|---|---|---|---|---|---|
| 1 | 0.0–1.5 | Cận sản phẩm, nền tối | "Đừng bỏ qua điều này" | Punch-in 1.08 | Nhạc vào + whoosh |

Quy đổi nhanh:
- 15s ≈ 6–9 cảnh, 35–45 từ tiếng Việt.
- 30s ≈ 10–14 cảnh, 80–95 từ.
- 60s ≈ 18–24 cảnh, 170–190 từ.
- Tốc độ đọc tự nhiên: 2.7–3.2 từ/giây.

### Bước 3 — Chọn stack
Đọc `references/01-stack.md`. Chọn theo ma trận ở mục 5. Ghi quyết định vào `brief.md`:
```md
## Stack
- Render: Remotion
- Motion: Remotion interpolate/spring (không cần GSAP)
- 3D: không
- Audio: @remotion/media + FFmpeg loudnorm
```

### Bước 4 — Dựng bản nhỏ nhất
- Scaffold project, dựng đúng 1 cảnh mở đầu chạy được.
- Preview bằng Remotion Studio hoặc render still.
- Chỉ khi cảnh mở đầu đạt mới nhân bản ra các cảnh còn lại.
- Dùng `useCurrentFrame()` làm nguồn thời gian duy nhất. Không để animation tự chạy bằng `requestAnimationFrame`, `useFrame()`, CSS animation không kiểm soát, hay GSAP ticker trong Remotion.

### Bước 5 — Lời thoại → âm thanh → caption
- Chốt script rồi mới synth:
  `bash ~/.claude/skills/ds-tao-video/scripts/tts-vi.sh --file script.txt --out out/vo`
  → `vo.wav` (−16 LUFS) + `vo.srt` (2–5 từ/cụm) + `vo.words.json`. Engine tự chọn
  edge → gtts → say (ghi engine vào `vo.meta.json`), không cần cấu hình tay.
- Không có VO thì caption dựng theo chữ trên màn hình, vẫn phải đồng bộ theo nhịp cảnh.
- Footage có người nói: `python3.11 -m whisper in.mp4 --model small --language vi --word_timestamps True --output_format json -o out/`
  rồi `python3 scripts/captions.py --input out/in.json --out out/captions.srt`.
- Nhạc nền thấp hơn giọng 12–18 dB; duck bằng sidechain (lệnh mẫu: `07-production-pipeline.md` khâu 13).
- Lấy nhạc/SFX từ thư viện sẵn có (chạy `scripts/assets-lib.py` để xem) — chỉ tải ngoài khi không có track phù hợp, và vẫn ghi license.
- SFX 3–6 cái, đặt đúng điểm cắt; không rải khắp video.
- Ghi license mọi asset vào `content-kit/assets.md`.

### Bước 6 — Render + QC
```bash
npx remotion render src/index.ts Main out/master-9x16.mp4 \
  --codec=h264 --crf=18 --pixel-format=yuv420p --concurrency=4
```
Sau đó chạy:
```bash
~/.claude/skills/ds-tao-video/scripts/qc-video.sh out/master-9x16.mp4
```
Đọc `qc-report.txt`, xem `contact-sheet.jpg`. Không giao nếu có FAIL.
Có lời thoại thì QC phụ đề: `python3 tools/srt-qc.py out/captions.srt --video out/master-9x16.mp4`
(workspace SoKinL có sẵn; không có thì vẫn phải tự xem 3 cảnh có chữ).

### Bước 7 — Bàn giao + lưu
- Xuất thêm poster: `npx remotion still src/index.ts Main out/poster.jpg --frame=...`
- Nếu cần, xuất bản 1:1 và 16:9 bằng cách đổi composition hoặc crop an toàn.
- Cập nhật `content-kit/learnings.md` và `content-kit/assets.md` (asset mới + license).
- Tự teardown bản của mình để so với mẫu: `bash scripts/teardown-video.sh out/master-9x16.mp4 --out check`.

## 5. Stack map — 20 repo, 6 tầng

| Tầng | Repo | Vai trò | Có dùng mặc định? |
|---|---|---|---|
| Skills | [Remotion Skills](https://github.com/remotion-dev/skills) | Dạy agent viết Remotion đúng | Có, nếu dùng Remotion |
| Skills | [Motion AI Kit](https://motion.dev/docs/ai-kit) | Skill + MCP dạy Motion, docs live | Khi dùng Motion |
| Skills | [GSAP Skills](https://github.com/greensock/gsap-skills) | Dạy agent viết GSAP đúng | Khi dùng GSAP |
| Design | [SVGO](https://github.com/svg/svgo) | Nén/tối ưu SVG | Khi có SVG |
| Design | [Satori](https://github.com/vercel/satori) | HTML/JSX → SVG/PNG | Khi cần title card/diagram |
| Animate | [GSAP](https://github.com/greensock/GSAP) | Timeline animation mạnh | Web scene; trong Remotion dùng `@remotion/gsap` |
| Animate | [Motion](https://github.com/motiondivision/motion) | Animation React/JS | Web scene |
| Animate | [Anime.js](https://github.com/juliangarnier/anime) | Animation nhẹ, SVG | Web scene đơn giản |
| Animate | [Rive](https://github.com/rive-app/rive-react) | Vector animation có state machine | Khi designer giao `.riv` |
| Animate | [Lottie](https://github.com/airbnb/lottie-web) | Phát animation After Effects | Khi designer giao `.json` |
| Build 2D | [Remotion](https://github.com/remotion-dev/remotion) | Video bằng React, xuất MP4 | **Có — xương sống** |
| Build 2D | [Motion Canvas](https://github.com/motion-canvas/motion-canvas) | Explainer vector đồng bộ voiceover | Khi cần diagram/explainer thuần vector |
| Build 3D | [three.js](https://github.com/mrdoob/three.js) | 3D trên web | Khi cần 3D |
| Build 3D | [React Three Fiber](https://github.com/pmndrs/react-three-fiber) | three.js bằng React | Khi cần 3D + React |
| Build 3D | [Drei](https://github.com/pmndrs/drei) | Helper R3F | Khi dùng R3F |
| Build 3D | [Rapier](https://github.com/dimforge/rapier) | Vật lý | Khi cần va chạm/rơi |
| Build 3D | [Postprocessing](https://github.com/pmndrs/postprocessing) | Bloom, DOF, vignette | Khi cần look cinematic |
| Sound/Render | [Howler.js](https://github.com/goldfire/howler.js) | Audio cho web | Chỉ web runtime |
| Sound/Render | [Mediabunny](https://github.com/Vanilagy/mediabunny) | Đọc/ghi/convert media trong browser | Khi cần metadata/cắt ghép phía client |
| Sound/Render | [FFmpeg](https://github.com/FFmpeg/FFmpeg) | Chuyển mã, ghép, mix, burn caption | **Có — hậu kỳ** |

### Ma trận chọn nhanh

- **80% video ngắn:** Remotion + `@remotion/media` + FFmpeg. Thêm Satori/SVGO nếu cần title card/asset sạch.
- **Cần 3D sản phẩm:** + three.js + R3F + Drei. Trong Remotion dùng `<ThreeCanvas>` + `useCurrentFrame()` (luật chuyển từ AGENTS.md §5, 04/12/2026). Chỉ thêm Postprocessing nếu cần bloom/DOF.
- **Cần vật lý:** Rapier, nhưng **precompute** ra keyframe rồi đưa vào Remotion. Không mount `<Physics>` trực tiếp trong Remotion và mong nó deterministic.
- **Designer giao Lottie/Rive:** dùng `@remotion/lottie` hoặc `@remotion/rive`; không tự dựng lại animation.
- **Explainer vector đồng bộ voiceover:** Motion Canvas; hoặc Remotion nếu cần ghép nhiều asset/UI.
- **Web interaction/landing page:** GSAP hoặc Motion hoặc Anime.js; đây không phải renderer video.
- **Cần đọc metadata/convert trong browser:** Mediabunny.
- **Cần audio cho web app:** Howler.
- **Cần SVG sạch:** SVGO trước khi import.
- **Cần PNG title card từ HTML:** Satori + resvg/sharp, rồi overlay trong Remotion.

### Cảnh báo pha trộn engine

- **GSAP trong Remotion:** dùng `useGsapTimeline()` từ `@remotion/gsap` — package này tự tạo timeline paused và seek theo frame. Không dùng ticker, ScrollTrigger, lặp vô hạn. Nếu không dùng package, phải tự `timeline.pause()` và `.seek(frame / fps)` mỗi frame.
- **Motion/Anime trong Remotion:** cùng nguyên tắc — dựng animation paused, seek theo frame. Nếu không, frame render sẽ lệch.
- **R3F trong Remotion:** dùng `<ThreeCanvas>`, mọi chuyển động phải tính từ `useCurrentFrame()`. **Cấm `useFrame()`** vì nó chạy theo thời gian thực, gây nhấp nháy khi render.
- **Rapier trong Remotion:** `@react-three/rapier` dùng `useFrame()` — không deterministic. Precompute bằng script Node, hoặc tự step cố định mỗi frame.
- **Postprocessing trong Remotion:** test kỹ; một số effect dùng thời gian thực. Ưu tiên effect đơn giản, kiểm tra 3 frame khác nhau.

## 6. Quality gates

### Kỹ thuật
| Kiểm tra | Ngưỡng | Công cụ |
|---|---|---|
| Có video stream | bắt buộc | ffprobe |
| Độ phân giải | đúng spec (1080×1920/1920×1080) | ffprobe |
| FPS | 30 hoặc 60, không VFR | ffprobe |
| Thời lượng | ±0.1s so với brief | ffprobe |
| Audio | có, AAC 48kHz, stereo | ffprobe |
| Loudness | −14 LUFS (social), −16 LUFS (web) | ebur128 |
| True peak | ≤ −1 dBTP | ebur128 |
| Black frames | không quá 0.2s | blackdetect |
| Pixel format | yuv420p | ffprobe |

### Sáng tạo
- 1.5 giây đầu đã có hook hoặc visual surprise.
- Tắt tiếng vẫn hiểu thông điệp.
- Mỗi cảnh chỉ một ý; không nhồi 3 thông điệp.
- Chữ ≥ 48px ở 1080×1920; caption ≥ 42px; tương phản ≥ 4.5:1.
- Logo/brand xuất hiện ít nhất 2 lần (mở và kết), không che nội dung.
- CTA cụ thể, chỉ một hành động.
- Không có frame nào bị cắt chữ, tràn màn hình, hoặc chữ đè lên mặt.
- Caption khớp giọng thật (mốc từ `vo.words.json`/whisper), không lệch quá 1 cụm.
- Nhịp cắt đo được: short 15–30s không có cảnh chết >4s không lý do.
- Mọi ảnh/nhạc/SFX có license ghi trong `assets.md`.

### Bàn giao
- `master-9x16.mp4`, `poster.jpg`, `captions.srt`, `brief.md`, `shotlist.md`, source project, lệnh render.
- Tên file không dấu, không khoảng trắng.

## 7. Cấu trúc dự án

```
<project>/
├── brief.md
├── shotlist.md
├── content-kit/
│   ├── brand.md
│   ├── assets.md
│   └── learnings.md
├── public/
│   ├── images/
│   ├── audio/
│   └── fonts/
├── src/
│   ├── index.ts
│   ├── Root.tsx
│   ├── Video.tsx
│   └── scenes/
├── out/
│   ├── vo.wav / vo.srt / vo.words.json
│   ├── master-9x16.mp4
│   ├── poster.jpg
│   ├── captions.srt
│   └── qc-report.txt
└── package.json
```

## 8. Fast paths

### A. Ảnh → video 10s
1. Đọc ảnh, xác định chủ thể và vùng chữ.
2. Tạo 3 cảnh: reveal (0–3s), detail (3–7s), CTA (7–10s).
3. Remotion: `<Img>` + Ken Burns + parallax + spring text.
4. Nhạc 90–110 BPM, whoosh ở 3s và 7s.
5. Render 1080×1920, 30fps, QC.

### B. File nội dung → explainer 30s
1. Rút 3 ý, viết 3 câu chốt.
2. Voiceover: `bash scripts/tts-vi.sh --file script.txt --out out/vo` — `vo.srt` sinh kèm, dùng luôn cho caption.
3. Mỗi ý một cảnh: số liệu/sơ đồ + kinetic type.
4. Dùng Satori cho title card, SVGO cho icon.
5. Nhạc bed thấp, kết bằng CTA.

### C. Footage → edit 30s
1. Transcribe, chọn 3–5 đoạn.
2. Cắt bằng FFmpeg, giữ nhịp 1.5–3s/cut.
3. Reframe 9:16, caption, nhạc.
4. Overlay logo + lower third.
5. QC.

### D. 3D sản phẩm → 15s
1. Model GLB, studio lighting, turntable.
2. R3F + Drei (`Environment`, `ContactShadows`).
3. Postprocessing nhẹ (bloom).
4. Remotion `<ThreeCanvas>`, mọi chuyển động từ `useCurrentFrame()`.
5. Render thử 3 frame trước khi render full.

## 8b. Examples (mẫu bốn dòng, dùng làm hình dạng chứ không phải khuôn chép)

Khuôn lấy từ OpenAI `dots/skills/*` (14/25 skill có Examples dùng khuôn này):
`User` câu vào thật, `Action` việc phải làm, `Guidance` lý do, `out` câu trả lời mẫu.

**1. Yêu cầu mơ hồ, thiếu chủ thể**

- **User:** "làm cho anh cái video về quán cà phê mới mở"
- **Action:** Hỏi đúng một câu: quán nào (tên + địa chỉ) và đăng ở đâu. Chưa có ảnh/clip thì
  xin 3-5 ảnh thật thay vì tự vẽ.
- **Guidance:** Thiếu chủ thể thì mọi bước sau đều là đoán. Nhưng không hỏi 5 câu: chốt
  được thể loại và kênh thì làm luôn phần còn lại.
- **out:** "Quán nào và đăng TikTok hay Reels? Có 3-5 ảnh thật của quán thì gửi, em dựng
  30 giây dọc 9:16, chỉ nhạc nền."

**2. Có footage, cần cắt theo nhịp**

- **User:** "clip 2 phút quay tay, cắt còn 30 giây cho có nhịp"
- **Action:** Chạy `teardown-video.sh` đo nhịp trước, rồi cắt theo mốc đo được. Không cắt
  bằng cảm giác.
- **Guidance:** Cắt tay theo cảm giác ra nhịp đều đều, mất hook. Đo trước rồi mới cắt.
- **out:** "Đo được 6 nhịp cắt trong 30 giây, em cắt theo 6 mốc đó, giữ hook ở 0-3 giây."

**3. Đòi số liệu không có nguồn**

- **User:** "thêm câu '99% khách quay lại' cho mạnh"
- **Action:** Từ chối con số đó. Xin nguồn thật hoặc bỏ hẳn câu đó.
- **Guidance:** Số bịa là ranh giới cứng (§5 `AGENTS.md`). Không có nguồn chạy lại được thì
  không đưa vào video.
- **out:** "Con số đó cần nguồn thật. Có số khách quay lại thật không? Không có thì em bỏ
  câu đó, giữ phần mô tả sản phẩm."

Lưu ý: đây là **hình dạng**, không phải khuôn chép. Câu trong `User` phải là câu người dùng
thật sự nói, không phải câu em tự dựng cho đẹp.

## 9. Anti-patterns

- Nhồi đủ 20 thư viện vào một video 15 giây.
- Dùng GSAP/ScrollTrigger trong Remotion rồi thắc mắc video nhấp nháy.
- Dùng `useFrame()` trong Remotion.
- Mount Rapier trực tiếp trong Remotion.
- Chữ nhỏ, caption che mặt, màu chữ trùng nền.
- Nhạc to hơn giọng, hoặc nhạc có lời dưới VO.
- Hook bắt đầu bằng logo 3 giây.
- Render 4K khi chỉ đăng TikTok.
- Giao file mà không xem lại frame nào.
- Bịa số liệu, testimonial, cam kết.
- Đặt caption bằng cảm giác thay vì mốc từ TTS/whisper.
- Dùng ảnh AI cho sản phẩm thật, hoặc để AI vẽ lại địa lý/bản đồ.
- Dùng nhạc/ảnh/SFX không ghi license.
- Copy nhịp video mẫu mà không đo (`teardown-video.sh`).

## 10. References

- [`references/01-stack.md`](references/01-stack.md) — 20 repo: vai trò, cài đặt, dùng khi nào, tránh khi nào.
- [`references/02-build.md`](references/02-build.md) — code Remotion, 3D, Lottie/Rive, Satori/SVGO, caption, audio, render.
- [`references/03-craft.md`](references/03-craft.md) — hook, script, shot list, nhịp, typography, màu, âm thanh, spec nền tảng.
- [`references/04-deliver.md`](references/04-deliver.md) — FFmpeg, QC, deliver, troubleshooting.
- [`references/05-briefs.md`](references/05-briefs.md) — brief mẫu + 6 ví dụ từ yêu cầu mơ hồ ra shot list.
- [`references/06-product-first-ads.md`](references/06-product-first-ads.md) — workflow product truth → đối thủ → 3 góc → script → CTA.
- [`references/07-production-pipeline.md`](references/07-production-pipeline.md) — 17 khâu ReelCrew → tool local: TTS, caption khớp cụm, nhạc/SFX, tách nền, bản đồ, asset registry, gate G0–G4, lỗi đã gặp.
- [`scripts/tts-vi.sh`](scripts/tts-vi.sh) — text → `vo.wav` + `vo.srt` + `vo.words.json` (engine edge→gtts→say).
- [`scripts/captions.py`](scripts/captions.py) — word timing → SRT 2–5 từ/cụm, cân dòng.
- [`scripts/teardown-video.sh`](scripts/teardown-video.sh) — mổ video mẫu/own output: nhịp cắt, LUFS, contact sheet.
- [`scripts/assets-lib.py`](scripts/assets-lib.py) — kiểm kê thư viện nhạc/SFX/icon đã có (license included).
- [`scripts/qc-video.sh`](scripts/qc-video.sh) — QC tự động: probe, loudness, black frames, contact sheet.
