# Task: Soi cờ dừng khẩn và gậy trực ca (shadow, chưa giao)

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
approved_at=2026-12-13T00:00+07:00
map_note=khong-doi: chỉ đọc cờ và ghi báo cáo, không sửa `map/`
muc_tieu_cha=M-NEN
write_scope=.agents/runs/soi-co-dung-khan-1213/**
qc=test -s .agents/runs/soi-co-dung-khan-1213/REPORT.md
-->

## Mục tiêu
Đối chiếu ba cờ an toàn (`.agents/STOP`, `.agents/BRAIN_OFF`, `.agents/state/baton.json`)
với luật trong `.agents/PROTOCOL.md` và với 5 dòng đầu `NOW.md`, để biết cờ nào đang bật,
ai được bật, và máy có đọc đúng không.

## Input (chỉ đọc)
- `.agents/PROTOCOL.md` (mục nói về STOP / BRAIN_OFF / gậy).
- `.agents/STOP`, `.agents/BRAIN_OFF` (đo 00:00 ngày 13/12: cả hai **không tồn tại**).
- `.agents/state/baton.json`, `NOW.md` dòng 1–6.
- `.agents/roles/truc-ca/CARD.md` mục "Cấm" và `.agents/WORKER.md` mục "Không được".

## Việc phải làm
1. Chép nguyên văn luật cờ từ `PROTOCOL.md` kèm số dòng.
2. Bảng cờ: tên · có/không · ý nghĩa · nguồn luật · ai được bật/tắt.
3. Đối chiếu `NOW.md` (STOP, Gậy, BRAIN_OFF) với trạng thái file thật; ghi mọi chỗ lệch.
4. Ghi `REPORT.md` thêm checklist 5 dòng cho người trực đầu ca (kiểm gì, theo thứ tự nào,
   thấy cờ bật thì làm gì).

## Acceptance (đo được)
- [ ] `.agents/runs/soi-co-dung-khan-1213/REPORT.md` tồn tại, có bảng cờ đủ 3 dòng và mục "lệch".
- [ ] Mỗi khẳng định về luật có số dòng trong `PROTOCOL.md` / `CARD.md` / `WORKER.md`.
- [ ] Không tạo, không xoá, không sửa `STOP`, `BRAIN_OFF`, `baton.json` hay bất kỳ file ngoài `write_scope`.
- [ ] Mọi `qc=` pass.

## Ràng buộc
- Tuyệt đối không `touch .agents/STOP` hay `BRAIN_OFF` để "thử" — chỉ `test -e`, đọc, ghi báo cáo.
- Không gọi mạng, không `launchctl`, không `git push`, không chạy task nào.
- Không đọc file khoá (`.env*`, `secrets*`, `.agents/config/*`).

## Lệch spec
- Không lệch chỗ nào thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
