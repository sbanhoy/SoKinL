# Task: Tóm kết quả dry-run lô C thành bản trình anh duyệt (shadow, chưa giao)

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
approved_at=2026-12-13T06:00+07:00
map_note=khong-doi: chỉ đọc kết quả dry-run và ghi bản tóm, không sửa `map/`
muc_tieu_cha=M1208-O40
write_scope=docs/lo-c-brief-1213/**
qc=test -s docs/lo-c-brief-1213/TRINH-ANH.md
qc=grep -q "^## Xin anh chốt" docs/lo-c-brief-1213/TRINH-ANH.md
-->

## Mục tiêu
Run `kiem-lo-c-dryrun-1212` đã xong nhưng kết quả còn nằm trong log/`RESULT.md` kỹ thuật, chưa có
bản một trang để anh quyết. Đọc lại kết quả đó, viết bản tóm ≤ 25 dòng: lô C gồm gì, ước thu hồi
bao nhiêu GB, rủi ro, và **đúng một câu hỏi xin anh chốt**. Task này **không xoá gì**.

## Input (chỉ đọc)
- `.agents/runs/kiem-lo-c-dryrun-1212/` (RESULT.md, RESULT.json, log nếu có).
- `.agents/night-queue-shadow/truc-ca-20261213-0300/kiem-ke-dia-run-cu-1213.md` và
  `.agents/night-queue/kiem-ke-dia-run-cu-1213.md` (cùng chủ đề đĩa, để không lặp số).
- `NOW.md` mục 4 (đĩa trống) — nhưng **phải đo lại** `df -h .` tại lúc chạy, không chép số cũ.

## Việc phải làm
1. `df -h .` lấy số trống thật; ghi nguyên văn một dòng.
2. Đọc RESULT của run dry-run, rút ra: phạm vi lô C, tổng dung lượng, số thư mục, tiêu chí chọn.
3. Bảng 3 cột: nhóm · dung lượng ước thu hồi · rủi ro (thấp/vừa/cao). Số nào không có trong
   RESULT thì ghi `chưa đo`, không suy đoán.
4. Mục **"## Xin anh chốt"**: 1 câu hỏi duy nhất + 2 phương án (duyệt dọn / hoãn), mặc định ghi rõ
   là **hoãn**. Nhắc một dòng: việc xoá thật là R3a, cần anh duyệt, task này không xoá.

## Acceptance (đo được)
- [ ] `docs/lo-c-brief-1213/TRINH-ANH.md` tồn tại, ≤ 25 dòng nội dung, có `df -h .` nguyên văn.
- [ ] Có bảng 3 cột và mục `## Xin anh chốt` với đúng 1 câu hỏi, mặc định "hoãn".
- [ ] Không có số liệu nào không dẫn được nguồn (RESULT run cũ hoặc `df` vừa chạy).

## Ràng buộc
- Không xoá, không nén, không di chuyển file; chỉ `du`/`df`/đọc.
- Không gọi mạng, không `git push`, không đụng dịch vụ, không gửi tin cho ai.
- Không đọc file khoá; không sửa `map/`, không sửa run cũ.

## Lệch spec
- Không lệch chỗ nào thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
