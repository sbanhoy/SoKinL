# RESULT — F7-B2b: Video mẫu kit `comic` (G3)

- **File giao chính:** `out/comic/comic.v1-sample.mp4` (122.1 MB)
- **File phụ:** `out/comic/comic.mp4`
- **Poster:** `out/comic/poster.jpg`
- **QC JSON:** `out/comic/qc.json`
- **ffprobe:** `1080x1920 @ 30fps, 19.76s, video: h264 yuv420p, audio: aac 48kHz stereo, bitrate: ~51.8 Mbps`
- **qc-kit:** `PASS` (9/9 checks: duration 19.76s [chuẩn 15–25s], aspect 9:16 [1080x1920], fps 30/1, sar 1:1, audio aac stereo, loudness -14.1 LUFS [chuẩn -14 ± 2], truePeak -1.3 dBTP [chuẩn ≤ -1.0], blackEvents 0, freezeEvents 0)
- **Theme Gate (`tools/kit-gate/theme-gate.mjs`):** Kit `comic` đạt đủ 4 cổng G0, G1, G2, G3 (`G3 ready`).
- **Review Gates:** Gate A (Content), Gate B (UI), Gate C (Artifact) đều `PASS`.

## Nội dung 3 Panel & Nguồn Asset (từ `facts.md`)

Chủ đề: **"Ra mắt tính năng Auto-edit"** của studio (kể đúng sự thật theo `docs/superpowers/specs/2026-11-02-auto-edit-long-cut-design.md` và `tools/auto-edit.sh`, không bịa số liệu):

1. **Panel 01 — Dựng tay mệt (0.00s – 6.55s):**
   - Thoại: *"Dựng video thủ công quá mệt mỏi!"* (7 từ ≤ 8 từ).
   - Look: Comic panel card phong cách mực dày Ben-Day dots, stamp cao su *"QUÁ MỆT!"* đỏ rực kèm SFX scratch và punch. Chữ hiển thị an toàn cách mép trên >318px.
   - Nguồn: Quy trình cắt ghép thủ công thực tế trước khi có công cụ auto-edit.

2. **Panel 02 — Bấm Auto-edit (6.55s – 13.09s):**
   - Thoại: *"Chỉ một bấm, chạy Auto-edit ngay!"* (7 từ ≤ 8 từ).
   - Look: Thẻ terminal comic với lệnh `$ studio auto-edit footage.mp4`, log nhận diện câu lặp và gọt khoảng lặng kèm SFX glitch và pop.
   - Nguồn: Đặc tả tính năng tự động phát hiện khoảng lặng/câu nói lặp trong `auto-edit-long-cut-design.md`.

3. **Panel 03 — Bản cắt gọn (13.09s – 19.64s):**
   - Thoại: *"Bản dựng cắt gọn, liền mạch ngay!"* (7 từ ≤ 8 từ).
   - Look: Thẻ stamp hoàn tất *"HOÀN TẤT!"* màu xanh comic, beat drop nổ starburst kèm SFX boom và stamp, xác nhận giữ nguyên 60 FPS.
   - Nguồn: Đầu ra EDL sạch và video 60 FPS theo chuẩn xuất của studio.

## Âm thanh & Bản quyền
- **Nhạc nền:** `assets/audio/music/bgm.flac` biên tập từ nhạc CC0 110 BPM (`bgm-raw.mp3`) tự sinh bằng thuật toán toán học trong `make-music.py`, bản quyền Creative Commons CC0 1.0 Universal (`MUSIC-LICENSE.md`).
- **Hiệu ứng âm thanh (SFX):** 9 file SFX gốc CC0 (`scratch.mp3`, `punch.mp3`, `glitch.mp3`, `pop.mp3`, `boom.mp3`, `stamp.mp3`), âm lượng chuẩn hóa −14 LUFS, true peak ≤ −1.
- **Giọng đọc:** VieNeu TTS (Thanh Bình, phong cách hào sảng dứt khoát chuẩn comic-hype).
