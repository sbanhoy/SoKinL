# Task: Kiểm kê file RM còn trên máy để chuẩn bị cho mốc M1208-DRIVE

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=25
risk=R0
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
superpowers=off
constitution=
approved_at=2026-12-19T15:00+07:00
map_note=khong-doi: chỉ đọc và ghi báo cáo, không đổi hệ thống
muc_tieu_cha=M1208-DRIVE
write_scope=.agents/reports/kiem-ke-rm-drive-1219/**
qc=test -s .agents/reports/kiem-ke-rm-drive-1219/KIEM-KE.md
-->

## Mục tiêu
Kiểm kê các file RM (bản gốc/raw) còn trên máy và đối chiếu với manifest Drive đã có, để biết còn bao nhiêu file/dung lượng chưa đưa lên Drive. Chỉ đọc, không chuyển/xoá file, không gọi mạng.

## Input
- `map/kenh/lo-trinh.md` mục mốc `M1208-DRIVE` và hiện trạng.
- Manifest đã có theo `NOW.md` mục 8: `work/2026-12-13-chi-huy-don-work/DRIVE-MANIFEST.json` (nếu tồn tại).
- Thư mục/code ghi RM của bản dựng trong workspace (chỉ đọc).

## Việc phải làm
1. Đọc manifest Drive nếu có; ghi số bản ghi và đường dẫn gốc.
2. Dò file RM còn trong workspace (dùng lệnh đọc danh sách cục bộ, không quét file khoá); ghi bảng: đường dẫn, dung lượng, đã có trong manifest chưa.
3. Ghi `.agents/reports/kiem-ke-rm-drive-1219/KIEM-KE.md`: tổng số file RM, tổng dung lượng, số file chưa có trên Drive, danh sách ưu tiên đưa lên trước, giả định (ghi rõ nếu không xác định được loại file nào là RM).
4. Không chuyển, không xoá, không gọi mạng, không đụng file ngoài `write_scope`.

## Acceptance (đo được)
- [ ] `.agents/reports/kiem-ke-rm-drive-1219/KIEM-KE.md` tồn tại, có bảng kiểm kê và ghi rõ nguồn manifest.
- [ ] `qc=test -s .agents/reports/kiem-ke-rm-drive-1219/KIEM-KE.md` pass.
- [ ] Không ghi file nào ngoài `write_scope`.

## Ràng buộc
- Bậc R0: chỉ đọc, đo, báo cáo.
- Không đọc file khoá; không cài Drive; không gọi mạng.
- Báo cáo ngắn (≤ 120 dòng), tiếng Việt.

## Lệch spec
- Ghi mọi chỗ làm khác spec; không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
