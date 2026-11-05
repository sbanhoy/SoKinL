# Cycle: 2026-11-05-evolve-video-so-dung

- Ngày: 2026-11-05 23:47 (proposal điền đủ lúc 23:53, sau khi đo; thứ tự thật ghi ở dưới)
- Triệu chứng (lỗi thật đã thấy, không suy đoán):
  1. Dòng ledger `2026-11-04-kiem-tra-3` ghi `verdict 2026-11-04 22:22` — lấy dòng 1 của `verdict.txt` (ngày) thay vì dòng verdict.
  2. Chạy lại tool gốc vào root tạm: 6/12 lệnh `record` fail mà không ai thấy, vì truyền `arm=slug` (thư mục cycle là `<ngày>-<slug>`) và metric `viral` không có trong `evolve.sh` (chỉ nhận `qc|first_try|tokens|minutes`).
  3. `evolve.sh ledger` cắt dòng 2 của `verdict.txt` (dòng thống kê A) nên verdict thật ở dòng 4 không bao giờ vào sổ.
- Mutant (1 chủ đề: sổ EVOLVE ghi đúng):
  (a) `tools/evolve-video.mjs`: ghi mọi probe bằng `cycleId`, bỏ 2 lệnh metric `viral` sai định dạng, báo lỗi khi record fail, đọc verdict theo nội dung và tôn trọng `EVOLVE_ROOT`;
  (b) `tools/evolve.sh`: `ledger_add` lấy dòng bắt đầu bằng `ADOPT|REJECT|NEED-MORE`.
- File sẽ sửa: `tools/evolve-video.mjs`, `tools/evolve.sh` (2 file, cùng một đường ghi sổ; tách ra thì sổ vẫn sai — ghi rõ đây là chỗ lệch luật "1 đột biến").
- Dự đoán: A = 0/3 đề ghi sổ đủ; B = 3/3 đề ghi đủ 2 dòng qc, ledger có verdict đúng chữ thay vì `?`/ngày. `tokens` = 0 (không gọi worker), `minutes` < 2.
- Ngân sách: ≤ 3 task / ≤ 45 phút / 0 lần worker.
- Task dùng để probe (≥3): 3 đề benchmark có sẵn trong `evolve-video.mjs` — dầu đậu phộng (farm), router Wi-Fi 7 (tech), Mac Mini M4 (tech).

## Thứ tự thật của vòng này
1. 23:44 đọc code + thấy dòng ledger 04/11 sai (triệu chứng 1).
2. 23:45 chat khác mở cycle `2026-11-05-editorial-qa-gate`; em không ghi vào cycle đó.
3. 23:47 `evolve.sh new evolve-video-so-dung` (tạo thư mục trước khi probe).
4. 23:48–23:51 chạy A (tool gốc, root tạm) và B (tool đã sửa, root tạm), đo sổ ghi được.
5. 23:53 điền proposal này, rồi record số và verdict.

## Probe (bash tools/evolve.sh record 2026-11-05-evolve-video-so-dung A|B qc 0|1)
- qc mỗi đề = 1 khi sổ của đề đó ghi đủ 2 dòng (A, B) `qc` VÀ ledger có verdict hợp lệ; 0 nếu thiếu.
- A (tool gốc, `/tmp/evolve-a`): 0/3 — 6 dòng qc có, 6 lệnh viral fail, ledger verdict `?`.
- B (tool sửa, `/tmp/evolve-c`): 3/3 — 6 dòng qc, ledger verdict `REJECT — không thắng strictly[q/f]`.

## Verdict
ADOPT (A qc=0.000 · B qc=1.000 · tokens 0 · minutes 2.0 · n=3/3)

## Adopt / Revert
Giữ bản sửa. Không đổi luật SELECT, không đổi ngưỡng Gate A+.
