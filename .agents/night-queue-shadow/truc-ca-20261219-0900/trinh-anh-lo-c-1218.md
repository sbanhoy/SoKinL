# Task: Trình anh danh sách lô C dọn ổ từ dry-run 1218 (chỉ đọc, bản đề xuất)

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
superpowers=off
constitution=
approved_at=2026-12-19T09:00+07:00
map_note=khong-doi: ban trinh duyet, khong doi he thong
muc_tieu_cha=M1208-O40
write_scope=.agents/runs/trinh-anh-lo-c-1218/**
qc=test -s .agents/runs/trinh-anh-lo-c-1218/BAO-CAO.md
qc=grep -q "^## Bảng lô C" .agents/runs/trinh-anh-lo-c-1218/BAO-CAO.md
-->

## Mục tiêu
Soạn bản trình anh duyệt danh sách lô C dọn ổ từ dry-run 1218 cho mốc M1208-O40,
ghi vào `.agents/runs/trinh-anh-lo-c-1218/BAO-CAO.md`. Chỉ đọc, lập bảng, không xoá
và không gửi đi đâu.

## Input
- `.agents/reports/truc-ca-shadow/lo-c-dryrun-1218/danh-sach-don-lo-c.md`
- `map/kenh/lo-trinh.md` phần Mốc (`M1208-O40`) và Hiện trạng
- `NOW.md` mục 4 (đĩa) và mục 1

## Việc phải làm
1. Đọc bảng ứng viên lô C trong dry-run 1218; chép đủ 12 mục, dung lượng, lý do,
   mức an toàn/cần kiểm, tổng thu hồi ước tính 1,04 GB.
2. Tách rõ nhóm "an toàn" (mục 1–6, 48 MB) và nhóm "cần kiểm" (mục 7–12, 1.017 MB).
3. Ghi rõ lô C chỉ ~1,04 GB, không đủ kéo ổ từ 9,3 GB lên ngưỡng 40 GB; phần nặng
   `work/` (~30,8 GB theo hồ sơ 17/12) cần phiếu riêng R3, không tự xoá.
4. Nêu rủi ro đã thấy: `out/g3-samples` đang được `tools/youtube/` trỏ tới;
   `_archive/` là lưới an toàn; không đụng `.agents/backup/`.
5. Ghi kết luận "chờ anh duyệt" và nguồn file; không `rm`/`mv`/`--apply`, không
   mạng, không `launchctl`, không gửi Telegram, không ghi ngoài `write_scope`.

## Acceptance (đo được)
- [ ] `.agents/runs/trinh-anh-lo-c-1218/BAO-CAO.md` tồn tại, không rỗng.
- [ ] Có mục `## Bảng lô C` và bảng Markdown đầy đủ 12 mục + tổng.
- [ ] Tất cả `qc=` pass.
- [ ] Không ghi ngoài `write_scope`.

## Ràng buộc
- Chỉ đọc/ghi trong phạm vi trên; không chạy task nào khác.
- Thời gian tối đa: 15 phút.

## Lệch spec
- Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
