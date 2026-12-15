# Task: Vẽ lại bước RM trong đường lên Drive (chỉ đọc) — M1208-DRIVE

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=15
risk=R0
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-13T05:01+07:00
map_note=khong-doi: việc chỉ đọc mã cũ và ghi bản đồ vào tmp/, không sửa hệ thống
muc_tieu_cha=M1208-DRIVE
write_scope=tmp/drive-rm-1213/**
qc=test -f tmp/drive-rm-1213/BAN-DO-RM.md
qc=grep -q "^## Điểm chèn RM" tmp/drive-rm-1213/BAN-DO-RM.md
qc=grep -q "^## Bộ kiểm đề xuất" tmp/drive-rm-1213/BAN-DO-RM.md
-->

## Mục tiêu
Mốc `M1208-DRIVE` (RM ra khỏi bản lên Drive) hiện **không có task nào trong hàng đợi**. Trước khi ai đó sửa mã,
cần một bản đồ đọc-được: bước RM nằm ở file/dòng nào, nó chạy trước hay sau khi upload, và một đề xuất bộ kiểm
đo được cho lần sửa sau. Task này **chỉ đọc**, kết quả là một tài liệu; không sửa script, không chạy backup.

## Việc phải làm
1. Tìm đường lên Drive hiện tại: đọc mã trong `tools/` và ghi chú trong `map/` có nhắc `backup-drive`, `rclone`,
   `gdrive`, `Drive`. Ghi lại danh sách file liên quan kèm dòng.
2. Xác định chỗ có thao tác xoá/dọn (`rm`, `unlink`, `--delete`, `rclone sync --delete`) nằm trong đường đó và
   nó chạy **trước hay sau** lần upload (đọc thứ tự lệnh, không chạy).
3. Ghi `.agents/state/` hoặc `NOW.md` có nói "backup-drive tạm dừng" — chép lại nguyên văn 1-2 dòng làm bối cảnh.
4. Viết `tmp/drive-rm-1213/BAN-DO-RM.md` với đúng 4 mục, tiêu đề chính xác:
   - `## Bản đồ đường lên Drive` — sơ đồ bước 1→n, mỗi bước 1 dòng, kèm `file:dòng`.
   - `## Điểm chèn RM` — liệt kê mọi chỗ có thao tác xoá nằm trong đường đó; ghi rõ "có/không" và vì sao.
   - `## Bộ kiểm đề xuất` — 2-5 phép kiểm chạy bằng máy cho lần sửa sau, mỗi phép 1 dòng dạng
     `qc=<lệnh>` + câu nói lệnh đó chứng minh điều gì. Phép kiểm phải chạy được mà **không** cần mạng.
   - `## Giả định` — chỗ chưa chắc (ví dụ script thật nằm ngoài workspace) thì ghi rõ là giả định.
5. Không đề xuất xoá gì, không đề xuất đổi lịch backup; chỉ mô tả và đề xuất bộ kiểm.

## Acceptance (đo được)
- [ ] `tmp/drive-rm-1213/BAN-DO-RM.md` tồn tại, có đủ 4 mục đúng tiêu đề ở trên.
- [ ] `## Bản đồ đường lên Drive` có ≥3 bước, mỗi bước có `file:dòng` thật (mở lại được).
- [ ] `## Điểm chèn RM` trả lời dứt khoát có/không; không có chỗ nào ghi "có thể".
- [ ] Mọi `qc=` pass; không có lệnh mạng, không lệnh xoá trong bộ kiểm đề xuất.
- [ ] Không ghi file ngoài `write_scope`; không sửa mã trong `tools/`.

## Ràng buộc
- Chỉ đọc mã; mọi thứ ghi ra nằm trong `tmp/drive-rm-1213/`.
- Không chạy `rclone`, không mount, không gọi Drive, không `rm`.
- Không sửa `tools/**`, không sửa `AGENTS.md`, không đụng `.agents/config`, `.agents/decisions`.
- Thời gian tối đa 15 phút. Quá giờ thì ghi phần đã đọc được và dừng.

## Lệch spec
- Không lệch chỗ nào thì ghi đúng chữ `không`.

## Báo cáo cần có
- Bản đồ đã vẽ; file đã ghi; QC (lệnh + kết quả); lệch spec; việc còn lại (nếu có).
