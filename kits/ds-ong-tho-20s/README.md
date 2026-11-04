# Ông Thọ — 20s TikTok ad

Bốn phiên bản, cùng 20 giây, 1080×1920, 30fps.

## V4 — "Bánh mì chấm sữa" (hiện tại)

**File:** `out/v4/ong-tho-20s-v4.mp4`

- Hook: **BÁNH MÌ. / CHẤM SỮA.** — split-screen bánh mì + sữa thật.
- Voice: **VieNeu-TTS v3 Turbo**, preset **Hải Đăng** (nam, Bắc, tự nhiên), 48kHz.
- Script: "Bánh mì chấm sữa. / Món tuổi thơ của tôi. / Một muỗng Ông Thọ. / Cà phê. Trái cây. Bánh mì. / Thêm một muỗng. / Cứ thêm một muỗng."
- Uses: 3 panel **cà phê / trái cây / bánh mì**.
- Không dùng % thành phần; không "sáng nay"; không "đổi vị".
- QC: 10/10 pass; 20.000s; −15.3 LUFS; −1.2 dBTP.
- Poster: `out/v4/poster.jpg`; SRT: `out/v4/captions.srt`.
- Brief: `brief-v4.md`; shotlist: `shotlist-v4.md`.
- Voice audition: `out/v4/voice-audition.mp3` (5 giọng nam).
- Research: `content-kit/scrapecreators-research.md`.
- SHA256: `c3d016a004e88ffeadcab489e4e5debb7227a67aa53e19326201cd24737cb93f`

### Vì sao V4
- Bánh mì chấm sữa đạt **2,59M views** trên TikTok; nhiều video 200k–500k.
- Vinamilk recipe đạt **1,36M / 1,02M views**; brand film chỉ 10–20k.
- Dutch Lady comedy đạt **37,9M views** → content/humor/voice thắng thông số.
- 44,4% là bẫy: người xem hỏi "55,6% còn lại là gì?".
- CTA cũ khóa buổi sáng và "đổi vị" mơ hồ.

## V3 — "Một muỗng. 44,4% sữa." (archive)

**File:** `out/v3/ong-tho-20s-v3.mp4` — 10/10 QC, −14.4 LUFS.
- Proof 44,4% gây hoang mang; CTA "Sáng nay, đổi vị thôi" bị thay.
- Poster: `out/v3/poster.jpg`; hero category hook: `out/v3/v3-category-archive.mp4`.

## V2 — "Một muỗng là đủ" (archive)

**File:** `out/v2/ong-tho-20s-v2.mp4` — 5 nhịp, 5 dòng text, footage thật, không VO.
QC: 10/10; −14.3 LUFS; −1.2 dBTP.

## V1 — bản cũ (archive)

**File:** `out/ong-tho-20s.mp4` — có VO TTS, ly/muỗng CSS.

## Thông số kỹ thuật V4
- 1080×1920 (9:16), 30fps, 20.000s
- H.264, yuv420p, CRF 18
- Audio AAC 192kbps, 48kHz stereo
- Loudness −15.3 LUFS, true peak −1.2 dBTP

## Voice
- VieNeu-TTS v3 Turbo, local ONNX CPU; models tại `~/.cache/vieneu-local`.
- CLI: `scripts/vieneu_tts.py`; 25 preset, 10 giọng nam.
- Audition: `out/v4/voice-audition.mp3` — Hải Đăng, Thiện Minh, Quang Sơn, Minh Đức, Thái Sơn.
- Không dùng Google TTS.

## Nguồn
- Ảnh sản phẩm: người dùng cung cấp (có watermark Lotte Mart).
- Font: Be Vietnam Pro, Playfair Display (Google Fonts, OFL).
- Stock footage (Mixkit, free license):
  - [Filling a white cup of coffee](https://mixkit.co/free-stock-video/filling-a-white-cup-of-coffee-236/) — clip 236
  - [A barista preparing coffee with milk and ice](https://mixkit.co/free-stock-video/a-barista-preparing-coffee-with-milk-and-ice-796/) — clip 796
  - [Breakfast at a table with bread, coffee and fruit](https://mixkit.co/free-stock-video/breakfast-at-a-table-with-bread-coffee-and-fruit-4866/) — clip 4866
  - [Presentation of bread, wheat, eggs, flour](https://mixkit.co/free-stock-video/presentation-of-bread-wheat-eggs-flour-19165/) — clip 19165
  - [Mug with sparkling cappuccino](https://mixkit.co/free-stock-video/mug-with-sparkling-cappuccino-5072/) — clip 5072
  - [Bowl with yogurt served with chopped fruit](https://mixkit.co/free-stock-video/bowl-with-yogurt-served-with-chopped-fruit-10436/) — clip 10436
- Nhạc/SFX: tạo bằng Python/numpy trong project.
- Dựng & render: Remotion 4.0.537, system Chrome.
- Voice: VieNeu-TTS v3 Turbo (pnnbao97/VieNeu-TTS), preset voices.

## Nguồn product truth
- [Vinamilk — Sữa đặc Ông Thọ nhãn đỏ](https://www.vinamilk.com.vn/products/sua-dac-co-duong-ong-tho-do)
- [iCheck — Kem đặc Ngôi Sao Phương Nam 380g](https://icheck.vn/san-pham/kem-dac-co-duong-ngoi-sao-phuong-nam-xanh-la-hop-380g-8934673218368)
- [Mytour — So sánh Ngôi Sao và Ông Thọ](https://mytour.vn/vi/blog/bai-viet/nen-lua-chon-sua-ngoi-sao-phuong-nam-hay-sua-ong-tho.html)

## Lệnh render V4
```bash
npm install
npx remotion render src/index.ts OngTho20V4 out/v4/raw.mp4 \
  --codec=h264 --crf=18 --pixel-format=yuv420p --concurrency=4
ffmpeg -i out/v4/raw.mp4 -i public/audio/v4-mix.wav -map 0:v -map 1:a \
  -vf "scale=in_range=full:out_range=tv,format=yuv420p" \
  -c:v libx264 -crf 18 -pix_fmt yuv420p -color_range tv \
  -af "loudnorm=I=-14:TP=-1.0:LRA=9,alimiter=level_in=1:level_out=1:limit=0.75:attack=5:release=50,volume=-1.5dB" \
  -c:a aac -b:a 192k -ar 48000 -t 20 -movflags +faststart \
  out/v4/ong-tho-20s-v4.mp4
```

## Ghi chú
- Thư mục này độc lập; không sửa `../ong-tho-ad` (project của agent khác).
- Ảnh gốc có watermark Lotte Mart; nếu có packshot sạch, thay `public/images/can.png` và render lại.
- Voice có thể đổi bằng `scripts/vieneu_tts.py`; mix lại `v4-mix.wav` rồi remux, không cần render video.
