# Task: Chẩn đoán 3 ca trực 14/12 chết vì transport/timeout (shadow, chưa giao)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=15
risk=R1
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-14T09:05+07:00
map_note=khong-doi: việc chỉ đọc log của run cũ và ghi bản chẩn đoán vào tmp/, không sửa dây chuyền
muc_tieu_cha=M-NEN
write_scope=tmp/chan-doan-truc-ca-1214/**
qc=test -f tmp/chan-doan-truc-ca-1214/BAN-CHAN-DOAN.md
qc=grep -q "^## Nguyên nhân từng ca" tmp/chan-doan-truc-ca-1214/BAN-CHAN-DOAN.md
qc=grep -q "^## Bộ kiểm PASS rỗng" tmp/chan-doan-truc-ca-1214/BAN-CHAN-DOAN.md
qc=grep -q "^## Đề xuất" tmp/chan-doan-truc-ca-1214/BAN-CHAN-DOAN.md
-->

## Mục tiêu
Ba ca trực liên tiếp trong ngày 14/12 đều `failed` nhưng bộ kiểm đầu ra vẫn `PASS`:
`truc-ca-20261214-0001` (124s), `-0301` (26s), `-0601` (124s), cả ba exit 1.
Ca 0301 chết với `dsh: TRANSPORT: Connection error.`, ca 0601 chết với `dsh: TIMEOUT: Request timed out.`
Cần một bản chẩn đoán đọc-được: chết ở khâu nào, có phải do prompt/đầu vào quá lớn, và vì sao
`check-truc-ca-output.mjs` trả PASS khi run không kịp ghi đề xuất nào.

## Việc phải làm
1. Đọc `.agents/runs/truc-ca-20261214-0001|0301|0601/`: `err.txt`, `out.txt`, `prompt.txt`,
   `token-nguon.json`, `exit`, `QC.json`, `verify-status`. Ghi lại dòng lỗi cuối và số byte của
   `prompt.txt` + `out.txt` từng ca.
2. So với một ca trực **thành công gần nhất** (`.agents/runs/` có ca ghi được đề xuất, ví dụ chuỗi
   `truc-ca-20261213-*`): khác nhau ở đâu (độ dài prompt, số byte out, thời gian chạy, giờ trong ngày).
3. Chứng minh bằng máy chuyện "PASS rỗng": tạo thư mục rỗng `tmp/chan-doan-truc-ca-1214/rong/` và
   `tmp/chan-doan-truc-ca-1214/rong-phieu/`, chạy đúng câu `qc=` của ca này trỏ vào hai thư mục đó,
   ghi lại mã thoát + output. **Không sửa** file nào trong `tools/night/checks/`.
4. Viết `tmp/chan-doan-truc-ca-1214/BAN-CHAN-DOAN.md` đúng 4 tiêu đề:
   - `## Nguyên nhân từng ca` — mỗi ca 1 khối: lỗi cuối (nguyên văn), khâu chết, bằng chứng `file:byte`.
   - `## Bộ kiểm PASS rỗng` — mã thoát thật của lần chạy ở bước 3 + 1 câu kết luận: PASS đó chứng minh
     được gì và không chứng minh được gì.
   - `## Đề xuất` — 2-4 việc sửa, mỗi việc 1 dòng, ghi rõ việc nào R1 và việc nào cần quản lý quyết;
     không đề xuất sửa bộ kiểm trong chính task này.
   - `## Giả định` — chỗ suy đoán (ví dụ phía dịch vụ model) phải ghi là giả định, không viết như số đo.
5. Không chạy lại ca trực, không gọi mạng, không `launchctl`, không restart gì.

## Acceptance (đo được)
- [ ] `BAN-CHAN-DOAN.md` tồn tại, đủ 4 mục đúng tiêu đề.
- [ ] `## Nguyên nhân từng ca` có đủ 3 ca, mỗi ca có ≥1 dòng lỗi nguyên văn và ≥1 con số byte.
- [ ] `## Bộ kiểm PASS rỗng` có mã thoát thật của lệnh đã chạy, không phải suy luận.
- [ ] Mọi `qc=` pass; không lệnh mạng/xoá/restart.
- [ ] Không ghi ngoài `write_scope`; không sửa `tools/**`.

## Ràng buộc
- Chỉ đọc run cũ; mọi thứ ghi ra nằm trong `tmp/chan-doan-truc-ca-1214/`.
- Không đụng `.agents/config`, `.agents/decisions`, `.agents/roles`, `tools/night/checks`, `AGENTS.md`.
- Tối đa 15 phút; quá giờ thì ghi phần đã đọc được, nêu phần còn lại.

## Lệch spec
- Không lệch chỗ nào thì ghi đúng chữ `không`.

## Báo cáo cần có
- Nguyên nhân từng ca; file đã ghi; QC (lệnh + kết quả); lệch spec; việc còn lại.
