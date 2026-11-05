# Nhạc và SFX trong kit app-teardown

- `assets/audio/music/bgm-raw.mp3` (15,00s, 96 BPM, key Dm): sinh bằng
  `scripts/lib/shared-audio/synth-bed.mjs` từ `data/synth-score.json` ngay trong repo. Không lấy mẫu từ bản thu
  nào, **CC0 / public domain**, dùng thương mại không cần ghi công.
- `assets/audio/sfx/*.mp3`: bộ SFX synth CC0 chép từ kit beat-motion (cùng nguồn shared-audio).
- Muốn đổi nhạc: sửa `data/synth-score.json` rồi chạy lại
  `node scripts/lib/shared-audio/synth-bed.mjs data/synth-score.json --out assets/audio/music --format mp3`,
  sau đó đổi tên `bgm.mp3` thành `bgm-raw.mp3`, chạy `node scripts/arrange-music.mjs`, và cập nhật `bpm`
  trong `data/music-arrangement.json` nếu đổi tempo.

## Ảnh packshot

`assets/packshot/device-core.png` là packshot demo của template gốc
`agentvid-motion-app-teardown-9x16` (SoKinL AI tự dựng, không phải ảnh thương mại của hãng nào).
Dùng để render mẫu; thay bằng packshot thật của khách trước khi giao. Packshot thay vào phải là PNG alpha,
cạnh ≥1200px (luật Q2).

## Font

Be Vietnam Pro (OFL), JetBrains Mono (OFL) — bản subset nằm trong `assets/fonts/`, xem `licenses/fonts/` của
template gốc nếu cần văn bản giấy phép.
