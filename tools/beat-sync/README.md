# beat-sync — cắt video theo nhịp nhạc (0đ, 0 model)

Port ý tưởng **RhythmDetector** của [HKUDS/VideoAgent](https://github.com/HKUDS/VideoAgent)
(`environment/roles/vid_rhythm/rhythm_detector.py`, dùng librosa) sang numpy + scipy,
để chạy được trên Mac arm64 mà không cần cài torch/CUDA/librosa.

## Có gì

| file | việc |
|---|---|
| `beatcut.py` | ffmpeg decode → spectral-flux onset → autocorrelation + comb filter ra BPM → lưới beat → tinh chỉnh sample-level → điểm cắt |
| `test_beatcut.py` | test tổng hợp: click 88/120/128/140 BPM, assert BPM ±1.5% và lệch nhịp < 45 ms |
| `test_real.py` | test nhạc thật trong `music-lib/moods/`: mốc cắt phải nằm trên lưới phách |
| `beat-montage.sh` | dựng montage 9:16 từ footage + nhạc, cắt đúng beat, chuẩn -14 LUFS |

## Dùng nhanh

```bash
python3 tools/beat-sync/beatcut.py music.mp3 --min-cut 1.2
python3 tools/beat-sync/beatcut.py video.mp4 --emit-ffmpeg cut.sh   # script cắt clip
python3 tools/beat-sync/beat-montage.sh --music music-lib/moods/comic-hype.mp3 \
  --footage video-lib/broll/motion --out out/beat-montage-15s.mp4 --duration 15
```

JSON ra gồm: `bpm`, `bpm_candidates` (top 3 + điểm), `beats`, `cuts`, `cuts_count`.

## Đã đo (2026-10-31, M4)

- Tổng hợp 4/4 pass: lệch nhịp med 6–17 ms (p90 ≤ 17 ms), tốc độ ~0.15 s cho 12 s audio.
- Nhạc thật 4/4 pass: lệch lưới med 3–16 ms; tech-hype có 3/23 gap lệch 136 ms
  (chỗ nhạc đổi tiết tấu) — chấp nhận được cho B-roll.
- Montage demo `out/beat-montage-15s.mp4`: 1080×1920, 30 fps, 450 frame,
  0 frame đen, −14.2 LUFS, 8 đoạn cắt đúng beat.

## Giới hạn (biết trước để không tin mù)

- **Half-time**: nhạc 140 BPM dễ bị đọc thành 70. Xem `bpm_candidates`; nếu cần cắt dày,
  ép `--bpm 140`.
- Nhạc **pad/ambient** không có transient rõ: sai số lưới tới ~90 ms (đã thấy 68 ms).
- Tempo đổi giữa bài (drop, ritardando): `--limit` từng đoạn rồi cắt riêng.
- Chưa xử lý video có nhịp hình ảnh riêng (chỉ nghe audio).

## Liên quan

`tools/tool-registry/` — registry tool + intent tiếng Việt, gọi beatcut như 1 tool
(`node registry.mjs run beatcut audio=... min_cut=1.0`).
