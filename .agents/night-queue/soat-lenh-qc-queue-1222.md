# Task: Soát tĩnh meta và lệnh qc= của các task chờ trong .agents/night-queue (chỉ đọc, shadow)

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
approved_at=2026-12-22T00:02:00+07:00
map_note=khong-doi: chi doc va ghi bao cao trong .agents/reports/soat-lenh-qc-queue-1222, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=.agents/reports/soat-lenh-qc-queue-1222/**
qc=test -s .agents/reports/soat-lenh-qc-queue-1222/BAO-CAO.md
qc=grep -Eq '^(SO_TASK_SOAT|TASK_LOI_META|TASK_LOI_QC|KET_LUAN)=' .agents/reports/soat-lenh-qc-queue-1222/BAO-CAO.md
-->

## Mục tiêu
Soát tĩnh toàn bộ task chờ trong `.agents/night-queue/*.md` để chỉ ra task có meta sai hoặc lệnh `qc=` hỏng (script không tồn tại, đường dẫn thoát khỏi workspace, lệnh bị cấm) trước khi chúng được giao chạy; chỉ đọc, không sửa task nào.

## Input
- Các file `.agents/night-queue/*.md` (chỉ đọc; bỏ qua thư mục con như `.done`, `.failed`, `.running`, `_cho-anh`, ghi rõ phạm vi trong báo cáo).
- `.agents/task-template.md` (chỉ đọc) để đối chiếu khung meta.
- `map/kenh/lo-trinh.md` bảng "## Mốc" (chỉ đọc) để lấy danh sách ID hợp lệ.
- `.agents/decisions/schema.json` (chỉ đọc) để đối chiếu danh sách đường cấm.

## Việc phải làm
1. Liệt kê file task chờ và parse khối meta: kiểm `risk` thuộc R0/R1/R2/R3, `approved_by` có giá trị, `muc_tieu_cha` có trong cột ID bảng "Mốc", `timeout_min` là số nguyên 1–60, `approved_at` có mặt.
2. Kiểm từng `write_scope`: đường dẫn tương đối, không chứa `..`, không chạm các đường cấm trong `schema.json` hoặc `skills/minimal-talking-head`.
3. Kiểm từng `qc=`: nếu lệnh bắt đầu bằng `node`, `python3`, `bash` hoặc `sh` thì file script đầu tiên phải tồn tại (`test -f`); ghi lại lệnh có dấu hiệu gọi mạng hoặc lệnh bị cấm theo `.agents/WORKER.md`.
4. Đối chiếu tên file với `.agents/night-queue/.done` để chỉ ra task trùng tên đã hoàn thành.
5. Ghi `.agents/reports/soat-lenh-qc-queue-1222/BAO-CAO.md` có đúng các dòng khoá `SO_TASK_SOAT=`, `TASK_LOI_META=`, `TASK_LOI_QC=`, `KET_LUAN=`, kèm bảng chi tiết từng task lỗi (file, lỗi, bằng chứng).

## Acceptance (đo được)
- [ ] Artifact: `.agents/reports/soat-lenh-qc-queue-1222/BAO-CAO.md` tồn tại, có đúng 4 dòng khoá, số đếm khớp danh sách chi tiết.
- [ ] Mọi `qc=` pass.
- [ ] Không ghi ngoài `write_scope`, không sửa file nào trong `.agents/night-queue/`, không xoá file.

## Ràng buộc
- Chỉ đọc; mọi sửa chữa để lại thành đề xuất trong báo cáo.
- Không gọi mạng, không gửi tin ra ngoài, không chạy task nào.
- Thời gian tối đa: `timeout_min` phút.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec kèm lý do; không lệch ghi `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
