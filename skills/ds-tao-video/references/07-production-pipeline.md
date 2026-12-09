# 07 — Dây chuyền 17 khâu (bản ReelCrew, chạy bằng tool local 0đ)

Mục đích: quy trình 17 khâu của ReelCrew (bản bán ~3 triệu) được viết lại thành
**việc + tool + lệnh + gate** chạy được trên máy này. Không thần thánh hoá: họ bán
**quy trình + template + thư viện tài nguyên**; quy trình nằm ở đây, template nằm ở
`sokinl-*` kits, thư viện thì ta tự xây dần (`video-lib/`, `content-kit/assets.md`).

## 0. Luật chung

1. **Mỗi khâu phải ra một FILE.** Không có file = khâu chưa xong, không báo "đã làm".
2. **1 khâu = 1 lần dừng kiểm.** Làm hết 17 khâu trong một lần chạy là bảo đảm lỗi.
3. **Giọng thật trước, hình sau.** Script + VO chốt trước khi dựng cảnh (sửa chữ rẻ
   hơn sửa hình).
4. **Caption lấy mốc từ audio, không lấy từ cảm giác.** `vo.srt` sinh ra từ chính file
   `vo.wav`; footage thì whisper (`--word_timestamps True`).
5. Không bịa: số liệu, địa danh trên bản đồ, sản phẩm trong ảnh AI, testimonial.

## 1. Bảng 17 khâu → tool local

| # | Khâu (ReelCrew) | Việc thật | Tool ở đây | Lệnh / file ra |
|---|---|---|---|---|
| 0 | *(thêm)* Teardown video mẫu | Đo nhịp cắt, âm lượng, cỡ cảnh của video muốn ăn theo | `scripts/teardown-video.sh` | `bash scripts/teardown-video.sh ref.mp4 --out ref-deep` → `summary.md` + `contact.jpg` |
| 1 | Lấy nguồn từ web | 3–5 nguồn/claim, ghi link + ngày, tách facts/suy luận | agent + `references/06-product-first-ads.md` | `research.md` (mỗi dòng có nguồn) |
| 2 | Giọng đọc tiếng Việt | TTS theo clause, chuẩn hoá −16 LUFS | `scripts/tts-vi.sh` | `out/vo.wav` + `vo.meta.json` |
| 3 | Chép lời, mốc từng chữ | Caption 2–5 từ/cụm khớp giọng | `scripts/captions.py` (tự chạy trong tts-vi) | `out/captions.srt` + `vo.words.json` |
| 4 | Nhạc nền | Bed 90–120 BPM, license rõ, duck dưới VO 12–18 dB | **thư viện có sẵn**: `video-lib/audio/assets/music/`, `agentvid-kits-2026-10/audio-cc0/music/` | `out/music.wav`, ghi `assets.md` |
| 5 | Tiếng động | 3–6 SFX: whoosh/click/cut/pop, đặt đúng điểm cắt | **thư viện có sẵn**: `video-lib/audio/assets/sfx/`, `agentvid-kits-2026-10/audio-cc0/sfx/`; thiếu thì FFmpeg synth | `out/sfx/`, `assets.md` |
| 6 | Tạo ảnh minh hoạ | Ảnh AI cho cảnh khái niệm (không dùng cho sản phẩm thật) | `gflow image t2i` (free credit) hoặc `fal-ai-media` (trả phí) | `public/images/`, ghi model + prompt |
| 7 | Ảnh tư liệu có giấy phép | Pexels/Unsplash/Pixabay/ảnh của mình; icon thì dùng `agentvid-kits-2026-10/icon-packs/` (Simple Icons CC0) hoặc Iconify | tải tay + ghi license | `public/images/`, `assets.md` |
| 8 | Bản đồ thật | Bản đồ có nguồn (OSM tile), route vẽ bằng SVG/Remotion | screenshot/OSM tile + parent SVG trong Remotion | `public/maps/`, ghi attribution |
| 9 | Tách người khỏi video | Tách chủ thể để làm lớp parallax | `rembg` (`pipx install rembg`) hoặc chroma key; không có thì crop + gradient | `public/cutout/*.png` |
| 10 | Hiệu ứng chuyển động | Transition ≤3 loại, 0.2–0.4s; motion từ `useCurrentFrame()` | Remotion | `src/scenes/` |
| 11 | Dựng cảnh thành video | 1 file cảnh = 1 dòng shotlist; dựng cảnh mở đầu trước | Remotion | render still cảnh 1 |
| 12 | Ghép video, phụ đề | Ghép cảnh + burn caption đúng SRT | Remotion `<Captions>` hoặc `ffmpeg subtitles=` | `out/master-9x16.mp4` |
| 13 | Trộn âm | 3 lớp: VO / nhạc / SFX, duck, mix stereo 48k | FFmpeg (lệnh mẫu bên dưới) | `out/mix.wav` |
| 14 | Xuất file, chuẩn âm lượng | h264 CRF18, yuv420p, −14 LUFS, TP ≤ −1 dBTP | FFmpeg / Remotion | `out/master-9x16.mp4` |
| 15 | Kiểm tra trước khi giao | QC kỹ thuật + QC sáng tạo + xem frame thật | `scripts/qc-video.sh`, `tools/srt-qc.py` | `out/qc-report.txt` |
| 16 | Phân tích file của mình | Đo lại pace/loudness, so với video mẫu | `scripts/teardown-video.sh` trên bản của mình | `check/summary.md` |
| 17 | Thư viện tài nguyên dùng lại | Asset + bài học dùng lại cho video sau | `content-kit/assets.md`, `content-kit/learnings.md`, `video-lib/` | cập nhật cuối dự án |

