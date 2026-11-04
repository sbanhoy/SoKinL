# Bàn Giao: Video Kit VN v2.1 — Ghép Footage Thật Vào Timeline (Talking Head + Overlay)

## 1. Cấu Trúc Cây Thư Mục `studio/` và Số Dòng Mã Nguồn

```
video-kit-vn/studio/
├── run.py                 # Orchestrator 1 lệnh điều phối toàn bộ pipeline (360 dòng)
├── compose.py             # Cắt footage theo EDL, render overlay trong suốt, mux master (677 dòng)
├── transcribe.py          # Ghép footage folder và nhận diện Whisper local sang SRT (165 dòng)
├── edl.py                 # Sinh và tối ưu EDL, lưu mốc timeline & source (413 dòng)
├── render_scene.py        # Render đồ họa thuần Playwright + FFmpeg muxing (696 dòng)
├── capcut.py              # Bộ xuất CapCut Desktop draft chuẩn đa tầng (612 dòng)
├── selftest-src.sh        # Kiểm chứng tự động luồng footage + overlay v2.1 (110 dòng)
├── selftest.sh            # Tự kiểm chứng offline luồng kịch bản đồ hoạ cũ (103 dòng)
├── README.md              # Tài liệu hướng dẫn sử dụng tiếng Việt (134 dòng)
├── out/selftest-src/      # Kết quả kiểm thử footage v2.1
│   ├── master.mp4         # Video 9:16 (1080x1920 @ 30fps, 14.0s, H.264/AAC)
│   ├── overlay-check.jpg  # Ảnh chụp chứng minh lớp phủ overlay ở giây thứ 5
│   ├── captions.srt       # Phụ đề chuẩn SRT khớp nhịp
│   ├── src.srt            # Phụ đề gốc từ Whisper local
│   ├── edl.json           # Danh sách segments cắt dựng
│   ├── vo.wav             # Audio trích xuất từ footage
│   └── capcut/            # Dự án CapCut Desktop đa tầng
└── out/selftest/          # Kết quả kiểm thử tương thích ngược
    ├── master.mp4
    ├── captions.srt
    ├── edl.json
    └── capcut/
```

### Thống kê dòng mã (LOC):
| File | Số dòng | Vai trò |
|---|---|---|
| `compose.py` | 677 | Cắt footage theo EDL, chụp PNG overlay trong suốt, ghép FFmpeg |
| `transcribe.py` | 165 | Ghép footage từ folder bằng concat demuxer, Whisper local ra SRT |
| `run.py` | 360 | Điều phối chính 6 bước, hỗ trợ cả kịch bản text và footage thật |
| `render_scene.py` | 696 | Render Playwright 1080x1920 đồ hoạ + FFmpeg mux |
| `capcut.py` | 612 | Xuất bản nháp CapCut Desktop draft đa tầng |
| `edl.py` | 413 | Sinh EDL, lưu mốc timeline & source start/end |
| `selftest-src.sh` | 110 | Tự kiểm chứng offline luồng footage + overlay v2.1 |
| `selftest.sh` | 103 | Tự kiểm chứng offline tương thích ngược |
| **Tổng cộng** | **3,136** | Dung lượng thư mục `studio/`: **19 MB** (<= 150 MB) |

---

## 2. Kết Quả Kiểm Thử `selftest-src.sh` và `ffprobe`

### 15 dòng cuối của `selftest-src.sh`:
```text
[4/4] Đang xuất ảnh kiểm chứng overlay tại giây thứ 5...
✓ Đã dọn dẹp thư mục tạm work/

------------------------------------------------------------------------
▶ Kiểm tra các tiêu chuẩn đầu ra (Acceptance & QC):
✓ [PASS] File master.mp4 tồn tại
  -> Thông số video ffprobe: 1080,1920,30/1
✓ [PASS] Độ phân giải và framerate đạt chuẩn: 1080x1920 @ 30fps
✓ [PASS] File ảnh overlay-check.jpg tồn tại
========================================================================
★ TẤT CẢ CÁC KIỂM TRA QC CỦA SELFTEST-SRC ĐỀU ĐẠT CHUẨN (PASS 100%)
  • Video master:    /Users/luongthanhvanlong/VScode/Content Creater/video-kit-vn/studio/out/selftest-src/master.mp4
  • Overlay check:   /Users/luongthanhvanlong/VScode/Content Creater/video-kit-vn/studio/out/selftest-src/overlay-check.jpg
  • Thông số video:  1080,1920,30/1
========================================================================
```

### Thông số kỹ thuật `ffprobe` của `out/selftest-src/master.mp4`:
```json
{
  "streams": [
    {
      "codec_name": "h264",
      "codec_type": "video",
      "width": 1080,
      "height": 1920,
      "r_frame_rate": "30/1",
      "pix_fmt": "yuv420p",
      "duration": 14.0
    },
    {
      "codec_name": "aac",
      "codec_type": "audio",
      "sample_rate": 48000,
      "channels": 1,
      "bit_rate": 168000
    }
  ]
}
```

