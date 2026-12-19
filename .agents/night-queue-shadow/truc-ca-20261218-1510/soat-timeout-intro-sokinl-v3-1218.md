# Task: Soát timeout intro-sokinl-v3-tieng.lan1 (QC đỏ 1/3 FAIL)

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
superpowers=off
constitution=
approved_at=2026-12-18T08:15:00.000Z
map_note=khong-doi: báo cáo chẩn đoán chỉ đọc, không đổi hệ thống
muc_tieu_cha=M-NEN
write_scope=.agents/reports/truc-ca-shadow/intro-v3-timeout-1218/**
qc=test -s .agents/reports/truc-ca-shadow/intro-v3-timeout-1218/bao-cao.md
qc=grep -q "intro-sokinl-v3-tieng" .agents/reports/truc-ca-shadow/intro-v3-timeout-1218/bao-cao.md
-->

## Mục tiêu
Tìm nguyên nhân run `intro-sokinl-v3-tieng.lan1` (QC đỏ 1/3 FAIL, ghi trong `NOW.md` lúc 15:10 ngày 18/12) bị timeout; chỉ đọc log và ghi báo cáo chẩn đoán. Không chạy lại task, không sửa mã.

## Input
- `NOW.md` mục "QC đỏ trong 24h" (chỉ đọc).
- Run/QC liên quan trong `.agents/runs/` có tên khớp `intro-sokinl-v3-tieng*`: đọc `QC.json` và log lỗi (chỉ đọc).

## Việc phải làm
1. Xác định run và check nào FAIL/timeout; ghi tên check, lệnh và đoạn log lỗi chính.
2. Tìm nguyên nhân gốc từ log (thời lượng, bước gây treo, tài nguyên); nêu bằng chứng và chỗ chưa xác định được.
3. Ghi `.agents/reports/truc-ca-shadow/intro-v3-timeout-1218/bao-cao.md` tối đa 60 dòng: run id, check FAIL, nguyên nhân/bằng chứng, đề xuất sửa (không tự thực hiện).

## Acceptance (đo được)
- [ ] `bao-cao.md` tồn tại, không rỗng; có chữ `intro-sokinl-v3-tieng`, nguyên nhân, bằng chứng, đề xuất.
- [ ] Không ghi tệp ngoài `write_scope`.
- [ ] Tất cả `qc=` pass.

## Ràng buộc
- Chỉ đọc và ghi báo cáo; không chạy lại run, không sửa mã/cấu hình, không thao tác mạng, không xoá tệp.
- Thời gian tối đa 20 phút.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec; không lệch ghi `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
