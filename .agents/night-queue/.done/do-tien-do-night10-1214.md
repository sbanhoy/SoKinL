# Task: Đo tiến độ mốc night-run ≥10 đêm ổn (shadow, chưa giao)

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
approved_at=2026-12-14T09:06+07:00
map_note=khong-doi: việc chỉ đọc sổ chạy và ghi bản đo vào tmp/, không sửa hệ thống
muc_tieu_cha=M2412-NIGHT10
write_scope=tmp/night10-do-1214/**
qc=test -f tmp/night10-do-1214/DO-TIEN-DO.md
qc=grep -q "^## Đếm đêm" tmp/night10-do-1214/DO-TIEN-DO.md
qc=grep -q "^## Đêm hỏng gần nhất" tmp/night10-do-1214/DO-TIEN-DO.md
qc=grep -q "^## Thiếu gì tới mốc 10" tmp/night10-do-1214/DO-TIEN-DO.md
-->

## Mục tiêu
Mốc `M2412-NIGHT10` (24/12: night-run ổn ≥10 đêm, không tuần nào cạn hạn mức) hiện **không có task nào
trong hàng đợi** và chưa ai đo được đang đứng ở đâu. Cần một con số: đã có bao nhiêu đêm liên tiếp
không task nào `failed`/`missing`, đêm hỏng gần nhất là đêm nào, còn thiếu bao nhiêu đêm so với 10.

## Việc phải làm
1. Đọc `.agents/state/run-ledger.csv`. Cột đầu là `<id>__<ts>`, cột 2 là giờ bắt đầu, cột 6 là status.
   Quy ước **một đêm** = các run bắt đầu trong khoảng 18:00 hôm trước → 06:00 hôm sau, gán cho ngày
   của 18:00 đó. Ghi rõ quy ước này vào báo cáo.
2. Với 30 đêm gần nhất: đếm tổng run, số `done`, số `failed`/`missing`. Một đêm gọi là **sạch** khi
   0 run `failed` và 0 run `missing` và có ≥1 run.
3. Đếm chuỗi đêm sạch liên tiếp tính tới đêm gần nhất; ghi đêm hỏng gần nhất + tên run hỏng.
4. Phần "không tuần nào cạn hạn mức": tìm dữ liệu hạn mức thật trong workspace (file trạng thái, log).
   Không tìm được thì ghi đúng câu `chưa có dữ liệu hạn mức trong máy` và đề xuất 1 dòng cách đo sau;
   **không suy ra từ số run**.
5. Viết `tmp/night10-do-1214/DO-TIEN-DO.md` đúng 4 tiêu đề:
   - `## Đếm đêm` — bảng 3 cột: đêm | tổng run | số failed/missing. Tối đa 30 dòng.
   - `## Đêm hỏng gần nhất` — ngày, tên run, status, mã thoát (nếu có).
   - `## Thiếu gì tới mốc 10` — một con số duy nhất: còn thiếu N đêm sạch, hoặc `đã đạt`.
   - `## Giả định` — quy ước đêm, chỗ dữ liệu thiếu.
6. Không chạy task nào, không chạy `night-run.sh`, không gọi mạng.

## Acceptance (đo được)
- [ ] `DO-TIEN-DO.md` tồn tại, đủ 4 mục đúng tiêu đề.
- [ ] `## Đếm đêm` là bảng thật, số dòng khớp số đêm đếm được (ghi cả con số đó).
- [ ] `## Thiếu gì tới mốc 10` chứa đúng một con số N và câu "còn thiếu N đêm sạch" hoặc "đã đạt".
- [ ] Không có câu nào về hạn mức mà không kèm nguồn file:dòng hoặc câu "chưa có dữ liệu".
- [ ] Mọi `qc=` pass; không lệnh mạng/xoá/restart.

## Ràng buộc
- Chỉ đọc `.agents/state/run-ledger.csv`; mọi thứ ghi ra nằm trong `tmp/night10-do-1214/`.
- Không sửa ledger, không sửa bộ kiểm, không đụng `.agents/config`, `.agents/decisions`.
- Tối đa 15 phút.

## Lệch spec
- Không lệch chỗ nào thì ghi đúng chữ `không`.

## Báo cáo cần có
- Con số đêm sạch; đêm hỏng gần nhất; file đã ghi; QC (lệnh + kết quả); lệch spec.
