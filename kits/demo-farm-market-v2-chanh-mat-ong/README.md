# Video demo — Chanh vàng ngâm mật ong rừng & gừng (9:16, kraft)

Video bán hàng nông sản dựng bằng skill `agentvid-motion-farm-market-9x16`
(AgentVid motion kit v1.3.0), pipeline HyperFrames 0.8.75 + FFmpeg.

> ⚠️ **Đây là video DEMO/portfolio, không phải quảng cáo cho sản phẩm thật.**
> - Brand "Nhà vườn" và người bán là **hư cấu**; sản phẩm lấy từ kịch bản mẫu của kit.
> - Ảnh là **ảnh stock có license** (Wikimedia Commons CC BY/CC BY-SA/PD + Rawpixel CC0),
>   không phải ảnh của người bán — credit đầy đủ ở [`assets/raw/CREDITS.md`](assets/raw/CREDITS.md).
> - Nhạc nền + SFX **tự soạn** (CC0) bằng [`scripts-local/make-music.py`](scripts-local/make-music.py).
> - Giá 450K/hũ 1 lít là **giá mẫu**, hiển thị kèm "tham khảo 10/2026".
> - Không đăng video này như quảng cáo bán hàng thật; nếu dùng làm portfolio thì ghi rõ
>   "video mẫu — ảnh minh hoạ có license".

## Thành phẩm

| File | Nội dung |
|---|---|
| [`out/master-9x16.mp4`](out/master-9x16.mp4) | Master 1080×1920, 30 fps, 37.5 s, H.264 High, AAC 48 kHz, −14 LUFS |
| [`out/master-9x16-social.mp4`](out/master-9x16-social.mp4) | Bản nhẹ để upload (≈3.9 Mbps, 18 MB) |
| [`out/poster.jpg`](out/poster.jpg) | Poster 1080×1920 (frame nhãn sản phẩm) |
| [`out/captions.srt`](out/captions.srt) | 28 cue phụ đề theo đúng caption trong video |
| [`out/qc-report.txt`](out/qc-report.txt) | QC: probe, loudness, true peak, black frames, music balance, review gates |
| [`brief.md`](brief.md) / [`shotlist.md`](shotlist.md) | Brief 1 trang + shot list 8 cảnh |
| [`review/`](review/) | Report gate A/B/C + stamp của reviewer độc lập |
| [`renders/`](renders/) | File render gốc của pipeline |

## Cấu trúc nội dung (8 cảnh)

hook (gió về, cổ họng khô) → nhãn hũ + tem "NHÀ VƯỜN LÀM TAY" → chanh vàng (1/3) →
mật ong rừng (2/3) → gừng sẻ (3/3) → cách dùng (3 chip) → bảo quản (checklist + polaroid) →
offer: **450K / hũ 1 lít · tham khảo 10/2026** + CTA "Nhắn vườn giữ một hũ".

- Voice: VieNeu local, `Ngọc Huyền` (nữ Bắc), một take.
- Nhạc: acoustic folk **96 BPM**, intro 5 s → build → drop đúng cảnh mật ong (12.5 s) → outro dưới giá.
- Nhạc dưới giọng **5.2 dB** trong đoạn nói; mix **−14.0 LUFS**, true peak **−2.4 dBTP**.

## Dựng lại / sửa

```bash
cd demo-nha-vuon-chanh-mat-ong
bash scripts-local/render.sh        # toàn bộ pipeline: voice → align → nhạc → timeline → render → QC
```

Sửa nội dung: `data/script.json` (lời đọc/caption) → `node scripts/generate-voiceover.mjs` (đọc lại
toàn bộ một take) → `bash scripts-local/render.sh`. Sửa tiêu đề/note/giá: `data/storyboard.json` →
`node scripts/build-timeline.mjs --no-audio` → render. Đổi brand: `brand.json` (xem `content-kit/brand.md`).

## Review (không tự duyệt bài mình)

- Gate A (nội dung) + gate B (UI frames): reviewer độc lập `reviewer-ab-subagent`, pass 0 lỗi.
- Gate C (MP4 sau render): reviewer độc lập khác (`reviewer-c-codex`), xem `review/gates.json`.
- `node scripts/render-and-verify.mjs --require-review` chỉ render khi A+B đã pass trên đúng file hiện tại.

## Ghi chú kỹ thuật trên máy này

- `PATH="$HOME/.agentvid/py/bin:$PATH"` cho các script Python của pipeline (numpy/scipy/pillow).
- Voice env: `~/.agentvid/vieneu-env` (`python <skill>/scripts/setup-vieneu.py --align`); PyAV đã pin
  `av==15.1.0` để aligner chạy.
- Gate B: capture `npx --yes hyperframes@0.8.75 snapshot --at "…" --no-end` rồi chạy
  `python scripts/review-ui.py --project .` (không `--capture`) — xem `content-kit/learnings.md` mục 4.

## License

- Code/template: theo kit `agentvid-motion-farm-market-9x16` (xem `licenses/` của skill).
- Ảnh: CC BY / CC BY-SA / PD / CC0 — credit từng ảnh ở `assets/raw/CREDITS.md`.
- Nhạc + SFX: CC0, tự soạn (`scripts-local/MUSIC-LICENSE.md`).
- Font: OFL (Mali, Be Vietnam Pro, Playfair Display, Baloo 2).
