# Nhạc và SFX trong kit kinetic-type

- `assets/audio/music/bgm-raw.mp3` (15,00s, 96 BPM): sinh bằng `scripts/lib/shared-audio/synth-bed.mjs` từ
  `data/synth-score.json` ngay trong repo. Không lấy mẫu từ bản thu nào, **CC0 / public domain**, dùng thương mại
  không cần ghi công.
- `assets/audio/sfx/*.mp3`: bộ SFX synth CC0 chép từ kit beat-motion (cùng nguồn shared-audio).
- Muốn đổi nhạc: sửa `data/synth-score.json` rồi chạy lại
  `node scripts/lib/shared-audio/synth-bed.mjs data/synth-score.json --out assets/audio/music --format mp3`,
  sau đó đổi tên `bgm.mp3` thành `bgm-raw.mp3` và cập nhật `bpm` trong `data/music-arrangement.json`.
