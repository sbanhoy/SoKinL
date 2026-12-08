# Cycle: 2026-12-08-worker-result-truoc-khi-ket

- Ngày: 2026-12-08 19:18
- Triệu chứng (lỗi thật đã thấy): GEM-06 (`work/2026-12-08-gem/CHAN-DOAN-GEM-06.md`): thợ không ghi RESULT.json → wrapper-fallback. `no_result` dù QC xanh (cdbr-b0b-hieu-chuan-m3: câu kết "Giờ ghi... RESULT" rồi dừng); `timeout` khi suy luận quá giờ (kin2-p2-cat 2400 s, lg-thu2b 2700 s); hoanganh-thrive-v4 bị compaction ở 4030 s chưa ghi RESULT.
- Mutant (đúng 1 thay đổi): thêm vào `WORKER.md` §Kết thúc một luật: cd về gốc $WS; ghi RESULT.md + RESULT.json ngay sau khi chạy qc= HOẶC khi chạm 75% timeout_min / điều kiện Dừng (status=failed nếu chưa xong); cấm câu trả lời cuối khi chưa `test -f .agents/runs/<id>/RESULT.json`.
- File sẽ sửa: `.agents/WORKER.md` (chỉ §Kết thúc). Chưa sửa khi chưa có verdict ADOPT.
- Dự đoán: tỉ lệ ca có RESULT.json do thợ ghi (không wrapper-fallback) tăng; `qc` (verify-tasks PASS) ↑ ở ca QC đã xanh mà thiếu RESULT; `first_try` ↑. Guard tokens/minutes gần như không đổi (thêm 1 lệnh test -f).
- Ngân sách: ≤ 3 task / ≤ 45 phút / ≤ 6 lần worker
- Task dùng để probe (≥3): chưa chọn. Đề xuất 3 task DSH nhỏ thật kế tiếp, chạy A (WORKER hiện tại) và B (mutant) trên cùng phiếu = 6 lượt worker. Chờ anh/chỉ huy cho chạy probe.

## Probe (ghi số bằng: bash tools/evolve.sh record 2026-12-08-worker-result-truoc-khi-ket A|B metric value)
## Verdict
## Adopt / Revert
