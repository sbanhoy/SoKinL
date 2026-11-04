# Báo Cáo Kỹ Thuật: Video Wi-Fi 7 (86s) Dựng Bằng Hypit Lab

## 1. Bảng số đo thực tế
| Chỉ số | Kết quả | Tiêu chuẩn | Đánh giá |
| :--- | :--- | :--- | :--- |
| Thời gian rasterize | 91.88s (28.1 fps) | 2580 frames @ 30fps | Nhanh gấp 3x so với Remotion |
| Re-encode & Tổng MP4 | 8.68s / 101.1s | Pipeline hoàn chỉnh < 120s | Đạt chuẩn production |
| faster-whisper ASR | 16.85s (290 words) | model small, CPU int8 | Word-level timing chuẩn |
| Độ phân giải & FPS | 1080×1920 · 30 fps | Chuẩn dọc 9:16 TikTok/Reels | PASS 100% |
| Thời lượng & Bitrate | 86.00s · 6.70 Mbps | 85.5–86.5s · đích ≥6 Mbps | Đạt 69 MB (gấp 9x raw) |
| Âm thanh (LUFS & TP) | -14.2 LUFS · -1.7 dBFS | -14 ± 1 LUFS · TP ≤ -1.5 | PASS ebur128 |
| Caption Ink & Brand | 56/56 cue (100%) · 87.5% | Ink ≥85% · Brand primary ≥80% | PASS tự động qua qc.mjs |

## 2. Nguồn Word Timing & Xử lý
- **Nguồn word timing:** Trích xuất tự động qua `faster-whisper` (model `small`, `word_timestamps=True`, ngôn ngữ `vi`, runtime 16.85s) từ file audio `assets/mix.wav`, sau đó map chính xác vào 56 cue SRT bằng `build_words.py`.

## 3. Tự chấm 5 tiêu chí (Thang 1–10)
- **Bố cục (8/10):** Safe zone dọc 9:16 chuẩn, tách 2 tầng visual, chừa trống 380px đáy cho karaoke.
- **Chữ & Đồng bộ (8.5/10):** Font Be Vietnam Pro nét, karaoke word-level highlight vàng glow mượt.
- **Animation (7/10):** CSS keyframes mượt mà, nhưng thiếu spring physics tự nhiên như Remotion.
- **Độ dày hình ảnh & Brand (8/10):** Thẻ bo góc backdrop-blur, bảng QAM/so sánh rõ, màu SoKinL mint đạt 87.5%.
- **Âm thanh (9/10):** Audio mix sạch, âm lượng chuẩn -14.2 LUFS, không rè vỡ, đồng bộ chuẩn từng frame.

## 4. Đối chiếu Master (Remotion) & Phần xấp xỉ
- **So sánh Master:** s01 (mean 37.8 vs 25.1), s04 (39.9 vs 24.3), s06 (71.3 vs 73.5), s08 (37.3 vs 24.8). Hypit cho độ tương phản chữ và card sáng rõ hơn bản Remotion.
- **Phần xấp xỉ:** Cắt cảnh giữa các scene hiện là cut trực tiếp, chưa có morph/cross-fade.

## 5. Kết luận
- **Ưu thế:** Tốc độ render cực nhanh (~28 fps gần real-time), độc lập, tốn ít RAM.
- **Hạn chế:** Cần bổ sung dynamic track ID và transition để thay thế Remotion hoàn toàn.
