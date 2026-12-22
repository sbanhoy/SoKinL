# Task: Soát task đang chờ anh quyết trong .agents/night-queue/_cho-anh (chỉ đọc)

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
approved_at=2026-12-20T17:11:52.365Z
map_note=khong-doi: chi doc va ghi bao cao trong .agents/reports, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=.agents/reports/cho-anh-1221/**
qc=test -s .agents/reports/cho-anh-1221/BAO-CAO.md
-->

## Mục tiêu
Rà các task nằm trong `.agents/night-queue/_cho-anh/`, đối chiếu với `NOW.md` và 20 dòng cuối `.agents/state/run-ledger.csv` để nói rõ task nào còn đáng chờ anh quyết, task nào đã lỗi thời, mỗi task cần quyết điều gì.

## Input
- `.agents/night-queue/_cho-anh/*.md` (hiện thấy ít nhất `llm-direct-chat-agent.md`).
- `NOW.md`, 20 dòng cuối `.agents/state/run-ledger.csv`.
- `.agents/roles/truc-ca/CARD.md`.

## Việc phải làm
1. Đọc từng task trong `_cho-anh`, ghi tóm tắt mục tiêu, `muc_tieu_cha`, `risk`, `write_scope`, `qc=` và lý do đang chờ (theo nội dung file + NOW mục 7 nếu có).
2. Với mỗi task, kết luận một trong ba: còn chờ anh quyết (ghi rõ quyết cái gì), đã lỗi thời (ghi dẫn chứng trong NOW/ledger), hoặc thiếu dữ liệu để chờ (ghi thiếu gì).
3. Xuất `.agents/reports/cho-anh-1221/BAO-CAO.md`: bảng một dòng mỗi task kèm kết luận và việc tiếp theo đề nghị; nêu các task đã cân nhắc nhưng không đưa vào.

## Acceptance (đo được)
- [ ] Artifact: `.agents/reports/cho-anh-1221/BAO-CAO.md` tồn tại, có mục cho từng task.
- [ ] Mọi `qc=` pass.
- [ ] Không ghi ngoài `write_scope`, không sửa/xoá/chuyển file trong `.agents/night-queue/` thật.

## Ràng buộc
- Chỉ đọc; không chạy task, không gọi mạng, không xoá file, không ghi phiếu.
- Thời gian tối đa: `timeout_min` phút.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng kèm lý do; không lệch ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
