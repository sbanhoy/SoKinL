# Video tự quay dài: dựng bằng đoạn rồi concat, không render một mạch

Ngày 2026-11-03 · đã thử concat thật, không phải đề xuất suông

## 1. Vì sao concat là câu trả lời

Đo trên máy: pipeline chụp từng frame tốn 649ms/frame, suy ra 30 phút = 9,7 giờ.
Nhưng video dài không phải một khối. Nó là **các đoạn nối lại**. Nếu chỉ đoạn có hiệu ứng
mới đi qua pipeline nặng, thời gian render tỉ lệ với số giây hiệu ứng, không phải độ dài video.

Ví dụ 30 phút, 8 cửa sổ hiệu ứng 5 giây:
- 40 giây hiệu ứng × 649ms = **7 phút**
- phần còn lại: ffmpeg cắt, phụ đề, LUT, loudnorm, encode = **3-5 phút**
- tổng khoảng **12 phút máy**, thay vì 9,7 giờ.

## 2. Đã thử

Ghép 6 clip 5 giây bằng concat demuxer, stream copy:

```bash
for e in 1 2 3 4 5 6; do echo "file '$PWD/out/vfx-anim/e$e.mp4'"; done > list.txt
ffmpeg -f concat -safe 0 -i list.txt -c copy out/concat.mp4
```
Kết quả `ffprobe`: **30.000 giây**, 1080×1920, 30fps, h264, 25,8 MB. Ghép gần như tức thì vì không giải mã lại.

## 3. Điều kiện để `-c copy` chạy được

Sai một điều kiện là phải re-encode lại toàn bộ:

| Điều kiện | Giá trị phải khớp |
|---|---|
| Codec | h264, cùng profile/level |
| Kích thước | 1080×1920, cùng SAR |
| Frame rate | 30 CFR, không VFR |
| Pixel format | yuv420p |
| Âm thanh | AAC 48kHz stereo, cùng sample rate |
| Điểm cắt | mỗi đoạn bắt đầu bằng keyframe (`-force_key_frames 0`) |

Không khớp thì dùng concat filter, chậm hơn nhưng luôn đúng:
```bash
ffmpeg -i a.mp4 -i b.mp4 -filter_complex "[0:v][0:a][1:v][1:a]concat=n=2:v=1:a=1[v][a]" -map "[v]" -map "[a]" out.mp4
```

## 4. Mô hình dựng

```
[đoạn nói 1] [hiệu ứng A 5s] [đoạn nói 2] [hiệu ứng B 5s] ... [đoạn kết]
```
- Đoạn nói: footage gốc, cắt theo mốc câu trong `words.json`, đã có phụ đề và loudnorm.
- Đoạn hiệu ứng: cùng footage nhưng có lớp graphic, render riêng bằng pipeline 4 tầng.
- Mối nối đặt ở **ranh giới câu**, không cắt giữa từ. Lấy mốc từ `words.json`, không canh tay.

Giới hạn thực tế: 6-10 cửa sổ cho 30 phút. Nhiều hơn thì người xem mệt và thời gian render tăng tuyến tính.

## 5. Skill nào làm việc gì

| Việc | Skill / kit | Ghi chú |
|---|---|---|
| Brief, shot list, QC cuối | `ds-tao-video` | `scripts/qc-video.sh` kiểm loudness, black frame, contact sheet |
| Bóc băng, phụ đề, bump, loudnorm | kit `footage-bum` (`sokinl-video`) | engine `video-kit-vn/studio` |
| Cắt đoạn, EDL, concat | `video-editing` | phần nối đoạn và xử lý mối nối |
| Nhịp, easing của 6 hiệu ứng | `motion-design` | bảng timing/easing, không tự đoán |
| Hiệu ứng phức tạp hơn về sau | `remotion-video-creation` | khi graphic cần nhiều lớp hơn HTML/CSS |
| Lời hook, caption tiếng Việt | `quy-luat-content-viet` | nhịp đọc, độ dài cụm |

## 6. Việc còn thiếu để chạy được thật

1. `tools/vfx/segments.py`: chia timeline theo `words.json`, xuất danh sách đoạn + loại (nói / hiệu ứng).
2. Chuẩn hoá mọi đoạn về cùng thông số trước khi concat (một hàm `normalize()`).
3. `concat.py`: thử `-c copy`, nếu `ffprobe` lệch thông số thì tự chuyển sang concat filter.
4. QC mối nối: kiểm 3 frame quanh mỗi điểm nối, không có frame đen, không lệch tiếng.

## 7. Rủi ro

- Lệch tiếng ở mối nối nếu mỗi đoạn xử lý audio riêng. Phải loudnorm một lần trên toàn bộ sau khi concat.
- Cắt đúng keyframe nhưng sai nhịp nói thì nghe hụt hơi. Luôn cắt ở khoảng lặng ≥120ms.
- `-c copy` im lặng bỏ qua sai lệch nhỏ, phải luôn `ffprobe` lại file sau khi ghép.

## 8. Đã dựng và chạy thật (2026-11-03)

Bốn mảnh đã có code, không còn là đề xuất:

| File | Việc | Trạng thái |
|---|---|---|
| `tools/vfx/segments.py` | words.json + danh sách hiệu ứng → segments.json, cắt ở khoảng lặng ≥120ms | chạy được |
| `tools/vfx/pipeline.py` | `normalize()` chuẩn hoá từng đoạn, `concat()` tự thử copy rồi fallback filter, `loudnorm()` 2 bước | chạy được |
| `tools/vfx/qc_join.py` | kiểm thời lượng, frame đen, lệch frame ở từng mối nối | chạy được |
| `out/vfx-anim/concat-test.mp4` | bằng chứng concat 6 clip | 30.000s |

Kết quả thử trên footage thật (90 giây, 5 đoạn, 2 cửa sổ hiệu ứng):

```
5 đoạn · nói 80.0s · hiệu ứng 10.0s
concat copy 90.02s   (stream copy, không giải mã lại)
final 1080x1920 · 30fps · yuv420p · 2701 frame · 90.04s
loudnorm -14 LUFS: xong
QC mối nối: pass, 4 mối, không frame đen, lệch thời lượng 0.04s
```

Thời gian máy đo được: **67 giây** cho 90 giây video, gồm cắt, chuẩn hoá 5 đoạn, ghép, loudnorm.
Suy ra video 30 phút mất khoảng **22 phút** cho phần ghép, cộng khoảng 13 phút render hiệu ứng
(40 giây hiệu ứng), tổng **~35 phút máy**. Vẫn nhanh hơn 9,7 giờ gần 17 lần, nhưng không phải 12 phút
như ước tính ban đầu. Con số 12 phút là em ước, con số 35 phút là đo.

Đường nhanh hơn nữa: nếu footage gốc đã đúng 1080×1920 30fps yuv420p thì cắt bằng `-c copy`
ở mốc keyframe, bỏ hẳn bước chuẩn hoá từng đoạn.
