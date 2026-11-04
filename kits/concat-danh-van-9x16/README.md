# danh-van-concat — dựng 100% bằng Concat 0.2.8 (MCP)

Không dùng lại EDL/plan/overlay/grade của bản cũ. Nguồn duy nhất: `footage-in/source.mp4`.

## Bản dựng này có gì

| Thành phần | Cách làm trong Concat |
|---|---|
| 5 cụm cắt | `clip_add` → `clips_split` tại 9 biên → `clips_remove` phần thừa → `clip_trim` đúng biên → `clips_move` xếp lại |
| Thứ tự | BÉ (50,0–56,1) · BỐ (44,08–50,0) · ĐÁ (25,8–29,7) · CÁ (73,62–79,0) · GIỎI "bé có cá" (85,2–87,2) = 23,3 s |
| Chuyển động | `keyframe_set` scale 1,00↔1,05 + offsetX ±0,012, ease `cubic-bezier(.33,0,.2,1)` |
| Grade | effect theo từng clip: white-balance 7200K/tint −2, exposure, contrast +6, saturation +8, sharpen 1.2, vignette 16 |
| Khớp phơi sáng | đo `preview_frame` từng đoạn → chỉnh exposure tới khi Y ≈ 133 (spread 136/139,6/144,2/132,8/134 → 132,2–134) |
| Tiếng | filter theo clip: denoise 40 · enhance-voice 50 · loudness −14,6 |
| Chữ | `title_add` (bảng đánh vần 2 dòng, nền #0E1116B3, offsetY −0,30) + `captions_add` (phụ đề, offsetY 0,33) |
| Nhạc | track T4, `concat.loudness` + volume keyframe 0→0,26→0 (fade vào/ra) |
| Xuất | `export_start` H.264 1080×1920@30, crf 20 → 699 khung |

Kết quả đo: 23,30 s · 1080×1920 · **−14,29 LUFS** · TP −0,89 dBTP · 10 MB.

## Chạy lại

```bash
HOME="$PWD/tmp/home" CONCAT_MCP_ROOTS="$PWD" python3 concat-danh-van-9x16/build.py
```
(`HOME` trỏ vào workspace để Concat ghi được config trong sandbox — xem `tools/concat/README.md`.)

## Trần năng lực của Concat 0.2.8 (đo trong lúc làm)

**Làm được, tốt:**
- Semantics NLE thật: split/trim/move/ripple giữ đúng `sourceStart`, không drift.
- Keyframe có easing bezier 4 điểm — đúng thứ ffmpeg `zoompan` không có.
- Typography đầy đủ: font, size (fraction khung), color, background + radius, stroke, tracking, lineHeight, maxWidth.
- Effect màu/âm thanh theo clip: white-balance, exposure, contrast, saturation, curves, sharpen, vignette; denoise, enhance-voice, loudness.
- MCP headless chạy được không cần mở app; export 699 khung ≈ 45 s trên M4.

**Chưa có / phải lách:**
- **Không có sidechain ducking**: nhạc không tự hạ theo giọng, phải keyframe volume tay.
- **Export không có loudness/true-peak**: chỉ filter `concat.loudness` theo clip (target −14,6 ra −14,29 LUFS, TP −0,89 — không xuống −1,5 được).
- Không có primitive "bảng đánh vần" — phải ghép từ title; muốn chữ chạy theo từng chữ cái phải nhiều title + keyframe.
- `captions_add` tạo track riêng mỗi lần gọi; 1 phụ đề rơi sang track của bảng (không ảnh hưởng hình vì vị trí do style quyết).
- `preview_frame` trả 720×1280 dù project 1080×1920 → đo màu chỉ để so sánh tương đối.
- Auto-caption cần tải model Whisper trong app (thư mục `whisper-models` rỗng) — lượt này em tự chép lời bằng whisper ngoài.

---

## v2 "style" (2026-11-02) — thêm gu từ research clip review viral

Gu lấy từ 10 nguồn thực hành ([playbook](../content-kit/playbooks/review-style-9x16.md)), không mượn footage-bum.
Bản giao: `out/danh-van-concat.v2-style.mp4` (v1 giữ làm mốc so sánh: `out/danh-van-concat.mp4`).

| Lớp | v2 làm gì | Số đo / lý do |
|---|---|---|
| Hook | punch-in 1,12 → 1,00 trong ~6 khung rồi đứng yên | punch chỉ ở 2 chỗ nhấn, không zoom mỗi cảnh |
| Cắt | 2 transition thật (`whip-pan` 0,18 s, `light-leak-flash` 0,25 s) | 22 transition có sẵn trong Concat |
| Chuyển động | đoạn giữa drift 2% (không nhìn thấy), câu chốt punch 1,06 | tránh "zoom spam" |
| Chữ | 1 khối bảng đánh vần ở 47–52% chiều cao + thẻ GIỎI nền accent | ảnh gốc: đỉnh đầu 13%, cằm 45% → chữ dưới cằm |
| Phụ đề | 17 cụm, ≤2 chữ, TB 1,30 s, max 1,96 s, cụm đầu ở 0,00 s, cỡ 0,050 khung (~96 px) | research: 88–110 px, ≤2 s/cụm, đầu ≤0,3 s |
| Progress dots | 5 chấm ở 8% chiều cao, chấm hiện tại sáng accent | mẫu #5 của review viral |
| SFX | 6 cái: whoosh ×2 ở mối cắt, pop ×3 khi chữ hiện, ting ở câu chốt | mức 0,12–0,18 (≈ −20…−25 dB so giọng) |
| Nhạc | track riêng, volume 0,18 (≈ −16 dB dưới giọng), fade in/out keyframe | research: nhạc thấp hơn giọng 15–20 dB |
| Grade | contrast +8, sat +10, vignette 8, sharpen 1,15, WB 7000K, khớp phơi sáng từng đoạn | premium: highlight <100 IRE, vignette ≤10% |

Kết quả: 23,37 s · 1080×1920 · **−14,36 LUFS** · TP **−1,15 dBTP** · 12,8 MB.

### Lỗi đã gặp khi thêm gu (ghi lại để không lặp)
1. `track_add` trả `createdId` (vd `t1`) — dùng thẳng id đó; `clip_add` vào `T5` báo "track no longer exists" vì track bị đánh số lại.
2. Nhạc/SFX đặt vào track đã có caption → Concat đẩy clip sang chỗ trống kế tiếp, timeline dài thêm. Phải tạo track audio riêng cho nhạc, whoosh, pop, ting.
3. `preview_frame` chụp cả overlay → đo phơi sáng để khớp cảnh phải làm **trước** khi đặt chữ, nếu không bị plate tối làm lệch.
4. Caption chia theo từ có thể ra 1 cụm 3,4 s (người lớn kéo dài "bờ…") → phải chặn trần 2 s/cụm.
