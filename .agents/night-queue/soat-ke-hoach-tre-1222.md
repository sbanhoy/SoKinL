# Task: Soát kế hoạch ngày gần nhất của Team nền và việc còn treo (chỉ đọc, shadow)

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
map_note=khong-doi: chi doc va ghi bao cao trong .agents/reports/soat-ke-hoach-tre-1222, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=.agents/reports/soat-ke-hoach-tre-1222/**
qc=test -s .agents/reports/soat-ke-hoach-tre-1222/BAO-CAO.md
qc=grep -Eq '^(KE_HOACH_GAN_NHAT|VIEC_CHUA_CO_TASK|VIEC_CO_TASK_CHO|KET_LUAN)=' .agents/reports/soat-ke-hoach-tre-1222/BAO-CAO.md
-->

## Mục tiêu
Hôm nay 22/12 chưa có kế hoạch ngày mới; tìm kế hoạch ngày gần nhất của Team nền trong `.agents/state/team/`, đối chiếu với hàng đợi thật để chỉ ra việc còn treo chưa có task hoặc task đang chờ, rồi đề xuất tối đa 5 việc nền `M-NEN` trong báo cáo (không tạo file hàng đợi).

## Input
- `.agents/state/team/` — các file kế hoạch ngày gần nhất (chỉ đọc, ghi rõ đường dẫn và ngày).
- `.agents/night-queue/*.md` và `.agents/night-queue/.done/` — danh sách task chờ/đã xong (chỉ đọc tên file và meta).
- `NOW.md` và `map/kenh/lo-trinh.md` bảng "## Mốc" (chỉ đọc).

## Việc phải làm
1. Xác định kế hoạch ngày gần nhất trong `.agents/state/team/`; nếu không có file kế hoạch nào thì ghi rõ `KHONG_CO` và kết luận.
2. So từng mục việc trong kế hoạch đó với task trong `.agents/night-queue/` (kể cả `.done`): liệt kê việc chưa có task tương ứng và việc có task nhưng còn chờ, kèm tên file task.
3. Đề xuất tối đa 5 việc nền `M-NEN`, mỗi việc một dòng: mục tiêu, bậc risk, `write_scope` hẹp, `qc=` đo được, lý do chọn; chỉ ghi trong báo cáo, không tạo file trong hàng đợi.
4. Ghi `.agents/reports/soat-ke-hoach-tre-1222/BAO-CAO.md` có đúng các dòng khoá `KE_HOACH_GAN_NHAT=`, `VIEC_CHUA_CO_TASK=`, `VIEC_CO_TASK_CHO=`, `KET_LUAN=`, kèm bảng chi tiết và nguồn dữ liệu.

## Acceptance (đo được)
- [ ] Artifact: `.agents/reports/soat-ke-hoach-tre-1222/BAO-CAO.md` tồn tại, có đúng 4 dòng khoá.
- [ ] Danh sách việc chưa có task khớp với các task nêu trong báo cáo.
- [ ] Mọi `qc=` pass.
- [ ] Không ghi ngoài `write_scope`, không sửa `.agents/night-queue/`, không xoá file.

## Ràng buộc
- Chỉ đọc; mọi sửa chữa để lại thành đề xuất trong báo cáo.
- Không gọi mạng, không gửi tin ra ngoài, không chạy task nào.
- Thời gian tối đa: `timeout_min` phút.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec kèm lý do; không lệch ghi `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