## 2. Thư viện đã có — kiểm trước khi tải ngoài hoặc xin lại

```bash
python3 ~/.claude/skills/ds-tao-video/scripts/assets-lib.py
```

| Loại | Chỗ nằm | Có gì | License |
|---|---|---|---|
| Nhạc nền | `video-lib/audio/assets/music/` | 4 track: piano-study, lofi-focus, kids-happy, profile-intro | Pixabay Free (ghi trong `video-lib/audio/README.md`) |
| Nhạc nền | `agentvid-kits-2026-10/audio-cc0/music/` | bed 110 BPM 65s (tự synth, tái tạo được bằng `make-music.py`) | CC0 1.0 |
| SFX | `video-lib/audio/assets/sfx/` | correct-ting, wrong-buzz, pop-flashcard, page-flip, chalk-writing, school-bell | Mixkit/Pixabay/CC0 |
| SFX comic | `agentvid-kits-2026-10/audio-cc0/sfx/` | boom, punch, page, glitch, swing, shimmer, pop, scratch, stamp | CC0 1.0 |
| Icon | `agentvid-kits-2026-10/icon-packs/which-one/` | 9 SVG + 10 PNG (duolingo, khanacademy, quizlet, coursera, udemy, youtube, notion, canva, googleclassroom…) | Simple Icons CC0-1.0 (có `LICENSE-MANIFEST.txt`) |
| Icon kho | [icon-sets.iconify.design](https://icon-sets.iconify.design) | 200k+ icon, mỗi bộ 1 license — tải thì ghi manifest | tuỳ bộ (mdi Apache-2.0, tabler MIT, simple-icons CC0) |
| Logo/brand | `sokinl-brand/assets/` | logo-dark-bg, logo-light-bg, logo-mark, watermark | brand nhà |
| **Nhạc tự đẻ** | `video-lib/audio/assets/forge-music/` | 6 bed 45–70s, −18 LUFS, synth numpy (lofi/tech/cinematic/comic/corporate/boom-bap) | **CC0-1.0**, deterministic |
| **SFX tự đẻ** | `video-lib/audio/assets/forge-sfx/` | 14 SFX: whoosh, riser, click, pop, impact, glitch, typewriter, notification, page-flip, stamp, shimmer, scratch, error, ding | **CC0-1.0** |
| **Icon thư viện** | `video-lib/icons/library/` | ~110 SVG (tabler/mdi/brand), có `LICENSE-MANIFEST.txt` | MIT · Apache-2.0 · CC0 |
| **B-roll trừu tượng** | `video-lib/broll/motion/` | 6 clip 9:16 1080p30: grid-drift, data-cells, fractal-zoom, aurora-field, scan-sweep, chart-bars | CC0-1.0 (FFmpeg synth, không stock) |

Thiếu track/icon phù hợp thì **tự đẻ thêm**, đừng đi tìm nguồn mờ:
```bash
bash video-lib/forge/build.sh      # dựng lại + catalog: video-lib/forge/CATALOG.md
```
Thêm preset nhạc / SFX / icon: sửa `video-lib/forge/{music,sfx}_forge.py` hoặc
`icons_fetch.py` (xem `video-lib/forge/README.md`).

Không có file nào phù hợp mới tải ngoài — và tải thì vẫn phải ghi `assets.md`.
Đừng bảo người dùng "gửi lại tài nguyên" trước khi chạy lệnh trên.

## 3. Gate (không qua gate thì không sang khâu)

- **G0 Brief** — `brief.md` 1 trang, 3 dòng giả định, slot nào thiếu đã điền default.
- **G1 Lời** — script + shotlist + `vo.srt` đọc thấy đúng nghĩa; đọc to 1 lần, ước 2.7–3.2 từ/giây.
- **G2 Hero** — VO thật + 1 cảnh render 5–10s, **xem bằng mắt**; xấu thì sửa template trước khi nhân bản.
- **G3 Kỹ thuật** — `qc-video.sh` PASS, `srt-qc.py` PASS, 3 frame đại diện không lỗi chữ.
- **G4 Publish** — golive public phải có anh duyệt (`risk=high`). Không tự đăng.

## 4. Lệnh mẫu cho các khâu hay sai nhất

### 2 + 3. Voiceover + caption khớp cụm

```bash
bash ~/.claude/skills/ds-tao-video/scripts/tts-vi.sh --file script.txt --out out/vo
# engine tự thử edge -> gtts -> say (ghi engine vào out/vo.meta.json)
# ra: vo.wav (-16 LUFS) · vo.srt (2-5 từ/cụm) · vo.words.json
python3 tools/srt-qc.py out/vo.srt --video out/vo.wav    # nếu workspace có
```

Engine:
- `edge` (edge-tts neural VN, có word-boundary, chính xác nhất). Một số mạng/vùng bị
  `403`/`NoAudioReceived` → script tự fallback, đừng loay hoay cấu hình.
- `gtts` (Google Translate TTS, free, ổn định, không word-boundary → chia theo clause).
- `say` (macOS `Linh`, offline 100%, giọng máy — dùng khi không có mạng).
- Muốn giọng "người thật": thu bằng micro hoặc dịch vụ trả phí; skill này không tự bịa.

### 3b. Footage có người nói → caption

```bash
python3.11 -m whisper in.mp4 --model small --language vi --word_timestamps True \
  --output_format json --output_dir out/
python3 ~/.claude/skills/ds-tao-video/scripts/captions.py --input out/in.json --out out/captions.srt
```
`tiny` nhanh nhưng sai dấu; `small` là mức tối thiểu để dùng thật; `medium` khi cần chính xác.
`--word_timestamps` **phải có giá trị** (`True`), thiếu là whisper báo lỗi.

### 13. Trộn 3 lớp âm thanh (duck nhạc dưới VO)

```bash
ffmpeg -y -i out/vo.wav -stream_loop -1 -i out/music.wav -filter_complex "\
[1:a]volume=0.30,atrim=0:$(ffprobe -v error -show_entries format=duration -of csv=p=0 out/vo.wav)[bed];\
[bed][0:a]sidechaincompress=threshold=0.04:ratio=8:attack=15:release=250[duck];\
[0:a][duck]amix=inputs=2:duration=first:weights=1 1[mix]" -map "[mix]" -ac 2 -ar 48000 out/mix.wav
```
SFX synth 0đ (whoosh) khi không có pack:
```bash
ffmpeg -y -f lavfi -i "anoisesrc=d=0.28:c=pink:a=0.06" -af "highpass=f=900,afade=t=out:st=0.18:d=0.1" out/sfx/whoosh.wav
```

### 9. Tách chủ thể (parallax layer)

```bash
pipx install rembg && rembg i public/images/hero.jpg public/cutout/hero.png   # cần mạng lần đầu
```
Không có rembg: chroma key (`ffmpeg -vf colorkey=0x00FF00:0.3:0.1`) hoặc crop + nền gradient.
Không được giả vờ đã tách lớp khi chưa tách.

### 8. Bản đồ thật

- Nguồn: OSM tile / bản đồ của mình → **ghi attribution** trong `assets.md`.
- Vẽ route bằng SVG (polyline) rồi animate `stroke-dashoffset` trong Remotion; hoặc
  `ffmpeg zoompan` trên ảnh tĩnh. **Không để AI "vẽ lại" địa lý** — sai đường là sai facts.

### 17. Asset registry (thư viện dùng lại)

`content-kit/assets.md` — mỗi asset 1 dòng:

| file | nguồn / URL | license | ngày | dùng ở | ghi chú |
|---|---|---|---|---|---|
| `music/bed-90bpm.wav` | Pixabay #123 | Pixabay License | 2026-10-30 | cảnh 2–6 | cần ghi credit? |

Nhạc/SFX/ảnh **không ghi license = không dùng**. "Copyright-free" không phải license.

## 5. Lỗi thường gặp (đã gặp thật)

| Triệu chứng | Nguyên nhân | Xử lý |
|---|---|---|
| `edge-tts 403 / NoAudioReceived` | Microsoft chặn vùng/token GEC | `pip install -U edge-tts`, vẫn lỗi thì để auto fallback gtts/say |
| `whisper: expected one argument --word_timestamps` | thiếu giá trị | `--word_timestamps True` |
| caption lệch dần về cuối | đặt giờ tay, không dùng mốc từ audio | dùng `vo.words.json` / whisper words, không đoán |
| teardown báo 0 cảnh | chuyển cảnh mềm (crossfade) | script tự thử threshold 0.10; vẫn 0 thì giảm `--threshold 0.08` |
| phải xin lại tài nguyên đã có | quên chạy inventory | `python3 scripts/assets-lib.py` trước khi tải/xin |
| thiếu nhạc/SFX/icon | tưởng phải tải ngoài | `bash video-lib/forge/build.sh` — đẻ thêm CC0 ở máy |
| thiếu b-roll | tưởng phải mua stock | `bash video-lib/broll/motion.sh` — b-roll trừu tượng local, 0 credit |
| `gflow video t2v` fail `UnexpectedError` ~5s, media `pending` | account bị chuyển sang Flow **agent-only composer**; `--ui-mode classic` treo | đừng retry mù (mỗi submit có thể trừ credit): gen tay trên Flow UI bằng `video-lib/broll/prompts.tsv`, hoặc dùng b-roll local |
| nhạc lấn giọng | không duck / nhạc có lời | sidechaincompress + nhạc không lời dưới VO |
| nhịp video chậm hơn mẫu | copy cảnh dài của explainer | đo `summary.md` của mẫu, cắt theo `cảnh/10s` |

## 6. ReelCrew bán gì (để không mua lại thứ đã có)

1. **Quy trình 17 khâu** → file này.
2. **Template/skill dựng sẵn** → các kit `sokinl-*` + `video-lib/shots|styles`.
3. **Thư viện tài nguyên**: nhạc/SFX/icon **đã có + tự đẻ được** (mục 2, `video-lib/forge`),
   nên 3 triệu không mua được phần này. Phần còn thiếu thật sự: **b-roll/footage thật,
   ảnh sản phẩm, stock video chuyển động, map tile, giọng người thật** — mấy thứ này phải
   quay/tải có license hoặc trả phí, không repo nào tặng và máy cũng không tự đẻ được.
   Cách rẻ: dùng credit **Google AI Pro của anh** qua `gflow` (Veo 50 clip/ngày ≈ 8s/clip)
   cho b-roll + `gflow image t2i` cho ảnh minh hoạ khái niệm; còn lại quay/tải có license
   và ghi `assets.md`.

Không có bộ 5 repo hay bộ 17 khâu nào tự làm ra video viral. **Viral = hook + insight
+ nhịp + tần suất**; dây chuyền này chỉ bảo đảm *ra được video đúng kỹ thuật, đúng giờ*.
