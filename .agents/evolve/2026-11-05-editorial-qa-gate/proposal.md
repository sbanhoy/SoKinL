# Cycle: 2026-11-05-editorial-qa-gate

- Ngày: 2026-11-05 23:45
- Triệu chứng (lỗi thật đã thấy): bài `writings/kich-ban-2pn-vinhomes-grand-park/kich-ban.md`
  (3.698 từ thoại) lọt 4 lỗi chặn khi giao: giá 42–55 tr/m² × 59–69 m² lẽ ra 2,48–3,80 tỷ nhưng
  bài nói "từ 2 tỷ" (lệch 19%); bản ngắn bỏ mục 5,9,10 còn 18,8 phút nhưng khai 12 phút (lệch 57%);
  khoản vay nêu 18,8 triệu mà không nói niên kim hay gốc đều (chênh 29% ở tháng đầu); 5 câu tự nhận
  trải nghiệm không có thật.
- Mutant (đúng 1 thay đổi): bắt buộc chạy `editorial/qa_check.py <file>` trước khi báo xong; fail
  (còn lỗi B3 hoặc lệch thời lượng > 10%) thì không được giao.
- File sẽ sửa: `editorial/qa_check.py` (mới, đã có); sau verdict mới thêm 1 dòng `qc=` vào
  `.agents/task-template.md`. Chưa sửa gì khác.
- Dự đoán: qc cùng brief tầng C từ 0,49 lên ≥ 0,85; số lỗi B3 về 0; token không tăng vì script local,
  0 lần gọi worker.
- Ngân sách: ≤ 3 task / ≤ 45 phút / 0 lần worker.
- Task dùng để probe (≥3): (1) review Vinhomes 2PN, tầng C, đã chạy; (2) một bài tầng C khác có số
  học, chưa chạy; (3) một bài tầng B có bảng giá hoặc thời lượng, chưa chạy.

## Probe (ghi số bằng: bash tools/evolve.sh record 2026-11-05-editorial-qa-gate A|B metric value)
- probe 1 (Vinhomes 2PN): A = bản cũ, B = bản chạy qua qa_check. qc = điểm rubric / 100.

## Verdict
## Adopt / Revert
