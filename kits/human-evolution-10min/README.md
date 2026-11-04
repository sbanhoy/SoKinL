# TỪ VƯỢN ĐẾN NGƯỜI — phim tài liệu 10 phút (Discovery style)

Phim tài liệu tiếng Việt dài **10:00 (600,000 s)**, 1920×1080 @ 30 fps, kể chuyện tiến hoá loài người từ
~7 triệu năm trước đến hiện tại. Sản xuất hoàn toàn bằng pipeline lập trình (Remotion + FFmpeg + VieNeu TTS +
numpy synth), nội dung lấy từ **Wikipedia**, hình ảnh từ **Wikimedia Commons**, nhạc/SFX **CC0 tự soạn**,
brand **SoKinL AI**. Đây cũng là bài kiểm thử 5 repo mới cài trong `studio-groups/`.

## 1. Bàn giao
| File | Nội dung |
|---|---|
| `out/master-16x9.mp4` | **Master**: 1920×1080, 30 fps, 600 s, H.264 yuv420p + AAC 192k 48 kHz, loudness −16 LUFS, TP ≤ −1.5 dBTP |
| `out/poster.jpg` | Poster 1920×1080 |
| `out/contact-sheet.jpg` | 12 khung hình đại diện toàn phim |
| `out/captions.srt` · `out/captions-karaoke.srt` | Phụ đề + phụ đề theo cụm (word-level) |
| `out/qc-report.txt` · `out/loudness.txt` · `out/master-probe.json` | Kết quả QC |
| `out/stills/` | Các khung kiểm tra (karaoke/era/chapter/map/timeline/end card) |
| `facts.md` | 45 dữ kiện trên phim + URL Wikipedia + ngày truy cập 2026-10-27 |
| `CREDITS.md` | 84 ảnh Commons: tác giả – license – trang nguồn |
| `data/*.json` | script, shotlist, assets, timeline, captions, audio-align… (nguồn sự thật của pipeline) |
| `brief.md` · `CONTRACTS.md` · `CONTENT-SPEC.md` | Brief, hợp đồng kỹ thuật, spec nội dung |
| `.agents/reports/LONGFORM-REPO-TEST.md` | Kết quả test 5 repo studio-groups |

## 2. Nội dung & cấu trúc
11 segment: intro → title (28 s) → 7 chương → outro → credits (28,7 s).

| # | Chương | Thời lượng | Nội dung chính |
|---|---|---|---|
| 1 | ĐỨNG DẬY | 70 s | Sahelanthropus (Chad, ~7 Ma), Orrorin (Kenya), Ardipithecus "Ardi" — đi thẳng trước, não lớn sau |
| 2 | BÀN TAY VÀ HÒN ĐÁ | 71,5 s | Lucy (3,2 Ma), dấu chân Laetoli (3,7 Ma), đồ đá Oldowan (2,6 Ma), Homo habilis |
| 3 | LỬA | 75 s | Homo erectus, Turkana Boy, rìu Acheulean, Dmanisi (1,8 Ma), bằng chứng lửa Wonderwerk ~1 Ma, giả thuyết nấu ăn |
| 4 | NGƯỜI ANH EM KHÁC LOÀI | 81,6 s | Neanderthal (1856), Mousterian, chôn cất Shanidar, Denisovan (2010), lai giống 1–2% / 4–6% |
| 5 | TRÍ TƯỞNG TƯỢNG | 73,7 s | Jebel Irhoud (315 ka), Omo Kibish (233 ka), Blombos ochre (73 ka), nghệ thuật hang Sulawesi/Chauvet |
| 6 | ĐI KHẮP HÀNH TINH | 73,1 s | Ra khỏi châu Phi 70–50 ka, Australia 65 ka, châu Mỹ ~15 ka, nông nghiệp 11 ka, voi ma mút Wrangel |
| 7 | CHÚNG TA | 67,5 s | Çatalhöyük, chữ viết Sumer, cách mạng công nghiệp 1760, dân số 8 tỷ (2022), não 1.330 cm³ |

Nguồn: 45 dữ kiện trong `facts.md` (mỗi dòng có URL Wikipedia + ngày 2026-10-27; số nào Wikipedia ghi khác
gợi ý ban đầu đều theo Wikipedia và ghi chú, số không verify được đã bỏ).

