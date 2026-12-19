# Task: Lập danh sách ứng viên dọn lô C (dry-run)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=30
risk=R1
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
superpowers=off
constitution=
approved_at=2026-12-18T08:15:00.000Z
map_note=khong-doi: báo cáo dry-run chỉ đọc, chờ anh duyệt trước khi làm thật
muc_tieu_cha=M1208-O40
write_scope=.agents/reports/truc-ca-shadow/lo-c-dryrun-1218/**
qc=test -s .agents/reports/truc-ca-shadow/lo-c-dryrun-1218/danh-sach-don-lo-c.md
qc=grep -q "M1208-O40" .agents/reports/truc-ca-shadow/lo-c-dryrun-1218/danh-sach-don-lo-c.md
qc=grep -q "dry-run" .agents/reports/truc-ca-shadow/lo-c-dryrun-1218/danh-sach-don-lo-c.md
-->

## Mục tiêu
Lập danh sách ứng viên dọn lô C ở chế độ dry-run: đo dung lượng, xếp hạng ứng viên và tổng dung lượng thu hồi ước tính, ghi báo cáo trình anh duyệt. Chỉ đọc và báo cáo, không thực hiện thao tác làm sạch.

## Input
- `NOW.md` (mục Đĩa: trống 11.4 GB) và `.agents/state/team/ke-hoach-2026-12-18.json` (mục lô C) — chỉ đọc.
- `map/kenh/lo-trinh.md` mốc `M1208-O40` — chỉ đọc.
- Các thư mục ứng viên trong workspace như `tmp/`, `out/`, `.agents/runs/` cũ, `.agents/backup/` — chỉ đọc dung lượng.

## Việc phải làm
1. Đo dung lượng ứng viên (chỉ đọc, không đổi tệp), ưu tiên tệp/thư mục cũ, an toàn để dọn; không đề xuất đụng file khoá, run đang chạy, backup chưa kiểm.
2. Ghi `.agents/reports/truc-ca-shadow/lo-c-dryrun-1218/danh-sach-don-lo-c.md` tối đa 80 dòng: bảng `Duong dan | Dung luong | Ly do de xuat`, tổng dung lượng thu hồi ước tính, ghi chú rủi ro.
3. Không thực hiện xoá, di chuyển hay thay đổi bất kỳ tệp nào khác ngoài báo cáo.

## Acceptance (đo được)
- [ ] `danh-sach-don-lo-c.md` tồn tại, không rỗng; có chữ `M1208-O40` và `dry-run`, bảng ứng viên và tổng ước tính.
- [ ] Không ghi tệp ngoài `write_scope`; không có thao tác làm sạch thật.
- [ ] Tất cả `qc=` pass.

## Ràng buộc
- Chỉ đọc và ghi báo cáo; không xoá/di chuyển tệp, không thao tác mạng, không sửa mã.
- Thời gian tối đa 30 phút.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec; không lệch ghi `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
