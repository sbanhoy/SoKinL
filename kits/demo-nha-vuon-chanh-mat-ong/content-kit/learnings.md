# Learnings — demo "Chanh vàng ngâm mật ong rừng & gừng"

Ghi sau khi render + QC lần đầu. Dùng lại cho các video nông sản tiếp theo.

1. **Không có API key vẫn ra video đủ chuẩn.** VieNeu local (`setup-vieneu.py --align`) lo giọng
   tiếng Việt một take; nhạc + SFX tự soạn bằng numpy/ffmpeg đúng 96 BPM nên `fit-beat-grid` /
   `arrange-music` / `verify-arrangement` ăn khớp ngay (lag +0.0 ms). Từ giờ mặc định: máy không có
   ElevenLabs/Gemini thì soạn nhạc CC0 theo đúng BPM của `music-plan.json`, đừng chờ key.
2. **Faster-whisper 1.2 + PyAV mới là combo hỏng trên macOS.** `av 19` bỏ `metadata_errors` làm
   aligner chết; pin `av==15.1.0` trong `~/.agentvid/vieneu-env` là chạy lại. FFmpeg Homebrew cũng
   có thể gãy ABI `libx265` sau khi cài ImageMagick → `brew upgrade ffmpeg` là xong.
3. **Giá dài làm vỡ tag của style kraft.** `pt-num` cỡ 180px chỉ chịu ~4 ký tự; 450.000đ tràn khỏi
   khung 1080. Dùng `price: 450, unit: "K"` (vẫn khớp lời đọc "bốn trăm năm mươi nghìn"), đừng thêm
   chữ vào CSS của kit.
4. **Gate B (review-ui.py) lệch version HyperFrames:** frame end-of-timeline của 0.8.75 rơi ở 99%
   duration còn gate chờ 97% ⇒ luôn capture bằng `hyperframes@0.8.75 snapshot --no-end` rồi chạy
   `review-ui.py` **không** `--capture`. Đừng sửa script gate.
5. **Ảnh stock miễn phí: Wikimedia Commons API + rawpixel CC0 là nguồn tải được** (Pexels/Unsplash/
   Flickr hotlink bị chặn 403 với curl). Tải `thumburl` của Commons, bỏ query `?utm_...`; ảnh nên
   ≥1200px cạnh ngắn và kiểm tra bằng contact sheet trước khi ingest.