---

## 3. Ảnh Chứng Minh Lớp Phủ Overlay (`overlay-check.jpg`)

Ảnh được chụp bằng FFmpeg tại mốc thời gian giây thứ 5.0 (`00:00:05.000`):
- **Đường dẫn artifact:** `video-kit-vn/studio/out/selftest-src/overlay-check.jpg`
- **Kích thước:** 1080 x 1920 pixels (tỉ lệ 9:16).
- **Lớp nền (Footage):** Nền video `testsrc2` (hiển thị mốc thời gian, bảng màu kỹ thuật) hiện rõ ràng, không bị che chắn bởi các card chữ kín màn hình.
- **Lớp phủ HUD (Top):** Phía trên cùng (safe-zone trên) hiển thị tag phong cách `BÍ QUYẾT NĂNG SUẤT` bên trái và watermark `@videokit.vn` bên phải.
- **Lớp phủ Phụ đề (Bottom Safe Zone):** Phía dưới (safe-zone dưới chuẩn TikTok/Reels) hiển thị caption box nền tối bán trong suốt (92% opacity) với viền màu theme, chữ phụ đề tiếng Việt màu trắng sắc nét và từ khoá đang phát âm được highlight màu vàng accent (`word-active`).
- **Thanh tiến trình (Progress Bar):** Chạy mượt mà ở đáy màn hình (đạt ~35.7% độ dài tương ứng giây thứ 5).

---

## 4. Lệnh Mẫu Cho Footage Thật

### 4.1. Dựng từ thư mục chứa nhiều clip footage thô (tự động ghép + tự nhận diện Whisper):
```bash
python3 video-kit-vn/studio/run.py \
  --src raw_clips/ \
  --style bang-kem \
  --hook number-slam \
  --title stamp-hard \
  --out out/my_talking_head \
  --offline
```

### 4.2. Dựng từ 1 file video footage duy nhất kèm file SRT có sẵn:
```bash
python3 video-kit-vn/studio/run.py \
  --src my_camera_recording.mp4 \
  --srt my_subtitles.srt \
  --style studio-toi \
  --out out/project_01 \
  --offline
```

### 4.3. Buộc chạy chế độ đồ hoạ thuần kể cả khi truyền `--src`:
```bash
python3 video-kit-vn/studio/run.py \
  --src raw_clips/ \
  --no-footage \
  --style bao-giay \
  --out out/graphic_only \
  --offline
```

---

## 5. 3 Lỗi Đã Gặp và Cách Tránh

1. **Lỗi lệch nhịp (desync) giữa âm thanh người nói và phụ đề khi cắt footage:**
   - *Hiện tượng:* Nếu dùng mốc `start` tính theo timeline mới (bắt đầu từ 0.0s) để cắt footage gốc, các đoạn nói có khoảng lặng sẽ bị cắt sai vị trí giọng nói trong video gốc.
   - *Cách tránh:* Trong `edl.py`, lưu thêm thuộc tính `src_start` và `src_end` ghi nhận mốc thời gian gốc của từng cue trong footage. Trong `compose.cut_segments`, cắt video nguồn chính xác theo `src_start` và `dur`, đảm bảo khi ghép nối thành `cut.mp4`, âm thanh và phụ đề khớp nhau 100%.

2. **Lỗi nền đen khi chụp Playwright screenshot nếu không bật alpha channel:**
   - *Hiện tượng:* Playwright mặc định chụp screenshot có màu nền mặc định của viewport (thường là trắng hoặc đen) nếu chỉ đặt CSS `background: transparent`.
   - *Cách tránh:* Phải truyền tham số `omit_background=True` trong `page.screenshot(path=..., type="png", omit_background=True)` để Playwright giữ nguyên kênh alpha (RGBA). FFmpeg sau đó sẽ overlay kênh alpha lên footage một cách hoàn hảo.

3. **Lỗi `image2` pattern khi trích xuất 1 frame đơn lẻ bằng FFmpeg:**
   - *Hiện tượng:* Khi chạy `ffmpeg -ss 5 -i master.mp4 -vframes 1 out.jpg`, FFmpeg có thể cảnh báo hoặc lỗi pattern nếu không chỉ định rõ `-q:v 2` hoặc `-frames:v 1`.
   - *Cách tránh:* Thêm cờ `-y -ss 00:00:05.000 -i master.mp4 -vframes 1 -q:v 2` để FFmpeg ghi đè và xuất đúng 1 frame ảnh JPEG chất lượng cao mà không bị nhầm với image sequence.
