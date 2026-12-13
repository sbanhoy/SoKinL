# Task: Kiểm kê đĩa của run cũ và bản sao lưu (shadow, chưa giao)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=20
risk=R1
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-13T03:00+07:00
map_note=khong-doi: chỉ đo dung lượng và ghi báo cáo, không sửa `map/`
muc_tieu_cha=M1208-O40
write_scope=.agents/runs/kiem-ke-dia-run-cu-1213/**
qc=test -s .agents/runs/kiem-ke-dia-run-cu-1213/REPORT.md
qc=grep -q "^## Ứng viên dọn" .agents/runs/kiem-ke-dia-run-cu-1213/REPORT.md
-->

## Mục tiêu
`NOW.md` ghi đĩa còn **29.9 GB**, dưới mốc 40 GB của `M1208-O40`, mà `.agents/runs/` đã có
**656 thư mục** và chưa ai đo phần này chiếm bao nhiêu. Đo dung lượng từng nhóm, xếp hạng
thư mục lớn nhất, và ra danh sách ứng viên dọn kèm số GB ước tính.

## Input (chỉ đọc)
- `NOW.md` mục 4 (Đĩa: trống 29.9 GB).
- `.agents/runs/` (656 mục), `.agents/backup/` (18 mục ~20 MB theo run `truc-ca-20261213-0000`).
- `out/`, `tmp/` (chỉ đọc số đo; run `do-dia-out-tmp-1212` đã đo hai chỗ này lúc 23:54 hôm trước,
  ghi lại số cũ để so).
- Run `kiem-lo-c-dryrun-1212` và `do-nen-10-dem-1212` trong `.agents/runs/` để không đề xuất trùng.

## Việc phải làm
1. Chạy `du -sh` cho từng nhóm: `.agents/runs`, `.agents/backup`, `out`, `tmp`, `node_modules` (nếu có);
   thêm `df -h .` để chốt số trống thật tại thời điểm chạy.
2. Top 20 thư mục con lớn nhất trong `.agents/runs/` (đường dẫn + dung lượng + ngày sửa).
3. Đếm run cũ: số thư mục sửa lần cuối trước 01/11/2026 và tổng dung lượng của chúng.
4. Ghi `REPORT.md`: bảng dung lượng, top 20, số GB thu hồi được nếu dọn nhóm cũ, và mục
   **"## Ứng viên dọn"** liệt kê đường dẫn cụ thể + dung lượng (chỉ liệt kê, **không xoá gì**).

## Acceptance (đo được)
- [ ] `.agents/runs/kiem-ke-dia-run-cu-1213/REPORT.md` có `df -h .` nguyên văn và bảng dung lượng 4 nhóm.
- [ ] Top 20 thư mục lớn nhất có đủ đường dẫn + dung lượng.
- [ ] Có mục `## Ứng viên dọn` với tổng số GB ghi rõ; nêu rõ việc xoá thuộc R3a, task này không xoá.
- [ ] Số trống ghi trong báo cáo khớp `df -h .` tại thời điểm chạy (không chép số cũ của NOW).
- [ ] Mọi `qc=` pass.

## Ràng buộc
- Tuyệt đối không xoá, không di chuyển, không nén file nào; chỉ `du`/`df`/`ls`/`find` đọc.
- Không dọn `.agents/backup/` (bản sao lưu), không đụng `out/` có bản render đang dùng.
- Không gọi mạng, không `git push`, không `launchctl`, không bật/tắt dịch vụ.
- Không đọc file khoá (`.env*`, `secrets*`, `.agents/config/*`).

## Lệch spec
- Không lệch chỗ nào thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
