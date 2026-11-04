# Learnings — Shinhan MyLife 9:16 Video

1. **Loudnorm FFmpeg:** Cần chỉ định tường minh `-ar 48000` khi chạy loudnorm để tránh FFmpeg tự động upsample âm thanh lên 96kHz, đảm bảo đạt chuẩn AAC 48kHz stereo.
2. **Kiểm tra độ chói Still:** Sử dụng ImageMagick `%[fx:mean]` kiểm tra độ sáng trung bình của 8 still đạt 0.19–0.25, đảm bảo không có khung hình rỗng hoặc lỗi phông chữ.
3. **Trộn âm thanh SFX:** Đặt âm lượng SFX ở mức −12dB so với nhạc nền (bed) giúp nhịp cắt cảnh nổi bật theo beat 110 BPM mà không gây chói tai hay lấn át âm nền.
