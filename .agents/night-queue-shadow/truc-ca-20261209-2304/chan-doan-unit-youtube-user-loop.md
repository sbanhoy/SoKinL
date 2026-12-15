# Task: Chẩn đoán unit test đỏ youtube/user-loop (chỉ đọc), chốt lỗi ở đâu

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=25
risk=R1
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-09T23:04+07:00
map_note=khong-doi: chỉ đọc mã test và ghi báo cáo trong .agents/runs/, không sửa map/
muc_tieu_cha=M-NEN
write_scope=.agents/runs/chan-doan-unit-youtube-user-loop/**
qc=test -s .agents/runs/chan-doan-unit-youtube-user-loop/CHAN-DOAN.md
qc=grep -q "^| " .agents/runs/chan-doan-unit-youtube-user-loop/CHAN-DOAN.md
-->

## Mục tiêu
CI gần nhất (`2026-12-09T14:33Z`) đỏ ở stage unit: `node --test youtube/user-loop`, lỗi dạng
`operator: 'match'` / `diff: 'simple'`. Chưa có ai chốt đây là test sai kỳ vọng hay mã sản phẩm
sai hành vi. Cần bản chẩn đoán đọc được nguyên nhân gần nhất và đề xuất bước sửa hẹp, để task sửa
sau đó không phải mò.

## Input (chỉ đọc)
- Log/artifact CI của lần chạy 2026-12-09T14:33Z (tìm trong `.agents/state/` hoặc `tmp/ci*`, không quét cả ổ).
- Thư mục test `youtube/user-loop` (hoặc đường dẫn thật mà lệnh `node --test` trỏ tới) và module mà test gọi.
- `.agents/runs/ci-unit-run-user-shift/RESULT.md` nếu có, để khỏi lặp lại việc đã làm.

## Việc phải làm
1. Chạy lại đúng lệnh CI đỏ (một lần), chép nguyên văn khối lỗi: tên test, `expected`, `actual`.
2. Chỉ ra dòng mã test và dòng mã nguồn tạo ra khác biệt; nói rõ bên nào lệch so với hợp đồng hàm.
3. Phân loại: (a) test kỳ vọng sai, (b) mã nguồn sai, (c) test phụ thuộc thời gian/ngẫu nhiên/môi trường.
4. Đề xuất bước sửa hẹp: file nào, sửa gì, cần task risk nào. Không tự sửa mã nguồn.

## Acceptance (đo được)
- [ ] `.agents/runs/chan-doan-unit-youtube-user-loop/CHAN-DOAN.md` có bảng markdown: test · lệnh chạy · expected · actual · file:dòng · phân loại.
- [ ] Mỗi kết luận trỏ được về một dòng bằng chứng (lệnh đã chạy + đoạn output).
- [ ] Không ghi file ngoài `write_scope`; không sửa mã test hay mã nguồn.
- [ ] Báo cáo cuối đúng hợp đồng `RESULT.md` + `RESULT.json`.

## Ràng buộc
- Chỉ đọc mã; lệnh chạy được phép: `node --test <đường dẫn test>` và `git log -1 -- <file>`.
- Không mạng, không `git push`, không xoá file, không `launchctl`, không restart dịch vụ.
- Không đọc file khoá (`.env*`, `.agents/config/*.yml`, `secrets*`).
- Thời gian tối đa 25 phút. Quá thì chốt phần đã đo, ghi phần còn lại.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, hoặc ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; việc tiếp theo.
