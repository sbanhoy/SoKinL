# Kỹ thuật camera cho đoạn quay màn hình (screen-recording camera move)

> Anh Long chốt 2026-11-01. Áp dụng cho MỌI video có cảnh quay màn hình sản phẩm/web app.
> Script: `du-an-04/screen_camera.py` (chạy độc lập, 0đ, không qua LLM).

## Luật

1. **KHÔNG punch-in / zoom giật theo nhịp nhạc.** Kiểu "rung lắc" của pipeline footage
   (`cut_segments(zoom=True)`) chỉ hợp với cảnh người nói, không hợp với màn hình.
2. **Camera đi chậm, có chủ đích, theo trình tự người xem cần hiểu** — người xem phải kịp đọc:
   - mở bằng **toàn khung** (establish ~0,3s)
   - **zoom sát thanh địa chỉ** → giữ ~0,4s → **zoom out** về toàn khung  ← chứng minh "đây là trang thật"
   - **zoom vào hàng thẻ trên**, lia máy **trái → phải**, vẫn thấy trọn từng thẻ
   - **zoom out** → **zoom vào hàng thẻ dưới**, lia trái → phải
   - **zoom out về gốc**
   - khi con trỏ chuột vào **thẻ cần bấm**: **zoom sát vào đúng thẻ đó**
   - trang mới **load xong** → **zoom out** ra, giữ toàn khung tới hết
3. **Mọi chuyển động dùng easeInOutCubic (smoothstep)** — không tuyến tính, không bao giờ giật ở điểm nối.
4. **Độ phóng bị giới hạn bởi độ nét nguồn.** Nguồn rộng 1352px → zoom quá ~2,6x là chữ nhoè;
   thà zoom ít mà đọc được còn hơn zoom sát mà vỡ.
5. **Giữ đúng 9:16 mà không cắt mất UI**: dựng canvas 2x (2160×3840), đặt khung quay vào giữa,
   hai bên là nền mờ (blur 42 + tối 55%) của chính khung đó. Khi phóng đủ lớn thì **khoá khung
   vào đúng vùng ảnh quay** (`y0` kẹp trong `[fy, fy+fh-ch]`) để không lộ nền mờ trên/dầu.
6. **Không tăng tốc clip quay màn hình.** Tăng tốc (1.6x) làm chữ nhảy từng nấc; muốn nhanh thì
   cắt bớt đoạn, không tua nhanh.

## Timeline chuẩn (giây, cho clip 11,93s)

| t | việc |
|---|---|
| 0,00–0,30 | toàn khung (establish) |
| 0,30–1,50 | zoom 1,0 → 2,2 vào thanh địa chỉ |
| 1,50–1,95 | giữ |
| 1,95–2,95 | out về 1,0 |
| 2,95–3,55 | zoom vào hàng thẻ trên (2,0) |
| 3,55–5,60 | lia u 0,50 → 0,70 |
| 5,60–6,15 | out |
| 6,15–6,60 | zoom hàng thẻ dưới (2,0), u 0,35 |
| 6,60–7,70 | lia u 0,35 → 0,70 |
| 7,70–8,15 | out về gốc |
| 8,15–8,55 | zoom vào thẻ cần bấm (2,6) |
| 8,55–9,10 | giữ (lúc trang chuyển) |
| 9,10–10,15 | out ra (trang đã load) |
| 10,15–hết | giữ toàn khung |

## Kỹ thuật đọc toạ độ từ footage

Chia frame thành lưới 4×4 có kẻ chỉ (`drawgrid`), hỏi model vision "thẻ X ở ô nào" →
đổi ra `u,v ∈ [0,1]`. Đừng đoán toạ độ bằng mắt.

## Bẫy đã gặp

- `PIL.Image.resize(box=...)` ném "box offset can't be negative" khi zoom < 1 → kẹp `z ≥ 1`.
- Đọc rawvideo qua pipe phải `read_exact()` (read() có thể trả thiếu byte → mất khung cuối).
- Clip quay màn hình thường **im lặng** (−91 dB) → whisper bịa chữ; luôn `volumedetect` trước khi tin transcript.
