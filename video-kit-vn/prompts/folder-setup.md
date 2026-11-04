# Quy Chuẩn Tổ Chức Thư Mục (Folder Setup Guide)

## Mục đích
Hệ thống hoá cấu trúc thư mục sản xuất video ngắn "1 lần dùng mãi mãi". Bất kỳ ai (kể cả người không biết code) chỉ cần copy toàn bộ cấu trúc này cho mỗi dự án mới là có thể làm việc mượt mà, không bao giờ lo thất lạc file, render đè hoặc mất asset.

---

## 1. Cấu Trúc Thư Mục Tiêu Chuẩn

```
Du_An_Video_YYYYMMDD/
├── 01_raw/                   # Video gốc quay từ điện thoại / máy ảnh
│   ├── cam_a/                # Góc máy chính
│   └── screen_record/        # Quay màn hình máy tính / điện thoại
├── 02_audio/                 # Toàn bộ âm thanh dự án
│   ├── vo/                   # File thu âm giọng đọc (Voiceover WAV/MP3)
│   ├── music/                # Nhạc nền đã chọn (BGM)
│   └── sfx/                  # Tiếng động hiệu ứng (whoosh, pop, ting)
├── 03_broll/                 # Hình ảnh & video minh hoạ
│   ├── images/               # Ảnh chụp, sơ đồ, icon, meme
│   └── footage/              # Stock clip minh hoạ
├── 04_styles/                # File HTML style / template kit được chọn
│   ├── current_scene.html    # Trang HTML đang dựng cho video này
│   └── assets/               # Font và CSS đi kèm
└── 05_out/                   # Sản phẩm đầu ra hoàn chỉnh
    ├── master-9x16.mp4       # Video hoàn thiện để đăng tải
    ├── poster.jpg            # Ảnh bìa thumbnail chọn lọc
    ├── captions.srt          # File phụ đề rời (nếu cần)
    └── project_manifest.json # Ghi chú timecode và kịch bản
```

---

## 2. Quy Tắc Đặt Tên File Khoa Học

- **Nguyên tắc**: Không dấu tiếng Việt, không khoảng trắng, nối bằng dấu gạch dưới `_` hoặc gạch ngang `-`.
- **Định dạng chuẩn**: `[Ngày]_[MãKênh]_[ChủĐề]_[PhiênBản].[Đuôi]`
- **Ví dụ**:
  - `20261101_VN_3-buoc-toi-uu_v1.mp4`
  - `20261101_VN_3-buoc-toi-uu_thumb.jpg`
  - `vo_thu_am_chinh_48k.wav`

---

## 3. Quy Trình 3 Bước Ra Một Video Với Bộ Kit

1. **Bước 1 — Chuẩn bị Asset**:
   - Thả file giọng đọc vào `02_audio/vo/`.
   - Chọn 1 file nhạc phù hợp thả vào `02_audio/music/`.
2. **Bước 2 — Chọn Style & Hook**:
   - Mở `player.html` của Video Kit VN để xem trước và chọn 1 trong 4 style và 1 hook phù hợp.
   - Sao chép file HTML sang `04_styles/current_scene.html` và chỉnh sửa văn bản tiêu đề / ý chính.
3. **Bước 3 — Render & Xuất Bản**:
   - Chạy lệnh render tự động (hoặc quay màn hình trình duyệt / xuất video).
   - Kiểm tra file tại `05_out/master-9x16.mp4` và sẵn sàng tải lên nền tảng!
