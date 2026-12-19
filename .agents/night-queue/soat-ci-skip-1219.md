# Task: Soát vì sao CI gần nhất (12/12) skip 17 mục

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
approved_at=2026-12-19T15:00+07:00
map_note=khong-doi: chỉ đọc và ghi báo cáo, không đổi hệ thống
muc_tieu_cha=M-NEN
write_scope=.agents/reports/soat-ci-skip-1219/**
qc=test -s .agents/reports/soat-ci-skip-1219/BAO-CAO.md
-->

## Mục tiêu
Ghi một báo cáo ngắn về lần CI gần nhất (NOW.md mục 6: 2026-12-12, XANH, pass 5 warn 0 fail 0 skip 17, 76s): 17 mục skip là gì và còn phủ được bao nhiêu bộ kiểm. Chỉ đọc, không sửa code, không chạy mạng.

## Input
- `NOW.md` mục 6 (CI gần nhất).
- Báo cáo/log CI sẵn có trong workspace nếu tìm thấy: `.agents/state/`, `reports/`, hoặc file CI do `git log`/`tmp/` để lại. Không chạy lại CI, không gọi mạng.

## Việc phải làm
1. Đọc `NOW.md` mục 6, chép lại đúng số đo CI gần nhất.
2. Tìm log/báo cáo CI gần nhất trong workspace (chỉ đường dẫn cục bộ); liệt kê các mục `skip`, lý do skip nếu log ghi rõ.
3. Ghi `.agents/reports/soat-ci-skip-1219/BAO-CAO.md`: số đo CI, danh sách skip (hoặc ghi rõ "không tìm thấy log chi tiết"), 3 rủi ro nếu bộ kiểm bỏ qua 17 mục, việc đề nghị tiếp theo.
4. Không đọc file khoá, không gọi mạng, không chạy lại CI, không sửa file ngoài `write_scope`.

## Acceptance (đo được)
- [ ] `.agents/reports/soat-ci-skip-1219/BAO-CAO.md` tồn tại, có ít nhất 10 dòng và ghi đúng số đo 12/12 (pass 5, warn 0, fail 0, skip 17).
- [ ] `qc=test -s .agents/reports/soat-ci-skip-1219/BAO-CAO.md` pass.
- [ ] Không ghi file nào ngoài `write_scope`.

## Ràng buộc
- Bậc R0: chỉ đọc, đo, báo cáo.
- Không sửa code/bộ kiểm/cấu hình CI.
- Báo cáo ngắn (≤ 120 dòng), tiếng Việt.

## Lệch spec
- Ghi mọi chỗ làm khác spec; không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
