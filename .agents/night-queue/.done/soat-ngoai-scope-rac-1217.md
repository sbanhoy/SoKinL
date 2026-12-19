# Task: Soát 40 file "ngoài scope" của RAC 2026-12-16 — phân loại hợp lệ hay nghi vấn (chỉ đọc)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=20
risk=R0
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
superpowers=off
constitution=
approved_at=2026-12-17T03:45:00+07:00
map_note=khong-doi: báo cáo R0 ghi trong .agents/reports/soat-ngoai-scope-rac-1217, không đổi hệ thống
muc_tieu_cha=M-NEN
write_scope=.agents/reports/soat-ngoai-scope-rac-1217/**
qc=test -s .agents/reports/soat-ngoai-scope-rac-1217/BAO-CAO.md
qc=grep -q "^## Ứng viên xử lý" .agents/reports/soat-ngoai-scope-rac-1217/BAO-CAO.md
qc=grep -q "^| " .agents/reports/soat-ngoai-scope-rac-1217/BAO-CAO.md
-->

## Mục tiêu
Báo cáo RAC `.agents/reports/rac/2026-12-16.md` ghi hôm qua có 40 file mới/sửa "ngoài scope", trong đó có `sokinl-ai/**` (một agent ghi) và `skills/minimal-talking-head/**` (chỉ Claude Team được sửa). Lập một báo cáo chỉ đọc phân loại 40 file: chủ theo luật, dấu vết thay đổi hợp lệ hay không, và ứng viên cần xử lý. Không sửa/dời/xoá file nào.

## Input
- `.agents/reports/rac/2026-12-16.md` (danh sách 40 file "ngoài scope").
- `map/luat/vung-cam.md` (vùng cấm và chủ sở hữu `sokinl-ai/**`, `skills/minimal-talking-head/**`).
- `map/quy-trinh/trung-thuc-va-nghiem-thu.md` nếu cần cách đọc dấu vết.
- Chỉ đọc thêm lịch sử git trong workspace và `.agents/state/run-ledger.csv`, `.agents/runs/*/RESULT.md` của các run liên quan. Không đọc file khoá (`.agents/config/**`, `.env*`, `secrets*`) và không đọc bộ kiểm.

## Việc phải làm
1. Mở file RAC 2026-12-16, lấy đúng danh sách 40 file trong mục "Ngoài scope"; ghi rõ cách hiểu "ngoài scope" theo chính file RAC (giả định nếu file không định nghĩa).
2. Với mỗi file: tra `git log -1 --format='%h %ci %s' -- <path>` và `git status --short -- <path>` (chỉ đọc), đối chiếu chủ sở hữu theo `map/luat/vung-cam.md`, và tìm dấu vết trong run/phiếu/báo cáo gần nhất có nhắc tới đường dẫn; xếp loại: `hợp lệ` (có chủ, có bằng chứng đã duyệt/được phép), `nghi vấn` (chạm vùng cấm hoặc không rõ chủ), `không đủ bằng chứng`.
3. Ghi `.agents/reports/soat-ngoai-scope-rac-1217/BAO-CAO.md` gồm: tóm tắt số liệu; bảng 40 file (cột: Đường dẫn | Nhóm | Chủ theo luật | Dấu vết thay đổi | Phân loại | Đề xuất); mục `## Ứng viên xử lý` liệt kê việc tiếp theo kèm bậc rủi ro (R0/R1/R2/R3) và người quyết; giả định.
4. Không sửa, dời, xoá, `git checkout`, `git add`, commit hay push bất kỳ file nào; không gọi mạng; không chạy render; không chạy `launchctl`.

## Acceptance (đo được)
- [ ] `.agents/reports/soat-ngoai-scope-rac-1217/BAO-CAO.md` tồn tại, có bảng đủ 40 file và mục `## Ứng viên xử lý`.
- [ ] Mọi `qc=` pass.
- [ ] Không ghi ngoài `write_scope`.

## Ràng buộc
- Chỉ đọc và ghi báo cáo; mọi đề xuất sửa/dời/xoá để Team nền hoặc anh quyết theo bậc.
- Không quét toàn bộ `.agents/tasks/`; chỉ tra run-ledger, run gần nhất và git.
- Thời gian tối đa 20 phút.

## Lệch spec
- Không lệch chỗ nào thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
