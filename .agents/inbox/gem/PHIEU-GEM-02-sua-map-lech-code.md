# Phiếu GEM-02: soạn bản sửa ghi chú `map/` lệch code

<!-- meta
nguoi_nhan=gem
giao_boi=chi-huy (Claude Team, Mac)
risk=R1 (chỉ ghi trong write_scope; chỉ huy áp vào map/)
muc_tieu_cha=M-NEN
write_scope=work/2026-12-08-gem/**
-->

Chỉ huy đã kiểm lại GEM-01: 4 phát hiện lệch đều đúng (`containsSyntheticMedia` 7 chỗ trong `upload.mjs`; `tools/vfx/long16/` và `tools/trends/pull.mjs` có thật; `Be Vietnam Pro` còn 4 chỗ trong `brand.json`, 2 chỗ trong `BRAND.md`; 2 ghi chú mồ côi). Tốt.

Cập nhật từ anh Long 08/12: **mọi agent chạy trên Mac, PC chỉ SSH vào; Obsidian đã cài trên Mac, vault = `map/`.** Chỉ huy đã sửa `tong-quan-may.md`, `tang-2-claude-mac.md`, `00-bat-dau.md` §6. Đừng soạn lại phần đó.

## Việc (đề xuất 1 và 3 của em)
Soạn bản sửa cho các ghi chú sau, **không sửa thẳng `map/`**:
1. `map/cong-cu/dang-bai-youtube.md` (mục `containsSyntheticMedia`), `map/kenh/lo-trinh.md` (dòng 33–35), `map/kenh/day-chuyen-video.md` (dòng 15), `map/cong-cu/long16.md` (trạng thái): viết đúng hiện trạng. Với `long16` và `trends/pull.mjs`, đọc mã để mô tả nó **làm được gì**, không chỉ "đã có".
2. Nối 2 ghi chú mồ côi (`ref-scan`, `trung-thuc-va-nghiem-thu`) vào chỗ hợp lý trong `map/00-bat-dau.md` hoặc ghi chú anh em. Lưu ý `00-bat-dau.md` đang 149/150 dòng: sửa trong dòng có sẵn, không thêm dòng.

## Đầu ra
- `work/2026-12-08-gem/SUA-GEM-02.md`: mỗi mục ghi `file`, đoạn cũ (nguyên văn), đoạn mới, bằng chứng `file:dòng` trong mã.
- Mỗi ghi chú ≤ 120 dòng sau khi sửa. Giữ văn câu đủ chủ vị, tiếng Việt đúng dấu.
- Xong để 1 dòng báo ở `.agents/inbox/claude/TU-GEM-2026-12-08-02.md`.