## 3. Kỹ thuật
- **Hình**: Remotion 4.0.538 + React 18, composition `Longform` 1920×1080 @30 fps = **18.000 frame**.
  Scene: Title (montage + kinetic type), ChapterCard (42 frame), KenBurnsShot (push/pull/pan/tilt + grade + grain
  35 mm + vignette + era/location/source overlay), CompareScene (2 ảnh khung archival), MapScene (world map +
  route animation + nhãn), TimelineScene, Karaoke (active word #FFC21A, 173 line ≤44 ký tự), Watermark SoKinL AI,
  Credits/EndCard.
- **Tiếng**: 1 take VieNeu local (giọng "Thiền Tâm Đức"), 527,07 s · 3,057 âm tiết/s · áp 17 rule phát âm.
  Word timing: faster-whisper medium per-segment (coverage number-aware 95,16%; sync test ±160 ms trung bình).
- **Nhạc**: tự soạn 100% numpy/scipy, 62 BPM, Dm–Bb–F–C, 612 s, CC0; 7 SFX tự soạn; duck −18 dB dưới lời.
  Master −15,99 LUFS, TP −1,70 dBTP.
- **Style**: Discovery documentary — palette than chì/ngà/vàng hổ phách, serif Playfair + Bebas/Be Vietnam Pro,
  grain + vignette + grade ấm, nhịp cắt theo lời, chapter card "ghost numeral", karaoke subtitle.
- **Chống lỗi font tiếng Việt**: mask per-char trong kinetic type bị cắt sừng của Ư/Ừ/Ứ/Ử/Ữ/Ự — đã fix bằng padding
  cho mask (kiểm bằng still trước/sau, `render/stills/glyph-check/`).

## 4. Humanize / anti-AI (gate G1 — máy kiểm PASS)
`python3 scripts/content/check-humanize.py --script data/script.json` → PASS:
- 0 cụm AI cấm (30 cụm), 0 cliché trong `ds-viet-writing/references/cliches-vi.txt`.
- 1.611 âm tiết; 108 câu; trung bình 14,92 âm tiết; stdev 7,03; câu dài nhất 40; 32,4% câu ≥18 âm tiết.
- 3 câu hỏi tu từ (1/chương), 0 gạch ngang dài, 94/94 anchor khớp lời.
- Toàn bộ số trong lời đọc viết bằng chữ (TTS-safe); tên khoa học Latin chỉ nằm trong overlay/caption.

## 5. Test repo mới cài (yêu cầu "chạy thử các repo khác")
| Repo | Kết quả |
|---|---|
| `studio-groups/video/video-shotcraft` (Apache-2.0) | Test import helpers thật; port 4 shot card (CameraPushZoom, FeatureCallout, HUDTargetLock, GridWireframe) → dùng trong phim |
| `studio-groups/video/mg-styles-15` (MIT) | Đọc 15 prompt + chạy Chrome headless; trích kinetic typography → KineticType (5 mode) dùng cho title/chapter |
| `studio-groups/video/printfilm` (MIT) | Import `dramaCameraLexicon.ts` (17 mục) thật; trích → cameraPresets (7 preset + grammar) cho Ken Burns |
| `studio-groups/video/lemo-opuscar` (MIT) | Đọc 6 STYLE.md + validate 6 style.json; trích → ArchiveLighttable + style-recipe |
| `studio-groups/blueprint/anatomy` (MIT) | Chạy `examples/dial-indicator/build.mjs` thật; sinh SVG mẫu; khuyến nghị dùng hạn chế (đã có anatomy-sample.svg) |
Chi tiết lệnh/evidence: `.agents/reports/LONGFORM-REPO-TEST.md` (119 dòng) + `src/vendor/`.

## 6. Tái lập
```bash
cd human-evolution-10min
# 1) ảnh Commons (84 file, cache/resume)
node scripts/fetch-wikimedia.mjs            # --check để QC
# 2) audio: TTS + align + timeline + captions + mix (~7 phút)
bash scripts/audio/run-all.sh
# 3) video: render 11 segment tuần tự (~22–25 phút) + verify concat
node scripts/render/render-all.mjs
# 4) mux + QC cuối
bash scripts/lead/assemble.sh
node scripts/lead/final-qc.mjs
```
Phụ thuộc: Node ≥20 + Remotion 4.0.538 (`node_modules` symlink tới `../shinhan-mylife-9x16/node_modules`),
ffmpeg 9, VieNeu env `~/.agentvid/vieneu-env/bin/python` (vieneu + faster-whisper + model medium),
`~/.agentvid/py/bin/python3` (numpy/scipy).

## 7. Hạn chế / deviation đã biết
- 2/104 shot không có ảnh Commons phù hợp license/chủ đề (`ch3-s09` Wonderwerk, `ch6-s03` Madjedbebe) → render
  card fallback có tiêu đề chương (không bịa ảnh).
- Chapter card 1,4 s đầu mỗi chương chạy đè lên lời đọc (narration bắt đầu ngay đầu segment) — giữ nguyên có chủ ý
  để không phải re-mix; karaoke vẫn hiển thị đầy đủ.
- Caption sync đo được ±160 ms trung bình (whisper medium + number-aware matching 95,16%); 1,4% từ không anchor
  trực tiếp được nội suy giữa 2 anchor.
- Nhạc/SFX là synth tự soạn (CC0) theo brief, không phải nhạc orchestral thuê ngoài.
