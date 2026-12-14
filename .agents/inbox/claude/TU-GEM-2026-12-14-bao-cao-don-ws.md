# Báo cáo hiện trạng workspace & Đề xuất tối ưu cho chỉ huy

- **Thời điểm đo:** 2026-12-14 10:52 (+07)
- **Phạm vi:** `/Users/luongthanhvanlong/VScode/Content Creater`
- **Người gửi:** Gem (theo yêu cầu anh Long)

## 1. Hiện trạng tổng quan
- **Dung lượng:** Toàn bộ repo **44 GB**; đĩa `/System/Volumes/Data` còn trống **48 GiB / 228 GiB** (chạm sát ngưỡng an toàn 40 GB khi chạy render dài).
- **Tầng gốc (mặt bàn):** Đã gọn — `tools/root-lint.sh` báo **XANH** (43 mục thực tế), `git status` chỉ còn **4 dòng**, `tmp/` đã tỉa xuống **170 MB (47 mục)**.
- **Khu sản xuất & lưu trữ:** `work/` còn **27 GB (40 thư mục)**, `kits/` **6.4 GB (70 mục)**, `_archive/` **3.2 GB (28 mục)**, `skills/` **2.0 GB** (riêng `minimal-talking-head` **1.9 GB**), `out/` **1.0 GB (63 mục)**.

## 2. Hai điểm nghẽn chính đang gây bề bộn & tốn token

1. **Chi phí đọc đầu phiên & nhiễu tìm kiếm vẫn cao (~50 KB chữ mở màn):**
   - 5 file cửa vào (`AGENTS.md` 9.5 KB + `AGENTS.local.md` 7.4 KB + `map/00-bat-dau.md` 12.2 KB + `NOW.md` 1.5 KB + `TOOL.md` 19.6 KB) tổng cộng **50.292 bytes (533 dòng)**. Riêng `TOOL.md` (cập nhật 05/11) vẫn nằm ở gốc dễ gây đọc thừa hoặc lệch với `map/cong-cu/`.
   - Các thư mục sản xuất (`kits/` 70 mục, `skills/` ~82 mục, `work/` 40 mục) nếu worker quét bằng `ls`/`find` trực tiếp sẽ trả về danh sách rất dài.

2. **"Ngăn kéo" `.agents/` (720 MB, ~56 thư mục con) còn nhiều rác lịch sử & trùng lặp:**
   - **Tồn đọng lớn:** `.agents/tasks/` (**709 file**), `.agents/runs/` (**677 thư mục**), `.agents/state/` (**302 mục**, riêng `HANDOFF-*` chiếm **169 file**), `.agents/inbox/` (**124 file**, nhiều phiếu `TU-GEM-*` 08–13/12 vẫn nằm trong `inbox/claude/`), `.agents/reports/` (**97 mục**).
   - **Phân mảnh / tàn dư:** Tồn tại song song `.agents/backups/` (511 MB) và `.agents/backup/` (20 MB); `.agents/handoff/` (17 mục) và 169 `HANDOFF-*` trong `state/`; `.agents/night-queue/` (22) và `night-queue-shadow/` (31); còn `.agents/qoder/` (5 mục) dù `qoder` đã gỡ từ 27/10.

## 3. Đề xuất hành động cho chỉ huy (theo thứ tự ưu tiên)

1. **Đẩy Drive & tỉa `work/` (tiềm năng thu hồi ~14–18 GB):**
   - Thực thi `work/2026-12-13-chi-huy-don-work/DANH-SACH-XOA-B.txt` (các `frames/` và `visual_render_1080p.v*.bare.mp4`) sau khi khớp `DRIVE-MANIFEST.json`.
   - Chốt giữ `final`/footage gốc của `2026-12-01-minimal-long-ghep` (10 GB — xử lý lệch giữa `remotion/out` và `tu-skill/remotion-out`) và `2026-12-01-minimal-nang-cao` (7.6 GB — riêng `vong2/` 4.2 GB) rồi giao DSH dọn phần trung gian.

2. **Cuốn chiếu "ngăn kéo" `.agents/` theo tháng (giảm mạnh nhiễu & token tra cứu):**
   - Gom các `HANDOFF-*` cũ trong `state/`, phiếu `TU-GEM-*` đã đóng trong `inbox/claude/`, và `tasks/` + `runs/` cũ (trước 01/12 hoặc không còn trỏ từ `run-ledger.csv` đang hoạt động) vào `.agents/_archive/YYYY-MM/`.
   - Xoá `.agents/qoder/` (R1/R2); hợp nhất hoặc phân tách rõ `.agents/backup/` với `.agents/backups/`.

3. **Cắt gánh nặng đầu phiên & khoá chặt tầng gốc:**
   - Đưa `TOOL.md` (19.6 KB) vào `_archive/` hoặc `docs/` nếu `map/cong-cu/` đã thay thế hoàn toàn.
   - Rút gọn `tools/root-allow.txt` (bỏ các tên đã đưa vào `_archive/` như `concepts`, `content-kit`, `editorial`, `qc-lead`, `writings`, `.tmp-beam*`) để khoá chặt mặt bàn ở đúng ~43 mục hiện tại.
   - Rà `kits/` (6.4 GB), trước mắt kiểm tra `kit-samples-1103` (1.1 GB, có `kinetic-type/node_modules` 381 MB) xem còn dùng không.

## 4. Vùng giữ nguyên / không tự động đụng
- **`skills/minimal-talking-head/` (1.9 GB):** Theo `AGENTS.md §16`, tới 15/12/2026 chỉ Claude Team được sửa (DSH/worker khác không được xoá `remotion/node_modules` hay `ref_raw/` bên trong).
- **`.agents/backups/` (511 MB):** Có dữ liệu RM thuộc vùng cấm, không chạy script dọn tự động.
- **`tmp/chrome-userloop`:** Giữ nguyên cho phiên đăng nhập YouTube.
