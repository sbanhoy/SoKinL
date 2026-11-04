# Tech brief demo — "Wi-Fi 7 nhanh hơn Wi-Fi 6 nhờ đâu?" (9:16, night-teal)

Video giải thích công nghệ 86 giây dựng bằng skill `agentvid-motion-tech-brief-9x16`
(AgentVid v1.0.1), pipeline HyperFrames 0.8.75 + FFmpeg.

> Đây là **video DEMO**: 10 cảnh, một ý duy nhất (Wi-Fi 7 nhanh hơn ở đâu và vì sao
> "gấp 2,4 lần" chỉ là lý thuyết). Nguồn công khai: press release Wi-Fi Alliance
> 08/01/2024 (có ảnh chụp) + Wikipedia/IEEE 802.11be-2024. Không có giá, không tài trợ.

## Thành phẩm

| File | Nội dung |
|---|---|
| [`out/master-9x16.mp4`](out/master-9x16.mp4) | Master 1080×1920, 30 fps, 86 s, H.264 High, AAC 48 kHz, −14.2 LUFS, peak −2.4 dBTP |
| [`out/master-9x16-social.mp4`](out/master-9x16-social.mp4) | Bản nhẹ để upload (17 MB, ~1.6 Mbps) |
| [`out/poster.jpg`](out/poster.jpg) | Ảnh bìa 1080×1920 (`renders/cover-square.png` là bản 1080×1350) |
| [`out/captions.srt`](out/captions.srt) | 56 cue phụ đề theo caption trong video |
| [`out/qc-report.txt`](out/qc-report.txt) | QC: probe, loudness, black frames, mix, review gates |
| [`brief.md`](brief.md) · [`shotlist.md`](shotlist.md) | Brief 1 trang + shot list 10 cảnh |
| [`data/facts.md`](data/facts.md) | Từng con số trên màn hình + nguồn + ngày truy cập |
| [`review/`](review/) | Report gate A/B/C + stamp của reviewer độc lập |
| [`renders/`](renders/) | File render gốc của pipeline (master, social, cover, contact sheet) |

## Nội dung (10 cảnh)

hook (nhanh gấp 2,4 lần?) → Wi-Fi 6 giới hạn (160 MHz, 1024-QAM, 9,6 Gbps) →
tree 3 nâng cấp (320 MHz, QAM 12 bit, MLO) → bars **9,6 vs 23 Gbps** (drop nhạc) →
compare Wi-Fi 6 vs Wi-Fi 7 → ảnh chụp Wi-Fi Alliance (08/01/2024, 2,1 tỷ thiết bị/2028) →
stat **"Không"** (chỉ nhanh hơn đoạn cục phát–máy) → flow điều kiện (cục phát, cổng ≥ 1 Gbps, thiết bị, khoảng cách) →
khi nào đáng nâng → outro (câu hỏi comment + credit + nguồn).

- Voice: VieNeu local `Hải Đăng` (nam Bắc), tempo 1.12, một take.
- Nhạc: calm lo-fi synth bed **108 BPM** (`compose-synth-music.mjs`, CC0, không cần key), drop rơi đúng cảnh số liệu; nhạc **4,9 dB** dưới giọng.
- Caption 1 dòng ở y≈1335, chừa trống 1/3 dưới; 67/67 text check WCAG AA pass.

## Dựng lại / sửa

```bash
cd tech-brief-wifi7-9x16
bash scripts-local/render.sh      # pipeline: voice → align → synth music → timeline → render → QC
```

- Sửa lời/caption: `data/script.json` (giữ `say` cho số + thuật ngữ, để aligner khớp) → `node scripts/generate-voiceover.mjs` (đọc lại toàn bộ một take) → `node scripts/align-voiceover.mjs` → `node scripts/build-timeline.mjs --stems` → render.
- Sửa hình: `data/storyboard.json` → `node scripts/build-timeline.mjs --no-audio` → snapshot → render. Drop nhạc do `data/music-plan.json` + `compose-synth-music.mjs` quyết định.
- Ảnh chụp nguồn mới: `node scripts/capture-shot.mjs <url công khai> --out assets/shots/<name>.png` rồi thêm scene `shot` + `caption` credit.

## Ghi chú kỹ thuật máy này

- Không có `SONIOX_API_KEY`/`GEMINI_API_KEY` → voice VieNeu local + aligner faster-whisper local (model `medium`, `AGENTVID_WHISPER_MODEL=medium`), thay cho Soniox mà SKILL.md khuyến nghị. Khớp từ 34–92% mỗi cảnh; đã chọn anchor vào các từ tiếng Việt recogniser nghe được nên `build-timeline` vẫn "all anchors spoken" (chi tiết: `content-kit/learnings.md`).
- Gate B: capture `npx --yes hyperframes@0.8.75 snapshot --at "…" --no-end` rồi chạy `review-ui.py` **không** `--capture` (tránh lỗi end-frame của bản HyperFrames).
- Ghi chú cosmetic (không blocking, từ reviewer B): ô vàng thứ hai ở cảnh `s06` bắt đầu ở "by 2028" và phủ hơi lấn sang dòng sau; con số 2,1 tỷ vẫn hiện rõ ngay ngoài ô.

## License

- Template/code: theo kit `agentvid-motion-tech-brief-9x16`.
- Ảnh chụp: press release công khai của Wi-Fi Alliance, dùng làm bằng chứng/credit ("Nguồn: Wi-Fi Alliance · Wi-Fi CERTIFIED 7, 08/01/2024").
- Nhạc + SFX: tự soạn bằng `compose-synth-music.mjs` — CC0.
- Font: OFL (Be Vietnam Pro, JetBrains Mono) — xem `licenses/` của skill.
