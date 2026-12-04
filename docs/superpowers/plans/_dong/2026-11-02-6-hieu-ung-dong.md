> **ĐÓNG 04/12/2026** (P3.4, anh Long duyệt dọn plan): 0 mục xong, không đổi từ 11/2026, không gắn mốc trong map/kenh/lo-trinh.md. Có thể mở lại bằng cách chuyển ra khỏi `_dong/`.

# 6 hiệu ứng động (5 giây/clip) — Implementation Plan

> Đóng: 2026-11-03 — chốt sổ lịch sử, không còn theo dõi. Ô checkbox giữ nguyên làm dấu vết thi công, không tick lại.

> **Cho agent thi công:** đọc kèm spec `docs/superpowers/specs/2026-11-02-sau-hieu-ung-video-design.md`.

**Mục tiêu:** 6 clip 1080×1920 30fps, mỗi clip 5 giây, dựng từ footage thật, hiệu ứng có chuyển động.

**Kiến trúc:** giữ nguyên 4 tầng đã kiểm (nền → graphic sau → trả lại pixel người → graphic trước).
Thêm trục thời gian: mỗi frame gọi `setT(ms)` trong trình duyệt, chụp 1 ảnh, ghép bằng numpy, đẩy vào ffmpeg.

**Công nghệ:** Python + Playwright (Chrome), Apple Vision (matte), ffmpeg (encode).

## Ràng buộc chung
- 1080×1920, 30fps, H.264, yuv420p.
- Người phải giữ nguyên pixel gốc từng frame: sai lệch trung bình trên vùng thân ≤ 1.0/255.
- Không có âm thanh (clip câm), để ghép nhạc sau.

## Review Focus
- Frame đầu và frame cuối không được trắng/đen do animation chưa khởi tạo.
- Số đếm phải kết thúc đúng giá trị đích, không lệch do làm tròn.
- Freeze-frame: frame sau mốc freeze phải giống hệt frame freeze.
- Graphic không được tràn safe area ở bất kỳ frame nào.

---

### Task 1: Bộ đệm mask theo frame
**Files:** tạo `tools/vfx/matte_seq.py`
- [ ] Chạy matte cho 150 frame → `tmp/anim/masks/m0001.png` (L, 1080×1920).
- [ ] Verify: `ls tmp/anim/masks | wc -l` = 150.

### Task 2: Trục thời gian trong trang
**Files:** sửa `tools/vfx/demo.html`
- [ ] Thêm `window.setT(ms)` điều khiển mọi thuộc tính bằng JS, không dùng CSS transition.
- [ ] Verify: chụp tại t=0, 2500, 4900 khác nhau (so sánh byte).

### Task 3: Bộ render video
**Files:** tạo `tools/vfx/anim.py`
- [ ] `python tools/vfx/anim.py --effect 1 --out out/vfx-anim/e1.mp4`
- [ ] Verify: `ffprobe` ra 150 frame, 5.0s, 1080×1920.

### Task 4: QC
**Files:** tạo `tools/vfx/qc_anim.py`
- [ ] Đo lệch người trên 5 frame rải rác, đo độ sáng frame đầu/cuối.
- [ ] Soi 3 frame mỗi clip bằng vision, ghi điểm.
